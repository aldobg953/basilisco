"""Static extraction of verifiable structure from the HG-ADMIN-AGENCIES repository.

Only the standard library is used and no application module is imported: the
tree is parsed with ``ast``. Every fact carries the file and line it came from
so the knowledge layer can cite it as evidence.
"""

from __future__ import annotations

import ast
import re
from dataclasses import dataclass, field
from pathlib import Path

from .dbschema import read_schema

HTTP_METHODS = {"get", "post", "put", "patch", "delete"}
TEST_LAYERS = ("unit", "integration", "contract", "architecture", "matrix", "e2e_site")
URL_RE = re.compile(r"/(?:api/admin|public)/v1/[A-Za-z0-9_\-/{}.:]*")
SQL_TABLE_RE = re.compile(r"\b(?:FROM|JOIN|INTO|UPDATE)\s+hg\.([a-z_][a-z0-9_]*)", re.IGNORECASE)
MODEL_RE = re.compile(r"^app\.\w+\.models\.")


@dataclass
class ModuleInfo:
    name: str
    path: str
    imports: list[dict] = field(default_factory=list)  # {module, symbol, line}
    symbols: dict[str, dict] = field(default_factory=dict)  # qualname -> {kind, line, end, doc}
    calls: dict[str, list[dict]] = field(default_factory=dict)  # qualname -> [{target, line}]
    raises: dict[str, list[dict]] = field(default_factory=dict)  # qualname -> [{exc, line}]
    refs: dict[str, list[str]] = field(default_factory=dict)  # qualname -> referenced app.models names
    sql: dict[str, list[str]] = field(default_factory=dict)  # qualname -> hg.<table> named in SQL text
    doc: str = ""


def _module_consts(tree: ast.Module) -> dict[str, str]:
    out = {}
    for node in tree.body:
        if isinstance(node, ast.Assign) and len(node.targets) == 1 and isinstance(node.targets[0], ast.Name):
            if isinstance(node.value, ast.Constant) and isinstance(node.value.value, str):
                out[node.targets[0].id] = node.value.value
    return out


def _first_line(doc: str | None) -> str:
    if not doc:
        return ""
    return doc.strip().splitlines()[0].strip()


def _module_name(src_root: Path, path: Path) -> str:
    rel = path.relative_to(src_root).with_suffix("")
    parts = list(rel.parts)
    if parts[-1] == "__init__":
        parts = parts[:-1]
    return ".".join(parts)


def _resolve_relative(module: str, is_pkg: bool, level: int, target: str | None) -> str:
    base = module.split(".")
    if not is_pkg:
        base = base[:-1]
    if level > 1:
        base = base[: len(base) - (level - 1)]
    parts = base + ([target] if target else [])
    return ".".join(p for p in parts if p)


def _dotted(node: ast.AST) -> str | None:
    if isinstance(node, ast.Name):
        return node.id
    if isinstance(node, ast.Attribute):
        inner = _dotted(node.value)
        return f"{inner}.{node.attr}" if inner else None
    return None


def _const_str(node: ast.AST | None) -> str | None:
    if isinstance(node, ast.Constant) and isinstance(node.value, str):
        return node.value
    return None


def _kw(call: ast.Call, name: str) -> ast.AST | None:
    for kw in call.keywords:
        if kw.arg == name:
            return kw.value
    return None


