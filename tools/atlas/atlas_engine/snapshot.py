"""Snapshots, git history, test results, iteration records and diffs."""

from __future__ import annotations

import hashlib
import json
import os
import subprocess
import tarfile
import tempfile
import tomllib
import xml.etree.ElementTree as ET
from datetime import UTC, datetime
from pathlib import Path

from . import trace
from .config import ATLAS_DIR, CFG, REPO_ROOT
from .database import build_database
from .extract import extract
from .knowledge import Index, build_knowledge, load_declarations

SCHEMA_VERSION = 6
KNOWLEDGE_DIR = ATLAS_DIR / "knowledge"
DATA_DIR = ATLAS_DIR / "data"
SNAP_DIR = DATA_DIR / "snapshots"
RESULTS_DIR = DATA_DIR / "test-results"


def git(*args: str, cwd: Path = REPO_ROOT) -> str:
    return subprocess.run(["git", *args], cwd=cwd, check=True, capture_output=True, text=True).stdout.strip()


def git_ok(*args: str) -> bool:
    return subprocess.run(["git", *args], cwd=REPO_ROOT, capture_output=True).returncode == 0


def integration_ref() -> str:
    for ref in (os.environ.get("ATLAS_REF"), *CFG.refs):
        if ref and git_ok("rev-parse", "--verify", "--quiet", ref):
            return ref
    return "HEAD"


def commit_meta(sha: str) -> dict:
    fmt = "%H%x1f%h%x1f%cI%x1f%an%x1f%s"
    full, short, date, author, subject = git("show", "-s", f"--format={fmt}", sha).split("\x1f")
    return {"sha": full, "short": short, "date": date, "author": author, "subject": subject}


def repo_url() -> str | None:
    """HTTPS URL of origin, used by the UI to link evidence to the exact revision."""
    try:
        url = git("remote", "get-url", "origin")
    except subprocess.CalledProcessError:
        return None
    if url.startswith("git@"):
        host, _, path = url[4:].partition(":")
        url = f"https://{host}/{path}"
    return url.removesuffix(".git")


def knowledge_hash() -> str:
    h = hashlib.sha1()
    for path in sorted(KNOWLEDGE_DIR.rglob("*.toml")):
        h.update(path.relative_to(KNOWLEDGE_DIR).as_posix().encode())
        h.update(path.read_bytes())
    h.update((ATLAS_DIR / "atlas.toml").read_bytes())
    return h.hexdigest()[:12]


# -- test results ---------------------------------------------------------------
def ingest_junit(xml_paths: list[Path], sha: str, note: str = "") -> Path:
    """Store per-file pass, fail and skip counts from Node test reporter reports (JUnit format)."""
    files: dict[str, dict] = {}
    for xml_path in xml_paths:
        for case in ET.parse(xml_path).iter("testcase"):
            file = case.get("file")
            if not file:
                continue
            path = Path(file)
            if path.is_absolute() and path.is_relative_to(REPO_ROOT):
                file = path.relative_to(REPO_ROOT).as_posix()
            r = files.setdefault(file, {"passed": 0, "failed": 0, "skipped": 0})
            if case.find("failure") is not None or case.find("error") is not None:
                r["failed"] += 1
            elif case.find("skipped") is not None:
                r["skipped"] += 1
            else:
                r["passed"] += 1
    RESULTS_DIR.mkdir(parents=True, exist_ok=True)
    out = RESULTS_DIR / f"{sha}.json"
    payload = {
        "__source__": {
            "sha": sha,
            "files": [str(p) for p in xml_paths],
            "recorded_at": datetime.now(UTC).isoformat(timespec="seconds"),
            "note": note,
            "totals": {k: sum(f[k] for f in files.values()) for k in ("passed", "failed", "skipped")},
        },
        **files,
    }
    out.write_text(json.dumps(payload, indent=1))
    return out


def load_test_results(sha: str) -> dict | None:
    path = RESULTS_DIR / f"{sha}.json"
    if path.exists():
        return json.loads(path.read_text())
    return None


