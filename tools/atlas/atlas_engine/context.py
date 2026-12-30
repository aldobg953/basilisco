"""Plain-text context for agents: what Atlas knows about a domain, capability or file.

The explorer shows the same knowledge visually; this renders it as Markdown so an agent can
read it before changing code and know which declaration to update afterwards.
"""

from __future__ import annotations

from pathlib import PurePosixPath

STATUS_LABEL = {
    "verified": "verificada",
    "implemented": "implementada",
    "in_progress": "en implementación",
    "blocked": "bloqueada",
    "planned": "planeada",
    "deprecated": "obsoleta",
    "unknown": "sin evidencia",
}
STATUS_ORDER = list(STATUS_LABEL)


def resolve_target(k: dict, target: str) -> tuple[str, str] | None:
    """Return (kind, id) for a domain, capability, flow, source path or module name."""
    t = target.strip()
    low = t.lower()
    for d in k["domains"]:
        if low in {d["id"].lower(), d["name"].lower()}:
            return "domain", d["id"]
    for c in k["capabilities"]:
        if low == c["id"].lower():
            return "capability", c["id"]
    for f in k["flows"]:
        if low == f["id"].lower():
            return "flow", f["id"]
    module = _module_for(t)
    if module:
        dom = _domain_for_module(k["module_domain"], module)
        if dom:
            return "domain", dom
    return None


def _module_for(target: str) -> str | None:
    if target.endswith(".py") or "/" in target:
        p = PurePosixPath(target.replace("\\", "/"))
        parts = list(p.with_suffix("").parts)
        if "backend" in parts:
            parts = parts[parts.index("backend") + 1 :]
        if parts and parts[-1] == "__init__":
            parts = parts[:-1]
        return ".".join(parts) if parts and parts[0] == "app" else None
    return target if target.startswith("app.") or target == "app" else None


def _domain_for_module(module_domain: dict, module: str) -> str | None:
    parts = module.split(".")
    while parts:
        dom = module_domain.get(".".join(parts))
        if dom:
            return dom
        parts.pop()
    return None


def suggestions(k: dict) -> str:
    doms = ", ".join(f"{d['id']} ({d['name']})" for d in k["domains"])
    return (
        f"Dominios: {doms}\nTambién acepta ids de capacidad (p. ej. sites.branch-edit), ids de flujo o rutas backend/app/..."
    )


def render(snap: dict, kind: str, ident: str) -> str:
    k = snap["knowledge"]
    head = _header(snap)
    if kind == "domain":
        return head + _domain(k, ident)
    if kind == "capability":
        return head + _capability(k, ident, full=True)
    return head + _flow(k, ident)


def render_overview(snap: dict) -> str:
    k = snap["knowledge"]
    out = [_header(snap), "# Mapa de dominios\n"]
    for d in sorted(k["domains"], key=lambda d: (d["kind"] == "foundation", d["name"])):
        counts = ", ".join(f"{n} {STATUS_LABEL[s]}" for s, n in _sorted_counts(d.get("status_counts", {})))
        flag = "" if d["declared"] else " — **descubierto, sin declarar**"
        out.append(f"- **{d['name']}** (`{d['id']}`, {d['kind']}){flag}: {d['summary']}")
        if counts:
            out.append(f"  Capacidades: {counts}")
    undeclared = [c for c in k["capabilities"] if c.get("undeclared")]
    if undeclared:
        n = sum(len(c["evidence"]) for c in undeclared)
        out.append(f"\n{n} endpoint(s) sin capacidad declarada; ver `atlas.py check`.")
    out.append("\nDetalle: `atlas.py context <dominio | capacidad | flujo | ruta>`.")
    return "\n".join(out) + "\n"


def _header(snap: dict) -> str:
    m = snap["meta"]
    tr = m.get("test_run")
    tests = (
        f"ejecución de pruebas registrada ({tr.get('note') or 'sin nota'})"
        if tr
        else "sin ejecución de pruebas registrada: nada puede figurar como verificado"
    )
    dirty = ", con cambios sin confirmar" if m.get("dirty") else ""
    return (
        f"> Atlas · revisión {m['short']}{dirty} · {tests}.\n"
        "> Los estados se derivan de la evidencia del código y las pruebas. Las descripciones son "
        "declaraciones: Atlas comprueba que su evidencia existe, no que el texto sea correcto.\n\n"
    )


