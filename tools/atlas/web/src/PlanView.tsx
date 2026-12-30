import { Fragment } from "react";
import type { PlanDecision, PlanItem, Snapshot } from "./data";
import { planRef } from "./links";
import { Mark, MarkLabel, PLAN_ORDER, PLAN_STATE, PROBLEM_STATE } from "./marks";
import type { Selection } from "./state";

interface Props {
  snap: Snapshot;
  sel: Selection | null;
  panelWidth: number;
  onSelect: (s: Selection | null) => void;
}

const COLUMNS = PLAN_ORDER.filter((s) => s !== "done" && s !== "dropped");

export function PlanView({ snap, sel, panelWidth, onSelect }: Props) {
  const plan = snap.knowledge.plan;
  const items = [...(plan?.items ?? [])].sort((a, b) => a.order - b.order);
  const open = (plan?.decisions ?? []).filter((d) => d.state === "open");
  const decided = (plan?.decisions ?? []).filter((d) => d.state === "decided");

  return (
    <div className="pages-view wide" style={{ right: panelWidth }}>
      <header className="ph">
        <div className="eyebrow">Qué haremos</div>
        <h1>Plan</h1>
      </header>
      {sel?.type === "decision" && (() => {
        const d = plan?.decisions.find((x) => x.id === sel.id);
        return d ? (
          <section className="section" aria-label="Decisión elegida">
            <button className="link" onClick={() => onSelect(null)}>Volver al plan</button>
            <DecisionCompare d={d} />
          </section>
        ) : null;
      })()}
      {!items.length ? (
        <p className="muted">Todavía no hay trabajo planeado. Se declara en <code>knowledge/plan.toml</code>, siempre con su fuente.</p>
      ) : (
        <>
          <div className="board">
            {[...COLUMNS, "done" as const].map((state) => {
              const col = items.filter((i) => i.state === state);
              return (
                <section key={state} className="board-col" aria-label={PLAN_STATE[state].label}>
                  <h3><MarkLabel meta={PLAN_STATE[state]} /> <span className="muted">{col.length}</span></h3>
                  <p className="muted small">{PLAN_STATE[state].description}</p>
                  {col.length === 0 && <p className="muted small empty">Nada en esta columna.</p>}
                  {col.map((i) => <Card key={i.id} snap={snap} item={i} onSelect={onSelect} />)}
                </section>
              );
            })}
          </div>
          {items.some((i) => i.state === "dropped") && (
            <details className="plain-details">
              <summary>Descartado · {items.filter((i) => i.state === "dropped").length}</summary>
              {items.filter((i) => i.state === "dropped").map((i) => <Card key={i.id} snap={snap} item={i} onSelect={onSelect} />)}
            </details>
          )}
        </>
      )}

      <section className="section">
        <h3>Decisiones abiertas · {open.length}</h3>
        {!open.length && <p className="muted small">No hay decisiones abiertas.</p>}
        {open.map((d) => <DecisionCompare key={d.id} d={d} />)}
      </section>
      {decided.length > 0 && (
        <details className="plain-details">
          <summary>Decisiones tomadas · {decided.length}</summary>
          {decided.map((d) => (
            <button key={d.id} className="row-btn" onClick={() => onSelect({ type: "decision", id: d.id })}>
              <span><b>{d.title}</b><small>{d.options.find((o) => o.id === d.choice)?.title ?? d.choice}</small></span>
            </button>
          ))}
        </details>
      )}
    </div>
  );
}

function Card({ snap, item, onSelect }: { snap: Snapshot; item: PlanItem; onSelect: Props["onSelect"] }) {
  const dep = (id: string) => planRef(snap, id);
  return (
    <button className="plan-card" onClick={() => onSelect({ type: "plan", id: item.id })}>
      <b>{item.title}</b>
      <span className="small">{item.summary}</span>
      <span className="plan-tags">
        {item.provisional && <span className="chip warn" title="Vive en una rama o PR sin integrar">Provisional</span>}
        {item.decision && <span className="chip">{dep(item.decision)?.title ?? "Decisión pendiente"}</span>}
      </span>
      {item.depends_on.length > 0 && (
        <span className="plan-rel small">Depende de: {item.depends_on.map((id) => <span key={id} className="rel">{dep(id) ? <Mark meta={PLAN_STATE[dep(id)!.state]} size={12} /> : null} {dep(id)?.title ?? "Punto que ya no existe en el plan"}</span>)}</span>
      )}
      {item.blocked_by.length > 0 && <span className="plan-rel small bad"><Mark meta={PROBLEM_STATE.open} size={12} /> Bloqueado por: {item.blocked_by.map((id) => dep(id)?.title ?? id).join(", ")}</span>}
      {item.blocking.length > 0 && <span className="plan-rel small">Bloquea a {item.blocking.length}: {item.blocking.map((id) => dep(id)?.title ?? id).join(", ")}</span>}
    </button>
  );
}

/** Every option in the same card layout, with the same example cases answered, so none looks better by having more words. */
function DecisionCompare({ d }: { d: PlanDecision }) {
  return (
    <article className="decision">
      <h4>{d.title}</h4>
      <p>{d.problem}</p>
      {d.state === "decided" && d.choice && <p><b>Elegida:</b> {d.options.find((o) => o.id === d.choice)?.title ?? d.choice}. {d.reason}</p>}
      <div className="options">
        {d.options.map((o) => (
          <div key={o.id} className={`option ${o.recommended ? "rec" : ""}`}>
            <h5>{o.title} {o.recommended && <span className="chip ok">Recomendada</span>}</h5>
            <dl>
              <dt>Cómo</dt><dd>{o.how}</dd>
              <dt>Ventajas</dt><dd>{o.pros}</dd>
              <dt>Desventajas</dt><dd>{o.cons}</dd>
              <dt>Costo</dt><dd>{o.cost}</dd>
              {d.cases.map((c, i) => (<Fragment key={i}><dt>Si: {c}</dt><dd>{o.answers[i] ?? "Sin respuesta"}</dd></Fragment>))}
            </dl>
          </div>
        ))}
      </div>
    </article>
  );
}
