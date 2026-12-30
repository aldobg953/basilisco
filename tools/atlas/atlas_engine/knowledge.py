"""Reconcile human declarations with extracted structure.

Declarations (``knowledge/domains/*.toml``) describe meaning: responsibilities,
capabilities, rules, relationships and flows. They never verify themselves:
every claim is checked against the extracted index and its status is derived
from what the evidence actually shows.
"""

from __future__ import annotations

import re
import tomllib
from collections import defaultdict
from pathlib import Path

# Structural kinds, by the layer of the imported module.
EDGE_KIND_BY_LAYER = {
    "service": "invokes",
    "repository": "accesses-data",
    "model": "uses-model",
    "schema": "shares-contract",
    "api": "uses-dependency",
    "core": "uses-core",
    "admin": "uses-core",
    "middleware": "uses-core",
}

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


def module_layer(module: str) -> str:
    parts = module.split(".")
    if len(parts) < 3 or parts[1] == "core":
        return "core"
    if parts[1] in {"api_admin", "api_public"}:
        return "api"
    return {"models": "model", "schemas": "schema", "ops": "core", "cli": "admin", "errors": "core"}.get(parts[-1], "service")


def path_template_regex(path: str) -> re.Pattern:
    """Turn ``/api/v1/visits/{visit_public_id}/review`` into a regex for test URLs."""
    escaped = re.escape(path.rstrip("/"))
    pattern = re.sub(r"\\\{[^}]*\\\}", r"[^/]+", escaped)
    return re.compile(f"^{pattern}/?$")


class Index:
    """Lookup structure over an extraction, used to resolve evidence refs."""

    def __init__(self, extraction: dict) -> None:
        self.x = extraction
        self.modules = extraction["modules"]
        self.endpoints = {f"{e['method']} {e['path']}": e for e in extraction["endpoints"]}
        self.tables = {t["table"]: t for t in extraction["tables"]}
        self.tests = {t["path"]: t for t in extraction["tests"]}
        self.docs = {d["path"]: d for d in extraction["docs"]}
        self.pages = {p["route"]: p for p in extraction.get("pages", [])}
        self.files = (
            {m["path"] for m in self.modules.values()}
            | set(self.tests)
            | set(self.docs)
            | {p["file"] for p in extraction.get("pages", [])}
        )
        self._ep_patterns = [(path_template_regex(e["path"]), e) for e in extraction["endpoints"]]

    # -- symbols ---------------------------------------------------------
    def canonical(self, dotted: str, depth: int = 0) -> tuple[str, str] | None:
        """Resolve ``a.b.c.Name.attr`` to (module, qualname), following re-exports."""
        if depth > 6:
            return None
        parts = dotted.split(".")
        for i in range(len(parts), 0, -1):
            mod = ".".join(parts[:i])
            if mod in self.modules:
                rest = parts[i:]
                if not rest:
                    return (mod, "")
                syms = self.modules[mod]["symbols"]
                # longest symbol prefix that exists
                for j in range(len(rest), 0, -1):
                    cand = ".".join(rest[:j])
                    if cand in syms:
                        return (mod, cand)
                for imp in self.modules[mod]["imports"]:
                    if imp["symbol"] == rest[0]:
                        return self.canonical(".".join([imp["module"], imp["symbol"], *rest[1:]]), depth + 1)
                return None
        return None

    def symbol(self, module: str, qual: str) -> dict | None:
        found = self.canonical(f"{module}.{qual}" if qual else module)
        if not found:
            return None
        mod, q = found
        m = self.modules[mod]
        if not q:
            return {"module": mod, "qual": "", "file": m["path"], "line": 1, "doc": m["doc"]}
        s = m["symbols"][q]
        return {"module": mod, "qual": q, "file": m["path"], "line": s["line"], "end": s.get("end"), "doc": s["doc"]}

    def tests_for_url(self, path: str) -> list[str]:
        rx = path_template_regex(path)
        return [t["path"] for t in self.x["tests"] if any(rx.match(u.split("?")[0]) for u in t["urls"])]

    def endpoint_for_url(self, url: str) -> dict | None:
        for rx, ep in self._ep_patterns:
            if rx.match(url):
                return ep
        return None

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
                out.update(ok=True, file=ep["file"], line=ep["line"], label=f"{ep['method']} {ep['path']}")
                out["summary"] = ep["summary"]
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
                out.update(ok=True, file=sym["file"], line=sym["line"], label=f"{sym['module']}:{sym['qual']}")
                out["summary"] = sym["doc"]
        elif kind == "table":
            t = self.tables.get(value)
            if t:
                out.update(ok=True, file=t["path"], line=t["line"], label=f"table {value}")
                out["summary"] = t["doc"]
        elif kind == "page":
            p = self.pages.get(value)
            if p:
                out.update(ok=True, file=p["file"], line=1, label=f"página {value}")
        elif kind == "test":
            path, _, name = value.partition("::")
            t = self.tests.get(path)
            if t and (not name or any(x["name"] == name or x["name"].endswith("." + name) for x in t["tests"])):
                line = next((x["line"] for x in t["tests"] if name and x["name"].endswith(name)), 1)
                out.update(ok=True, file=path, line=line, layer=t["layer"])
        elif kind == "file":
            path, _, line = value.partition(":")
            if path in self.files or path.startswith("tests/") and path in self.tests:
                out.update(ok=True, file=path, line=int(line) if line.isdigit() else None)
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
        elif kind in {"pr", "issue", "decision"}:
            # External or human sources: recorded, never counted as code evidence.
            out.update(ok=None, label=value)
        return out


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
    return {"domains": domains, "system": system}


