"""Structure of the repository, read by the Node extractor and the SQL reader.

``extract/extract.mjs`` parses the TypeScript code (modules, endpoints, pages, tests). This
module adds what the Node side does not know (layers, schemas, environment variables, storage
keys, docs, markers and warnings) and reads the SQL schema. Only the standard library is used.
"""

from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
from pathlib import Path

from .config import ATLAS_DIR, CFG, acknowledged_reason, glob_match, layer_of, test_layer_of
from .dbschema import read_schema

DATA_DIR = ATLAS_DIR / "data"
CODE_EXT = (".ts", ".tsx", ".mts", ".cts", ".js", ".jsx", ".mjs", ".cjs")
SKIP_DIRS = {"node_modules", ".next", ".git"}
MARKER_RE = re.compile(r"\b(?:TODO|FIXME|HACK|XXX)\b")
COMMENT_RE = re.compile(r"--(.*)")
HEADING_FENCE = ("```", "~~~")
ENV_RE = re.compile(r"^\s*([A-Z][A-Z0-9_]*)\s*=", re.M)


def _literal(pattern: str) -> bool:
    return not any(c in pattern for c in "*?[")


def _code_files(root: Path) -> list[str]:
    """Code files under the ``CFG.code`` folders, relative to ``root``."""
    out = []
    for folder in CFG.code:
        base = root / folder
        if not base.is_dir():
            continue
        for dirpath, dirnames, filenames in os.walk(base):
            dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS and d not in CFG.ignore]
            for name in filenames:
                if name.endswith(CODE_EXT) and not name.endswith(".d.ts"):
                    out.append((Path(dirpath) / name).relative_to(root).as_posix())
    return sorted(out)


def _run_node(root: Path, files: list[str], test_files: list[str]) -> dict:
    if not shutil.which("node") or not (ATLAS_DIR / "web" / "node_modules" / "typescript").exists():
        raise SystemExit("Falta TypeScript: ejecuta npm --prefix tools/atlas/web ci")
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    config = DATA_DIR / f"extract-{os.getpid()}.json"
    config.write_text(
        json.dumps(
            {"files": files, "testFiles": test_files, "pagesDir": CFG.pages, "tsconfig": "tsconfig.json"}
        ),
        encoding="utf-8",
    )
    try:
        proc = subprocess.run(
            ["node", str(ATLAS_DIR / "extract" / "extract.mjs"), str(root), str(config)],
            cwd=ATLAS_DIR,
            capture_output=True,
            encoding="utf-8",
            check=False,
        )
    finally:
        config.unlink(missing_ok=True)
    if proc.returncode != 0:
        raise SystemExit(proc.stderr)
    return json.loads(proc.stdout)


def _documented_env(root: Path) -> set[str]:
    """Names (never values) of the variables listed in ``CFG.env_example``."""
    path = root / CFG.env_example
    if not CFG.env_example or not path.is_file():
        return set()
    return set(ENV_RE.findall(path.read_text(encoding="utf-8", errors="replace")))


def _schema_markers(root: Path) -> list[dict]:
    out = []
    for entry in CFG.schema:
        path = root / entry
        if not path.is_file():
            continue
        rel = path.relative_to(root).as_posix()
        for i, line in enumerate(path.read_text(encoding="utf-8", errors="replace").splitlines(), start=1):
            comment = COMMENT_RE.search(line)
            if comment and MARKER_RE.search(comment.group(1)):
                out.append({"file": rel, "line": i, "text": line.strip()})
    return out


def _headings(path: Path) -> list[dict]:
    out, fenced = [], False
    for i, line in enumerate(path.read_text(encoding="utf-8", errors="replace").splitlines(), start=1):
        if line.startswith(HEADING_FENCE):
            fenced = not fenced
        elif not fenced and line.startswith("#"):
            out.append({"title": line.lstrip("#").strip(), "level": len(line) - len(line.lstrip("#")), "line": i})
    return out


