"""Which tables each endpoint reads or writes.

Follows every call an endpoint can make (guards and database functions included) and
looks at the SQL and the SQLAlchemy statements of each function on the way. It is a
static reading: it lists what the code *can* touch, not what one request touched.
"""

from __future__ import annotations

import ast
import re
from pathlib import Path

from .dbschema import READS_RE, WRITES_RE
from .extract import _dotted
from .knowledge import Index

DB_FUNCTION_RE = re.compile(r"\bhg\.(\w+)\(")
JOINED_STRINGS_RE = re.compile(r'"\s*\n?\s*f?"')


class Access:
    def __init__(self, idx: Index, root: Path) -> None:
        self.idx = idx
        self.functions = {f["name"]: f for f in idx.x["functions"]}
        self.classes = {(t["module"], t["class"]): t["table"] for t in idx.x["tables"] if t["module"]}
        self.source: dict[str, str] = {}
        self.tree: dict[str, ast.Module] = {}
        self.constants: dict[str, dict[str, str]] = {}
        for name, info in idx.modules.items():
            text = (root / info["path"]).read_text(encoding="utf-8")
            self.source[name] = text
            self.tree[name] = ast.parse(text)
            self.constants[name] = {
                t.id: ast.get_source_segment(text, node) or ""
                for node in self.tree[name].body
                if isinstance(node, ast.Assign)
                for t in node.targets
                if isinstance(t, ast.Name)
            }

    def _constant(self, mod: str, word: str) -> tuple[str, str] | None:
        """Module-level constant named ``word`` in ``mod``, local or imported."""
        if word in self.constants[mod]:
            return mod, word
        for imp in self.idx.modules[mod]["imports"]:
            if imp["symbol"] == word and word in self.constants.get(imp["module"], {}):
                return imp["module"], word
        return None

    def _text(self, mod: str, qual: str) -> str:
        """Source of a function plus the module constants it uses (its SQL lives there)."""
        sym = self.idx.modules[mod]["symbols"][qual]
        lines = self.source[mod].splitlines()
        out = "\n".join(lines[sym["line"] - 1 : sym["end"]])
        doc = sym.get("doc")
        queue, seen = [(mod, out)], set()
        parts = [out]
        while queue:
            where, text = queue.pop()
            for word in set(re.findall(r"\b_?[A-Z][A-Z0-9_]+\b", text)):
                found = self._constant(where, word)
                if found and found not in seen:
                    seen.add(found)
                    parts.append(self.constants[found[0]][word])
                    queue.append((found[0], parts[-1]))
        joined = "\n".join(parts)
        if doc:
            joined = joined.replace(doc, "")
        return JOINED_STRINGS_RE.sub("", joined)

    def touches(self, mod: str, qual: str) -> tuple[set[str], set[str]]:
        text = self._text(mod, qual)
        tables = self.idx.tables
        reads = {t for t in READS_RE.findall(text) if t in tables}
        writes = {t for t in WRITES_RE.findall(text) if t in tables}
        for name in DB_FUNCTION_RE.findall(text):
            if fn := self.functions.get(name):
                reads.update(fn["reads"])
                writes.update(fn["writes"])
        for ref in self.idx.modules[mod]["refs"].get(qual, []):
            table = self.classes.get(self.idx.canonical(ref) or ("", ""))
            if not table:
                continue
            cls = ref.rsplit(".", 1)[-1]
            if re.search(rf"\b(?:insert|update|delete)\(\s*{cls}\b|\badd\(\s*{cls}\(", text):
                writes.add(table)
            if "with_for_update()" in text and re.search(rf"\b{table}\.\w+ = ", text):
                writes.add(table)
            if re.search(rf"\b(?:select|exists|join|outerjoin|get|select_from)\([^\n]*\b{cls}\b|\n\s+{cls}\.\w+,", text):
                reads.add(table)
        return reads, writes

    def _resolve(self, dotted: str) -> tuple[str, str] | None:
        found = self.idx.canonical(dotted)
        if not found or not found[1]:
            return None
        sym = self.idx.modules[found[0]]["symbols"][found[1]]
        return found if sym["kind"] == "function" else None

    def _indirect(self, mod: str, qual: str) -> list[str]:
        """Functions reached without a plain call: passed as a value, or methods of a local object."""
        sym = self.idx.modules[mod]["symbols"][qual]
        node = next(
            n
            for n in ast.walk(self.tree[mod])
            if isinstance(n, ast.FunctionDef | ast.AsyncFunctionDef) and n.lineno == sym["line"]
        )
        imports = {i["symbol"]: f"{i['module']}.{i['symbol']}" for i in self.idx.modules[mod]["imports"] if i["symbol"]}
        local = {q: f"{mod}.{q}" for q in self.idx.modules[mod]["symbols"] if "." not in q}
        scope = {**local, **imports}
        top = {n.name: n for n in self.tree[mod].body if isinstance(n, ast.FunctionDef)}
        for sub in ast.walk(node):
            if isinstance(sub, ast.Assign) and isinstance(sub.value, ast.Call):
                cls = scope.get(getattr(sub.value.func, "id", ""))
                found = self.idx.canonical(cls) if cls else None
                if found and found[1] and self.idx.modules[found[0]]["symbols"][found[1]]["kind"] == "class":
                    scope.update({t.id: cls for t in sub.targets if isinstance(t, ast.Name)})
            elif isinstance(sub, ast.Call) and isinstance(sub.func, ast.Name) and sub.func.id in top:
                # serve(lambda reader: reader.index(x)): the class comes from serve's annotation.
                for arg, param in zip(sub.args, top[sub.func.id].args.args, strict=False):
                    if isinstance(arg, ast.Lambda) and param.annotation is not None:
                        for ann in ast.walk(param.annotation):
                            if isinstance(ann, ast.Name) and ann.id in imports and ann.id != "Callable":
                                scope.update({a.arg: imports[ann.id] for a in arg.args.args})
        out = []
        for sub in ast.walk(node):
            if isinstance(sub, ast.Name | ast.Attribute) and (dotted := _dotted(sub)):
                head, _, rest = dotted.partition(".")
                if head in scope:
                    out.append(scope[head] + (f".{rest}" if rest else ""))
        return out

    def endpoint(self, ep: dict) -> dict[str, dict]:
        """``{table: {"mode": "R" | "W" | "RW", "via": ["path:line function", …]}}``."""
        roots = [(ep["module"], ep["function"])]
        for dep in ep["dependencies"]:
            target = "gate" if dep.startswith("gate(") else dep.split("(")[0].rsplit(".", 1)[-1]
            if found := self._resolve(f"{ep['module']}.{target}"):
                roots.append(found)
        out: dict[str, dict] = {}
        seen: set[tuple[str, str]] = set()
        while roots:
            mod, qual = roots.pop()
            if (mod, qual) in seen or qual not in self.idx.modules.get(mod, {"symbols": {}})["symbols"]:
                continue
            seen.add((mod, qual))
            info = self.idx.modules[mod]
            reads, writes = self.touches(mod, qual)
            for mode, tables in (("R", reads), ("W", writes)):
                for table in tables:
                    entry = out.setdefault(table, {"mode": set(), "via": set()})
                    entry["mode"].add(mode)
                    entry["via"].add(f"{info['path']}:{info['symbols'][qual]['line']} {qual}")
            targets = [c["target"] for c in info["calls"].get(qual, [])] + self._indirect(mod, qual)
            roots += [found for t in targets if (found := self._resolve(t))]
        return {t: {"mode": "".join(sorted(v["mode"])), "via": sorted(v["via"])} for t, v in sorted(out.items())}
