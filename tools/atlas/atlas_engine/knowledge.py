"""Reconcile human declarations with extracted structure.

Declarations (``knowledge/domains/*.toml``) describe meaning: responsibilities,
capabilities, rules, relationships and flows. They never verify themselves:
every claim is checked against the extracted index and its status is derived
from what the evidence actually shows.
"""

from __future__ import annotations

import posixpath
import re
import tomllib
from collections import defaultdict
from pathlib import Path

# Structural kinds, by the layer of the imported module.
EDGE_KIND_BY_LAYER = {
    "service": "invokes",
    "data": "accesses-data",
    "contract": "shares-contract",
    "api": "uses-api",
    "component": "renders",
    "page": "navigates",
    "core": "uses-core",
    "script": "uses-core",
}

# Evidence kinds that count as code for the evidence ladder.
CODE_KINDS = {"endpoint", "page", "symbol", "table", "function", "env", "storage", "file"}

INTEGRATION_LAYERS = {"integration", "contract", "matrix", "e2e_site"}

STATUS_ORDER = ["verified", "implemented", "in_progress", "blocked", "planned", "deprecated", "unknown"]

STATUS_CRITERIA = {
    "verified": (
        "Toda su evidencia de código existe, pruebas de integración la cubren, pasaron en la ejecución registrada "
        "con este snapshot (a nivel de archivo de prueba) y no declara huecos pendientes."
    ),
    "implemented": (
        "Toda su evidencia de código existe, pero falta prueba de integración, falta una ejecución registrada que "
        "la muestre pasando, o declara huecos pendientes."
    ),
    "in_progress": (
        "Declarada y solo parte de su evidencia de código existe, o el trabajo vive en una rama sin integrar."
    ),
    "blocked": "No implementada y depende de una capacidad que tampoco lo está.",
    "planned": "Declarada como objetivo con una fuente citada; todavía no hay código.",
    "deprecated": "Declarada como reemplazada u obsoleta.",
    "unknown": "Sin evidencia resoluble y sin plan citado. Atlas no adivina.",
}

ITEM_STATES = {"done", "doing", "next", "undecided", "dropped"}
DECISION_STATES = {"open", "decided"}
PROBLEM_TYPES = {"error", "security", "performance", "accessibility", "data", "debt", "missing-test", "contradiction"}
PROBLEM_SEVERITIES = {"critical", "high", "medium", "low"}
PROBLEM_CERTAINTIES = {"verified", "suspected"}
PROBLEM_STATES = {"open", "decided", "doing", "resolved", "discarded"}
ENFORCEMENT = {"yes", "no", "partial"}
FLOW_KINDS = {"request", "validation", "query", "state-change", "event", "response", "error", "operation"}

ITEM_DEFAULTS = {
    "title": "",
    "summary": "",
    "goal": "",
    "state": "undecided",
    "order": 0,
    "domains": [],
    "capabilities": [],
    "depends_on": [],
    "blocked_by": [],
    "problems": [],
    "done_when": [],
    "decision": None,
    "before": "",
    "after": "",
    "example": "",
    "provisional": False,
}

DECISION_DEFAULTS = {
    "state": "open",
    "choice": None,
    "reason": "",
    "consequences": "",
    "problem": "",
    "cases": [],
    "options": [],
}

PROBLEM_DEFAULTS = {
    "state": "open",
    "domains": [],
    "capabilities": [],
    "plan": [],
    "title": "",
    "summary": "",
    "reason": "",
    "affects": "",
    "example": "",
    "solution": "",
    "verified_how": "",
    "state_reason": "",
    "decision": None,
    "resolved_commit": None,
    "resolved_check": None,
}


def path_template_regex(path: str) -> re.Pattern:
    """Turn ``/api/v1/visits/{visit_public_id}/review`` into a regex for test URLs."""
    escaped = re.escape(path.rstrip("/"))
    pattern = re.sub(r"\\\{[^}]*\\\}", r"[^/]+", escaped)
    return re.compile(f"^{pattern}/?$")


