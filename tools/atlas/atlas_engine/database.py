"""The database perspective: schema read from the SQL files + ``knowledge/database.toml``."""

from __future__ import annotations

import tomllib
from pathlib import Path

from .dbaccess import endpoint_access
from .knowledge import Index

DECL_DEFAULTS = {
    "owners": {},
    "zones": [],
    "tables": {},
    "columns": {},
    "types": {},
    "roles": {},
    "functions": {},
    "links": {},
    "tours": [],
}


def link_id(table: str, fk: dict) -> str:
    return f"{table}.{','.join(fk['columns'])}>{fk['target_table']}"


def build_database(idx: Index, root: Path, knowledge_dir: Path) -> tuple[dict, list[dict]]:
    decl = {**DECL_DEFAULTS}
    path = knowledge_dir / "database.toml"
    if path.exists():
        with path.open("rb") as fh:
            decl.update(tomllib.load(fh))
    issues: list[dict] = []

    def issue(subject: str, message: str, severity: str = "warning") -> None:
        issues.append({"severity": severity, "subject": f"database:{subject}", "message": message})

    zones = {z["id"] for z in decl["zones"]}
    declared = decl["tables"]
    tables, links = [], []
    for name in sorted(set(declared) - set(idx.tables)):
        issue(name, "declared in database.toml but no migration creates it")
    for t in idx.x["tables"]:
        name = t["table"]
        d = declared.get(name)
        if not d:
            issue(name, "table without an entry in database.toml", "undeclared")
            continue
        if d["zone"] not in zones:
            issue(name, f"unknown zone {d['zone']}")
        columns = {c["name"] for c in t["columns"]}
        for c in sorted(columns - set(decl["columns"])):
            issue(f"{name}.{c}", "column without an explanation in [columns]", "undeclared")
        for row in d["rows"]:
            for c in sorted(set(row) - columns):
                issue(f"{name}.{c}", "example uses a column that does not exist")
        for g in t["triggers"]:
            if g["function"] not in decl["functions"]:
                issue(f"{name}.{g['name']}", f"trigger function {g['function']} without an explanation", "undeclared")
        tables.append(
            {
                "name": name,
                "kind": t["kind"],
                "zone": d["zone"],
                "at": d["at"],
                "title": d["title"],
                "purpose": d["purpose"],
                "rows": d["rows"],
                **{k: t[k] for k in ("pk", "uniques", "checks", "indexes", "rls", "policies", "triggers", "grants", "changes")},
                "columns": [{k: c[k] for k in ("name", "type", "nullable", "default", "origin")} for c in t["columns"]],
            }
        )
        for fk in t["foreign_keys"]:
            links.append(
                {
                    "id": link_id(name, fk),
                    "kind": "fk",
                    "from": name,
                    "to": fk["target_table"],
                    "columns": fk["columns"],
                    "target_columns": fk["target_columns"],
                    "on_delete": fk["ondelete"],
                    "origin": f"{t['path']}:{fk['line']}",
                }
            )
            # Examples must be coherent: every key in an example points to a row that is also an example.
            for row in d["rows"]:
                values = [row.get(c) for c in fk["columns"]]
                target_rows = declared.get(fk["target_table"], {}).get("rows", [])
                if None not in values and not any(
                    values == [r.get(c) for c in fk["target_columns"]] for r in target_rows
                ):
                    issue(name, f"example {values} has no matching row in {fk['target_table']}")
        for target in t["reads"]:
            links.append({"id": f"{name}>{target}", "kind": "reads", "from": name, "to": target, "origin": t["changes"][0]})
    for link in links:
        if link["id"] in decl["links"]:
            link["meaning"] = decl["links"][link["id"]]
        else:
            issue(link["id"], "link without an entry in [links]", "undeclared")
    for stale in sorted(set(decl["links"]) - {x["id"] for x in links}):
        issue(stale, "declared link does not exist")
    for tour in decl["tours"]:
        for step in tour["steps"]:
            for name in step["tables"]:
                if name not in idx.tables:
                    issue(f"tour {tour['id']}", f"unknown table {name}")

    proposed = _proposed(knowledge_dir, set(idx.tables), {x["id"] for x in links}, issue)
    endpoints = [
        {
            "id": f"{ep['method']} {ep['path']}",
            "summary": ep["summary"],
            "origin": f"{ep['file']}:{ep['line']}",
            "tables": endpoint_access(idx, ep),
        }
        for ep in idx.x["endpoints"]
    ]
    sql_functions = [
        {
            "name": f["name"],
            "origin": f["origin"],
            "language": f["language"],
            "definer": f["definer"],
            "trigger": f["trigger"],
            "reads": f["reads"],
            "writes": f["writes"],
        }
        for f in idx.x["functions"]
    ]
    return {
        **{k: decl[k] for k in ("owners", "zones", "columns", "types", "roles", "functions", "tours")},
        "proposed": proposed,
        "tables": tables,
        "sql_functions": sql_functions,
        "links": links,
        "endpoints": endpoints,
    }, issues


def _proposed(knowledge_dir: Path, existing: set[str], link_ids: set[str], issue) -> dict:
    """Options still to be decided: they may only refer to tables and links that exist or that they create."""
    path = knowledge_dir / "proposed.toml"
    if not path.exists():
        return {"decisions": [], "zones": [], "owners": {}, "roadmap": []}
    with path.open("rb") as fh:
        decl = tomllib.load(fh)
    decisions = {d["id"]: d for d in decl.get("decisions", [])}
    for d in decisions.values():
        base = decisions.get(d.get("base", ""))
        if "base" in d and not (base and base.get("decided")):
            issue(d["id"], f"base {d['base']} is not a decided decision")
        if d.get("decided") and len(d["options"]) != 1:
            issue(d["id"], "a decided decision keeps only the chosen option")
        agreed = {t["name"] for t in base["options"][0].get("tables", [])} if base else set()
        for o in d["options"]:
            subject = f"{d['id']}{o['id']}"
            new = {t["name"] for t in o.get("tables", [])}
            known = existing | agreed | new
            used = set(o.get("changes", {})) | {x[k] for x in o.get("links", []) for k in ("from", "to")}
            for step in o["steps"]:
                used |= {*step["tables"], *step.get("notes", {}), *(r["table"] for r in step.get("rows", []))}
                for name in sorted(set(step.get("notes", {})) - set(step["tables"])):
                    issue(subject, f"note on {name}, which the step does not light up")
            for name in sorted(used - known):
                issue(subject, f"unknown table {name}")
            for name in sorted(new & (existing | agreed)):
                issue(subject, f"{name} is declared as new but already exists")
            for link in sorted(set(o.get("trigger_links", [])) - link_ids):
                issue(subject, f"unknown link {link}")
            for t in o.get("tables", []):
                extra = {c for r in t["rows"] for c in r} - {c[0] for c in t["columns"]}
                if extra:
                    issue(f"{subject}.{t['name']}", f"example uses undeclared columns {sorted(extra)}")
            if len(o["steps"]) != len(d["situations"]):
                issue(subject, "every option must answer every situation")
    return {"decisions": decl.get("decisions", []), "zones": decl.get("zones", []), "owners": decl.get("owners", {}), "roadmap": decl.get("roadmap", [])}