# -- iterations -------------------------------------------------------------------
def load_iterations(knowledge: dict | None, integration: str) -> list[dict]:
    """Load agent iteration records and contrast their claims with the knowledge graph."""
    records = []
    caps = {c["id"]: c for c in (knowledge or {}).get("capabilities", [])}
    domains = {d["id"] for d in (knowledge or {}).get("domains", [])}
    for path in sorted((KNOWLEDGE_DIR / "iterations").glob("*.toml")):
        with path.open("rb") as fh:
            rec = tomllib.load(fh)
        checks = []
        commits = []
        for c in rec.get("commits", []):
            exists = git_ok("cat-file", "-e", f"{c}^{{commit}}")
            merged = exists and git_ok("merge-base", "--is-ancestor", c, integration)
            commits.append({"sha": c, "exists": exists, "integrated": merged})
        for d in rec.get("domains", []):
            checks.append({"claim": f"dominio {d}", "ok": d in domains})
        for c in rec.get("capabilities", []):
            cap = caps.get(c.get("id"))
            ok = cap is not None
            note = f"estado actual {cap['status']}" if cap else "capacidad no encontrada en el conocimiento"
            checks.append({"claim": f"capacidad {c.get('id')} ({c.get('change', 'changed')})", "ok": ok, "note": note})
        if commits and all(c["integrated"] for c in commits):
            state = "integrated"
        elif commits and any(c["exists"] for c in commits):
            state = "provisional"
        else:
            state = "declared"
        records.append(
            {
                **rec,
                "file": path.relative_to(ATLAS_DIR).as_posix(),
                "commit_checks": commits,
                "claim_checks": checks,
                "state": state,
            }
        )
    return records


def iteration_issues(knowledge: dict) -> list[dict]:
    """Unreadable iteration records and claims about things that do not exist."""
    try:
        records = load_iterations(knowledge, integration_ref())
    except tomllib.TOMLDecodeError as exc:
        return [{"severity": "warning", "subject": "iterations", "message": f"Registro de iteración ilegible: {exc}"}]
    return [
        {"severity": "warning", "subject": r["file"], "message": f"No existe: {c['claim']}"}
        for r in records
        for c in r["claim_checks"]
        if not c["ok"]
    ]


# -- build ----------------------------------------------------------------------------
def _module_graph(modules: dict) -> list[dict]:
    """Modules with their file, layer and the resolved modules they import."""
    return [
        {
            "module": name,
            "path": m["path"],
            "doc": m["doc"],
            "loc": m["loc"],
            "layer": m["layer"],
            "imports": sorted({imp["module"] for imp in m["imports"] if imp["module"]}),
        }
        for name, m in modules.items()
    ]


def _slim_extraction(x: dict) -> dict:
    return {
        "endpoints": [
            {
                k: e[k]
                for k in (
                    "method",
                    "path",
                    "module",
                    "function",
                    "file",
                    "line",
                    "summary",
                    "dependencies",
                    "validates",
                    "services",
                    "max_duration",
                    "calls",
                    "trace",
                    "status_code",
                )
            }
            for e in x["endpoints"]
        ],
        "service_names": CFG.service_names,
        "pages": x["pages"],
        "tables": [
            {
                "table": t["table"],
                "class": t["class"],
                "module": t["module"],
                "path": t["path"],
                "line": t["line"],
                "doc": t["doc"],
                "kind": t["kind"],
                "columns": [c["name"] for c in t["columns"]],
                "foreign_keys": t["foreign_keys"],
                "indexes": t["indexes"],
            }
            for t in x["tables"]
        ],
        "functions": [
            {k: f[k] for k in ("name", "origin", "language", "definer", "trigger", "reads", "writes")}
            for f in x["functions"]
        ],
        "tests": [
            {"path": t["path"], "layer": t["layer"], "count": len(t["tests"]), "urls": t["urls"]} for t in x["tests"]
        ],
        "modules": _module_graph(x["modules"]),
        "env": x["env"],
        "storage": x["storage"],
        "schemas": x["schemas"],
        "markers": x["markers"],
        "warnings": x["warnings"],
        "totals": {
            "modules": len(x["modules"]),
            "endpoints": len(x["endpoints"]),
            "pages": sum(p["kind"] == "page" for p in x["pages"]),
            "components": sum(s["kind"] == "component" for m in x["modules"].values() for s in m["symbols"].values()),
            "schemas": len(x["schemas"]),
            "env": len(x["env"]),
            "storage": len(x["storage"]),
            "tables": sum(t["kind"] == "table" for t in x["tables"]),
            "views": sum(t["kind"] == "view" for t in x["tables"]),
            "functions": len(x["functions"]),
            "triggers": sum(len(t["triggers"]) for t in x["tables"]),
            "indexes": sum(len(t["indexes"]) for t in x["tables"]),
            "warnings": len(x["warnings"]),
            "test_files": len(x["tests"]),
            "test_functions": sum(len(t["tests"]) for t in x["tests"]),
            "loc": sum(m["loc"] for m in x["modules"].values()),
        },
    }


