import { useEffect, useMemo, useRef, useState } from "react";
import type { Snapshot } from "./data";
import type { Selection } from "./state";
import { domainHue, STATUS } from "./theme";

interface Result {
  kind: string;
  label: string;
  sub: string;
  sel: Selection;
  color: string;
}

interface Props {
  snap: Snapshot;
  open: boolean;
  query: string;
  onQuery: (q: string) => void;
  onClose: () => void;
  onGo: (s: Selection) => void;
}

export function Search(p: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (p.open) setTimeout(() => input.current?.focus(), 0);
  }, [p.open]);

  const results = useMemo<Result[]>(() => {
    const q = p.query.trim().toLowerCase();
    if (q.length < 2) return [];
    const k = p.snap.knowledge;
    const has = (...xs: (string | undefined)[]) => xs.some((x) => x?.toLowerCase().includes(q));
    const out: Result[] = [];
    for (const d of k.domains) if (has(d.name, d.id, d.summary)) out.push({ kind: "Dominio", label: d.name, sub: d.summary, sel: { type: "domain", id: d.id }, color: domainHue(d.id) });
    for (const d of k.domains) for (const g of d.glossary ?? []) if (has(g.term, g.meaning)) out.push({ kind: "Concepto", label: g.term, sub: `${d.name}: ${g.meaning}`, sel: { type: "domain", id: d.id }, color: domainHue(d.id) });
    for (const c of k.capabilities) if (has(c.name, c.summary, c.id)) out.push({ kind: "Capacidad", label: c.name, sub: `${STATUS[c.status].label} · ${c.summary}`, sel: { type: "capability", id: c.id }, color: STATUS[c.status].color });
    for (const r of k.rules) if (has(r.title, r.condition, r.outcome)) out.push({ kind: "Regla", label: r.title, sub: r.condition, sel: { type: "rule", id: r.id }, color: domainHue(r.domain) });
    for (const f of k.flows) if (has(f.name, f.summary, f.trigger)) out.push({ kind: "Flujo", label: f.name, sub: f.summary, sel: { type: "flow", id: f.id }, color: "#1e1e1e" });
    for (const c of k.capabilities) for (const e of c.evidence) if (e.kind === "endpoint" && has(e.label)) out.push({ kind: "Endpoint", label: e.label, sub: c.name, sel: { type: "capability", id: c.id }, color: STATUS[c.status].color });
    for (const d of k.domains) for (const t of d.structure.tables) if (has(t)) out.push({ kind: "Tabla", label: t, sub: d.name, sel: { type: "domain", id: d.id }, color: domainHue(d.id) });
    const st = p.snap.structure;
    for (const g of k.glossary ?? []) if (has(g.term, g.meaning)) out.push({ kind: "Concepto", label: g.term, sub: g.meaning, sel: { type: "term", id: g.term }, color: "#616161" });
    for (const i of k.plan?.items ?? []) if (has(i.title, i.summary, i.id)) out.push({ kind: "Plan", label: i.title, sub: i.summary, sel: { type: "plan", id: i.id }, color: "#2340c8" });
    for (const d of k.plan?.decisions ?? []) if (has(d.title, d.problem, d.id)) out.push({ kind: "Decisión", label: d.title, sub: d.problem, sel: { type: "decision", id: d.id }, color: "#0e7490" });
    for (const x of k.problems ?? []) if (has(x.title, x.summary, x.id)) out.push({ kind: "Problema", label: x.title, sub: x.summary, sel: { type: "problem", id: x.id }, color: "#b42318" });
    for (const x of k.permissions ?? []) if (has(x.action, x.who, x.how)) out.push({ kind: "Permiso", label: x.action, sub: x.who, sel: { type: "permission", id: x.id }, color: "#616161" });
    for (const e of st.endpoints) if (has(`${e.method} ${e.path}`, e.summary, e.function)) out.push({ kind: "Endpoint", label: `${e.method} ${e.path}`, sub: e.summary || e.file, sel: { type: "endpoint", id: `${e.method} ${e.path}` }, color: "#616161" });
    for (const x of (st.pages ?? []).filter((x) => x.kind === "page")) if (has(x.route, x.file)) out.push({ kind: "Pantalla", label: x.route, sub: x.file, sel: { type: "page", id: x.route }, color: "#616161" });
    for (const t of p.snap.database?.tables ?? []) if (has(t.name, t.title, t.purpose)) out.push({ kind: "Tabla", label: t.name, sub: t.title, sel: { type: "table", id: t.name }, color: "#616161" });
    for (const x of st.storage ?? []) if (has(x.key)) out.push({ kind: "Clave del navegador", label: x.key, sub: `${x.uses.length} usos`, sel: { type: "storage", id: x.key }, color: "#616161" });
    for (const x of st.schemas ?? []) if (has(x.name, ...x.fields.map((f) => f.name))) out.push({ kind: "Contrato", label: x.name, sub: x.file, sel: { type: "schema", id: x.name }, color: "#616161" });
    for (const x of st.env ?? []) if (has(x.name)) out.push({ kind: "Variable", label: x.name, sub: x.documented ? "Documentada" : "Sin documentar", sel: { type: "env", id: x.name }, color: "#616161" });
    const seen = new Set<string>();
    return out.filter((r) => { const key = r.kind + r.label + r.sel.id; if (seen.has(key)) return false; seen.add(key); return true; }).slice(0, 40);
  }, [p.query, p.snap]);

  useEffect(() => setActive(0), [p.query]);
  if (!p.open) return null;
  return (
    <div className="search-backdrop" onClick={p.onClose}>
      <div className="search" onClick={(e) => e.stopPropagation()}>
        <input
          ref={input}
          aria-label="Buscar en todo el Atlas"
          value={p.query}
          placeholder="Busca un concepto: hoja, /clase, panel, hoja_x…"
          onChange={(e) => p.onQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") p.onClose();
            if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
            if (e.key === "Enter" && results[active]) p.onGo(results[active].sel);
          }}
        />
        {p.query.trim().length >= 2 && (
          <div className="search-hint muted small">{results.length ? "El mapa resalta las coincidencias. Enter para ir." : "Sin coincidencias en esta versión."}</div>
        )}
        <ul className="search-results">
          {results.map((r, i) => (
            <li key={i} className={i === active ? "active" : ""} onMouseEnter={() => setActive(i)} onClick={() => p.onGo(r.sel)}>
              <span className="sr-kind">{r.kind}</span>
              <span className="sr-dot" style={{ background: r.color }} />
              <span className="sr-text"><b>{r.label}</b><small>{r.sub}</small></span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