class Index:
    """Lookup structure over an extraction, used to resolve evidence refs."""

    def __init__(self, extraction: dict, root: Path, commit_exists=None) -> None:
        self.x = extraction
        self.root = Path(root)
        self.commit_exists = commit_exists or (lambda sha: False)
        self.modules = extraction["modules"]
        self.endpoints = {f"{e['method']} {e['path']}": e for e in extraction["endpoints"]}
        self.pages = {p["route"]: p for p in extraction["pages"] if p["kind"] == "page"}
        self.tables = {t["table"]: t for t in extraction["tables"]}
        self.sql_functions = {f["name"]: f for f in extraction["functions"]}
        self.env = {e["name"]: e for e in extraction["env"]}
        self.storage = {s["key"]: s for s in extraction["storage"]}
        self.schemas = {f"{s['module']}:{s['name']}": s for s in extraction["schemas"]}
        self.tests = {t["path"]: t for t in extraction["tests"]}
        self.docs = {d["path"]: d for d in extraction["docs"]}
        self.plan_ids: set[str] = set()
        self._ep_patterns = [(path_template_regex(e["path"]), e) for e in extraction["endpoints"]]

    # -- symbols ---------------------------------------------------------
    def canonical(self, module: str, name: str, depth: int = 0) -> tuple[str, str] | None:
        """Resolve a name of a module (alias, default or re-export) to (module, qual)."""
        if module not in self.modules or depth > 6:
            return None
        if name == "":
            return (module, "")
        mod = self.modules[module]
        if name in mod["symbols"]:
            return (module, name)
        alias = mod["exports"].get(name)
        if alias in mod["symbols"]:
            return (module, alias)
        for rx in mod["reexports"]:
            if rx["names"] is None:
                found = self.canonical(rx["module"], name, depth + 1)
            elif name in rx["names"]:
                found = self.canonical(rx["module"], rx["names"][name], depth + 1)
            else:
                continue
            if found:
                return found
        return None

    def target(self, t: str) -> tuple[str, str] | None:
        """Resolve a target ``<module>:<name>``."""
        module, sep, name = t.partition(":")
        return self.canonical(module, name) if sep else None

    def symbol(self, module: str, qual: str) -> dict | None:
        found = self.canonical(module, qual)
        if not found:
            return None
        mod, q = found
        m = self.modules[mod]
        if not q:
            return {"module": mod, "qual": "", "file": m["path"], "line": 1, "doc": m["doc"], "kind": "module"}
        s = m["symbols"][q]
        return {
            "module": mod,
            "qual": q,
            "file": m["path"],
            "line": s["line"],
            "end": s.get("end"),
            "doc": s["doc"],
            "kind": s["kind"],
        }

    def tests_for_url(self, path: str) -> list[str]:
        rx = path_template_regex(path)
        return [t["path"] for t in self.x["tests"] if any(rx.match(u.split("?")[0]) for u in t["urls"])]

    def endpoint_for_url(self, method: str, url: str) -> dict | None:
        for rx, ep in self._ep_patterns:
            if ep["method"] == method and rx.match(url):
                return ep
        return None

    def file_lines(self, path: str) -> int | None:
        """Number of lines of a repo file; None when missing, refused or outside the repo."""
        parts = Path(path).parts
        if any(p in {"node_modules", ".git"} or (p.startswith(".env") and p != ".env.example") for p in parts):
            return None
        root = self.root.resolve()
        target = (root / path).resolve()
        if not target.is_relative_to(root) or not target.is_file():
            return None
        data = target.read_bytes()
        if b"\0" in data:
            return 1
        text = data.decode("utf-8", errors="replace")
        return text.count("\n") + 1 if text else 0

    # -- evidence --------------------------------------------------------
    def resolve(self, ref: str) -> dict:
        kind, _, value = ref.partition(":")
        out = {"ref": ref, "kind": kind, "ok": False, "label": value, "file": None, "line": None}
        if kind == "endpoint":
            ep = (
                self.endpoints.get(value)
                or self.endpoints.get(value.rstrip("/") + "/")
                or self.endpoints.get(value.rstrip("/"))
            )
            if ep:
                out.update(
                    ok=True,
                    file=ep["file"],
                    line=ep["line"],
                    label=f"{ep['method']} {ep['path']}",
                    summary=ep["summary"],
                )
        elif kind == "page":
            p = self.pages.get(value)
            if p:
                out.update(ok=True, file=p["file"], line=p["line"], label=f"página {value}")
        elif kind == "symbol":
            module, _, qual = value.partition(":")
            sym = self.symbol(module, qual)
            if not sym and qual:
                # Tolerate module renames: the same qualified name defined in exactly one module.
                hits = [m for m, info in self.modules.items() if qual in info["symbols"]]
                if len(hits) == 1:
                    sym = self.symbol(hits[0], qual)
                    out["relocated"] = True
            if sym:
                label = sym["module"] + (f":{sym['qual']}" if sym["qual"] else "")
                out.update(ok=True, file=sym["file"], line=sym["line"], label=label, summary=sym["doc"])
        elif kind == "table":
            t = self.tables.get(value)
            if t:
                out.update(ok=True, file=t["path"], line=t["line"], label=f"table {value}", summary=t["doc"])
        elif kind == "function":
            f = self.sql_functions.get(value)
            if f:
                out.update(ok=True, file=f["file"], line=f["line"])
        elif kind == "env":
            e = self.env.get(value)
            if e and e["uses"]:
                out.update(ok=True, file=e["uses"][0]["file"], line=e["uses"][0]["line"])
        elif kind == "storage":
            s = self.storage.get(value)
            if s and s["uses"]:
                out.update(ok=True, file=s["uses"][0]["file"], line=s["uses"][0]["line"])
        elif kind == "test":
            path, _, name = value.partition("::")
            t = self.tests.get(path)
            if t:
                hits = [
                    x
                    for x in t["tests"]
                    if not name or x["name"] == name or x["name"].endswith(("." + name, " " + name))
                ]
                if hits:
                    out.update(ok=True, file=path, line=hits[0]["line"] if name else 1, layer=t["layer"])
        elif kind == "file":
            path, _, n = value.partition(":")
            count = self.file_lines(path)
            line = int(n) if n.isdigit() else None
            if count is not None and (not n or (line is not None and 1 <= line <= count)):
                out.update(ok=True, file=path, line=line)
        elif kind == "doc":
            path, _, heading = value.partition("#")
            d = self.docs.get(path)
            if d:
                line = 1
                ok = True
                if heading:
                    match = [h for h in d["headings"] if heading.lower() in h["title"].lower()]
                    ok = bool(match)
                    line = match[0]["line"] if match else None
                out.update(ok=ok, file=path, line=line)
        elif kind == "commit":
            out.update(ok=bool(self.commit_exists(value)), label=value[:8])
        elif kind in {"pr", "issue"}:
            # External sources: recorded, never counted as code evidence.
            out.update(ok=None)
        elif kind == "decision":
            out.update(ok=value in self.plan_ids)
        return out