def _owner(module: str, owners: list[tuple[str, str]]) -> str | None:
    best = None
    for prefix, domain in owners:
        if prefix.endswith("!"):  # exact module only (package hubs)
            if module == prefix[:-1]:
                return domain
            continue
        if module == prefix or module.startswith(prefix + "."):
            if best is None or len(prefix) > len(best[0]):
                best = (prefix, domain)
    return best[1] if best else None


_SUFFIXES = ("_service", "_repository", "_model", "_schema", "_router", "_services", "_models")


def _discovery_key(module: str) -> str:
    """Group undeclared modules by business name: app.services.rewards.x and app.api.v1.rewards_router -> rewards."""
    parts = module.split(".")[1:]
    name = parts[0] if parts else module.split(".")[-1]
    for suf in _SUFFIXES:
        if name.endswith(suf):
            name = name[: -len(suf)]
    return name


def build_knowledge(extraction: dict, declarations: dict, test_results: dict | None = None) -> dict:
    """Return the resolved knowledge graph for one snapshot."""
    idx = Index(extraction)
    decl_domains = declarations["domains"]
    owners = [(prefix, d["domain"]["id"]) for d in decl_domains for prefix in d["domain"].get("owns", [])]
    domains, module_domain = _assign_domains(idx, decl_domains, owners)
    declared_tables = {t: d["domain"]["id"] for d in decl_domains for t in d["domain"].get("tables", [])}
    table_domain = {t["table"]: declared_tables.get(t["table"]) or module_domain.get(t["module"]) for t in extraction["tables"]}
    struct = _domain_structure(idx, extraction, domains, module_domain, table_domain)

    referenced_endpoints: set[str] = set()
    capabilities = [
        _resolve_capability(idx, d["domain"]["id"], cap, test_results, referenced_endpoints)
        for d in decl_domains
        for cap in d["capabilities"]
    ]
    cap_by_id = {c["id"]: c for c in capabilities}
    for c in capabilities:
        _apply_blocking(c, cap_by_id)
    capabilities.extend(_undeclared_operations(idx, domains, struct, referenced_endpoints))

    rules = [_resolve_rule(idx, d["domain"]["id"], r) for d in decl_domains for r in d["rules"]]
    relationships = _relationships(
        idx, decl_domains, _structural_edges(idx, extraction, module_domain, table_domain, owners)
    )
    flows = [_resolve_flow(idx, d["domain"]["id"], f) for d in decl_domains for f in d["flows"]]
    system = _resolve_system(idx, declarations.get("system", {}))

    for dom in domains:
        s = struct[dom["id"]]
        dom["structure"] = {**s, "endpoints": sorted(s["endpoints"]), "tables": sorted(s["tables"])}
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
        "issues": _issues(domains, capabilities, rules, flows, system),
        "system": system,
        "status_criteria": STATUS_CRITERIA,
        "module_domain": module_domain,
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
                "name": key.replace("_", " ").title(),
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
        d["id"]: {"modules": [], "endpoints": [], "tables": [], "workers": [], "loc": 0} for d in domains
    }
    for mod, info in idx.modules.items():
        if (dom := module_domain.get(mod)) in struct:
            struct[dom]["modules"].append({"module": mod, "path": info["path"], "layer": module_layer(mod)})
            struct[dom]["loc"] += info["loc"]
    for ep in extraction["endpoints"]:
        if (dom := module_domain.get(ep["module"])) in struct:
            struct[dom]["endpoints"].append(f"{ep['method']} {ep['path']}")
    for t in extraction["tables"]:
        if (dom := table_domain.get(t["table"])) in struct:
            struct[dom]["tables"].append(t["table"])
    for w in extraction["worker_tasks"]:
        if (dom := module_domain.get(w["module"])) in struct:
            struct[dom]["workers"].append(f"{w['module']}:{w['function']}")
    return struct


