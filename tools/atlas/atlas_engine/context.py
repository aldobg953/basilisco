"""Plain-text context for agents: what Atlas knows about a domain, capability, problem, plan item, decision or file.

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
PLAN_LABEL = {
    "done": "hecho",
    "doing": "en curso",
    "next": "siguiente",
    "undecided": "por decidir",
    "dropped": "descartado",
}
PROBLEM_STATE_LABEL = {
    "open": "abierto",
    "decided": "decidido",
    "doing": "en curso",
    "resolved": "resuelto",
    "discarded": "descartado",
}
TYPE_LABEL = {
    "error": "error",
    "security": "seguridad",
    "performance": "rendimiento",
    "accessibility": "accesibilidad",
    "data": "datos",
    "debt": "deuda",
    "missing-test": "prueba faltante",
    "contradiction": "contradicción",
}
DECISION_LABEL = {"open": "abierta", "decided": "decidida"}
CERTAINTY_LABEL = {"verified": "comprobado", "suspected": "sospecha"}
SEVERITY_ORDER = ["critical", "high", "medium", "low"]
SEVERITY_LABEL = {"critical": "crítica", "high": "alta", "medium": "media", "low": "baja"}
SEVERITY_RANK = {s: i for i, s in enumerate(SEVERITY_ORDER)}


def resolve_target(k: dict, target: str) -> tuple[str, str] | None:
    """Return (kind, id) for a domain, capability, flow, problem, plan item, decision or source path."""
    t = target.strip()
    low = t.lower()
    for d in k["domains"]:
        if low in {d["id"].lower(), d["name"].lower()}:
            return "domain", d["id"]
    for kind, items in (
        ("capability", k["capabilities"]),
        ("flow", k["flows"]),
        ("problem", k["problems"]),
        ("plan", k["plan"]["items"]),
        ("decision", k["plan"]["decisions"]),
    ):
        for item in items:
            if low == item["id"].lower():
                return kind, item["id"]
    if resolve_path(k, t):
        return "path", t
    return None


def resolve_path(k: dict, target: str) -> str | None:
    """Return the id of the domain that owns the source file ``target``, or None."""
    return _domain_for_module(k["module_domain"], _module_id(_normalize(target)))


def _normalize(path: str) -> str:
    return path.strip().replace("\\", "/").removeprefix("./")


def _module_id(path: str) -> str:
    return str(PurePosixPath(path).with_suffix(""))


def _domain_for_module(module_domain: dict, module: str) -> str | None:
    parts = module.split("/")
    while parts:
        dom = module_domain.get("/".join(parts))
        if dom:
            return dom
        parts.pop()
    return None


def suggestions(k: dict) -> str:
    def ejemplo(items: list[dict]) -> str:
        return items[0]["id"] if items else "—"

    return (
        f"Dominios: {', '.join(d['id'] for d in k['domains'])}\n"
        f"Ejemplos: capacidad {ejemplo(k['capabilities'])}, problema {ejemplo(k['problems'])}, "
        f"elemento del plan {ejemplo(k['plan']['items'])}\n"
        "También acepta rutas de archivo, p. ej. app/panel/page.tsx."
    )


def render(snap: dict, kind: str, ident: str) -> str:
    k = snap["knowledge"]
    head = _header(snap)
    if kind == "domain":
        return head + _domain(k, ident)
    if kind == "capability":
        return head + _capability(k, ident, full=True)
    if kind == "problem":
        return head + _problem(k, ident)
    if kind == "plan":
        return head + _plan_item(k, ident)
    if kind == "decision":
        return head + _decision(k, ident)
    if kind == "path":
        return head + _path(snap, ident)
    return head + _flow(k, ident)


def render_overview(snap: dict) -> str:
    k = snap["knowledge"]
    out = [_header(snap)]
    purpose = k.get("product", {}).get("purpose")
    if purpose:
        out.append(purpose.strip() + "\n")
    out.append("# Mapa de dominios\n")
    for d in sorted(k["domains"], key=lambda d: (d["kind"] == "foundation", d["name"])):
        counts = ", ".join(f"{n} {STATUS_LABEL[s]}" for s, n in _sorted_counts(d.get("status_counts", {})))
        flag = "" if d["declared"] else " — **descubierto, sin declarar**"
        out.append(f"- **{d['name']}** (`{d['id']}`, {d['kind']}){flag}: {d['summary']}")
        if counts:
            out.append(f"  Capacidades: {counts}")
    items = k["plan"]["items"]
    counts = {s: sum(i["state"] == s for i in items) for s in PLAN_LABEL if s != "dropped"}
    out += ["\n## Plan\n", "- " + " · ".join(f"{PLAN_LABEL[s]}: {n}" for s, n in counts.items())]
    open_problems = [p for p in k["problems"] if p["state"] == "open"]
    by_severity = [
        f"{SEVERITY_LABEL[s]}: {n}"
        for s in SEVERITY_ORDER
        if (n := sum(p["severity"] == s for p in open_problems))
    ]
    detail = f" ({', '.join(by_severity)})" if by_severity else ""
    out += ["\n## Problemas\n", f"- Abiertos: {len(open_problems)}{detail}"]
    for p in sorted(open_problems, key=lambda p: SEVERITY_RANK.get(p["severity"], len(SEVERITY_RANK)))[:3]:
        out.append(f"- [{SEVERITY_LABEL.get(p['severity'], p['severity'])}] {p['title']} (`{p['id']}`)")
    undeclared = [c for c in k["capabilities"] if c.get("undeclared")]
    if undeclared:
        n = sum(len(c["evidence"]) for c in undeclared)
        out.append(f"\n{n} endpoint(s) sin capacidad declarada; ver `atlas.py check`.")
    out.append("\nDetalle: `atlas.py context <dominio | capacidad | flujo | problema | elemento | decisión | ruta>`.")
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


def _marca(ok: bool | None) -> str:
    return "✓" if ok else "✗" if ok is False else "·"


def _refs(items: list[dict]) -> list[str]:
    return [f"- {_marca(e.get('ok'))} {e['ref']}" for e in items]


def _campos(*pares: tuple[str, object]) -> list[str]:
    """Lines 'label: value' for the pairs with a value; lists are joined with commas."""
    return [f"{label}: {', '.join(v) if isinstance(v, list) else v}" for label, v in pares if v not in (None, "", [])]


def _cierre(source: str | None) -> list[str]:
    return [
        "## Al terminar un cambio\n",
        f"- Declaración: `tools/atlas/{source}`" if source else "- Sin declaración todavía.",
        "- Actualiza capacidades, reglas, flujos, plan y problemas si cambió el comportamiento; "
        "después `python3 tools/atlas/atlas.py check --strict`.",
    ]


def _find(items: list[dict], ident: str) -> dict:
    return next(x for x in items if x["id"] == ident)


def _domain(k: dict, dom_id: str) -> str:
    d = _find(k["domains"], dom_id)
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
        f"- Páginas ({len(s['pages'])}): {', '.join(s['pages'][:15]) or '—'}",
        f"- Endpoints ({len(s['endpoints'])}), tablas: {', '.join(s['tables']) or '—'}",
        f"- Pruebas asociadas: {', '.join(tests[:12]) or '—'}" + (" …" if len(tests) > 12 else ""),
        "",
        *_cierre(d.get("source")),
    ]
    return "\n".join(out) + "\n"


def _capability(k: dict, cap_id: str, full: bool) -> str:
    c = _find(k["capabilities"], cap_id)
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
        dom = _find(k["domains"], c["domain"])
        lines.insert(1, f"Dominio: {dom['name']} (`{dom['id']}`) · grupo: {c.get('group') or '—'}\n")
        for label, key in (("Actores", "actors"), ("Requiere", "requires"), ("Produce", "produces")):
            if c.get(key):
                lines.append(f"{label}: " + "; ".join(c[key]))
        lines.append("\nEvidencia:")
        lines += _refs(c["evidence"])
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


def _problem(k: dict, problem_id: str) -> str:
    p = _find(k["problems"], problem_id)
    out = [f"# Problema: {p['title']} (`{p['id']}`)\n", p["summary"], ""]
    out += _campos(
        ("Tipo", TYPE_LABEL.get(p.get("type"), p.get("type"))),
        ("Gravedad", SEVERITY_LABEL.get(p.get("severity"), p.get("severity"))),
        ("Estado", PROBLEM_STATE_LABEL.get(p["state"], p["state"])),
        ("Motivo", p.get("reason")),
        ("Afecta a", p.get("affects")),
        ("Ejemplo", p.get("example")),
        ("Certeza", CERTAINTY_LABEL.get(p.get("certainty"), p.get("certainty"))),
        ("Cómo se verificó", p.get("verified_how")),
    )
    if p.get("evidence"):
        out += ["\nEvidencia:", *_refs(p["evidence"])]
    out += _campos(
        ("\nSolución", p.get("solution")),
        ("Decisión", p.get("decision")),
        ("Elementos del plan", p.get("plan")),
        ("Comprobación", p.get("check")),
        ("Motivo del descarte", p.get("state_reason")),
        ("Resuelto en", p.get("resolved_commit")),
        ("Comprobación de la resolución", p.get("resolved_check")),
    )
    return "\n".join(out) + "\n"


def _plan_item(k: dict, item_id: str) -> str:
    i = _find(k["plan"]["items"], item_id)
    out = [f"# Elemento del plan: {i['title']} (`{i['id']}`)\n", i["summary"], ""]
    out += _campos(
        ("Estado", PLAN_LABEL.get(i["state"], i["state"])),
        ("Orden", i["order"]),
        ("Provisional", "sí" if i.get("provisional") else None),
        ("Meta", i.get("goal")),
        ("Dominios", i.get("domains")),
        ("Capacidades", i.get("capabilities")),
        ("Depende de", i.get("depends_on")),
        ("Bloqueado por", i.get("blocked_by")),
        ("Bloquea a", i.get("blocking")),
        ("Esperando", i.get("waiting_on")),
        ("Decisión", i.get("decision")),
        ("Problemas", i.get("problems")),
        ("Antes", i.get("before")),
        ("Después", i.get("after")),
        ("Ejemplo", i.get("example")),
    )
    if i.get("done_when"):
        out += ["\nTerminado cuando:", *[f"- {item}" for item in i["done_when"]]]
    if i.get("sources"):
        out += ["\nFuentes:", *_refs(i["sources"])]
    return "\n".join(out) + "\n"


def _decision(k: dict, decision_id: str) -> str:
    d = _find(k["plan"]["decisions"], decision_id)
    out = [f"# Decisión `{d['id']}` — {DECISION_LABEL.get(d['state'], d['state'])}\n"]
    out += _campos(
        ("Problema", d.get("problem")),
        ("Motivo", d.get("reason")),
        ("Consecuencias", d.get("consequences")),
        ("Elección", d.get("choice")),
    )
    if d.get("cases"):
        out += ["\nCasos:", *[f"- {caso}" for caso in d["cases"]]]
    for o in d.get("options", []):
        mark = " (recomendada)" if o.get("recommended") else ""
        out += ["", f"## Opción `{o['id']}`{mark}"]
        out += _campos(
            ("Cómo", o.get("how")),
            ("Ventajas", o.get("pros")),
            ("Desventajas", o.get("cons")),
            ("Costo", o.get("cost")),
        )
        out.append("Respuesta por caso:")
        out += [f"- {caso}: {respuesta}" for caso, respuesta in zip(d.get("cases", []), o.get("answers", []))]
    if d.get("sources"):
        out += ["\nFuentes:", *_refs(d["sources"])]
    return "\n".join(out) + "\n"


def _path(snap: dict, path: str) -> str:
    k = snap["knowledge"]
    s = snap["structure"]
    norm = _normalize(path)
    mod = _module_id(norm)
    dom = _find(k["domains"], resolve_path(k, norm))
    file_ = next((m["path"] for m in s["modules"] if m["module"] == mod), norm)
    out = [f"# Archivo `{file_}`\n", f"Dominio: {dom['name']} (`{dom['id']}`)\n"]

    caps = [
        c
        for c in k["capabilities"]
        if not c.get("undeclared") and any(e.get("file") == file_ for e in c["evidence"])
    ]
    if caps:
        out.append("## Capacidades que lo citan\n")
        out += [f"- **{c['name']}** (`{c['id']}`) — {STATUS_LABEL[c['status']]}" for c in caps]
        out.append("")

    problems = [p for p in k["problems"] if any(e.get("file") == file_ for e in p.get("evidence", []))]
    if problems:
        out.append("## Problemas con evidencia en este archivo\n")
        out += [f"- [{SEVERITY_LABEL.get(p['severity'], p['severity'])}] {p['title']} (`{p['id']}`)" for p in problems]
        out.append("")

    endpoints = [e for e in s["endpoints"] if e["module"] == mod]
    pages = [p for p in s["pages"] if p["module"] == mod and p.get("kind") == "page"]
    if endpoints or pages:
        out.append("## Endpoints y páginas\n")
        out += [f"- `{e['method']} {e['path']}` ({e['file']}:{e['line']})" for e in endpoints]
        out += [f"- página `{p['route']}` ({p['file']}:{p['line']})" for p in pages]
        out.append("")

    out += _cierre(dom.get("source"))
    return "\n".join(out) + "\n"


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
    f = _find(k["flows"], flow_id)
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