def _read_toml(path: Path) -> dict:
    """Read an optional declaration file; a missing file is empty, not an error."""
    if not path.exists():
        return {}
    with path.open("rb") as fh:
        return tomllib.load(fh)


def load_declarations(knowledge_dir: Path) -> dict:
    domains = []
    for path in sorted((knowledge_dir / "domains").glob("*.toml")):
        with path.open("rb") as fh:
            data = tomllib.load(fh)
        data.setdefault("capabilities", [])
        data.setdefault("rules", [])
        data.setdefault("relationships", [])
        data.setdefault("flows", [])
        data["_source"] = path.relative_to(knowledge_dir.parent).as_posix()
        domains.append(data)
    system_path = knowledge_dir / "system.toml"
    system = {}
    if system_path.exists():
        with system_path.open("rb") as fh:
            system = tomllib.load(fh)
        system["_source"] = system_path.relative_to(knowledge_dir.parent).as_posix()
    return {
        "domains": domains,
        "system": system,
        "product": _read_toml(knowledge_dir / "product.toml"),
        "plan": _read_toml(knowledge_dir / "plan.toml"),
        "problems": _read_toml(knowledge_dir / "problems.toml"),
    }


def _owner(module: str, owners: list[tuple[str, str]]) -> str | None:
    best = None
    for prefix, domain in owners:
        if prefix.endswith("!"):  # exact module only (package hubs)
            if module == prefix[:-1]:
                return domain
            continue
        if module == prefix or module.startswith(prefix + "/"):
            if best is None or len(prefix) > len(best[0]):
                best = (prefix, domain)
    return best[1] if best else None


def _discovery_key(module: str) -> str:
    """Group undeclared modules by their first two path segments: app/panel/page -> app-panel."""
    return "-".join(module.split("/")[:2])


def build_knowledge(extraction: dict, declarations: dict, test_results: dict | None, idx: Index) -> dict:
    """Return the resolved knowledge graph for one snapshot. The caller builds ``idx``."""
    decl_domains = declarations["domains"]
    product = declarations.get("product", {})
    plan = declarations.get("plan", {})
    problems = declarations.get("problems", {}).get("problems", [])
    idx.plan_ids = {i["id"] for i in plan.get("items", [])} | {d["id"] for d in plan.get("decisions", [])}
    owners = [(prefix, d["domain"]["id"]) for d in decl_domains for prefix in d["domain"].get("owns", [])]
    domains, module_domain = _assign_domains(idx, decl_domains, owners)
    declared_tables = {t: d["domain"]["id"] for d in decl_domains for t in d["domain"].get("tables", [])}
    table_domain = {
        t["table"]: declared_tables.get(t["table"]) or module_domain.get(t["module"]) for t in extraction["tables"]
    }
    struct = _domain_structure(idx, extraction, domains, module_domain, table_domain)

    referenced: set[str] = set()
    capabilities = [
        _resolve_capability(idx, d["domain"]["id"], cap, test_results, referenced)
        for d in decl_domains
        for cap in d["capabilities"]
    ]
    cap_by_id = {c["id"]: c for c in capabilities}
    for c in capabilities:
        _apply_blocking(c, cap_by_id)
    capabilities.extend(_undeclared_operations(idx, domains, struct, referenced))

    rules = [_resolve_rule(idx, d["domain"]["id"], r) for d in decl_domains for r in d["rules"]]
    relationships = _relationships(
        idx, decl_domains, _structural_edges(idx, extraction, module_domain, table_domain)
    )
    flows = [_resolve_flow(idx, d["domain"]["id"], f) for d in decl_domains for f in d["flows"]]
    system = _resolve_system(idx, declarations.get("system", {}))
    glossary = [{**g, "evidence": [idx.resolve(r) for r in g.get("evidence", [])]} for g in product.get("glossary", [])]
    permissions = [
        {**p, "evidence": [idx.resolve(r) for r in p.get("evidence", [])]} for p in product.get("permissions", [])
    ]
    resolved_plan = _resolve_plan(idx, plan)
    resolved_problems = _resolve_problems(idx, problems)

    for dom in domains:
        s = struct[dom["id"]]
        dom["structure"] = {
            **s,
            "endpoints": sorted(s["endpoints"]),
            "pages": sorted(s["pages"]),
            "tables": sorted(s["tables"]),
        }
        counts: dict[str, int] = defaultdict(int)
        for c in capabilities:
            if c["domain"] == dom["id"] and not c.get("undeclared"):
                counts[c["status"]] += 1
        dom["status_counts"] = dict(counts)

    return {
        "domains": domains,
        "capabilities": capabilities,
        "rules": rules,
        "relationships": relationships,
        "flows": flows,
        "issues": _issues(
            domains, capabilities, rules, flows, system, idx, resolved_plan, resolved_problems, glossary, permissions
        ),
        "system": system,
        "status_criteria": STATUS_CRITERIA,
        "module_domain": module_domain,
        "product": {"purpose": product.get("product", {}).get("purpose", ""), "users": product.get("users", [])},
        "glossary": glossary,
        "permissions": permissions,
        "plan": resolved_plan,
        "problems": resolved_problems,
    }