def _sorted_counts(counts: dict) -> list[tuple[str, int]]:
    return sorted(counts.items(), key=lambda kv: STATUS_ORDER.index(kv[0]))


def _domain(k: dict, dom_id: str) -> str:
    d = next(x for x in k["domains"] if x["id"] == dom_id)
    names = {x["id"]: x["name"] for x in k["domains"]}
    out = [f"# {d['name']} (`{d['id']}`)\n", d["summary"], ""]
    if not d["declared"]:
        mods = ", ".join(m["module"] for m in d["structure"]["modules"][:12])
        out += [
            "**Dominio descubierto, sin declarar.** Ningún `owns` de `tools/atlas/knowledge/domains/*.toml` "
            f"reclama estos módulos: {mods}.",
            "Decláralo (archivo nuevo o `owns` de un dominio existente) para explicarlo.\n",
        ]
    if d.get("responsibility"):
        out += ["## Para qué existe\n", d["responsibility"].strip(), ""]

    caps = [c for c in k["capabilities"] if c["domain"] == dom_id]
    if caps:
        out.append("## Capacidades\n")
        for c in sorted(caps, key=lambda c: (c.get("undeclared", False), c.get("group") or "", c["id"])):
            out.append(_capability(k, c["id"], full=False))

    rules = [r for r in k["rules"] if r["domain"] == dom_id or dom_id in r.get("domains", [])]
    if rules:
        out.append("## Reglas de negocio\n")
        out += [_rule(r) for r in rules]

    outgoing = [r for r in k["relationships"] if r["from"] == dom_id]
    incoming = [r for r in k["relationships"] if r["to"] == dom_id]
    if outgoing or incoming:
        out.append("## Relaciones\n")
        for r in outgoing:
            out.append(f"- Depende de **{names.get(r['to'], r['to'])}**: {_relation(r)}")
        for r in incoming:
            out.append(f"- **{names.get(r['from'], r['from'])}** depende de este dominio: {_relation(r)}")
        out.append("")

    flows = [f for f in k["flows"] if any(s["domain"] == dom_id for s in f["steps"])]
    if flows:
        out.append("## Flujos en los que participa\n")
        for f in flows:
            mine = [str(s["index"] + 1) for s in f["steps"] if s["domain"] == dom_id]
            out.append(f"- **{f['name']}** (`{f['id']}`): pasos {', '.join(mine)} de {len(f['steps'])}.")
        out.append("")

    issues = [i for i in k["issues"] if i["subject"].split(".")[0].split("#")[0] == dom_id]
    if issues:
        out.append("## Problemas detectados\n")
        out += [f"- [{i['severity']}] {i['subject']}: {i['message']}" for i in issues]
        out.append("")

    tests = sorted({t["path"] for c in caps for t in c.get("tests", [])})
    s = d["structure"]
    out += [
        "## Dónde está\n",
        f"- Módulos ({len(s['modules'])}): "
        + ", ".join(m["path"] for m in s["modules"][:15])
        + (" …" if len(s["modules"]) > 15 else ""),
        f"- Endpoints ({len(s['endpoints'])}), tablas: {', '.join(s['tables']) or '—'}",
        f"- Pruebas asociadas: {', '.join(tests[:12]) or '—'}" + (" …" if len(tests) > 12 else ""),
        "",
        "## Al terminar un cambio en este dominio\n",
        f"- Declaración: `tools/atlas/{d['source']}`" if d.get("source") else "- Sin declaración todavía.",
        "- Actualiza capacidades, reglas, flujos y `completion` si cambió el comportamiento; "
        "después `python3 tools/atlas/atlas.py check --strict`.",
    ]
    return "\n".join(out) + "\n"


