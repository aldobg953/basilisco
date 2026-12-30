"""Paths from each endpoint through the code, and the enrichment of the index.

Starting at a handler, follow the symbols it references, in source order, through the layers
that carry business logic, and record which tables each step touches. It is a static
reconstruction: every branch the code *can* take appears, whether or not a request takes it.
"""

from __future__ import annotations

from typing import TYPE_CHECKING

from . import dbaccess
from .config import CFG

if TYPE_CHECKING:
    from .knowledge import Index

MAX_DEPTH = 7
MAX_NODES = 60
TRACE_LAYERS = {"api", "service", "data", "core"}
STEP_KINDS = {"function", "component", "hook", "action"}


def _services(modules: set[str], packages: set[str]) -> set[str]:
    """Service ids with a prefix that is one of these module ids (or a folder above them) or package names."""
    return {
        sid
        for sid, prefixes in CFG.services.items()
        for p in prefixes
        if p in packages or any(m == p or m.startswith(p + "/") for m in modules)
    }


def _enterable(idx: Index, found: tuple[str, str] | None) -> bool:
    """A target the trace follows: a named symbol of a business layer, not a type."""
    if not found or not found[1]:
        return False
    sym = idx.symbol(*found)
    return bool(sym) and sym["kind"] != "type" and idx.modules[found[0]]["layer"] in TRACE_LAYERS


def reach(idx: Index, start: tuple[str, str]) -> list[tuple[str, str, int, int | None]]:
    """Breadth-first list of ``(module, qual, depth, parent_index)`` reachable from ``start``."""
    out = [(start[0], start[1], 0, None)]
    seen = {start}
    for i, (mod, qual, depth, _parent) in enumerate(out):
        refs = sorted(idx.modules[mod].get("refs", {}).get(qual, []), key=lambda r: r["line"])
        for ref in refs:
            found = idx.target(ref["target"])
            if not found or not found[1] or found in seen:
                continue
            sym = idx.symbol(*found)
            if sym is None or sym["kind"] == "type":
                continue
            seen.add(found)
            out.append((found[0], found[1], depth + 1, i))
    return out


def trace_endpoint(idx: Index, ep: dict) -> dict:
    """Depth-first path from the handler of ``ep``, in source order, through the business layers.

    Only steps (see ``STEP_KINDS``) become nodes. Any other symbol is folded into its nearest step
    ancestor: its tables and services are merged into that node, and its callees become children of it.
    """
    nodes: list[dict] = []
    seen: set[tuple[str, str]] = set()
    truncated = False

    def visit(mod: str, qual: str, depth: int, parent: int | None) -> None:
        nonlocal truncated
        if (mod, qual) in seen:
            return
        info = idx.modules[mod]
        sym = info["symbols"][qual]
        step = parent is None or sym["kind"] in STEP_KINDS
        if step and (len(nodes) >= MAX_NODES or depth > MAX_DEPTH):
            truncated = True
            return
        seen.add((mod, qual))
        reads, writes = dbaccess.symbol_access(idx, mod, qual)
        refs = sorted(info.get("refs", {}).get(qual, []), key=lambda r: r["line"])
        targets = [idx.target(r["target"]) for r in refs]
        services = _services(
            {t[0] for t in targets if t},
            {imp["package"] for imp in info["imports"] if imp.get("package")},
        )
        if step:
            index = len(nodes)
            nodes.append(
                {
                    "module": mod,
                    "qual": qual,
                    "layer": info["layer"],
                    "file": info["path"],
                    "line": sym["line"],
                    "doc": sym["doc"],
                    "depth": depth,
                    "parent": parent,
                    "tables": sorted(reads | writes),
                    "uses": sorted(services),
                }
            )
            child_depth, child_parent = depth + 1, index
        else:
            node = nodes[parent]
            node["tables"] = sorted(set(node["tables"]) | reads | writes)
            node["uses"] = sorted(set(node["uses"]) | services)
            child_depth, child_parent = depth, parent
        for found in targets:
            if _enterable(idx, found):
                visit(found[0], found[1], child_depth, child_parent)

    if ep["module"] in idx.modules and ep["function"] in idx.modules[ep["module"]]["symbols"]:
        visit(ep["module"], ep["function"], 0, None)
    return {"nodes": nodes, "truncated": truncated}


