#!/usr/bin/env python3
"""Architecture Atlas: línea de comandos.

Ejecútalo desde la raíz del repositorio con ``python3 tools/atlas/atlas.py <comando>``
(o ``uv run python tools/atlas/atlas.py``). Ver tools/atlas/README.md.
"""

from __future__ import annotations

import argparse
import json
import sys
import threading
import time
from datetime import date
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from atlas_engine import context as C  # noqa: E402
from atlas_engine import snapshot as S  # noqa: E402
from atlas_engine.config import CFG  # noqa: E402

WEB_DIST = S.ATLAS_DIR / "web" / "dist"
CODE_EXTENSIONS = (".ts", ".tsx", ".mts", ".cts", ".js", ".jsx", ".mjs", ".cjs")


def cmd_build(args: argparse.Namespace) -> None:
    if args.junit:
        sha = S.git("rev-parse", "HEAD")
        out = S.ingest_junit([Path(j) for j in args.junit], sha, note=args.note or "")
        print(f"resultados de pruebas registrados para {sha[:8]} -> {out.relative_to(S.ATLAS_DIR)}")
    snap = S.build_worktree()
    path = S.save(snap)
    index = S.rebuild_index()
    _report(snap, path, index)


def cmd_history(args: argparse.Namespace) -> None:
    ref = args.ref or S.integration_ref()
    current = S.knowledge_hash()
    have = S.existing_ids()
    for sha in reversed(S.history_commits(ref, args.limit)):
        meta = S.commit_meta(sha)
        meta["kind"] = "commit"
        sid = S.snapshot_id(meta)
        if sid in have and not args.rebuild:
            old = S.load(sid)
            if old["meta"].get("knowledge_hash") == current and old.get("schema") == S.SCHEMA_VERSION:
                continue
        snap = S.build_commit(sha)
        S.save(snap)
        print(f"  {sid}  {meta['subject'][:70]}")
    index = S.rebuild_index()
    print(f"{len(index['snapshots'])} instantáneas en la línea de tiempo")


def cmd_branch(args: argparse.Namespace) -> None:
    sha = S.git("rev-parse", args.ref)
    snap = S.build_commit(sha, label=args.ref)
    path = S.save(snap)
    index = S.rebuild_index()
    _report(snap, path, index)


def cmd_diff(args: argparse.Namespace) -> None:
    print(json.dumps(S.diff(S.load(args.a), S.load(args.b)), indent=1))


def cmd_check(args: argparse.Namespace) -> None:
    snap = S.build_worktree()
    k = snap["knowledge"]
    issues = k["issues"] + S.iteration_issues(k)
    broken = [i for i in issues if i["severity"] == "warning"]
    undeclared = [i for i in issues if i["severity"] == "undeclared"]
    if broken:
        print("Referencias que no se resuelven (corregir o quitar):")
        for i in broken:
            print(f"  {i['subject']}: {i['message']}")
    if undeclared:
        print("Código que ninguna declaración explica (declarar una capacidad o ampliar `owns`):")
        for i in undeclared:
            print(f"  {i['subject']}: {i['message']}")
    caps = [c for c in k["capabilities"] if not c.get("undeclared")]
    print(
        f"{len(caps)} capacidades, {len(k['rules'])} reglas, {len(k['plan']['items'])} elementos del plan, "
        f"{len(k['problems'])} problemas, {len(broken)} rotas, {len(undeclared)} sin declarar"
    )
    if args.strict and (broken or undeclared):
        sys.exit(1)


def cmd_context(args: argparse.Namespace) -> None:
    snap = S.build_worktree()
    k = snap["knowledge"]
    if not args.target:
        print(C.render_overview(snap), end="")
        return
    found = C.resolve_target(k, args.target)
    if not found:
        sys.exit(f"Atlas no conoce '{args.target}'.\n{C.suggestions(k)}")
    print(C.render(snap, *found), end="")