def build_from_tree(root: Path, meta: dict, test_results: dict | None) -> dict:
    x = extract(root)
    idx = Index(x, root, commit_exists=lambda sha: git_ok("cat-file", "-e", f"{sha}^{{commit}}"))
    declarations = load_declarations(KNOWLEDGE_DIR)
    plan = declarations.get("plan", {})
    idx.plan_ids = {item["id"] for key in ("items", "decisions") for item in plan.get(key, [])}
    trace.enrich(idx)
    knowledge = build_knowledge(x, declarations, test_results, idx)
    database, issues = build_database(idx, root, KNOWLEDGE_DIR)
    knowledge["issues"].extend(issues)
    knowledge["issues"].extend(
        {"severity": "warning", "subject": f"{w['file']}:{w['line']}", "message": w["message"]}
        for w in x["warnings"]
        if w["acknowledged"] is None
    )
    return {
        "schema": SCHEMA_VERSION,
        "meta": {
            **meta,
            "product": CFG.name,
            "built_at": datetime.now(UTC).isoformat(timespec="milliseconds"),
            "knowledge_hash": knowledge_hash(),
            "repo_url": repo_url(),
            "test_run": (test_results or {}).get("__source__"),
        },
        "structure": _slim_extraction(x),
        "knowledge": knowledge,
        "database": database,
    }


def _archive_tree(sha: str, dest: Path) -> None:
    """Extract the whole tree at ``sha`` except generated folders, the Atlas itself and environment files."""
    excluded = [
        ":(exclude)public",
        ":(exclude)node_modules",
        ":(exclude).next",
        ":(exclude)tools",
        ":(exclude,glob)**/.env*",
    ]
    with tempfile.NamedTemporaryFile(suffix=".tar") as tmp:
        cmd = ["git", "archive", "--format=tar", "-o", tmp.name, sha, "--", ".", *excluded]
        subprocess.run(cmd, cwd=REPO_ROOT, check=True)
        with tarfile.open(tmp.name) as tar:
            tar.extractall(dest, filter="data")


def snapshot_id(meta: dict) -> str:
    date = meta["date"][:19].replace(":", "").replace("-", "")
    suffix = "-wt" if meta.get("kind") == "worktree" else ""
    return f"{date}-{meta['short']}{suffix}"


def build_commit(sha: str, *, label: str | None = None) -> dict:
    """Build a snapshot for a committed revision (code read from git, not the worktree)."""
    meta = commit_meta(sha)
    meta.update(kind="commit", label=label, integrated=git_ok("merge-base", "--is-ancestor", sha, integration_ref()))
    meta["knowledge_mode"] = "declaraciones actuales evaluadas contra el código de esta revisión"
    with tempfile.TemporaryDirectory(prefix="atlas-") as tmp:
        _archive_tree(meta["sha"], Path(tmp))
        snap = build_from_tree(Path(tmp), meta, load_test_results(meta["sha"]))
    snap["meta"]["id"] = snapshot_id(meta)
    return snap