def _assign_domains(idx: Index, decl_domains: list[dict], owners: list[tuple[str, str]]) -> tuple[list[dict], dict]:
    """Map every module to a declared domain, grouping unclaimed modules into discovered ones."""
    module_domain: dict[str, str] = {}
    discovered: dict[str, list[str]] = defaultdict(list)
    for mod in idx.modules:
        dom = _owner(mod, owners)
        if dom is None:
            discovered[_discovery_key(mod)].append(mod)
        else:
            module_domain[mod] = dom
    domains = [
        {
            "id": d["domain"]["id"],
            "name": d["domain"]["name"],
            "kind": d["domain"].get("kind", "core"),
            "summary": d["domain"].get("summary", ""),
            "responsibility": d["domain"].get("responsibility", ""),
            "glossary": d["domain"].get("glossary", []),
            "declared": True,
            "source": d["_source"],
        }
        for d in decl_domains
    ]
    for key, mods in sorted(discovered.items()):
        dom_id = f"discovered:{key}"
        domains.append(
            {
                "id": dom_id,
                "name": key.replace("-", " ").capitalize(),
                "kind": "discovered",
                "summary": "Detectado en el código pero sin declaración en knowledge/domains. Declararlo lo explica.",
                "responsibility": "",
                "declared": False,
                "source": None,
            }
        )
        for m in mods:
            module_domain[m] = dom_id
    return domains, module_domain


def _domain_structure(
    idx: Index, extraction: dict, domains: list[dict], module_domain: dict, table_domain: dict
) -> dict:
    struct: dict[str, dict] = {
        d["id"]: {"modules": [], "endpoints": [], "pages": [], "tables": [], "loc": 0} for d in domains
    }
    for mod, info in idx.modules.items():
        if (dom := module_domain.get(mod)) in struct:
            struct[dom]["modules"].append({"module": mod, "path": info["path"], "layer": info["layer"]})
            struct[dom]["loc"] += info["loc"]
    for ep in extraction["endpoints"]:
        if (dom := module_domain.get(ep["module"])) in struct:
            struct[dom]["endpoints"].append(f"{ep['method']} {ep['path']}")
    for p in extraction["pages"]:
        if p["kind"] == "page" and (dom := module_domain.get(p["module"])) in struct:
            struct[dom]["pages"].append(p["route"])
    for t in extraction["tables"]:
        if (dom := table_domain.get(t["table"])) in struct:
            struct[dom]["tables"].append(t["table"])
    return struct


def _structural_edges(
    idx: Index, extraction: dict, module_domain: dict, table_domain: dict
) -> dict[tuple[str, str], dict]:
    """Domain-to-domain dependencies proven by imports and foreign keys."""
    edges: dict[tuple[str, str], dict] = {}

    def add_edge(src: str | None, dst: str | None, kind: str, file: str, line: int, detail: str) -> None:
        if not src or not dst or src == dst:
            return
        e = edges.setdefault((src, dst), {"kinds": defaultdict(int), "evidence": []})
        e["kinds"][kind] += 1
        if len(e["evidence"]) < 40:
            e["evidence"].append({"kind": kind, "file": file, "line": line, "detail": detail})

    for mod, info in idx.modules.items():
        src = module_domain.get(mod)
        for imp in info["imports"]:
            tmod = imp.get("module")
            if tmod not in idx.modules:  # packages and unresolved imports
                continue
            kind = EDGE_KIND_BY_LAYER.get(idx.modules[tmod]["layer"], "uses-core")
            add_edge(src, module_domain.get(tmod), kind, info["path"], imp["line"], f"{mod} imports {tmod}")
    for t in extraction["tables"]:
        for fk in t["foreign_keys"]:
            ondelete = f" (on delete {fk['ondelete']})" if fk["ondelete"] else ""
            detail = f"{t['table']}.{fk['column']} → {fk['target']}{ondelete}"
            add_edge(
                table_domain.get(t["table"]),
                table_domain.get(fk["target_table"]),
                "references",
                t["path"],
                fk["line"],
                detail,
            )
    return edges