def cmd_iteration(args: argparse.Namespace) -> None:
    slug = args.slug
    path = S.KNOWLEDGE_DIR / "iterations" / f"{date.today().isoformat()}-{slug}.toml"
    if path.exists():
        sys.exit(f"{path} ya existe")
    template = (S.ATLAS_DIR / "knowledge" / "iterations" / "_TEMPLATE.toml.txt").read_text()
    path.write_text(
        template.replace("{{ID}}", f"{date.today().isoformat()}-{slug}").replace("{{DATE}}", str(date.today()))
    )
    print(f"creado {path.relative_to(S.REPO_ROOT)}")


def _report(snap: dict, path: Path, index: dict) -> None:
    k = snap["knowledge"]
    m = snap["meta"]
    print(f"instantánea {m['id']} ({m['kind']}, {m['short']}: {m['subject'][:60]})")
    print(
        f"  dominios {len(k['domains'])}, capacidades {len(k['capabilities'])}, reglas {len(k['rules'])}, "
        f"flujos {len(k['flows'])}, elementos del plan {len(k['plan']['items'])}, problemas {len(k['problems'])}"
    )
    print(f"  avisos {len(k['issues'])} (ejecuta `atlas.py check` para verlos)")
    entry = next((e for e in index["snapshots"] if e["id"] == m["id"]), None)
    d = entry and entry.get("diff_from_previous")
    if d and not d["empty"]:
        caps = d["capabilities"]
        print(
            f"  frente a la anterior: +{len(caps['added'])}/-{len(caps['removed'])} capacidades, "
            f"{len(caps['status_changed'])} cambio(s) de estado, "
            f"+{len(d['endpoints']['added'])}/-{len(d['endpoints']['removed'])} endpoints"
        )
    print(f"  escrito {path.relative_to(S.REPO_ROOT)}")


class Handler(SimpleHTTPRequestHandler):
    lock = threading.Lock()
    live: dict = {"rev": 0, "error": None}  # bumped by _watch; the page polls it

    def translate_path(self, path: str) -> str:
        clean = path.split("?", 1)[0].split("#", 1)[0]
        if clean.startswith("/data/"):
            target = (S.DATA_DIR / clean[len("/data/") :]).resolve()
            if S.DATA_DIR.resolve() in target.parents:
                return str(target)
            return str(S.DATA_DIR / "__missing__")
        target = (WEB_DIST / clean.lstrip("/")).resolve()
        outside = target != WEB_DIST.resolve() and WEB_DIST.resolve() not in target.parents
        if outside or not target.exists() or target.is_dir() and not (target / "index.html").exists():
            return str(WEB_DIST / "index.html")
        return str(target)

    def end_headers(self) -> None:
        if self.path.startswith("/data/"):
            self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self) -> None:  # noqa: N802
        if self.path != "/api/live":
            super().do_GET()
            return
        body = json.dumps(self.live).encode()
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self) -> None:  # noqa: N802
        if self.path != "/api/rebuild":
            self.send_error(HTTPStatus.NOT_FOUND)
            return
        with self.lock:
            try:
                snap = S.build_worktree()
                S.save(snap)
                S.rebuild_index()
                body = json.dumps({"ok": True, "id": snap["meta"]["id"]}).encode()
                self.send_response(HTTPStatus.OK)
            except Exception as exc:  # the UI keeps the last snapshot on failure
                body = json.dumps({"ok": False, "error": str(exc)}).encode()
                self.send_response(HTTPStatus.INTERNAL_SERVER_ERROR)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, format: str, *args: object) -> None:  # noqa: A002
        if not self.path.startswith(("/assets/", "/data/", "/api/live")):
            super().log_message(format, *args)


def _watched_files() -> list[Path]:
    """Declarations, configuration, analysed code and schema files whose changes rebuild the snapshot."""
    files = [*S.KNOWLEDGE_DIR.rglob("*.toml"), S.ATLAS_DIR / "atlas.toml"]
    files += [p for folder in CFG.code for p in (S.REPO_ROOT / folder).rglob("*") if p.suffix in CODE_EXTENSIONS]
    files += [S.REPO_ROOT / name for name in CFG.schema]
    return [f for f in files if f.is_file()]