def build_worktree() -> dict:
    """Build a snapshot of the current checkout, including uncommitted changes."""
    sha = git("rev-parse", "HEAD")
    meta = commit_meta(sha)
    paths = [p for p in (*CFG.code, *CFG.schema, *CFG.docs) if (REPO_ROOT / p).exists()]
    dirty = bool(paths) and bool(git("status", "--porcelain", "--", *paths))
    branch = git("rev-parse", "--abbrev-ref", "HEAD")
    meta.update(
        kind="worktree" if dirty else "commit",
        branch=branch,
        dirty=dirty,
        integrated=(not dirty) and git_ok("merge-base", "--is-ancestor", sha, integration_ref()),
        knowledge_mode="declaraciones actuales evaluadas contra el árbol de trabajo actual",
    )
    if dirty:
        meta["date"] = datetime.now().astimezone().isoformat(timespec="seconds")
    snap = build_from_tree(REPO_ROOT, meta, load_test_results(sha) if not dirty else None)
    snap["meta"]["id"] = snapshot_id(meta)
    return snap


# -- diff ---------------------------------------------------------------------------------
def _delta(ma: dict, mb: dict) -> dict:
    """Added, removed and state-changed ids between two collections keyed by id."""
    return {
        "added": sorted(set(mb) - set(ma)),
        "removed": sorted(set(ma) - set(mb)),
        "state_changed": [
            {"id": k, "from": ma[k]["state"], "to": mb[k]["state"]}
            for k in sorted(set(ma) & set(mb))
            if ma[k]["state"] != mb[k]["state"]
        ],
    }


def diff(a: dict, b: dict) -> dict:
    """Relevant differences from snapshot ``a`` (older) to ``b`` (newer)."""

    def keyed(snap: dict, key: str, field: str = "id") -> dict:
        return {x[field]: x for x in snap["knowledge"].get(key, [])}

    def plan_items(snap: dict) -> dict:
        return {x["id"]: x for x in snap["knowledge"].get("plan", {}).get("items", [])}

    out: dict = {"from": a["meta"]["id"], "to": b["meta"]["id"]}
    # If only one side has a recorded test run, "verified" vs "implemented" reflects the run, not the code.
    one_sided_run = bool(a["meta"].get("test_run")) != bool(b["meta"].get("test_run"))

    def st(status: str) -> str:
        return "implemented" if one_sided_run and status == "verified" else status

    out["test_run_normalized"] = one_sided_run
    for key in ("domains", "capabilities", "rules", "flows"):
        ka, kb = keyed(a, key), keyed(b, key)
        out[key] = {
            "added": sorted(set(kb) - set(ka)),
            "removed": sorted(set(ka) - set(kb)),
        }
    ca, cb = keyed(a, "capabilities"), keyed(b, "capabilities")
    out["capabilities"]["status_changed"] = [
        {"id": k, "from": ca[k]["status"], "to": cb[k]["status"]}
        for k in sorted(set(ca) & set(cb))
        if st(ca[k]["status"]) != st(cb[k]["status"])
    ]
    ra, rb = keyed(a, "rules"), keyed(b, "rules")
    out["rules"]["certainty_changed"] = [
        {"id": k, "from": ra[k]["certainty"], "to": rb[k]["certainty"]}
        for k in sorted(set(ra) & set(rb))
        if ra[k]["certainty"] != rb[k]["certainty"]
    ]
    rela = {r["id"]: r for r in a["knowledge"]["relationships"] if r["structural"]}
    relb = {r["id"]: r for r in b["knowledge"]["relationships"] if r["structural"]}
    out["relationships"] = {
        "added": sorted(set(relb) - set(rela)),
        "removed": sorted(set(rela) - set(relb)),
        "changed": [
            {"id": k, "from": rela[k]["weight"], "to": relb[k]["weight"]}
            for k in sorted(set(rela) & set(relb))
            if rela[k]["kinds"] != relb[k]["kinds"]
        ],
    }
    for key, field in (("endpoints", None), ("tables", "table")):
        if key == "endpoints":
            sa = {f"{e['method']} {e['path']}" for e in a["structure"]["endpoints"]}
            sb = {f"{e['method']} {e['path']}" for e in b["structure"]["endpoints"]}
        else:
            sa = {t[field] for t in a["structure"][key]}
            sb = {t[field] for t in b["structure"][key]}
        out[key] = {"added": sorted(sb - sa), "removed": sorted(sa - sb)}
    pa = {p["route"] for p in a["structure"].get("pages", []) if p.get("kind") == "page"}
    pb = {p["route"] for p in b["structure"].get("pages", []) if p.get("kind") == "page"}
    out["pages"] = {"added": sorted(pb - pa), "removed": sorted(pa - pb)}
    out["plan"] = _delta(plan_items(a), plan_items(b))
    out["problems"] = _delta(keyed(a, "problems"), keyed(b, "problems"))
    ta = {t["path"]: t["count"] for t in a["structure"]["tests"]}
    tb = {t["path"]: t["count"] for t in b["structure"]["tests"]}
    out["tests"] = {
        "files_added": sorted(set(tb) - set(ta)),
        "files_removed": sorted(set(ta) - set(tb)),
        "functions_delta": sum(tb.values()) - sum(ta.values()),
    }
    md_a = {d["id"]: {m["module"] for m in d["structure"]["modules"]} for d in a["knowledge"]["domains"]}
    md_b = {d["id"]: {m["module"] for m in d["structure"]["modules"]} for d in b["knowledge"]["domains"]}
    out["domains"]["changed"] = sorted(
        d
        for d in set(md_a) & set(md_b)
        if md_a[d] != md_b[d]
        or {c["id"]: st(c["status"]) for c in b["knowledge"]["capabilities"] if c["domain"] == d}
        != {c["id"]: st(c["status"]) for c in a["knowledge"]["capabilities"] if c["domain"] == d}
    )
    out["empty"] = not any(v for section in out.values() if isinstance(section, dict) for v in section.values() if v)
    return out