def _docs(root: Path) -> list[dict]:
    found: set[Path] = set()
    for entry in CFG.docs:
        path = root / entry
        if path.is_dir():
            found.update(path.rglob("*.md"))
        elif path.is_file() and path.suffix == ".md":
            found.add(path)
    return [{"path": p.relative_to(root).as_posix(), "headings": _headings(p)} for p in sorted(found)]


def _sql_doc(path: Path) -> str:
    for line in path.read_text(encoding="utf-8", errors="replace").splitlines():
        if line.strip().startswith("--"):
            return line.strip()[2:].strip()
    return ""


def extract(root: Path) -> dict:
    """Extract the structure of the repository checkout at ``root``."""
    code = _code_files(root)
    test_paths = {f for f in code if any(glob_match(g, f) for g in CFG.tests)}
    test_paths |= {g for g in CFG.tests if _literal(g) and (root / g).is_file()}
    test_js = sorted(f for f in test_paths if f.endswith(CODE_EXT))
    module_files = [f for f in code if f not in test_paths]
    data = _run_node(root, sorted(set(module_files) | set(test_js)), test_js)

    modules = data["modules"]
    for info in modules.values():
        info["layer"] = layer_of(info["path"])

    endpoints = data["endpoints"]
    for ep in endpoints:
        ep.setdefault("dependencies", [])
        ep.setdefault("validates", [])
        ep.setdefault("services", [])
        ep.setdefault("calls", [])
        ep.setdefault("status_code", None)
    endpoints.sort(key=lambda e: (e["path"], e["method"]))

    pages = data["pages"]
    for page in pages:
        page.setdefault("storage", [])
        page.setdefault("components", [])
        page.setdefault("calls", [])
    pages.sort(key=lambda p: p["route"])

    schemas = [
        {
            "name": qual,
            "module": mid,
            "file": info["path"],
            "line": sym["line"],
            "kind": sym["schema_kind"],
            "fields": sym.get("fields", []),
            "used_by": [],
        }
        for mid, info in modules.items()
        for qual, sym in info["symbols"].items()
        if sym["kind"] == "schema"
    ]
    schemas.sort(key=lambda s: (s["file"], s["line"]))

    env_uses: dict[str, set[tuple[str, int]]] = {}
    storage_uses: dict[str, dict[tuple[str, int], set[str]]] = {}
    for info in modules.values():
        for entries in info.get("env", {}).values():
            for e in entries:
                env_uses.setdefault(e["name"], set()).add((info["path"], e["line"]))
        for entries in info.get("storage", {}).values():
            for s in entries:
                storage_uses.setdefault(s["key"], {}).setdefault((info["path"], s["line"]), set()).update(s["mode"])
    documented = _documented_env(root)
    env = [
        {
            "name": name,
            "uses": [{"file": f, "line": line} for f, line in sorted(uses)],
            "documented": name in documented,
        }
        for name, uses in sorted(env_uses.items())
    ]
    storage = [
        {
            "key": key,
            "uses": [{"file": f, "line": line, "mode": "".join(sorted(m))} for (f, line), m in sorted(uses.items())],
        }
        for key, uses in sorted(storage_uses.items())
    ]

    tests = [{**t, "layer": test_layer_of(t["path"])} for t in data["tests"]]
    for path in sorted(p for p in test_paths if p.endswith(".sql")):
        tests.append(
            {
                "path": path,
                "layer": test_layer_of(path),
                "tests": [],
                "urls": [],
                "imports": [],
                "doc": _sql_doc(root / path),
            }
        )
    tests.sort(key=lambda t: t["path"])

    database = read_schema(root)
    warnings = [
        {**w, "acknowledged": acknowledged_reason(w["file"], w["message"])}
        for w in data["warnings"] + database["warnings"]
    ]
    warnings.sort(key=lambda w: (w["file"], w["line"], w["message"]))
    markers = sorted(data["markers"] + _schema_markers(root), key=lambda m: (m["file"], m["line"]))

    return {
        "modules": modules,
        "endpoints": endpoints,
        "pages": pages,
        "tables": database["tables"],
        "functions": database["functions"],
        "schemas": schemas,
        "env": env,
        "storage": storage,
        "tests": tests,
        "docs": _docs(root),
        "markers": markers,
        "warnings": warnings,
    }
