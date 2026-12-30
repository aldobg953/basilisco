#!/usr/bin/env python3
"""HG-ADMIN-AGENCIES Architecture Atlas command line.

Run from the repository root with ``python3 tools/atlas/atlas.py <command>``
(or ``uv run python tools/atlas/atlas.py``). See tools/atlas/README.md.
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

WEB_DIST = S.ATLAS_DIR / "web" / "dist"


def cmd_build(args: argparse.Namespace) -> None:
    if args.junit:
        sha = S.git("rev-parse", "HEAD")
        out = S.ingest_junit([Path(j) for j in args.junit], sha, note=args.note or "")
        print(f"test results recorded for {sha[:8]} -> {out.relative_to(S.ATLAS_DIR)}")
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
    print(f"{len(index['snapshots'])} snapshots in timeline")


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
    issues = snap["knowledge"]["issues"]
    broken = [i for i in issues if i["severity"] == "warning"]
    undeclared = [i for i in issues if i["severity"] == "undeclared"]
    if broken:
        print("Evidence that no longer resolves (fix or remove the reference):")
        for i in broken:
            print(f"  {i['subject']}: {i['message']}")
    if undeclared:
        print("Code that no declaration explains (declare a capability or extend `owns`):")
        for i in undeclared:
            print(f"  {i['subject']}: {i['message']}")
    caps = [c for c in snap["knowledge"]["capabilities"] if not c.get("undeclared")]
    print(
        f"{len(caps)} capabilities, {len(snap['knowledge']['rules'])} rules, "
        f"{len(broken)} broken reference(s), {len(undeclared)} undeclared item(s)"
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
        sys.exit(f"Atlas does not know '{args.target}'.\n{C.suggestions(k)}")
    print(C.render(snap, *found), end="")


def cmd_iteration(args: argparse.Namespace) -> None:
    slug = args.slug
    path = S.KNOWLEDGE_DIR / "iterations" / f"{date.today().isoformat()}-{slug}.toml"
    if path.exists():
        sys.exit(f"{path} already exists")
    template = (S.ATLAS_DIR / "knowledge" / "iterations" / "_TEMPLATE.toml.txt").read_text()
    path.write_text(
        template.replace("{{ID}}", f"{date.today().isoformat()}-{slug}").replace("{{DATE}}", str(date.today()))
    )
    print(f"created {path.relative_to(S.REPO_ROOT)}")


def _report(snap: dict, path: Path, index: dict) -> None:
    k = snap["knowledge"]
    m = snap["meta"]
    print(f"snapshot {m['id']} ({m['kind']}, {m['short']}: {m['subject'][:60]})")
    print(
        f"  domains {len(k['domains'])}, capabilities {len(k['capabilities'])}, "
        f"rules {len(k['rules'])}, flows {len(k['flows'])}"
    )
    print(f"  issues {len(k['issues'])} (run `atlas.py check` to list)")
    entry = next((e for e in index["snapshots"] if e["id"] == m["id"]), None)
    d = entry and entry.get("diff_from_previous")
    if d and not d["empty"]:
        caps = d["capabilities"]
        print(
            f"  vs previous: +{len(caps['added'])}/-{len(caps['removed'])} capabilities, "
            f"{len(caps['status_changed'])} status change(s), "
            f"+{len(d['endpoints']['added'])}/-{len(d['endpoints']['removed'])} endpoints"
        )
    print(f"  written {path.relative_to(S.REPO_ROOT)}")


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
        if not target.exists() or target.is_dir() and not (target / "index.html").exists():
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


def _watch() -> None:
    """Rebuild the snapshot when knowledge or the analysed code changes."""

    def stamp() -> float:
        roots = ((S.KNOWLEDGE_DIR, "*.toml"), (S.REPO_ROOT / "backend" / "migrations", "*.py"), (S.REPO_ROOT / "backend" / "app", "*.py"))
        return max(p.stat().st_mtime for root, pattern in roots for p in root.rglob(pattern))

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
            "web/dist is missing: run `npm --prefix tools/atlas/web install && npm --prefix tools/atlas/web run build`"
        )
    if not (S.DATA_DIR / "index.json").exists():
        print("no snapshots yet; building one from the current checkout")
        S.save(S.build_worktree())
        S.rebuild_index()
    server = ThreadingHTTPServer((args.host, args.port), Handler)
    threading.Thread(target=_watch, daemon=True).start()
    print(f"Architecture Atlas on http://{args.host}:{args.port}/")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


def main() -> None:
    p = argparse.ArgumentParser(prog="atlas", description=__doc__.splitlines()[0])
    sub = p.add_subparsers(dest="cmd", required=True)

    b = sub.add_parser("build", help="snapshot the current checkout and refresh the timeline")
    b.add_argument("--junit", action="append", help="pytest --junitxml report for HEAD (repeatable)")
    b.add_argument("--note", help="note stored with the test results (e.g. how the suite was run)")
    b.set_defaults(fn=cmd_build)

    h = sub.add_parser("history", help="backfill snapshots for first-parent commits of a ref")
    h.add_argument("--ref", help="default: origin/stage/e15 (env ATLAS_REF overrides)")
    h.add_argument("--limit", type=int, default=15)
    h.add_argument("--rebuild", action="store_true", help="rebuild even if up to date")
    h.set_defaults(fn=cmd_history)

    br = sub.add_parser("branch", help="snapshot an unmerged branch or commit (marked provisional)")
    br.add_argument("ref")
    br.set_defaults(fn=cmd_branch)

    d = sub.add_parser("diff", help="print relevant differences between two snapshot ids")
    d.add_argument("a")
    d.add_argument("b")
    d.set_defaults(fn=cmd_diff)

    c = sub.add_parser("check", help="validate declarations against the current code")
    c.add_argument(
        "--strict", action="store_true", help="exit 1 on evidence that does not resolve or code nobody declared"
    )
    c.set_defaults(fn=cmd_check)

    cx = sub.add_parser("context", help="print what Atlas knows about a domain, capability, flow or source path")
    cx.add_argument(
        "target", nargs="?", help="domain id or name, capability id, flow id, backend/app/... path; omit for overview"
    )
    cx.set_defaults(fn=cmd_context)

    it = sub.add_parser("iteration", help="create an iteration record from the template")
    it.add_argument("slug")
    it.set_defaults(fn=cmd_iteration)

    s = sub.add_parser("serve", help="serve the explorer and snapshots")
    s.add_argument("--host", default="127.0.0.1")
    s.add_argument("--port", type=int, default=8765)
    s.set_defaults(fn=cmd_serve)

    args = p.parse_args()
    args.fn(args)


if __name__ == "__main__":
    main()