class _ModuleVisitor:
    """Collects symbols, imports, calls and raises for one module."""

    def __init__(self, info: ModuleInfo, tree: ast.Module, is_pkg: bool) -> None:
        self.info = info
        self.tree = tree
        self.is_pkg = is_pkg
        self.alias: dict[str, str] = {}  # local name -> absolute dotted target
        self.consts: dict[str, str] = {}  # module-level string constants (SQL text, route paths)

    def run(self) -> None:
        self.info.doc = _first_line(ast.get_docstring(self.tree))
        for node in ast.walk(self.tree):
            if isinstance(node, ast.ImportFrom):
                base = (
                    _resolve_relative(self.info.name, self.is_pkg, node.level, node.module)
                    if node.level
                    else (node.module or "")
                )
                for a in node.names:
                    local = a.asname or a.name
                    self.alias[local] = f"{base}.{a.name}"
                    self.info.imports.append({"module": base, "symbol": a.name, "line": node.lineno})
            elif isinstance(node, ast.Import):
                for a in node.names:
                    self.alias[a.asname or a.name.split(".")[0]] = a.name if a.asname else a.name.split(".")[0]
                    self.info.imports.append({"module": a.name, "symbol": None, "line": node.lineno})
        self.consts = _module_consts(self.tree)
        for node in self.tree.body:
            self._visit_def(node, prefix="")
        # Module-level singletons (``visit_repo = VisitRepository()``) so calls through them resolve.
        for node in self.tree.body:
            if isinstance(node, ast.Assign) and isinstance(node.value, ast.Call):
                cls = self.resolve(node.value.func)
                for t in node.targets:
                    if cls and isinstance(t, ast.Name) and t.id not in self.info.symbols:
                        self.info.symbols[t.id] = {
                            "kind": "instance",
                            "line": node.lineno,
                            "end": node.end_lineno,
                            "doc": "",
                            "class": cls,
                        }

    def _visit_def(self, node: ast.AST, prefix: str, cls: str | None = None) -> None:
        if isinstance(node, ast.ClassDef):
            qual = f"{prefix}{node.name}"
            self.info.symbols[qual] = {
                "kind": "class",
                "line": node.lineno,
                "end": node.end_lineno,
                "doc": _first_line(ast.get_docstring(node)),
                "bases": [b for b in (_dotted(x) for x in node.bases) if b],
            }
            for child in node.body:
                self._visit_def(child, prefix=f"{qual}.", cls=qual)
        elif isinstance(node, ast.FunctionDef | ast.AsyncFunctionDef):
            qual = f"{prefix}{node.name}"
            self.info.symbols[qual] = {
                "kind": "function",
                "line": node.lineno,
                "end": node.end_lineno,
                "doc": _first_line(ast.get_docstring(node)),
                "async": isinstance(node, ast.AsyncFunctionDef),
            }
            calls, raises, refs = [], [], set()
            sql = set()
            params = self._param_types(node)
            for sub in ast.walk(node):
                if isinstance(sub, ast.Call):
                    target = self.resolve(sub.func, cls, params)
                    if target:
                        calls.append({"target": target, "line": sub.lineno})
                elif isinstance(sub, ast.Name) and isinstance(sub.ctx, ast.Load):
                    target = self.alias.get(sub.id)
                    if target and MODEL_RE.match(target):
                        refs.add(target)
                    if sub.id in self.consts:
                        sql.update(SQL_TABLE_RE.findall(self.consts[sub.id]))
                elif isinstance(sub, ast.Constant) and isinstance(sub.value, str):
                    sql.update(SQL_TABLE_RE.findall(sub.value))
                elif isinstance(sub, ast.Raise) and sub.exc is not None:
                    exc = sub.exc.func if isinstance(sub.exc, ast.Call) else sub.exc
                    name = _dotted(exc)
                    if name:
                        raises.append({"exc": name.split(".")[-1], "line": sub.lineno})
            self.info.calls[qual] = calls
            self.info.raises[qual] = raises
            self.info.refs[qual] = sorted(refs)
            self.info.sql[qual] = sorted(sql)

    def _param_types(self, node: ast.FunctionDef | ast.AsyncFunctionDef) -> dict[str, str]:
        """Parameters typed with an app class (``media: Annotated[MediaService, Depends(...)]``)."""
        out = {}
        for arg in [*node.args.posonlyargs, *node.args.args, *node.args.kwonlyargs]:
            if arg.annotation is None:
                continue
            for sub in ast.walk(arg.annotation):
                name = _dotted(sub) if isinstance(sub, ast.Name | ast.Attribute) else None
                head = name.partition(".")[0] if name else None
                if head in self.alias and self.alias[head].startswith("app.") and name:
                    out[arg.arg] = self.alias[head] + name[len(head) :]
                    break
        return out

    def resolve(self, func: ast.AST, cls: str | None = None, params: dict[str, str] | None = None) -> str | None:
        """Resolve a call target to an absolute ``app.`` dotted name when imported."""
        dotted = _dotted(func)
        if not dotted:
            return None
        head, _, rest = dotted.partition(".")
        if head in {"self", "cls"} and cls and rest:
            return f"{self.info.name}.{cls}.{rest}"
        if params and head in params and rest:
            return f"{params[head]}.{rest}"
        if head in self.alias:
            full = self.alias[head] + (f".{rest}" if rest else "")
            return full if full.startswith("app.") else None
        if head in self.info.symbols or head in {s.split(".")[0] for s in self.info.symbols}:
            return f"{self.info.name}.{dotted}"
        return None