# -- storage ---------------------------------------------------------------------------------
def save(snap: dict) -> Path:
    SNAP_DIR.mkdir(parents=True, exist_ok=True)
    if "branch" in snap["meta"]:  # the checkout keeps a single snapshot, however often it is rebuilt
        for old in SNAP_DIR.glob("*.json"):
            if "branch" in json.loads(old.read_text())["meta"]:
                old.unlink()
    path = SNAP_DIR / f"{snap['meta']['id']}.json"
    path.write_text(json.dumps(snap, separators=(",", ":")))
    return path


def load(snap_id: str) -> dict:
    return json.loads((SNAP_DIR / f"{snap_id}.json").read_text())


def rebuild_index() -> dict:
    """Order snapshots in time, compute diffs to the previous one and attach iterations."""
    metas = []
    for path in SNAP_DIR.glob("*.json"):
        snap = json.loads(path.read_text())
        metas.append((snap["meta"], path))
    metas.sort(key=lambda m: (m[0]["date"], m[0]["kind"] == "worktree"))
    entries = []
    prev = None
    latest_knowledge = None
    for meta, path in metas:
        snap = json.loads(path.read_text())
        d = diff(prev, snap) if prev else None
        caps = snap["knowledge"]["capabilities"]
        counts: dict[str, int] = {}
        for c in caps:
            if not c.get("undeclared"):
                counts[c["status"]] = counts.get(c["status"], 0) + 1
        entries.append(
            {
                **meta,
                "file": f"snapshots/{path.name}",
                "status_counts": counts,
                "totals": snap["structure"]["totals"],
                "diff_from_previous": d,
            }
        )
        prev = snap
        latest_knowledge = snap["knowledge"]
    integration = integration_ref()
    iterations = load_iterations(latest_knowledge, integration)
    index = {
        "schema": SCHEMA_VERSION,
        "generated_at": datetime.now(UTC).isoformat(timespec="seconds"),
        "integration_ref": integration,
        "snapshots": entries,
        # The default view is the newest integrated revision (or the local checkout), never an unmerged branch.
        "latest": next(
            (e["id"] for e in reversed(entries) if e["integrated"] or "branch" in e),
            entries[-1]["id"] if entries else None,
        ),
        "iterations": iterations,
    }
    (DATA_DIR / "index.json").write_text(json.dumps(index, indent=1))
    return index


def existing_ids() -> set[str]:
    return {p.stem for p in SNAP_DIR.glob("*.json")} if SNAP_DIR.exists() else set()


def history_commits(ref: str, limit: int) -> list[str]:
    out = git("log", "--first-parent", f"-n{limit}", "--format=%H", ref)
    return [line for line in out.splitlines() if line]
