"""Database schema as left by the migrations, applied in order (no database needed).

Reads the SQL text inside ``backend/migrations/versions/*.py``: tables, views, every
``ALTER TABLE``, keys, triggers, row-level security, privileges and functions. Each
fact keeps the ``path:line`` it came from. Statements it cannot apply end up in
``issues`` instead of being ignored.
"""

from __future__ import annotations

import ast
import re
from pathlib import Path

NAME = r"hg\.(\w+)"
TABLE_WORDS = {"PRIMARY", "UNIQUE", "CHECK", "FOREIGN", "CONSTRAINT", "EXCLUDE"}
COLUMN_END = re.compile(r"\b(NOT\s+NULL|NULL|DEFAULT|PRIMARY|UNIQUE|CHECK|REFERENCES|GENERATED|CONSTRAINT)\b")
FK_RE = re.compile(r"FOREIGN\s+KEY\s*\(([^)]*)\)\s*REFERENCES\s+hg\.(\w+)\s*\(([^)]*)\)")
REF_RE = re.compile(r"REFERENCES\s+hg\.(\w+)\s*\(([^)]*)\)")
ON_DELETE_RE = re.compile(r"ON\s+DELETE\s+(RESTRICT|CASCADE|NO\s+ACTION|SET\s+NULL|SET\s+DEFAULT)")
STATEMENT_RE = re.compile(
    rf"CREATE\s+(?:UNLOGGED\s+)?TABLE\s+{NAME}\s*(?P<table>\()"
    rf"|ALTER\s+TABLE\s+{NAME}\s+(?P<alter>[A-Z])"
    rf"|CREATE\s+VIEW\s+{NAME}(?P<view>\s)"
    rf"|CREATE\s+(?:OR\s+REPLACE\s+)?FUNCTION\s+{NAME}\s*(?P<function>\()"
    rf"|CREATE\s+TRIGGER\s+(\w+)\s+(?P<trigger>BEFORE|AFTER)"
    rf"|CREATE\s+POLICY\s+(\w+)\s+ON\s+{NAME}(?P<policy>\s)"
    r"|(?P<grant>GRANT)\s+(?!EXECUTE)"
    r"|(?P<revoke>REVOKE)\s+(?!ALL\s+ON\s+FUNCTION)"
    rf"|(?P<drop>DROP)\s+(?:TABLE|VIEW|TRIGGER|POLICY)"
)
READS_RE = re.compile(rf"\b(?:FROM|JOIN)\s+{NAME}", re.IGNORECASE)
WRITES_RE = re.compile(rf"\b(?:INSERT\s+INTO|UPDATE|DELETE\s+FROM)\s+{NAME}", re.IGNORECASE)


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


def clean(sql: str) -> str:
    sql = sql.replace("{SLUG}", "'<slug>'").replace("@SLUG@", "'<slug>'").replace("{{", "{").replace("}}", "}")
    return re.sub(r"\s+", " ", re.sub(r"--[^\n]*", "", sql)).replace("hg.", "").strip()


def names(cols: str) -> list[str]:
    return [c.strip() for c in cols.split(",") if c.strip()]


def _blank_docstrings(text: str) -> str:
    """Replace prose docstrings by spaces so SQL named in them is not read as SQL."""
    lines = text.splitlines(keepends=True)
    tree = ast.parse(text)
    for node in [tree, *(n for n in tree.body if isinstance(n, ast.FunctionDef))]:
        if ast.get_docstring(node) is not None:
            doc = node.body[0]
            for i in range(doc.lineno - 1, doc.end_lineno):
                lines[i] = re.sub(r"[^\n]", " ", lines[i])
    return "".join(lines)