def _parse(path: Path) -> ast.Module | None:
    try:
        return ast.parse(path.read_text(encoding="utf-8"), filename=str(path))
    except (SyntaxError, UnicodeDecodeError):
        return None


def _dep_name(arg: ast.AST) -> str | None:
    """Name a dependency: ``get_current_user`` or ``require_business_role(ADMIN)``."""
    if isinstance(arg, ast.Call):
        fn = _dotted(arg.func)
        inner = [_const_str(a) or (_dotted(a) or "").split(".")[-1] for a in arg.args]
        return f"{fn.split('.')[-1]}({', '.join(i for i in inner if i)})" if fn else None
    name = _dotted(arg)
    return name.split(".")[-1] if name else None


def _depends_in(scope: ast.AST) -> list[str]:
    found = []
    for call in ast.walk(scope):
        if isinstance(call, ast.Call) and _dotted(call.func) in {"Depends", "Security"} and call.args:
            name = _dep_name(call.args[0])
            if name:
                found.append(name)
    return found


def _status_code(node: ast.AST | None) -> int | None:
    """``status_code=201`` or ``status_code=status.HTTP_201_CREATED``."""
    if isinstance(node, ast.Constant) and isinstance(node.value, int):
        return node.value
    match = re.match(r"HTTP_(\d{3})_", (_dotted(node) or "").split(".")[-1]) if node is not None else None
    return int(match.group(1)) if match else None


def _router_info(info: ModuleInfo, tree: ast.Module, alias: dict[str, str]) -> dict:
    """Return router prefix, includes and endpoints declared in a module."""
    routers: dict[str, dict] = {}
    consts = _module_consts(tree)
    for node in tree.body:
        if isinstance(node, ast.Assign) and isinstance(node.value, ast.Call):
            if _dotted(node.value.func) in {"APIRouter", "fastapi.APIRouter"}:
                for t in node.targets:
                    if isinstance(t, ast.Name):
                        routers[t.id] = {
                            "prefix": _const_str(_kw(node.value, "prefix")) or "",
                            "line": node.lineno,
                            "includes": [],
                            "endpoints": [],
                        }
    if not routers:
        return {}
    for node in ast.walk(tree):
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute) and node.func.attr == "include_router":
            owner = _dotted(node.func.value)
            if owner in routers and node.args:
                target = _dotted(node.args[0])
                if target:
                    head, _, rest = target.partition(".")
                    resolved = alias.get(head, f"{info.name}.{head}") + (f".{rest}" if rest else "")
                    routers[owner]["includes"].append(
                        {
                            "target": resolved,
                            "prefix": _const_str(_kw(node, "prefix")) or "",
                            "line": node.lineno,
                        }
                    )
    # ``Admin = Annotated[Staff, Depends(require_platform_role(ADMIN))]`` used as a parameter type.
    alias_deps: dict[str, list[str]] = {}
    for node in tree.body:
        if isinstance(node, ast.Assign) and len(node.targets) == 1 and isinstance(node.targets[0], ast.Name):
            found = _depends_in(node.value)
            if found:
                alias_deps[node.targets[0].id] = found
    for node in tree.body:
        if not isinstance(node, ast.FunctionDef | ast.AsyncFunctionDef):
            continue
        aliased = [d for n in ast.walk(node.args) if isinstance(n, ast.Name) for d in alias_deps.get(n.id, [])]
        for dec in node.decorator_list:
            if not (isinstance(dec, ast.Call) and isinstance(dec.func, ast.Attribute)):
                continue
            owner = _dotted(dec.func.value)
            method = dec.func.attr
            if owner not in routers or method not in HTTP_METHODS:
                continue
            arg = dec.args[0] if dec.args else _kw(dec, "path")
            path = _const_str(arg) or (consts.get(arg.id) if isinstance(arg, ast.Name) else None)
            deps = [d for scope in (node.args, dec) for d in _depends_in(scope)] + aliased
            status = _kw(dec, "status_code")
            routers[owner]["endpoints"].append(
                {
                    "method": method.upper(),
                    "path": path or "",
                    "function": node.name,
                    "line": node.lineno,
                    "summary": _first_line(ast.get_docstring(node)) or _const_str(_kw(dec, "summary")) or "",
                    "dependencies": sorted({d for d in deps if d != "async_get_db"}),
                    "status_code": _status_code(status),
                    "response_model": _dotted(_kw(dec, "response_model")) if _kw(dec, "response_model") else None,
                }
            )
    return routers