def _capability(k: dict, cap_id: str, full: bool) -> str:
    c = next(x for x in k["capabilities"] if x["id"] == cap_id)
    status = STATUS_LABEL[c["status"]]
    if c.get("undeclared"):
        eps = ", ".join(e["label"] for e in c["evidence"])
        return f"- **Operaciones sin declarar** ({len(c['evidence'])}): {eps}\n"
    lines = [f"### {c['name']} (`{c['id']}`) — {status}" if full else f"- **{c['name']}** (`{c['id']}`) — {status}"]
    ind = "" if full else "  "
    lines.append(f"{ind}{c['summary']}")
    lines.append(f"{ind}Estado: {c['status_reason']}")
    if c.get("completion"):
        lines.append(f"{ind}Huecos declarados: " + "; ".join(c["completion"]))
    if c.get("depends_on"):
        lines.append(f"{ind}Depende de: " + ", ".join(c["depends_on"]))
    if c.get("blocked_by"):
        lines.append(f"{ind}Bloqueada por: " + ", ".join(c["blocked_by"]))
    if c.get("plan_source"):
        lines.append(f"{ind}Fuente del plan: {c['plan_source']}")
    if full:
        dom = next(d for d in k["domains"] if d["id"] == c["domain"])
        lines.insert(1, f"Dominio: {dom['name']} (`{dom['id']}`) · grupo: {c.get('group') or '—'}\n")
        for label, key in (("Actores", "actors"), ("Requiere", "requires"), ("Produce", "produces")):
            if c.get(key):
                lines.append(f"{label}: " + "; ".join(c[key]))
        lines.append("\nEvidencia:")
        lines += [f"- {'✓' if e['ok'] else '✗' if e['ok'] is False else '·'} {e['ref']}" for e in c["evidence"]]
        if c.get("tests"):
            lines.append("\nPruebas:")
            lines += [f"- {t['path']} ({t.get('layer') or '?'}, {t.get('how', '')})" for t in c["tests"]]
        rules = [r for r in k["rules"] if cap_id in r.get("capabilities", [])]
        if rules:
            lines.append("\nReglas:\n")
            lines += [_rule(r) for r in rules]
        flows = [f for f in k["flows"] if cap_id in f.get("capabilities", [])]
        if flows:
            lines.append("Flujos: " + ", ".join(f"{f['name']} (`{f['id']}`)" for f in flows))
        if dom.get("source"):
            lines.append(f"\nDeclaración: `tools/atlas/{dom['source']}`")
    return "\n".join(lines) + "\n"


def _rule(r: dict) -> str:
    text = f"- **{r['title']}** [{r['certainty']}]: {r['condition']}"
    if r.get("outcome"):
        text += f" → {r['outcome']}"
    if r.get("exceptions"):
        text += f" Excepciones: {r['exceptions']}"
    return text


def _relation(r: dict) -> str:
    if r["explanations"]:
        e = r["explanations"][0]
        why = f" {e['why']}" if e.get("why") else ""
        return f"{e['title']}.{why}".strip()
    kinds = ", ".join(f"{kind} ×{n}" for kind, n in r["kinds"].items())
    return f"solo estructural ({kinds}), sin explicación declarada"


def _flow(k: dict, flow_id: str) -> str:
    f = next(x for x in k["flows"] if x["id"] == flow_id)
    names = {x["id"]: x["name"] for x in k["domains"]}
    out = [
        f"# Flujo: {f['name']} (`{f['id']}`)\n",
        f["summary"],
        f"\nDisparador: {f['trigger']}",
        "Reconstrucción estática verificada contra el código; no es telemetría.\n",
    ]
    for s in f["steps"]:
        grounded = "" if s.get("grounded") else " (evidencia sin resolver)"
        out.append(
            f"{s['index'] + 1}. [{names.get(s['domain'], s['domain'])}] **{s['title']}**{grounded}: {s['detail']}"
        )
        for b in s.get("branches", []):
            out.append(f"   - {b.get('when', '')} → {b.get('outcome', '')}")
    return "\n".join(out) + "\n"