def _undeclared_operations(idx: Index, domains: list[dict], struct: dict, referenced: set[str]) -> list[dict]:
    """Endpoints and pages that no capability explains become visible, undeclared operations."""
    out = []
    for dom in domains:
        loose = [f"endpoint:{e}" for e in struct[dom["id"]]["endpoints"] if f"endpoint:{e}" not in referenced]
        loose += [f"page:{p}" for p in struct[dom["id"]]["pages"] if f"page:{p}" not in referenced]
        if not loose:
            continue
        out.append(
            {
                "id": f"{dom['id']}#undeclared",
                "domain": dom["id"],
                "name": "Operaciones sin declarar",
                "summary": "Endpoints y páginas presentes en el código que ninguna capacidad declarada explica todavía.",
                "group": "Sin declarar",
                "actors": [],
                "requires": [],
                "produces": [],
                "depends_on": [],
                "blocked_by": [],
                "lifecycle": "current",
                "status": "unknown",
                "status_reason": f"{len(loose)} elemento(s) existen pero ninguna capacidad los explica.",
                "evidence": [idx.resolve(r) for r in loose],
                "tests": [],
                "ladder": {"code": "complete", "unit_tests": False, "integration_tests": False, "executed": None},
                "undeclared": True,
                "plan_source": None,
            }
        )
    return out


def _resolve_rule(idx: Index, domain: str, r: dict) -> dict:
    ev = [idx.resolve(x) for x in r.get("evidence", [])]
    code_ev = [e for e in ev if e["ok"] is not None]
    resolves = bool(code_ev) and all(e["ok"] for e in code_ev)
    declared = r.get("certainty", "confirmed")
    if declared == "planned":
        certainty = "planned"
    elif declared == "confirmed" and resolves:
        certainty = "confirmed"
    elif declared == "confirmed" and code_ev:
        certainty = "stale"
    else:
        certainty = "inferred"
    return {
        "id": r["id"],
        "domain": domain,
        "title": r["title"],
        "condition": r.get("condition", ""),
        "exceptions": r.get("exceptions", ""),
        "outcome": r.get("outcome", ""),
        "capabilities": r.get("capabilities", []),
        "domains": r.get("domains", []),
        "certainty": certainty,
        "declared_certainty": declared,
        "evidence": ev,
    }


def _relationships(idx: Index, decl_domains: list[dict], edges: dict) -> list[dict]:
    """Structural edges, each with the declared explanations that match it (in either direction)."""
    relationships = [
        {
            "id": f"{src}->{dst}",
            "from": src,
            "to": dst,
            "kinds": dict(e["kinds"]),
            "weight": sum(e["kinds"].values()),
            "evidence": e["evidence"],
            "structural": True,
            "explanations": [],
        }
        for (src, dst), e in edges.items()
    ]
    rel_by_pair = {(r["from"], r["to"]): r for r in relationships}
    for d in decl_domains:
        for r in d["relationships"]:
            explanation = {
                "kind": r.get("kind", "invokes"),
                "title": r.get("title", ""),
                "why": r.get("why", ""),
                "data": r.get("data", ""),
                "operations": r.get("operations", ""),
                "failure": r.get("failure", ""),
                "mode": r.get("mode", "sync"),
                "lifecycle": r.get("lifecycle", "current"),
                "evidence": [idx.resolve(x) for x in r.get("evidence", [])],
                "source": d["_source"],
            }
            pair = (r["from"], r["to"])
            existing = rel_by_pair.get(pair) or rel_by_pair.get((r["to"], r["from"]))
            if existing:
                existing["explanations"].append({**explanation, "certainty": "confirmed"})
                continue
            planned = explanation["lifecycle"] == "planned"
            rel = {
                "id": f"{pair[0]}->{pair[1]}",
                "from": pair[0],
                "to": pair[1],
                "kinds": {},
                "weight": 0,
                "evidence": [],
                "structural": False,
                "explanations": [{**explanation, "certainty": "planned" if planned else "unconfirmed"}],
            }
            relationships.append(rel)
            rel_by_pair[pair] = rel
    return relationships


def _resolve_flow(idx: Index, domain: str, f: dict) -> dict:
    steps = []
    for i, s in enumerate(f.get("steps", [])):
        ev = [idx.resolve(x) for x in s.get("evidence", [])]
        code_ev = [e for e in ev if e["ok"] is not None]
        raw = s.get("branches", [])
        raw = raw if isinstance(raw, list) else [raw]
        branches = [
            {"when": b["when"], "outcome": b["outcome"]}
            for b in raw
            if isinstance(b, dict) and isinstance(b.get("when"), str) and isinstance(b.get("outcome"), str)
        ]
        steps.append(
            {
                "index": i,
                "domain": s.get("domain", ""),
                "title": s.get("title", ""),
                "detail": s.get("detail", ""),
                "kind": s.get("kind", "operation"),
                "mode": s.get("mode", "sync"),
                "branches": branches,
                "malformed_branches": len(raw) - len(branches),
                "evidence": ev,
                "grounded": bool(code_ev) and all(e["ok"] for e in code_ev),
            }
        )
    return {
        "id": f.get("id", "(sin id)"),
        "domain": domain,
        "name": f.get("name", ""),
        "summary": f.get("summary", ""),
        "trigger": f.get("trigger", ""),
        "capabilities": f.get("capabilities", []),
        "nature": f.get("nature", "static"),
        "steps": steps,
        "grounded_steps": sum(1 for s in steps if s["grounded"]),
    }


