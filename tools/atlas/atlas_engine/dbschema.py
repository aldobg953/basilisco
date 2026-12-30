"""Database schema read from the SQL files listed in CFG.schema (no database connection).

Tables and views with their columns, keys, constraints, triggers, indexes, policies and
privileges, plus SQL functions with what they read and write. Each fact keeps the
`path:line` it came from. Statements that cannot be applied end up in `warnings`.
"""

from __future__ import annotations

import re
from pathlib import Path

from .config import CFG

TABLE_WORDS = {"primary", "unique", "check", "foreign", "constraint", "exclude"}
KEYWORDS = r"not\s+null|null|default|primary|unique|check|references|generated|constraint|collate"
TYPE_END = re.compile(rf"\b(?:{KEYWORDS})\b", re.I)
DEFAULT_RE = re.compile(rf"\bdefault\s+(.+?)(?=\s+(?:{KEYWORDS})\b|$)", re.I | re.S)
PRIMARY_RE = re.compile(r"\bprimary\s+key\b", re.I)
NOT_NULL_RE = re.compile(r"\bnot\s+null\b", re.I)
UNIQUE_RE = re.compile(r"\bunique\b", re.I)
GENERATED_RE = re.compile(r"\bgenerated\b", re.I)
CHECK_RE = re.compile(r"\bcheck\s*\(", re.I)
REFERENCES_RE = re.compile(r"\breferences\s+(\w+)\s*(?:\(([^)]*)\))?(.*)", re.I | re.S)
FK_RE = re.compile(r"foreign\s+key\s*\(([^)]*)\)\s*references\s+(\w+)\s*(?:\(([^)]*)\))?(.*)", re.I | re.S)
ON_DELETE_RE = re.compile(r"\bon\s+delete\s+(cascade|restrict|no\s+action|set\s+null|set\s+default)", re.I)
ADD_CONSTRAINT_RE = re.compile(r"add\s+((?:constraint\s+\w+\s+)?(?:foreign\s+key|check|unique|primary\s+key)\b.*)", re.I | re.S)
CREATE_TABLE_RE = re.compile(r"create\s+table\s+(?:if\s+not\s+exists\s+)?(\w+)\s*\(", re.I)
CREATE_VIEW_RE = re.compile(r"create\s+(?:or\s+replace\s+)?view\s+(\w+)\s+as\b", re.I)
CREATE_FUNCTION_RE = re.compile(r"create\s+(?:or\s+replace\s+)?function\s+(\w+)\s*\(", re.I)
CREATE_TRIGGER_RE = re.compile(
    r"create\s+trigger\s+(\w+)\s+(before|after|instead\s+of)\s+(.+?)\s+on\s+(\w+)\b(.*)", re.I | re.S
)
CREATE_INDEX_RE = re.compile(
    r"create\s+(unique\s+)?index\s+(?:if\s+not\s+exists\s+)?(\w+)\s+on\s+(\w+)\s+(?:using\s+\w+\s*)?\(", re.I
)
CREATE_POLICY_RE = re.compile(r"create\s+policy\s+(\w+)\s+on\s+(\w+)\s*(.*)", re.I | re.S)
ALTER_RE = re.compile(r"alter\s+table\s+(\w+)\s+(.*)", re.I | re.S)
GRANT_RE = re.compile(r"grant\s+(.+?)\s+on\s+(.+?)\s+to\s+(.+)", re.I | re.S)
REVOKE_RE = re.compile(r"revoke\s+(.+?)\s+on\s+(.+?)\s+from\s+(.+)", re.I | re.S)
DO_RE = re.compile(r"do\b", re.I)
IGNORED_RE = re.compile(
    r"(?:create\s+(?:sequence|extension|schema|type|role)\b|set\s|comment\s+on\b|begin\b|commit\b"
    r"|grant\s+usage\s+on\s+all\s+sequences\b|revoke\s+temporary\b|revoke\s+execute\s+on\s+all\s+functions\b)",
    re.I,
)
EXECUTE_RE = re.compile(r"execute\s+(?:function|procedure)\s+(\w+)\s*\(([^)]*)\)", re.I)
DOLLAR_RE = re.compile(r"\$([A-Za-z_]\w*)?\$")
READS_RE = re.compile(r"\b(?:from|join)\s+(\w+)", re.I)
WRITES_RE = re.compile(r"\b(?:insert\s+into|(?<!for\s)update|delete\s+from)\s+(\w+)", re.I)


