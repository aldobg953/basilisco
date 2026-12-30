// Side panel details for plan items, decisions and problems.

import type { Snapshot } from "./data";
import { placesOf } from "./links";
import { Mark, MarkLabel, PLAN_STATE, PROBLEM_STATE, PROBLEM_TYPE, SEVERITY } from "./marks";
import { Bullets, EvidenceList, Field, Section } from "./Panel";
import type { Lens, Selection } from "./state";

interface Props {
  snap: Snapshot;
  id: string;
  onSelect: (s: Selection | null) => void;
  onGo: (lens: Lens, sel: Selection | null) => void;
}

const Missing = ({ what }: { what: string }) => <p className="muted">No se encontró {what} en esta revisión.</p>;

function Places({ snap, domains, capabilities, evidence, onGo, title }: { snap: Snapshot; domains: string[]; capabilities: string[]; evidence: Snapshot["knowledge"]["capabilities"][number]["evidence"]; onGo: Props["onGo"]; title: string }) {
  const places = placesOf(snap, { domains, capabilities, evidence });
  if (!places.length) return null;
  return (
    <Section title={title}>
      {places.map((p) => (
        <button key={`${p.sel.type}:${p.sel.id}`} className="row-btn" onClick={() => onGo(p.lens, p.sel)}>
          <span><b>{p.label}</b><small>{p.kind}: ver en el mapa</small></span>
        </button>
      ))}
    </Section>
  );
}

export function PlanDetail({ snap, id, onSelect, onGo }: Props) {
  const plan = snap.knowledge.plan;
  const item = plan?.items.find((i) => i.id === id);
  if (!item) return <Missing what="el punto del plan" />;
  const byId = new Map((plan?.items ?? []).map((i) => [i.id, i]));
  const link = (ids: string[]) => ids.map((x) => byId.get(x)).map((o, i) => o
    ? <button key={o.id} className="row-btn" onClick={() => onSelect({ type: "plan", id: o.id })}><Mark meta={PLAN_STATE[o.state]} /><span><b>{o.title}</b><small>{PLAN_STATE[o.state].label}</small></span></button>
    : <p key={i} className="muted small">{ids[i]} (no existe)</p>);
  const problems = (snap.knowledge.problems ?? []).filter((p) => item.problems.includes(p.id) || p.plan.includes(item.id));
  return (
    <>
      <div className="eyebrow">Plan · punto</div>
      <h1>{item.title}</h1>
      <p><MarkLabel meta={PLAN_STATE[item.state]} /> {item.provisional && <span className="chip warn">Provisional: vive en una rama o PR sin integrar</span>}</p>
      <p className="lede">{item.summary}</p>
      <Field label="Objetivo" text={item.goal} />
      {item.before && <Field label="Antes" text={item.before} />}
      {item.after && <Field label="Después" text={item.after} />}
      {item.example && <Field label="Ejemplo (ficticio)" text={item.example} />}
      {item.done_when.length > 0 && <Section title="Está terminado cuando"><Bullets items={item.done_when} /></Section>}
      {item.depends_on.length > 0 && <Section title="Depende de">{link(item.depends_on)}</Section>}
      {item.blocked_by.length > 0 && <Section title="Bloqueado por"><Bullets items={item.blocked_by} /></Section>}
      {item.blocking.length > 0 && <Section title="Bloquea a">{link(item.blocking)}</Section>}
      {item.decision && (
        <Section title="Decisión">
          <button className="row-btn" onClick={() => onSelect({ type: "decision", id: item.decision! })}><span><b>{plan?.decisions.find((d) => d.id === item.decision)?.title ?? item.decision}</b><small>Ver opciones</small></span></button>
        </Section>
      )}
      {problems.length > 0 && (
        <Section title="Problemas que resuelve">
          {problems.map((p) => <button key={p.id} className="row-btn" onClick={() => onSelect({ type: "problem", id: p.id })}><Mark meta={SEVERITY[p.severity]} /><span><b>{p.title}</b><small>{PROBLEM_STATE[p.state].label}</small></span></button>)}
        </Section>
      )}
      <Places snap={snap} domains={item.domains} capabilities={item.capabilities} evidence={item.sources} onGo={onGo} title="Dónde está en el mapa" />
      <Section title="Fuentes"><EvidenceList items={item.sources} snap={snap} /></Section>
    </>
  );
}