def _model_info(info: ModuleInfo, tree: ast.Module) -> list[dict]:
    """Return SQLAlchemy tables declared through ``__tablename__``."""
    tables = []
    for node in tree.body:
        if not isinstance(node, ast.ClassDef):
            continue
        tablename = None
        columns, fks, rels = [], [], []
        for item in node.body:
            if isinstance(item, ast.Assign):
                for t in item.targets:
                    if isinstance(t, ast.Name) and t.id == "__tablename__":
                        tablename = _const_str(item.value)
            if isinstance(item, ast.AnnAssign) and isinstance(item.target, ast.Name):
                col = item.target.id
                value = item.value
                if isinstance(value, ast.Call):
                    fn = _dotted(value.func)
                    if fn in {"mapped_column", "Column"}:
                        nullable = _kw(value, "nullable")
                        columns.append(
                            {
                                "name": col,
                                "line": item.lineno,
                                "nullable": nullable.value if isinstance(nullable, ast.Constant) else None,
                            }
                        )
                        for sub in ast.walk(value):
                            if isinstance(sub, ast.Call) and _dotted(sub.func) == "ForeignKey" and sub.args:
                                target = _const_str(sub.args[0])
                                if target:
                                    ondelete = _const_str(_kw(sub, "ondelete"))
                                    fks.append(
                                        {
                                            "column": col,
                                            "target_table": target.split(".")[0],
                                            "target": target,
                                            "ondelete": ondelete,
                                            "line": sub.lineno,
                                        }
                                    )
                    elif fn == "relationship":
                        rels.append({"name": col, "line": item.lineno})
        if tablename:
            tables.append(
                {
                    "table": tablename,
                    "class": node.name,
                    "module": info.name,
                    "path": info.path,
                    "line": node.lineno,
                    "doc": _first_line(ast.get_docstring(node)),
                    "columns": columns,
                    "foreign_keys": fks,
                    "relationships": rels,
                }
            )
    return tables


def _test_info(rel_path: str, tree: ast.Module, info: ModuleInfo) -> dict:
    """Return test functions, referenced URLs and imported app modules for a test file."""
    parts = rel_path.split("/")
    layer = parts[2] if len(parts) > 3 and parts[2] in TEST_LAYERS else "other"
    urls: set[str] = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Constant) and isinstance(node.value, str):
            for m in URL_RE.findall(node.value):
                urls.add(m)
        elif isinstance(node, ast.JoinedStr):
            text = "".join(v.value if isinstance(v, ast.Constant) else "{}" for v in node.values)
            for m in URL_RE.findall(text):
                urls.add(m)
    tests = []
    for qual, sym in info.symbols.items():
        leaf = qual.split(".")[-1]
        if sym["kind"] == "function" and leaf.startswith("test_"):
            tests.append({"name": qual, "line": sym["line"], "doc": sym["doc"]})
    app_imports = sorted({i["module"] for i in info.imports if i["module"].startswith("app")})
    return {
        "path": rel_path,
        "layer": layer,
        "tests": tests,
        "urls": sorted(urls),
        "imports": app_imports,
        "doc": info.doc,
    }


def _join(*parts: str) -> str:
    path = "/".join(p.strip("/") for p in parts if p and p.strip("/"))
    return "/" + path