def read_schema(root: Path) -> dict:
    tables: dict[str, dict] = {}
    functions: dict[str, dict] = {}
    issues: list[str] = []

    def add_fk(t: dict, cols: str, target: str, tcols: str, rest: str, line: int) -> None:
        on_delete = ON_DELETE_RE.search(rest)
        columns, target_columns = names(cols), names(tcols)
        t["foreign_keys"].append(
            {
                "columns": columns,
                "target_columns": target_columns,
                # The last column is the one that names the link; the others repeat the owner (site_id).
                "column": columns[-1],
                "target_table": target,
                "target": f"{target}.{target_columns[-1]}",
                "ondelete": re.sub(r"\s+", " ", on_delete.group(1)).lower() if on_delete else None,
                "line": line,
            }
        )

    def add_check(t: dict, entry: str, name: str) -> None:
        for m in re.finditer(r"\bCHECK\s*\(", entry):
            taken = {c["name"] for c in t["checks"]}
            unique, n = name, 0
            while unique in taken:
                n += 1
                unique = f"{name}{n}"
            sql = clean(entry[m.end() : close_paren(entry, m.end() - 1)])
            t["checks"].append({"name": unique, "sql": sql})

    def add_column(t: dict, entry: str, ref: str, line: int) -> None:
        name, _, rest = entry.partition(" ")
        end = COLUMN_END.search(rest)
        primary = bool(re.search(r"\bPRIMARY\s+KEY\b", rest))
        generated = "GENERATED" in rest
        default = re.search(r"\bDEFAULT\s+(.+?)(?=\s+(?:CHECK|NOT|NULL|UNIQUE|REFERENCES|PRIMARY)\b|$)", rest, re.S)
        t["columns"].append(
            {
                "name": name,
                "line": line,
                "type": clean(rest[: end.start()] if end else rest),
                "nullable": not primary and not re.search(r"\bNOT\s+NULL\b", rest),
                "default": "calculado" if generated else clean(default.group(1)) if default else None,
                "origin": f"{ref}:{line}",
            }
        )
        if primary:
            t["pk"] = [name]
        if re.search(r"\bUNIQUE\b", rest):
            t["uniques"].append([name])
        if r := REF_RE.search(rest):
            add_fk(t, name, r.group(1), r.group(2), rest, line)
        add_check(t, rest, f"{t['table']}_{name}_check")

    def add_constraint(t: dict, entry: str, line: int) -> None:
        named = re.match(r"CONSTRAINT\s+(\w+)\s+", entry)
        body = entry[named.end() :] if named else entry
        if m := FK_RE.match(body):
            add_fk(t, m.group(1), m.group(2), m.group(3), body, line)
        elif m := re.match(r"PRIMARY\s+KEY\s*\(([^)]*)\)", body):
            t["pk"] = names(m.group(1))
        elif m := re.match(r"UNIQUE[^(]*\(([^)]*)\)", body):
            t["uniques"].append(names(m.group(1)))
        elif re.match(r"CHECK\b", body):
            add_check(t, body, named.group(1) if named else f"{t['table']}_check")
        else:
            issues.append(f"{t['table']}: {clean(entry)[:80]}")

    for path in sorted((root / "backend" / "migrations" / "versions").glob("*.py")):
        text = _blank_docstrings(path.read_text(encoding="utf-8"))
        rel = path.relative_to(root).as_posix()

        def line_at(pos: int, text: str = text) -> int:
            return text.count("\n", 0, pos) + 1

        def new(name: str, kind: str, line: int, rel: str = rel) -> dict:
            keys = ("columns", "foreign_keys", "relationships", "pk", "uniques", "checks", "triggers", "policies", "reads")
            tables[name] = {
                **{k: [] for k in keys},
                **{"table": name, "kind": kind, "class": "", "module": "", "path": rel, "line": line, "doc": ""},
                **{"rls": False, "grants": {}, "changes": [f"{rel}:{line}"]},
            }
            return tables[name]

        for m in STATEMENT_RE.finditer(text):
            kind = m.lastgroup
            line = line_at(m.start())
            found = [g for g in m.groups() if g and g != m.group(kind)]
            end = text.find(";", m.end())
            quote = text.find('"""', m.end())
            end = min(x for x in (end, quote, len(text)) if x >= 0)
            sql = text[m.start() : end]
            if kind == "table":
                t = new(found[0], "table", line)
                if "UNLOGGED" in m.group(0):
                    t["unlogged"] = True
                base = m.end()
                for offset, raw in split_top(text[base : close_paren(text, base - 1)]):
                    entry = raw.strip()
                    at = line_at(base + offset + len(raw) - len(raw.lstrip()))
                    if entry.split(None, 1)[0].upper() in TABLE_WORDS:
                        add_constraint(t, entry, at)
                    else:
                        add_column(t, entry, rel, at)
            elif kind == "alter":
                t = tables[found[0]]
                base = m.start("alter")
                t["changes"].append(f"{rel}:{line}")
                for offset, raw in split_top(text[base:end]):
                    entry = raw.strip()
                    at = line_at(base + offset + len(raw) - len(raw.lstrip()))
                    if a := re.match(r"ADD\s+COLUMN\s+", entry):
                        add_column(t, entry[a.end() :], rel, at)
                    elif re.match(r"ADD\s+(CONSTRAINT|CHECK|UNIQUE|FOREIGN|PRIMARY)", entry):
                        add_constraint(t, entry[3:].strip(), at)
                    elif a := re.match(r"DROP\s+COLUMN\s+(\w+)", entry):
                        t["columns"] = [c for c in t["columns"] if c["name"] != a.group(1)]
                    elif a := re.match(r"DROP\s+CONSTRAINT\s+(\w+)", entry):
                        kept = [c for c in t["checks"] if c["name"] != a.group(1)]
                        if len(kept) == len(t["checks"]):
                            issues.append(f"{rel}:{at}: constraint {a.group(1)} not found")
                        t["checks"] = kept
                    elif re.match(r"ENABLE\s+ROW\s+LEVEL\s+SECURITY", entry):
                        t["rls"] = True
                    else:
                        issues.append(f"{rel}:{at}: {clean(entry)[:80]}")
            elif kind == "view":
                t = new(found[0], "view", line)
                t["reads"] = sorted(set(READS_RE.findall(sql)))
                depth, last = 0, 0
                for i, ch in enumerate(sql):
                    depth += {"(": 1, ")": -1}.get(ch, 0)
                    if depth == 0 and sql.startswith("SELECT", i):
                        last = i + 6
                depth, stop = 0, len(sql)
                for i in range(last, len(sql)):
                    depth += {"(": 1, ")": -1}.get(sql[i], 0)
                    is_from = re.match(r"\sFROM\s", sql[i : i + 6]) and not sql[:i].endswith("DISTINCT")
                    if depth == 0 and is_from:
                        stop = i
                        break
                for offset, raw in split_top(sql[last:stop]):
                    at = line_at(m.start() + last + offset + len(raw) - len(raw.lstrip()))
                    name = re.search(r"(\w+)\s*$", raw).group(1)
                    column = {"name": name, "line": at, "type": "", "nullable": True, "default": None}
                    t["columns"].append({**column, "origin": f"{rel}:{at}"})
            elif kind == "function":
                body_at = text.index("$$", m.end())
                body = text[body_at + 2 : text.index("$$", body_at + 2)]
                functions[found[0]] = {
                    "name": found[0],
                    "origin": f"{rel}:{line}",
                    "definer": "SECURITY DEFINER" in text[m.end() : body_at],
                    "reads": sorted(set(READS_RE.findall(body))),
                    "writes": sorted(set(WRITES_RE.findall(body))),
                }
            elif kind == "trigger":
                g = re.search(rf"(BEFORE|AFTER)\s+(.+?)\s+ON\s+{NAME}.*EXECUTE\s+FUNCTION\s+{NAME}\s*\((.*)\)", sql, re.S)
                tables[g.group(3)]["triggers"].append(
                    {
                        "name": found[0],
                        "when": g.group(1).lower(),
                        "event": clean(g.group(2)),
                        "function": g.group(4),
                        "args": re.findall(r"'(\w+)'", g.group(5)),
                        "origin": f"{rel}:{line}",
                    }
                )
            elif kind == "policy":
                tables[found[1]]["policies"].append(
                    {"name": found[0], "sql": clean(sql).split(found[1], 1)[1].strip(), "origin": f"{rel}:{line}"}
                )
            elif kind == "grant":
                g = re.match(r"GRANT\s+(.+?)\s+ON\s+(.+?)\s+TO\s+(.+)$", sql, re.S)
                for target in re.findall(NAME, g.group(2)):
                    for role in names(g.group(3)):
                        granted = tables[target]["grants"].setdefault(role, {})
                        for _, priv in split_top(g.group(1)):
                            p = re.match(r"\s*(\w+)\s*(?:\(([^)]*)\))?", priv)
                            granted[p.group(1).lower()] = names(p.group(2)) if p.group(2) else True
            elif kind == "revoke":
                if not re.search(r"FROM\s+PUBLIC\s*$", sql):
                    issues.append(f"{rel}:{line}: {clean(sql)[:80]}")
            else:
                issues.append(f"{rel}:{line}: {clean(sql)[:80]}")
    return {"tables": list(tables.values()), "functions": list(functions.values()), "issues": issues}