export function DecisionDetail({ snap, id, onSelect }: Props) {
  const d = snap.knowledge.plan?.decisions.find((x) => x.id === id);
  if (!d) return <Missing what="la decisión" />;
  const chosen = d.options.find((o) => o.id === d.choice);
  const users = (snap.knowledge.plan?.items ?? []).filter((i) => i.decision === d.id);
  return (
    <>
      <div className="eyebrow">Decisión · {d.state === "open" ? "abierta" : "tomada"}</div>
      <h1>{d.title}</h1>
      <p className="lede">{d.problem}</p>
      {chosen && <Field label="Elegida" text={chosen.title} />}
      {d.reason && <Field label="Motivo" text={d.reason} />}
      {d.consequences && <Field label="Consecuencias" text={d.consequences} />}
      <Section title="Opciones">
        {d.options.map((o) => <p key={o.id}><b>{o.title}</b>{o.recommended && <span className="chip ok">Recomendada</span>}<br /><span className="small">{o.how}</span></p>)}
      </Section>
      {users.length > 0 && <Section title="Puntos del plan">{users.map((i) => <button key={i.id} className="row-btn" onClick={() => onSelect({ type: "plan", id: i.id })}><Mark meta={PLAN_STATE[i.state]} /><span><b>{i.title}</b></span></button>)}</Section>}
      <Section title="Fuentes"><EvidenceList items={d.sources} snap={snap} /></Section>
    </>
  );
}

export function ProblemDetail({ snap, id, onSelect, onGo }: Props) {
  const p = (snap.knowledge.problems ?? []).find((x) => x.id === id);
  if (!p) return <Missing what="el problema" />;
  const plan = snap.knowledge.plan;
  return (
    <>
      <div className="eyebrow">Problema · {PROBLEM_TYPE[p.type]}</div>
      <h1>{p.title}</h1>
      <p className="lede">{p.summary}</p>
      <p>
        <span className="chip" style={{ color: SEVERITY[p.severity].color }}><Mark meta={SEVERITY[p.severity]} size={12} /> {SEVERITY[p.severity].label}</span>{" "}
        <MarkLabel meta={PROBLEM_STATE[p.state]} />{" "}
        <span className={`chip ${p.certainty === "verified" ? "ok" : "warn"}`}>{p.certainty === "verified" ? "Comprobado" : "Sospecha"}</span>
      </p>
      <Field label="Por qué esta gravedad" text={p.severity_reason} />
      <Field label="A quién afecta" text={p.affects} />
      <Field label="Qué pasa (ejemplo ficticio)" text={p.example} />
      <Field label={p.certainty === "verified" ? "Cómo se comprobó" : "Por qué es solo sospecha"} text={p.verified_how} />
      <Section title="Evidencia"><EvidenceList items={p.evidence} snap={snap} /></Section>
      <Places snap={snap} domains={p.domains} capabilities={p.capabilities} evidence={p.evidence} onGo={onGo} title="Dónde ocurre" />
      <Field label="Solución propuesta" text={p.solution} />
      {p.check && <Field label="Cómo se comprobará" text={p.check} />}
      {p.plan.length > 0 && (
        <Section title="Trabajo que lo resolverá">
          {p.plan.map((x) => { const i = plan?.items.find((y) => y.id === x); return i
            ? <button key={x} className="row-btn" onClick={() => onSelect({ type: "plan", id: x })}><Mark meta={PLAN_STATE[i.state]} /><span><b>{i.title}</b><small>{PLAN_STATE[i.state].label}</small></span></button>
            : <p key={x} className="muted small">{x} (no existe)</p>; })}
        </Section>
      )}
      {p.decision && <Section title="Depende de la decisión"><button className="row-btn" onClick={() => onSelect({ type: "decision", id: p.decision! })}><span><b>{plan?.decisions.find((d) => d.id === p.decision)?.title ?? p.decision}</b></span></button></Section>}
      {p.state_reason && <Field label="Motivo del estado" text={p.state_reason} />}
      {p.state === "resolved" && <Field label="Resuelto en" text={`${p.resolved_commit ?? "—"} · comprobado con: ${p.resolved_check ?? "—"}`} />}
    </>
  );
}

export function TermDetail({ snap, id }: Props) {
  const g = snap.knowledge.glossary?.find((x) => x.term === id);
  if (!g) return <Missing what="el término" />;
  return (
    <>
      <div className="eyebrow">Glosario</div>
      <h1>{g.term}</h1>
      <p className="lede">{g.meaning}</p>
      <Section title="Evidencia"><EvidenceList items={g.evidence} snap={snap} /></Section>
    </>
  );
}

const ENFORCED = { yes: "Se aplica en el código", partial: "Se aplica en parte", no: "No se aplica" } as const;

export function PermissionDetail({ snap, id }: Props) {
  const x = snap.knowledge.permissions?.find((p) => p.id === id);
  if (!x) return <Missing what="el permiso" />;
  return (
    <>
      <div className="eyebrow">Permiso</div>
      <h1>{x.action}</h1>
      <Field label="Quién" text={x.who} />
      <Field label="Estado" text={ENFORCED[x.enforced]} />
      <Field label="Cómo" text={x.how} />
      <Section title="Evidencia"><EvidenceList items={x.evidence} snap={snap} /></Section>
    </>
  );
}