def _structural_edges(
    idx: Index, extraction: dict, module_domain: dict, table_domain: dict, owners: list[tuple[str, str]]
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
            found = idx.canonical(imp["module"] + (f".{imp['symbol']}" if imp["symbol"] else ""))
            tmod = found[0] if found else imp["module"]
            qual = f":{found[1]}" if found and found[1] else ""
            kind = EDGE_KIND_BY_LAYER.get(module_layer(tmod), "uses-core")
            dst = module_domain.get(tmod) or _owner(tmod, owners)
            add_edge(src, dst, kind, info["path"], imp["line"], f"{mod} imports {tmod}{qual}")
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
    """Endpoints that no capability explains become visible, undeclared operations."""
    out = []
    for dom in domains:
        loose = [e for e in struct[dom["id"]]["endpoints"] if e not in referenced]
        if not loose:
            continue
        out.append(
            {
                "id": f"{dom['id']}#undeclared",
                "domain": dom["id"],
                "name": "Operaciones sin declarar",
                "summary": "Endpoints presentes en el código que ninguna capacidad declarada explica todavía.",
                "group": "Sin declarar",
                "actors": [],
                "requires": [],
                "produces": [],
                "depends_on": [],
                "blocked_by": [],
                "lifecycle": "current",
                "status": "unknown",
                "status_reason": f"{len(loose)} endpoint(s) existen pero ninguna capacidad los explica.",
                "evidence": [idx.resolve(f"endpoint:{e}") for e in loose],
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
        steps.append(
            {
                "index": i,
                "domain": s["domain"],
                "title": s["title"],
                "detail": s.get("detail", ""),
                "kind": s.get("kind", "operation"),
                "mode": s.get("mode", "sync"),
                "branches": s.get("branches", []),
                "evidence": ev,
                "grounded": bool(code_ev) and all(e["ok"] for e in code_ev),
            }
        )
    return {
        "id": f["id"],
        "domain": domain,
        "name": f["name"],
        "summary": f.get("summary", ""),
        "trigger": f.get("trigger", ""),
        "capabilities": f.get("capabilities", []),
        "nature": f.get("nature", "static"),
        "steps": steps,
        "grounded_steps": sum(1 for s in steps if s["grounded"]),
    }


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
    domains: list[dict], capabilities: list[dict], rules: list[dict], flows: list[dict], system: dict
) -> list[dict]:
    issues = []

    def missing(subject: str, evidence: list[dict]) -> None:
        for e in evidence:
            if e["ok"] is False:
                issues.append({"severity": "warning", "subject": subject, "message": f"Evidence not found: {e['ref']}"})

    for c in capabilities:
        missing(c["id"], c["evidence"])
    for r in rules:
        if r["certainty"] == "stale":
            issues.append({"severity": "warning", "subject": r["id"], "message": "Rule evidence no longer resolves."})
    for f in flows:
        for s in f["steps"]:
            missing(f"{f['id']}#{s['index']}", s["evidence"])
    for item in system["clients"] + system["infrastructure"]:
        missing(f"system.{item.get('id')}", item["evidence"] + item["endpoints"])
    missing("system.internal", system["internal"])
    # New code that no declaration explains: the agent or author who added it should declare it.
    for dom in domains:
        if not dom["declared"]:
            mods = ", ".join(m["module"] for m in dom["structure"]["modules"][:5])
            issues.append(
                {"severity": "undeclared", "subject": dom["id"], "message": f"Modules owned by no domain: {mods}"}
            )
    for c in capabilities:
        if c.get("undeclared"):
            for e in c["evidence"]:
                issues.append(
                    {"severity": "undeclared", "subject": c["domain"], "message": f"No capability cites {e['label']}"}
                )
    return issues


def _resolve_capability(
    idx: Index, dom_id: str, cap: dict, test_results: dict | None, referenced_endpoints: set[str]
) -> dict:
    evidence = [idx.resolve(x) for x in cap.get("evidence", [])]
    code_ev = [e for e in evidence if e["kind"] in {"endpoint", "symbol", "table", "file"}]
    for e in evidence:
        if e["kind"] == "endpoint" and e["ok"]:
            referenced_endpoints.add(e["label"])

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
        if e["kind"] == "symbol" and e["ok"]:
            module = e["label"].split(":")[0]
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