def close_paren(text: str, open_at: int) -> int:
    depth = 0
    for i in range(open_at, len(text)):
        depth += {"(": 1, ")": -1}.get(text[i], 0)
        if depth == 0:
            return i
    return len(text)


def split_top(body: str) -> list[tuple[int, str]]:
    """Split on commas outside parentheses; returns (offset, segment) pairs."""
    out, depth, start = [], 0, 0
    for i, ch in enumerate(body):
        depth += {"(": 1, ")": -1}.get(ch, 0)
        if ch == "," and depth == 0:
            out.append((start, body[start:i]))
            start = i + 1
    out.append((start, body[start:]))
    return out


def top_matches(text: str, pattern: str) -> list[re.Match]:
    """Matches of `pattern` that sit outside parentheses."""
    depth, depths = 0, []
    for ch in text:
        depths.append(depth)
        depth += {"(": 1, ")": -1}.get(ch, 0)
    return [m for m in re.finditer(pattern, text, re.I) if depths[m.start()] == 0]


def names(cols: str) -> list[str]:
    return [c.strip() for c in cols.split(",") if c.strip()]


def squash(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def _scan(text: str) -> tuple[str, list[int]]:
    """Blank the comments (newlines kept) and return the text plus the offsets of top-level semicolons."""
    out, ends, dollar, i, n = list(text), [], None, 0, len(text)
    while i < n:
        if text.startswith("--", i):
            j = text.find("\n", i)
            j = n if j < 0 else j
        elif text.startswith("/*", i):
            j = text.find("*/", i + 2)
            j = n if j < 0 else j + 2
        elif text[i] == "'":
            j = i + 1
            while True:
                j = text.find("'", j)
                if j < 0:
                    j = n
                    break
                if text.startswith("''", j):
                    j += 2
                    continue
                j += 1
                break
            i = j
            continue
        elif dollar is None and (m := DOLLAR_RE.match(text, i)):
            dollar = m.group(0)
            i = m.end()
            continue
        elif dollar is not None and text.startswith(dollar, i):
            i += len(dollar)
            dollar = None
            continue
        elif dollar is None and text[i] == ";":
            ends.append(i)
            i += 1
            continue
        else:
            i += 1
            continue
        out[i:j] = [c if c == "\n" else " " for c in text[i:j]]
        i = j
    return "".join(out), ends


def _statements(text: str) -> list[tuple[str, int]]:
    """Top-level statements as (raw text without comments, line of its first token)."""
    clean, ends = _scan(text)
    out, start = [], 0
    for end in [*ends, len(clean)]:
        raw = clean[start:end]
        if raw.strip():
            at = start + len(raw) - len(raw.lstrip())
            out.append((raw.strip(), clean.count("\n", 0, at) + 1))
        start = end + 1
    return out


def _entries(raw: str, start: int, end: int, line: int) -> list[tuple[int, str]]:
    """Non-empty comma-separated entries of raw[start:end], each with its line number."""
    out = []
    for off, seg in split_top(raw[start:end]):
        if entry := seg.strip():
            at = start + off + len(seg) - len(seg.lstrip())
            out.append((line + raw.count("\n", 0, at), entry))
    return out


def _split_body(raw: str) -> tuple[str, str]:
    """Header and dollar-quoted body of a statement (no body: the whole text is the header)."""
    if d := DOLLAR_RE.search(raw):
        return raw[: d.start()], raw[d.end() : raw.find(d.group(0), d.end())]
    return raw, ""


def _doc_above(lines: list[str], line: int) -> str:
    """First line of the comment block directly above `line` (1-based), without `--`."""
    block, k = [], line - 2
    while k >= 0 and lines[k].strip().startswith("--"):
        block.append(lines[k].strip()[2:].strip())
        k -= 1
    return block[-1] if block else ""


def _new_table(tables: dict, name: str, kind: str, rel: str, line: int, doc: str) -> dict:
    tables[name] = {
        "table": name,
        "kind": kind,
        "class": "",
        "module": "",
        "path": rel,
        "line": line,
        "doc": doc,
        "columns": [],
        "foreign_keys": [],
        "relationships": [],
        "pk": [],
        "uniques": [],
        "checks": [],
        "indexes": [],
        "triggers": [],
        "policies": [],
        "reads": [],
        "rls": False,
        "grants": {},
        "changes": [f"{rel}:{line}"],
    }
    return tables[name]


def _add_check(t: dict, text: str, name: str) -> None:
    for m in CHECK_RE.finditer(text):
        taken = {c["name"] for c in t["checks"]}
        unique, n = name, 0
        while unique in taken:
            n += 1
            unique = f"{name}{n}"
        t["checks"].append({"name": unique, "sql": squash(text[m.end() : close_paren(text, m.end() - 1)])})


def _add_fk(t: dict, columns: list[str], target: str, target_columns: list[str] | None, rest: str, line: int) -> None:
    on_delete = ON_DELETE_RE.search(rest)
    t["foreign_keys"].append(
        {
            "columns": columns,
            "target_columns": target_columns,  # None: resolved in read_schema (pk of the target, or ["id"])
            "column": columns[-1],
            "target_table": target,
            "target": None,
            "ondelete": squash(on_delete.group(1)).lower() if on_delete else None,
            "line": line,
        }
    )


def _add_column(t: dict, entry: str, rel: str, line: int) -> None:
    name, rest = (entry.split(None, 1) + [""])[:2]
    end, default = TYPE_END.search(rest), DEFAULT_RE.search(rest)
    primary = bool(PRIMARY_RE.search(rest))
    t["columns"].append(
        {
            "name": name,
            "type": squash(rest[: end.start()] if end else rest),
            "nullable": not primary and not NOT_NULL_RE.search(rest),
            "default": "calculado" if GENERATED_RE.search(rest) else (squash(default.group(1)) if default else None),
            "origin": f"{rel}:{line}",
        }
    )
    if primary:
        t["pk"] = [name]
    if UNIQUE_RE.search(rest):
        t["uniques"].append([name])
    if ref := REFERENCES_RE.search(rest):
        _add_fk(t, [name], ref.group(1), names(ref.group(2)) if ref.group(2) else None, ref.group(3), line)
    _add_check(t, rest, f"{t['table']}_{name}_check")


def _add_constraint(t: dict, entry: str, line: int) -> bool:
    """Table-level constraint. Returns False when the form is not understood."""
    named = re.match(r"constraint\s+(\w+)\s+", entry, re.I)
    body = entry[named.end() :] if named else entry
    if m := FK_RE.match(body):
        _add_fk(t, names(m.group(1)), m.group(2), names(m.group(3)) if m.group(3) else None, m.group(4), line)
    elif m := re.match(r"primary\s+key\s*\(([^)]*)\)", body, re.I):
        t["pk"] = names(m.group(1))
    elif m := re.match(r"unique\b[^(]*\(([^)]*)\)", body, re.I):
        t["uniques"].append(names(m.group(1)))
    elif re.match(r"check\b", body, re.I):
        _add_check(t, body, named.group(1) if named else f"{t['table']}_check")
    else:
        return False
    return True


def _select_items(raw: str, line: int) -> list[tuple[int, str]] | None:
    """Top-level select list of a view as (line, item); None when there is no top-level select."""
    select = top_matches(raw, r"\bselect(?:\s+distinct\b)?")
    source = [m for m in top_matches(raw, r"\bfrom\b") if select and m.start() > select[0].end()]
    if not select or not source:
        return None
    return _entries(raw, select[0].end(), source[0].start(), line)


def _targets(text: str, tables: dict, warn, line: int) -> list[dict]:
    """Tables named by a grant or revoke; `all tables in schema public` means every table and view known so far."""
    if re.fullmatch(r"all tables in schema public", text, re.I):
        return list(tables.values())
    found = []
    for item in text.split(","):
        name = re.sub(r"^table\s+", "", item.strip(), flags=re.I)
        if name in tables:
            found.append(tables[name])
        else:
            warn(line, f"Tabla desconocida: {name}")
    return found


def read_schema(root: Path) -> dict:
    tables: dict[str, dict] = {}
    functions: dict[str, dict] = {}
    warnings: list[dict] = []
    for schema_file in CFG.schema:
        path = root / schema_file
        rel = path.relative_to(root).as_posix()
        text = path.read_text(encoding="utf-8")
        lines = text.split("\n")

        def warn(line: int, message: str) -> None:
            warnings.append({"file": rel, "line": line, "message": message})

        for raw, line in _statements(text):
            if IGNORED_RE.match(raw):
                pass
            elif m := CREATE_TABLE_RE.match(raw):
                t = _new_table(tables, m.group(1), "table", rel, line, _doc_above(lines, line))
                for at, entry in _entries(raw, m.end(), close_paren(raw, m.end() - 1), line):
                    if entry.split(None, 1)[0].lower() in TABLE_WORDS:
                        if not _add_constraint(t, entry, at):
                            warn(at, f"Restricción no entendida: {squash(entry)[:80]}")
                    else:
                        _add_column(t, entry, rel, at)
            elif m := CREATE_VIEW_RE.match(raw):
                items = _select_items(raw, line)
                if items is None:
                    warn(line, f"Sentencia no entendida: {squash(raw)[:80]}")
                    continue
                v = _new_table(tables, m.group(1), "view", rel, line, _doc_above(lines, line))
                v["reads"] = [r.group(1) for r in READS_RE.finditer(raw)]
                for at, item in items:
                    alias = re.search(r"\bas\s+(\"?\w+\"?)$", item, re.I)
                    last = re.search(r"(\w+)$", item)
                    name = alias.group(1).strip('"') if alias else (last.group(1) if last else "")
                    if name:
                        v["columns"].append({"name": name, "type": "", "nullable": True, "default": None, "origin": f"{rel}:{at}"})
                    else:
                        warn(at, f"Columna sin nombre en la vista {v['table']}: {item}")
            elif m := CREATE_FUNCTION_RE.match(raw):
                header, body = _split_body(raw)
                language = re.search(r"\blanguage\s+(\w+)", header, re.I)
                functions[m.group(1)] = {
                    "name": m.group(1),
                    "origin": f"{rel}:{line}",
                    "file": rel,
                    "line": line,
                    "language": language.group(1).lower() if language else None,
                    "definer": bool(re.search(r"\bsecurity\s+definer\b", header, re.I)),
                    "trigger": bool(re.search(r"\breturns\s+trigger\b", header, re.I)),
                    "reads": [r.group(1) for r in READS_RE.finditer(body)],
                    "writes": [w.group(1) for w in WRITES_RE.finditer(body)],
                }
            elif m := CREATE_TRIGGER_RE.match(raw):
                ex, target = EXECUTE_RE.search(m.group(5)), tables.get(m.group(4))
                if ex is None or target is None:
                    warn(line, f"Sentencia no entendida: {squash(raw)[:80]}")
                else:
                    target["triggers"].append(
                        {
                            "name": m.group(1),
                            "when": squash(m.group(2)).lower(),
                            "event": squash(m.group(3)).lower(),
                            "function": ex.group(1),
                            "args": re.findall(r"'([^']*)'", ex.group(2)),
                            "origin": f"{rel}:{line}",
                            "static": True,
                        }
                    )
            elif m := CREATE_INDEX_RE.match(raw):
                close = close_paren(raw, m.end() - 1)
                where = re.match(r"\s*where\s+(.*)", raw[close + 1 :], re.I | re.S)
                if (target := tables.get(m.group(3))) is None:
                    warn(line, f"Tabla desconocida: {m.group(3)}")
                else:
                    target["indexes"].append(
                        {
                            "name": m.group(2),
                            "columns": [squash(c) for _, c in split_top(raw[m.end() : close])],
                            "unique": bool(m.group(1)),
                            "where": squash(where.group(1)) if where else None,
                            "line": line,
                        }
                    )
            elif m := CREATE_POLICY_RE.match(raw):
                if (target := tables.get(m.group(2))) is None:
                    warn(line, f"Tabla desconocida: {m.group(2)}")
                else:
                    target["policies"].append({"name": m.group(1), "sql": squash(m.group(3)), "origin": f"{rel}:{line}"})
            elif m := ALTER_RE.match(raw):
                t = tables.get(m.group(1))
                if t is None:
                    warn(line, f"Tabla desconocida: {m.group(1)}")
                else:
                    t["changes"].append(f"{rel}:{line}")
                    for at, entry in _entries(raw, m.start(2), len(raw), line):
                        if a := re.match(r"add\s+column\s+(.*)", entry, re.I | re.S):
                            _add_column(t, a.group(1), rel, at)
                        elif a := ADD_CONSTRAINT_RE.match(entry):
                            if not _add_constraint(t, a.group(1), at):
                                warn(at, f"Sentencia no entendida: {squash(entry)[:80]}")
                        elif a := re.match(r"drop\s+column\s+(\w+)", entry, re.I):
                            t["columns"] = [c for c in t["columns"] if c["name"] != a.group(1)]
                        elif a := re.match(r"drop\s+constraint\s+(\w+)", entry, re.I):
                            kept = [c for c in t["checks"] if c["name"] != a.group(1)]
                            if len(kept) == len(t["checks"]):
                                warn(at, f"Restricción inexistente: {a.group(1)}")
                            t["checks"] = kept
                        elif re.match(r"enable\s+row\s+level\s+security\b", entry, re.I):
                            t["rls"] = True
                        elif not re.match(r"alter\s+column\b", entry, re.I):
                            warn(at, f"Sentencia no entendida: {squash(entry)[:80]}")
            elif m := GRANT_RE.match(raw):
                privs, targets, roles = squash(m.group(1)), squash(m.group(2)), names(m.group(3))
                if re.match(r"function\s", targets, re.I):
                    for _, item in split_top(re.sub(r"^function\s+", "", targets, flags=re.I)):
                        fname = re.match(r"\s*(\w+)", item)
                        if fname is None or fname.group(1) not in functions:
                            warn(line, f"Función desconocida: {squash(item)}")
                        else:
                            functions[fname.group(1)].setdefault("grants", []).extend(roles)
                else:
                    for t in _targets(targets, tables, warn, line):
                        for role in roles:
                            granted = t["grants"].setdefault(role, {})
                            for _, priv in split_top(privs):
                                p = re.match(r"\s*(\w+)\s*(?:\(([^)]*)\))?", priv)
                                granted[p.group(1).lower()] = names(p.group(2)) if p.group(2) else True
            elif m := REVOKE_RE.match(raw):
                privs, targets, roles = squash(m.group(1)).lower(), squash(m.group(2)), names(m.group(3))
                for t in _targets(targets, tables, warn, line):
                    for role in roles:
                        if privs == "all":
                            t["grants"].pop(role, None)
                        else:
                            for _, priv in split_top(privs):
                                t["grants"].get(role, {}).pop(priv.strip(), None)
            elif DO_RE.match(raw):
                _, body = _split_body(raw)
                if re.search(r"\bexecute\b", body, re.I):
                    fmt = re.search(r"format\(\s*'((?:[^']|'')*)'", body)
                    warn(line, f"Bloque do que construye sentencias con execute format: {(fmt.group(1) if fmt else squash(body))[:70]}")
                else:
                    warn(line, f"Bloque do sin sentencias dinámicas: {squash(body)[:90]}")
            else:
                warn(line, f"Sentencia no entendida: {squash(raw)[:80]}")

    known = set(tables)
    for t in tables.values():
        for fk in t["foreign_keys"]:
            if fk["target_columns"] is None:
                target = tables.get(fk["target_table"])
                fk["target_columns"] = (target["pk"] or ["id"]) if target else ["id"]
            fk["target"] = f"{fk['target_table']}.{fk['target_columns'][-1]}"
        t["reads"] = sorted(n for n in set(t["reads"]) if n in known)
    for fn in functions.values():
        fn["reads"] = sorted(n for n in set(fn["reads"]) if n in known)
        fn["writes"] = sorted(n for n in set(fn["writes"]) if n in known)
    return {"tables": list(tables.values()), "functions": list(functions.values()), "warnings": warnings}