def _watch() -> None:
    """Rebuild the snapshot when knowledge or the analysed code changes."""

    def stamp() -> float:
        return max((p.stat().st_mtime for p in _watched_files()), default=0.0)

    seen = 0.0
    while True:
        try:
            now = stamp()
            if now != seen:
                seen = now
                with Handler.lock:
                    S.save(S.build_worktree())
                    S.rebuild_index()
                Handler.live = {"rev": Handler.live["rev"] + 1, "error": None}
        except Exception as exc:  # the page keeps the last good snapshot and shows why
            Handler.live = {"rev": Handler.live["rev"], "error": f"{type(exc).__name__}: {exc}"}
        time.sleep(0.4)


def cmd_serve(args: argparse.Namespace) -> None:
    if not (WEB_DIST / "index.html").exists():
        sys.exit(
            "Falta web/dist: ejecuta `npm --prefix tools/atlas/web install && npm --prefix tools/atlas/web run build`"
        )
    if not (S.DATA_DIR / "index.json").exists():
        print("no hay instantáneas todavía; se construye una desde la copia actual")
        S.save(S.build_worktree())
        S.rebuild_index()
    server = ThreadingHTTPServer((args.host, args.port), Handler)
    threading.Thread(target=_watch, daemon=True).start()
    print(f"Architecture Atlas de {CFG.name} en http://{args.host}:{args.port}/")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


def main() -> None:
    p = argparse.ArgumentParser(prog="atlas", description=f"Architecture Atlas de {CFG.name}.")
    sub = p.add_subparsers(dest="cmd", required=True)

    b = sub.add_parser("build", help="instantánea de la copia actual y actualización de la línea de tiempo")
    b.add_argument("--junit", action="append", help="informe JUnit del Node test reporter para HEAD (repetible)")
    b.add_argument("--note", help="nota guardada con los resultados de pruebas (p. ej. cómo se ejecutó la suite)")
    b.set_defaults(fn=cmd_build)

    h = sub.add_parser("history", help="instantáneas retroactivas de los commits de primer nivel de una rama")
    h.add_argument(
        "--ref",
        help=f"por defecto, la primera rama de {', '.join(CFG.refs)} que exista; la variable ATLAS_REF tiene prioridad",
    )
    h.add_argument("--limit", type=int, default=15)
    h.add_argument("--rebuild", action="store_true", help="reconstruir aunque esté al día")
    h.set_defaults(fn=cmd_history)

    br = sub.add_parser("branch", help="instantánea de una rama o commit sin integrar (marcada como provisional)")
    br.add_argument("ref")
    br.set_defaults(fn=cmd_branch)

    d = sub.add_parser("diff", help="diferencias relevantes entre dos ids de instantánea")
    d.add_argument("a")
    d.add_argument("b")
    d.set_defaults(fn=cmd_diff)

    c = sub.add_parser("check", help="valida las declaraciones contra el código actual")
    c.add_argument(
        "--strict", action="store_true", help="sale con código 1 si hay referencias rotas o código sin declarar"
    )
    c.set_defaults(fn=cmd_check)

    cx = sub.add_parser("context", help="muestra lo que Atlas sabe de un dominio, capacidad, flujo, problema o ruta")
    cx.add_argument(
        "target",
        nargs="?",
        help="id o nombre de dominio, id de capacidad, flujo, problema, elemento del plan, decisión o ruta de archivo; "
        "sin argumento, resumen general",
    )
    cx.set_defaults(fn=cmd_context)

    it = sub.add_parser("iteration", help="crea un registro de iteración a partir de la plantilla")
    it.add_argument("slug")
    it.set_defaults(fn=cmd_iteration)

    s = sub.add_parser("serve", help="sirve el explorador y las instantáneas")
    s.add_argument("--host", default="127.0.0.1")
    s.add_argument("--port", type=int, default=CFG.port)
    s.set_defaults(fn=cmd_serve)

    args = p.parse_args()
    args.fn(args)


if __name__ == "__main__":
    main()
