import type { Problem, Snapshot } from "./data";
import { Mark, MarkLabel, type MarkMeta, PROBLEM_STATE, PROBLEM_STATE_ORDER, PROBLEM_TYPE, SEVERITY, SEVERITY_ORDER } from "./marks";
import { NO_FILTER, type ProblemFilter, type Selection } from "./state";

interface Props {
  snap: Snapshot;
  filter: ProblemFilter;
  panelWidth: number;
  onFilter: (f: ProblemFilter) => void;
  onSelect: (s: Selection | null) => void;
}

type Key = keyof ProblemFilter;
const FIELD: Record<Key, (p: Problem) => string> = { sev: (p) => p.severity, typ: (p) => p.type, dom: () => "", st: (p) => p.state };

export function matches(p: Problem, f: ProblemFilter): boolean {
  return (!f.sev.length || f.sev.includes(p.severity)) && (!f.typ.length || f.typ.includes(p.type)) &&
    (!f.st.length || f.st.includes(p.state)) && (!f.dom.length || p.domains.some((d) => f.dom.includes(d)));
}

export function ProblemsView({ snap, filter, panelWidth, onFilter, onSelect }: Props) {
  const all = snap.knowledge.problems ?? [];
  const shown = all.filter((p) => matches(p, filter))
    .sort((a, b) => Number(a.state === "resolved" || a.state === "discarded") - Number(b.state === "resolved" || b.state === "discarded") ||
      SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity));
  const toggle = (k: Key, v: string) => onFilter({ ...filter, [k]: filter[k].includes(v) ? filter[k].filter((x) => x !== v) : [...filter[k], v] });
  const count = (k: Key, v: string) => all.filter((p) => matches(p, { ...filter, [k]: [] }) && (k === "dom" ? p.domains.includes(v) : FIELD[k](p) === v)).length;
  const domains = snap.knowledge.domains.filter((d) => all.some((p) => p.domains.includes(d.id)));
  const types = Object.keys(PROBLEM_TYPE).filter((t) => all.some((p) => p.type === t));
  const active = Object.values(filter).some((l) => l.length);

  const group = (title: string, k: Key, options: { id: string; label: string; mark?: MarkMeta }[]) => (
    <fieldset className="filter-group">
      <legend>{title}</legend>
      {options.map((o) => (
        <button key={o.id} type="button" className={`chip-btn ${filter[k].includes(o.id) ? "on" : ""}`} aria-pressed={filter[k].includes(o.id)} onClick={() => toggle(k, o.id)}>
          {o.mark && <Mark meta={o.mark} size={12} />} {o.label} <small>{count(k, o.id)}</small>
        </button>
      ))}
    </fieldset>
  );

  return (
    <div className="pages-view wide" style={{ right: panelWidth }}>
      <header className="ph">
        <div className="eyebrow">Qué solucionaremos</div>
        <h1>Problemas</h1>
        <p className="muted">{all.length ? `${shown.length} de ${all.length}` : ""}</p>
      </header>
      {!all.length ? (
        <p className="muted">Todavía no hay problemas registrados. Se declaran en <code>knowledge/problems.toml</code>, con evidencia.</p>
      ) : (
        <>
          <div className="filters">
            {group("Gravedad", "sev", SEVERITY_ORDER.map((s) => ({ id: s, label: SEVERITY[s].label, mark: SEVERITY[s] })))}
            {group("Tipo", "typ", types.map((t) => ({ id: t, label: PROBLEM_TYPE[t as Problem["type"]] })))}
            {group("Dominio", "dom", domains.map((d) => ({ id: d.id, label: d.name })))}
            {group("Estado", "st", PROBLEM_STATE_ORDER.map((s) => ({ id: s, label: PROBLEM_STATE[s].label, mark: PROBLEM_STATE[s] })))}
            {active && <button className="link" onClick={() => onFilter(NO_FILTER)}>Quitar filtros</button>}
          </div>
          {!shown.length && <p className="muted">Ningún problema coincide con estos filtros.</p>}
          <ul className="problem-list">
            {shown.map((p) => (
              <li key={p.id}>
                <button className="problem-row" onClick={() => onSelect({ type: "problem", id: p.id })}>
                  <Mark meta={SEVERITY[p.severity]} size={18} />
                  <span className="problem-main">
                    <b>{p.title}</b>
                    <span className="small">{p.summary}</span>
                    <span className="plan-tags">
                      <span className="chip">{SEVERITY[p.severity].label}</span>
                      <span className="chip">{PROBLEM_TYPE[p.type]}</span>
                      <span className={`chip ${p.certainty === "verified" ? "ok" : "warn"}`}>{p.certainty === "verified" ? "Comprobado" : "Sospecha"}</span>
                      <MarkLabel meta={PROBLEM_STATE[p.state]} />
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