def _resolve_plan(idx: Index, plan: dict) -> dict:
    """Plan items and decisions with resolved sources, what blocks each item and what it waits for."""
    items = [
        {**ITEM_DEFAULTS, **i, "sources": [idx.resolve(r) for r in i.get("sources", [])]}
        for i in plan.get("items", [])
    ]
    decisions = [
        {**DECISION_DEFAULTS, **d, "sources": [idx.resolve(r) for r in d.get("sources", [])]}
        for d in plan.get("decisions", [])
    ]
    by_id = {i["id"]: i for i in items}
    open_decisions = {d["id"] for d in decisions if d["state"] == "open"}
    for i in items:
        links = i["depends_on"] + i["blocked_by"]
        i["blocking"] = [
            o["id"] for o in items if o["state"] not in {"done", "dropped"} and i["id"] in o["depends_on"] + o["blocked_by"]
        ]
        i["waiting_on"] = [r for r in links if (r in by_id and by_id[r]["state"] != "done") or r in open_decisions]
    return {"items": items, "decisions": decisions}


def _resolve_problems(idx: Index, problems: list[dict]) -> list[dict]:
    return [{**PROBLEM_DEFAULTS, **p, "evidence": [idx.resolve(r) for r in p.get("evidence", [])]} for p in problems]


def _resolve_system(idx: Index, decl: dict) -> dict:
    """Clients and infrastructure around the backend, each with resolved evidence.

    A client gets the endpoints its ``match`` rules select (by guard dependency or path
    prefix) plus those it lists explicitly. Endpoints no client claims and not declared
    ``internal`` are reported as unassigned.
    """

    def matched(rule: dict) -> list[str]:
        deps = rule.get("dependencies", [])
        paths = rule.get("paths", [])
        return [
            key
            for key, ep in idx.endpoints.items()
            if any(d.startswith(p) for d in ep["dependencies"] for p in deps)
            or any(ep["path"].startswith(p) for p in paths)
        ]

    def part(item: dict, client: bool = False) -> dict:
        out = {k: v for k, v in item.items() if k not in {"sources", "endpoints", "match"}}
        out["evidence"] = [idx.resolve(ref) for ref in item.get("sources", [])]
        declared = [idx.resolve(f"endpoint:{e}") for e in item.get("endpoints", [])]
        for e in declared:
            e["how"] = "declared"
        ruled = []
        if client:
            listed = {e["label"] for e in declared}
            for key in matched(item.get("match", {})):
                if key not in listed:
                    ruled.append({**idx.resolve(f"endpoint:{key}"), "how": "rule"})
        out["endpoints"] = declared + sorted(ruled, key=lambda e: e["label"])
        return out

    clients = [part(c, client=True) for c in decl.get("clients", [])]
    internal = [idx.resolve(f"endpoint:{e}") for e in decl.get("internal", [])]
    claimed = {e["label"] for c in clients for e in c["endpoints"]} | {e["label"] for e in internal}
    return {
        "source": decl.get("_source"),
        "backend": decl.get("backend", {}),
        "clients": clients,
        "infrastructure": [part(i) for i in decl.get("infrastructure", [])],
        "internal": internal,
        "unassigned": sorted(k for k in idx.endpoints if k not in claimed),
    }