def _data_layer(idx: Index) -> None:
    """Modules that touch storage or SQL, outside the page and api layers, become ``data``."""
    for mid, info in idx.modules.items():
        if info["layer"] in {"page", "api"}:
            continue
        storage = any(info.get("storage", {}).values())
        sql = False
        for qual in info.get("sql", {}):
            reads, writes = dbaccess.symbol_access(idx, mid, qual)
            sql = sql or bool(reads or writes)
        if storage or sql:
            info["layer"] = "data"


def _endpoint(idx: Index, ep: dict) -> None:
    reached = reach(idx, (ep["module"], ep["function"]))
    mods = {m for m, _q, _d, _p in reached}
    packages = {imp["package"] for m in mods for imp in idx.modules[m]["imports"] if imp.get("package")}
    ep["validates"] = sorted(
        f"symbol:{m}:{q}"
        for m, q, depth, _p in reached
        if depth <= 2 and idx.modules[m]["symbols"][q]["kind"] == "schema"
    )
    ep["services"] = sorted(_services(mods, packages))
    calls = set()
    for ref in idx.modules[ep["module"]].get("refs", {}).get(ep["function"], []):
        found = idx.target(ref["target"])
        if ref["kind"] not in {"call", "new", "ref"} or not found or not found[1]:
            continue
        sym = idx.symbol(*found)
        if sym and sym["kind"] != "type":
            calls.add(f"{found[0]}:{found[1]}")
    ep["calls"] = sorted(calls)
    ep["trace"] = trace_endpoint(idx, ep)


def _reached(idx: Index, module: str) -> set[tuple[str, str]]:
    """Every node reached from any symbol of ``module``."""
    return {
        (m, q)
        for qual in idx.modules[module]["symbols"]
        for m, q, _d, _p in reach(idx, (module, qual))
    }


def _layout_chain(idx: Index, page: dict) -> list[str]:
    """Module ids of the nested layouts of ``page``, nearest first. The root layout is dropped."""
    layouts = {p["module"]: p for p in idx.x["pages"] if p["kind"] == "layout"}
    chain: list[str] = []
    mid = page.get("layout")
    while mid in layouts and mid not in chain:
        chain.append(mid)
        mid = layouts[mid].get("layout")
    return chain[:-1]


def _page(idx: Index, page: dict) -> None:
    """Storage keys, components, and endpoint calls reached from the page module and its nested layouts."""
    chain = _layout_chain(idx, page)
    page["layouts"] = chain
    own = _reached(idx, page["module"])
    inherited = [_reached(idx, mid) for mid in chain]
    nodes = own.union(*inherited)
    page["storage"] = sorted({s["key"] for m, q in nodes for s in idx.modules[m].get("storage", {}).get(q, [])})
    page["components"] = sorted(
        f"symbol:{m}:{q}" for m, q in nodes if idx.modules[m]["symbols"][q]["kind"] == "component"
    )
    calls: dict[tuple[str, str], dict] = {}
    groups = [("page", own)] + [("layout", group) for group in inherited]
    for via, group in groups:
        for m, q in sorted(group):
            for f in idx.modules[m].get("fetches", {}).get(q, []):
                key = (f["method"], f["path"])
                if key in calls:
                    continue
                ep = idx.endpoint_for_url(f["method"], f["path"])
                calls[key] = {
                    "method": f["method"],
                    "path": f["path"],
                    "file": idx.modules[m]["path"],
                    "line": f["line"],
                    "endpoint": f"{ep['method']} {ep['path']}" if ep else None,
                    "via": via,
                }
    page["calls"] = sorted(calls.values(), key=lambda c: (c["path"], c["method"]))


def enrich(idx: Index) -> None:
    """Add layers, endpoint paths and calls, page usage and schema users to ``idx.x`` in place."""
    _data_layer(idx)
    for ep in idx.x["endpoints"]:
        _endpoint(idx, ep)
    for page in idx.x["pages"]:
        if page["kind"] == "page":
            _page(idx, page)
    inbound: dict[str, set[str]] = {}
    for mid, info in idx.modules.items():
        for qual, refs in info.get("refs", {}).items():
            for ref in refs:
                found = idx.target(ref["target"])
                if found and found != (mid, qual):
                    inbound.setdefault(f"symbol:{found[0]}:{found[1]}", set()).add(f"symbol:{mid}:{qual}")
    for ep in idx.x["endpoints"]:
        for schema_id in ep["validates"]:
            inbound.setdefault(schema_id, set()).add(f"endpoint:{ep['method']} {ep['path']}")
    for schema in idx.x["schemas"]:
        schema["used_by"] = sorted(inbound.get(f"symbol:{schema['module']}:{schema['name']}", set()))
