"""Function-level path of each endpoint through the monolith.

Starting at the handler, follow the calls the code makes, in source order, into
guards, services and repositories, and record which tables each step touches
(through the model classes it references). It is a static reconstruction: every
branch the code *can* take appears, whether or not a given request takes it.
"""

from __future__ import annotations

from .knowledge import Index, module_layer

MAX_DEPTH = 7
MAX_NODES = 60


def _follow(module: str) -> bool:
    """Steps worth showing: business code, not schemas, exceptions or plumbing."""
    layer = module_layer(module)
    return layer in {"api", "service"} or module.startswith("app.core.guards")


def _resolve(idx: Index, dotted: str) -> tuple[str, str] | None:
    """Resolve a call target to (module, function qualname), through module-level instances."""
    parts = dotted.split(".")
    for i in range(len(parts), 1, -1):
        found = idx.canonical(".".join(parts[:i]))
        if not found or not found[1] or found[1].split(".")[-1] != parts[i - 1]:
            continue
        mod, qual = found
        rest = parts[i:]
        sym = idx.modules[mod]["symbols"].get(qual)
        if sym and sym["kind"] == "instance" and rest:
            cls = idx.canonical(sym["class"])
            if not cls or not cls[1]:
                return None
            mod, qual = cls[0], ".".join([cls[1], *rest])
        elif rest:
            qual = ".".join([qual, *rest])
        sym = idx.modules[mod]["symbols"].get(qual)
        return (mod, qual) if sym and sym["kind"] == "function" else None
    return None


def _model_table(idx: Index, tables: dict[tuple[str, str], str], dotted: str) -> str | None:
    found = idx.canonical(dotted)
    return tables.get(found) if found else None


def trace_endpoint(idx: Index, ep: dict) -> dict:
    tables = {(t["module"], t["class"]): t["table"] for t in idx.x["tables"] if t["module"]}
    nodes: list[dict] = []
    seen: set[tuple[str, str]] = set()
    truncated = False

    def visit(mod: str, qual: str, depth: int, parent: int | None) -> None:
        nonlocal truncated
        if (mod, qual) in seen:
            return
        if len(nodes) >= MAX_NODES or depth > MAX_DEPTH:
            truncated = True
            return
        seen.add((mod, qual))
        info = idx.modules[mod]
        sym = info["symbols"][qual]
        touched = set()
        for ref in info.get("refs", {}).get(qual, []):
            if t := _model_table(idx, tables, ref):
                touched.add(t)
        calls = sorted(info["calls"].get(qual, []), key=lambda c: c["line"])
        for c in calls:
            if t := _model_table(idx, tables, c["target"]):
                touched.add(t)
        touched.update(t for t in info.get("sql", {}).get(qual, []) if t in idx.tables)
        # Shared infrastructure the step calls into (storage provider, cache, queue).
        uses = sorted(
            {
                t[0]
                for c in calls
                if (t := idx.canonical(c["target"]))
                and t[0].startswith(("app.core.storage", "app.core.utils", "app.core.worker"))
            }
        )
        index = len(nodes)
        nodes.append(
            {
                "module": mod,
                "qual": qual,
                "layer": "guard" if mod.startswith("app.core.guards") else module_layer(mod),
                "file": info["path"],
                "line": sym["line"],
                "doc": sym["doc"],
                "depth": depth,
                "parent": parent,
                "tables": sorted(touched),
                "uses": uses,
            }
        )
        for c in calls:
            target = _resolve(idx, c["target"])
            if target and _follow(target[0]):
                visit(target[0], target[1], depth + 1, index)

    if ep["module"] in idx.modules and ep["function"] in idx.modules[ep["module"]]["symbols"]:
        visit(ep["module"], ep["function"], 0, None)
    return {"nodes": nodes, "truncated": truncated}