def _issues(
    domains: list[dict],
    capabilities: list[dict],
    rules: list[dict],
    flows: list[dict],
    system: dict,
    idx: Index,
    plan: dict,
    problems: list[dict],
    glossary: list[dict],
    permissions: list[dict],
) -> list[dict]:
    issues: list[dict] = []

    def warn(subject: str, message: str, severity: str = "warning") -> None:
        issues.append({"severity": severity, "subject": subject, "message": message})

    def missing(subject: str, evidence: list[dict]) -> None:
        for e in evidence:
            if e["ok"] is False:
                warn(subject, f"Evidencia no encontrada: {e['ref']}")

    def unknown(subject: str, values: list, allowed: set, what: str) -> None:
        for v in values:
            if v not in allowed:
                warn(subject, f"{what} no existe: {v}")

    item_ids = {i["id"] for i in plan["items"]}
    decision_ids = {d["id"] for d in plan["decisions"]}
    problem_ids = {p["id"] for p in problems}
    cap_ids = {c["id"] for c in capabilities}
    domain_ids = {d["id"] for d in domains}

    for c in capabilities:
        missing(c["id"], c["evidence"])
    for r in rules:
        if r["certainty"] == "stale":
            warn(r["id"], "La evidencia de la regla ya no resuelve.")
    for f in flows:
        for s in f["steps"]:
            subject = f"{f['id']}#{s['index']}"
            missing(subject, s["evidence"])
            if s["malformed_branches"] > 0:
                warn(subject, "Rama mal formada (se espera when y outcome)")
            if s["kind"] not in FLOW_KINDS:
                warn(subject, f"Tipo de paso desconocido: {s['kind']}")
            if not s["domain"] or not s["title"]:
                warn(subject, "El paso no tiene dominio ni título")
            if s["domain"] and s["domain"] not in domain_ids:
                warn(subject, f"Dominio desconocido en el paso: {s['domain']}")
    for item in system["clients"] + system["infrastructure"]:
        missing(f"system.{item.get('id')}", item["evidence"] + item["endpoints"])
    missing("system.internal", system["internal"])
    # New code that no declaration explains: the agent or author who added it should declare it.
    for dom in domains:
        if not dom["declared"]:
            mods = ", ".join(m["module"] for m in dom["structure"]["modules"][:5])
            warn(dom["id"], f"Módulos sin dominio declarado: {mods}", "undeclared")
    for c in capabilities:
        if c.get("undeclared"):
            for e in c["evidence"]:
                warn(c["domain"], f"Ninguna capacidad cita {e['label']}", "undeclared")

    for i in plan["items"]:
        s = i["id"]
        if not i["sources"]:
            warn(s, "Sin fuente citada.")
        missing(s, i["sources"])
        if i["state"] not in ITEM_STATES:
            warn(s, f"Estado no válido: {i['state']}")
        unknown(s, i["depends_on"] + i["blocked_by"], item_ids | decision_ids | cap_ids, "Dependencia")
        unknown(s, i["domains"], domain_ids, "Dominio")
        unknown(s, i["capabilities"], cap_ids, "Capacidad")
        unknown(s, i["problems"], problem_ids, "Problema")
        if i["decision"]:
            unknown(s, [i["decision"]], decision_ids, "Decisión")

    for d in plan["decisions"]:
        s = d["id"]
        if not d["sources"]:
            warn(s, "Sin fuente citada.")
        missing(s, d["sources"])
        if d["state"] not in DECISION_STATES:
            warn(s, f"Estado no válido: {d['state']}")
        option_ids = {o.get("id") for o in d["options"]}
        if sum(1 for o in d["options"] if o.get("recommended")) > 1:
            warn(s, "Más de una opción recomendada.")
        if d["state"] == "open" and len(d["options"]) < 2:
            warn(s, "Una decisión abierta necesita al menos dos opciones.")
        if d["state"] == "decided" and d["choice"] not in option_ids:
            warn(s, "La elección no es una opción de la decisión.")
        for o in d["options"]:
            if any(not o.get(k) for k in ("how", "pros", "cons", "cost")):
                warn(s, f"La opción {o.get('id')} necesita cómo, ventajas, desventajas y costo.")
            if len(o.get("answers", [])) != len(d["cases"]):
                warn(s, f"La opción {o.get('id')} no responde a cada caso.")

    for p in problems:
        s = p["id"]
        if not p["evidence"]:
            warn(s, "Sin evidencia citada.")
        missing(s, p["evidence"])
        if p.get("type") not in PROBLEM_TYPES:
            warn(s, f"Tipo no válido: {p.get('type')}")
        if p.get("severity") not in PROBLEM_SEVERITIES:
            warn(s, f"Severidad no válida: {p.get('severity')}")
        if p.get("certainty") not in PROBLEM_CERTAINTIES:
            warn(s, f"Certeza no válida: {p.get('certainty')}")
        if p["state"] not in PROBLEM_STATES:
            warn(s, f"Estado no válido: {p['state']}")
        if p["decision"]:
            unknown(s, [p["decision"]], decision_ids, "Decisión")
        unknown(s, p["plan"], item_ids, "Elemento del plan")
        unknown(s, p["domains"], domain_ids, "Dominio")
        unknown(s, p["capabilities"], cap_ids, "Capacidad")
        if p.get("certainty") == "verified" and not p["verified_how"]:
            warn(s, "Una certeza verificada necesita cómo se verificó.")
        if p["state"] == "resolved":
            if not p["resolved_commit"] or not idx.resolve(f"commit:{p['resolved_commit']}")["ok"]:
                warn(s, "Resuelto sin un commit que exista.")
            if not p["resolved_check"]:
                warn(s, "Resuelto sin comprobación.")
        if p["state"] == "discarded" and not p["state_reason"]:
            warn(s, "Descartado sin motivo.")

    for g in glossary:
        missing(f"glosario {g['term']}", g["evidence"])
    for pe in permissions:
        missing(pe["id"], pe["evidence"])
        if pe.get("enforced") not in ENFORCEMENT:
            warn(pe["id"], f"Aplicación no válida: {pe.get('enforced')}")
    return issues


