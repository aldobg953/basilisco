"""Atlas settings, read once from tools/atlas/atlas.toml (the only source of names, paths and layers)."""

from __future__ import annotations

import re
import tomllib
from dataclasses import dataclass, field, fields
from pathlib import Path

ATLAS_DIR = Path(__file__).resolve().parent.parent
REPO_ROOT = ATLAS_DIR.parent.parent
TOML_PATH = ATLAS_DIR / "atlas.toml"


@dataclass(frozen=True)
class Config:
    name: str = ""
    port: int = 0
    refs: list[str] = field(default_factory=list)
    code: list[str] = field(default_factory=list)
    pages: str = ""
    schema: list[str] = field(default_factory=list)
    docs: list[str] = field(default_factory=list)
    env_example: str = ""
    tests: list[str] = field(default_factory=list)
    ignore: list[str] = field(default_factory=list)
    test_layers: dict[str, str] = field(default_factory=dict)
    layers: dict[str, str] = field(default_factory=dict)
    services: dict[str, list[str]] = field(default_factory=dict)
    service_names: dict[str, str] = field(default_factory=dict)
    acknowledged: list[dict[str, str]] = field(default_factory=list)


def _load() -> Config:
    if not TOML_PATH.is_file():
        raise SystemExit("Falta tools/atlas/atlas.toml")
    with TOML_PATH.open("rb") as fh:
        data = tomllib.load(fh)
    return Config(**{f.name: data[f.name] for f in fields(Config) if f.name in data})


CFG = _load()


def glob_match(pattern: str, path: str) -> bool:
    """Full match. `**/` is any folders (none too), `**` anything, `*` anything but `/`, `?` one char but `/`."""
    regex, i = [], 0
    while i < len(pattern):
        if pattern.startswith("**/", i):
            regex.append("(?:.*/)?")
            i += 3
        elif pattern.startswith("**", i):
            regex.append(".*")
            i += 2
        elif pattern[i] == "*":
            regex.append("[^/]*")
            i += 1
        elif pattern[i] == "?":
            regex.append("[^/]")
            i += 1
        else:
            regex.append(re.escape(pattern[i]))
            i += 1
    return re.fullmatch("".join(regex), path) is not None


def layer_of(path: str) -> str:
    return next((layer for pattern, layer in CFG.layers.items() if glob_match(pattern, path)), "service")


def test_layer_of(path: str) -> str:
    return next((layer for pattern, layer in CFG.test_layers.items() if glob_match(pattern, path)), "unit")


def acknowledged_reason(file: str, message: str) -> str | None:
    for entry in CFG.acknowledged:
        if entry.get("file") == file and entry.get("contains", "") in message:
            return entry.get("reason")
    return None
