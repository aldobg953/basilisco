"""Tables that each symbol and endpoint reads or writes.

It is a static reading: the SQL text a symbol holds and the SQL functions it calls show what the
code *can* touch, not what one request touched.
"""

from __future__ import annotations

import re
from typing import TYPE_CHECKING

from . import trace

if TYPE_CHECKING:
    from .knowledge import Index

READS_RE = re.compile(r"\b(?:from|join)\s+\"?([a-z_][a-z0-9_]*)", re.I)
WRITES_RE = re.compile(r"\b(?:insert\s+into|delete\s+from|(?<!for\s)update)\s+\"?([a-z_][a-z0-9_]*)", re.I)


def symbol_access(idx: Index, module: str, qual: str) -> tuple[set[str], set[str]]:
    """Tables read and written by one symbol, directly in its SQL or through the SQL functions it calls."""
    text = "\n".join(s["text"] for s in idx.modules[module].get("sql", {}).get(qual, []))
    reads = {t for t in READS_RE.findall(text) if t in idx.tables}
    writes = {t for t in WRITES_RE.findall(text) if t in idx.tables}
    for name, fn in idx.sql_functions.items():
        if re.search(rf"\b{re.escape(name)}\s*\(", text):
            reads.update(fn["reads"])
            writes.update(fn["writes"])
    return reads, writes


def endpoint_access(idx: Index, ep: dict) -> dict[str, dict]:
    """``{table: {"mode": "R" | "W" | "RW", "via": ["<file>:<line> <qual>", ...]}}`` for every symbol the endpoint reaches."""
    out: dict[str, dict] = {}
    for module, qual, _depth, _parent in trace.reach(idx, (ep["module"], ep["function"])):
        reads, writes = symbol_access(idx, module, qual)
        sym = idx.symbol(module, qual)
        via = f"{sym['file']}:{sym['line']} {qual}"
        for mode, tables in (("R", reads), ("W", writes)):
            for table in tables:
                entry = out.setdefault(table, {"modes": set(), "via": set()})
                entry["modes"].add(mode)
                entry["via"].add(via)
    return {t: {"mode": "".join(sorted(v["modes"])), "via": sorted(v["via"])} for t, v in sorted(out.items())}