def _resolve_endpoints(router_modules: dict[str, dict]) -> list[dict]:
    """Walk ``include_router`` from root routers and compute full paths."""
    included: set[tuple[str, str]] = set()
    by_key: dict[tuple[str, str], dict] = {}
    for mod, routers in router_modules.items():
        for name, r in routers.items():
            by_key[(mod, name)] = r

    def target_key(target: str) -> tuple[str, str] | None:
        mod, _, name = target.rpartition(".")
        if (mod, name) in by_key:
            return (mod, name)
        # ``from .x import router`` where x is a package: target already module.router
        if (target, "router") in by_key:
            return (target, "router")
        return None

    for (mod, name), r in by_key.items():
        for inc in r["includes"]:
            key = target_key(inc["target"])
            if key:
                included.add(key)
                inc["resolved"] = key
    roots = [k for k in by_key if k not in included]
    out: list[dict] = []

    def walk(key: tuple[str, str], prefix: str, chain: list[str]) -> None:
        if key in chain:
            return
        r = by_key[key]
        base = _join(prefix, r["prefix"])
        for ep in r["endpoints"]:
            full = (
                _join(base, ep["path"]) if ep["path"] not in {"", "/"} else (base if ep["path"] == "" else base + "/")
            )
            out.append({**ep, "module": key[0], "path": full.replace("//", "/"), "local_path": ep["path"]})
        for inc in r["includes"]:
            if "resolved" in inc:
                walk(inc["resolved"], _join(base, inc["prefix"]), chain + [key])

    for root in roots:
        walk(root, "", [])
    # Root routers that are not mounted under /api are reported with their own prefix.
    seen = set()
    unique = []
    for ep in out:
        k = (ep["method"], ep["path"], ep["module"], ep["function"])
        if k not in seen:
            seen.add(k)
            unique.append(ep)
    return unique


def _docs(root: Path) -> list[dict]:
    docs = []
    for path in sorted(list(root.glob("*.md")) + list((root / "docs").rglob("*.md"))):
        rel = path.relative_to(root).as_posix()
        headings = []
        for i, line in enumerate(path.read_text(encoding="utf-8", errors="replace").splitlines(), start=1):
            if line.startswith("#"):
                headings.append(
                    {"title": line.lstrip("#").strip(), "level": len(line) - len(line.lstrip("#")), "line": i}
                )
        docs.append({"path": rel, "headings": headings})
    return docs


CALL_RE = re.compile(
    r"""\bapi\.(GET|POST|PUT|PATCH|DELETE)\(\s*(?:withQuery\(\s*)?(?:"([^"]+)"|'([^']+)'|`([^`]+)`|([A-Za-z_]\w*))"""
)
IMPORT_RE = re.compile(r"""(?:from|import)\s*\(?\s*["']([^"']+)["']""")


def _pages(root: Path) -> list[dict]:
    """Panel routes (``app/**/page.tsx``) with the API calls reached through their imports."""
    root = root.resolve()
    fe = root / "frontend" / "src"
    if not fe.exists():
        return []
    app = fe / "app"
    files = [
        p
        for p in sorted(fe.rglob("*"))
        if p.suffix in {".ts", ".tsx"} and ".test." not in p.name and ".spec." not in p.name and "__mocks__" not in p.parts
    ]
    fileset = set(files)
    texts = {p: p.read_text(encoding="utf-8", errors="replace") for p in files}
    direct: dict[Path, list[dict]] = {}
    for p in files:
        text = texts[p]
        calls = []
        for m in CALL_RE.finditer(text):
            path = next((g for g in m.group(2, 3, 4) if g), None)
            if path is None:
                found = re.search(r"\b" + m.group(5) + r"""\s*(?::[^=]+)?=\s*["'`]([^"'`]+)["'`]""", text)
                path = found.group(1) if found else None
            if path and path.startswith("/api/"):
                calls.append(
                    {
                        "method": m.group(1),
                        "path": path.split("?")[0],
                        "file": p.relative_to(root).as_posix(),
                        "line": text.count("\n", 0, m.start()) + 1,
                    }
                )
        direct[p] = calls

    def imports_of(p: Path) -> list[Path]:
        out = []
        for m in IMPORT_RE.finditer(texts[p]):
            spec = m.group(1)
            if spec.startswith("@/"):
                base = fe / spec[2:]
            elif spec.startswith("."):
                base = (p.parent / spec).resolve()
            else:
                continue
            for cand in (base, Path(f"{base}.ts"), Path(f"{base}.tsx"), base / "index.ts", base / "index.tsx"):
                if cand in fileset:
                    out.append(cand)
                    break
        return out

    out = []
    entries = [p for p in files if p.is_relative_to(app) and p.name in {"page.tsx", "route.ts", "route.tsx"}]
    for entry in entries:
        parts = [
            re.sub(r"^\[+(\.\.\.)?(\w+)\]+$", lambda g: "{" + (g.group(1) or "") + g.group(2) + "}", part)
            for part in entry.parent.relative_to(app).parts
            if not re.match(r"^\(.*\)$", part)
        ]
        calls: dict[tuple[str, str], dict] = {}
        queue, visited = [(entry, 0)], {entry}
        for p, depth in queue:
            for c in direct[p]:
                calls.setdefault((c["method"], c["path"]), c)
            if depth < 6:
                for t in imports_of(p):
                    if t not in visited:
                        visited.add(t)
                        queue.append((t, depth + 1))
        out.append(
            {
                "route": "/" + "/".join(parts),
                "kind": "page" if entry.name == "page.tsx" else "route",
                "file": entry.relative_to(root).as_posix(),
                "calls": list(calls.values()),
            }
        )
    return sorted(out, key=lambda x: x["route"])