def _resolve_capability(
    idx: Index, dom_id: str, cap: dict, test_results: dict | None, referenced: set[str]
) -> dict:
    evidence = [idx.resolve(x) for x in cap.get("evidence", [])]
    code_ev = [e for e in evidence if e["kind"] in CODE_KINDS]
    for e in evidence:
        if e["ok"] and e["kind"] == "endpoint":
            referenced.add(f"endpoint:{e['label']}")
        if e["ok"] and e["kind"] == "page":
            referenced.add(e["ref"])

    # Tests: explicit refs plus tests that call this capability's endpoints or import its modules.
    tests: dict[str, dict] = {}
    for ref in cap.get("tests", []):
        r = idx.resolve(ref if ref.startswith("test:") else f"test:{ref}")
        path = r["ref"].split(":", 1)[1].split("::")[0]
        t = idx.tests.get(path)
        tests[path] = {"path": path, "layer": t["layer"] if t else None, "ok": bool(r["ok"]), "how": "declared"}
    for e in evidence:
        if e["kind"] == "endpoint" and e["ok"]:
            path = e["label"].split(" ", 1)[1]
            for tp in idx.tests_for_url(path):
                tests.setdefault(tp, {"path": tp, "layer": idx.tests[tp]["layer"], "ok": True, "how": "calls endpoint"})
        if e["kind"] in {"symbol", "file"} and e["ok"]:
            module = posixpath.splitext(e["file"])[0]
            for t in idx.x["tests"]:
                if t["layer"] == "unit" and module in t["imports"]:
                    tests.setdefault(
                        t["path"], {"path": t["path"], "layer": "unit", "ok": True, "how": "imports module"}
                    )
    test_list = sorted(tests.values(), key=lambda t: (t["layer"] != "integration", t["path"]))
    integ = [t for t in test_list if t["ok"] and t["layer"] in INTEGRATION_LAYERS]
    unit = [t for t in test_list if t["ok"] and t["layer"] == "unit"]

    executed = None
    if test_results is not None:
        res = [test_results.get(t["path"]) for t in integ]
        res = [r for r in res if r]
        if res:
            executed = {
                "passed": sum(r["passed"] for r in res),
                "failed": sum(r["failed"] for r in res),
                "skipped": sum(r["skipped"] for r in res),
                "source": test_results.get("__source__"),
            }
        for t in test_list:
            r = test_results.get(t["path"])
            if r:
                t["result"] = "failed" if r["failed"] else ("passed" if r["passed"] else "skipped")

    lifecycle = cap.get("lifecycle", "current")
    resolved = [e for e in code_ev if e["ok"]]
    if not code_ev:
        code = "none"
    elif len(resolved) == len(code_ev):
        code = "complete"
    elif resolved:
        code = "partial"
    else:
        code = "missing"

    status, reason = _capability_status(cap, lifecycle, code, len(resolved), len(code_ev), integ, unit, executed)

    return {
        "id": cap["id"],
        "domain": dom_id,
        "name": cap["name"],
        "summary": cap.get("summary", ""),
        "group": cap.get("group", "General"),
        "actors": cap.get("actors", []),
        "requires": cap.get("requires", []),
        "produces": cap.get("produces", []),
        "depends_on": cap.get("depends_on", []),
        "blocked_by": cap.get("blocked_by", []),
        "completion": cap.get("completion", []),
        "sources": [idx.resolve(x) for x in cap.get("sources", [])],
        "lifecycle": lifecycle,
        "plan_source": cap.get("plan_source"),
        "status": status,
        "status_reason": reason,
        "evidence": evidence,
        "tests": test_list,
        "ladder": {
            "code": code,
            "unit_tests": bool(unit),
            "integration_tests": bool(integ),
            "executed": executed,
        },
    }


def _capability_status(
    cap: dict, lifecycle: str, code: str, resolved: int, total: int, integ: list, unit: list, executed: dict | None
) -> tuple[str, str]:
    """Derive status and its human reason from the evidence ladder (criteria in STATUS_CRITERIA)."""
    reason = ""
    if lifecycle == "deprecated":
        return "deprecated", cap.get("replaced_by", "Declarada obsoleta.")
    if lifecycle == "in_progress" and code != "complete":
        return "in_progress", f"Trabajo declarado en curso ({cap.get('plan_source', 'sin fuente')})."
    if code == "complete":
        if lifecycle == "planned":
            reason = "Declarada como planeada, pero toda su evidencia de código ya existe. "
        gaps = cap.get("completion", [])
        if gaps and lifecycle == "current":
            return (
                "implemented",
                reason + f"Declara {len(gaps)} hueco(s) pendiente(s); no se considera verificada aunque tenga pruebas.",
            )
        if integ and executed and executed["failed"] == 0 and executed["passed"] > 0:
            return "verified", reason + (
                f"{len(integ)} archivo(s) de pruebas de integración la cubren; "
                f"{executed['passed']} pruebas pasaron y ninguna falló."
            )
        if integ and executed and executed["failed"]:
            return (
                "implemented",
                reason + f"Hay pruebas de integración, pero {executed['failed']} fallaron en la ejecución registrada.",
            )
        if integ:
            return "implemented", reason + (
                f"{len(integ)} archivo(s) de pruebas de integración la cubren, "
                "pero ninguna ejecución registrada las muestra pasando."
            )
        return "implemented", reason + "El código existe; ninguna prueba de integración la cubre" + (
            " (solo unitarias)." if unit else "."
        )
    if code == "partial":
        return "in_progress", f"Existen {resolved} de {total} piezas de evidencia de código."
    if lifecycle == "planned":
        if cap.get("plan_source"):
            return "planned", f"Planeada en {cap['plan_source']}; aún sin código."
        return "unknown", "Declarada como planeada sin fuente; Atlas no inventa roadmaps."
    if code == "missing":
        return "unknown", "Declarada como actual, pero ninguna de sus evidencias de código existe."
    return "unknown", "Sin evidencia de código."


def _apply_blocking(cap: dict, cap_by_id: dict) -> None:
    if cap["status"] not in {"planned", "in_progress", "unknown"}:
        return
    blockers = []
    for dep in cap["blocked_by"] + cap["depends_on"]:
        other = cap_by_id.get(dep)
        if other and other["status"] not in {"implemented", "verified"}:
            blockers.append(dep)
    if blockers and cap["blocked_by"]:
        cap["status"] = "blocked"
        cap["status_reason"] = "Espera a: " + ", ".join(blockers) + ". " + cap["status_reason"]
    cap["blocking"] = blockers