def extract(root: Path) -> dict:
    """Extract structure from a repository checkout rooted at ``root``."""
    src_root = root / "backend"
    app_root = src_root / "app"
    modules: dict[str, ModuleInfo] = {}
    router_modules: dict[str, dict] = {}
    tables: list[dict] = []
    for path in sorted(app_root.rglob("*.py")):
        if "__pycache__" in path.parts:
            continue
        tree = _parse(path)
        if tree is None:
            continue
        name = _module_name(src_root, path)
        info = ModuleInfo(name=name, path=path.relative_to(root).as_posix())
        visitor = _ModuleVisitor(info, tree, is_pkg=path.name == "__init__.py")
        visitor.run()
        modules[name] = info
        routers = _router_info(info, tree, visitor.alias)
        if routers:
            router_modules[name] = routers
        tables.extend(_model_info(info, tree))

    orm = {t["table"]: t for t in tables}
    database = read_schema(root)
    mig = database["tables"]
    for m in mig:
        if m["table"] in orm:
            o = orm[m["table"]]
            m["class"], m["module"], m["doc"] = o["class"], o["module"], o["doc"]
    tables = mig + [t for t in tables if t["table"] not in {m["table"] for m in mig}]

    endpoints = _resolve_endpoints(router_modules)
    for ep in endpoints:
        mod = modules.get(ep["module"])
        ep["file"] = mod.path if mod else None
        calls = mod.calls.get(ep["function"], []) if mod else []
        ep["calls"] = sorted({c["target"] for c in calls})

    tests: list[dict] = []
    tests_root = root / "backend" / "tests"
    if tests_root.exists():
        for path in sorted(tests_root.rglob("test_*.py")):
            if "__pycache__" in path.parts:
                continue
            tree = _parse(path)
            if tree is None:
                continue
            rel = path.relative_to(root).as_posix()
            info = ModuleInfo(name=rel.replace("/", ".")[:-3], path=rel)
            _ModuleVisitor(info, tree, is_pkg=False).run()
            tests.append(_test_info(rel, tree, info))

    worker_functions = []
    for name, info in modules.items():
        if name.startswith("app.core.worker.tasks"):
            for qual, sym in info.symbols.items():
                if sym["kind"] == "function" and "." not in qual and not qual.startswith("_"):
                    worker_functions.append({"module": name, "function": qual, "line": sym["line"], "doc": sym["doc"]})

    return {
        "modules": {
            name: {
                "path": m.path,
                "doc": m.doc,
                "imports": [i for i in m.imports if i["module"].startswith("app")],
                "symbols": m.symbols,
                "calls": {k: v for k, v in m.calls.items() if v},
                "raises": {k: v for k, v in m.raises.items() if v},
                "refs": {k: v for k, v in m.refs.items() if v},
                "sql": {k: v for k, v in m.sql.items() if v},
                "loc": _count_lines(root / m.path),
            }
            for name, m in modules.items()
        },
        "endpoints": endpoints,
        "tables": tables,
        "functions": database["functions"],
        "schema_issues": database["issues"],
        "tests": tests,
        "worker_tasks": worker_functions,
        "docs": _docs(root),
        "pages": _pages(root),
    }


def _count_lines(path: Path) -> int:
    try:
        return sum(1 for _ in path.open(encoding="utf-8", errors="replace"))
    except OSError:
        return 0
