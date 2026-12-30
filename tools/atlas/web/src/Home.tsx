import { useState } from "react";
import { pl } from "./data";
import type { Snapshot } from "./data";
import { Mark, PLAN_ORDER, PLAN_STATE, SEVERITY, SEVERITY_ORDER } from "./marks";
import { StatusStrip } from "./Panel";
import type { Lens, Selection } from "./state";

interface Props {
  snap: Snapshot;
  onGo: (lens: Lens, sel: Selection | null) => void;
}

const TOP = 4;

/** First sentence as a short title; the rest as a two-line paragraph with "Ver más". */
function splitPurpose(text: string): [string, string] {
  const clean = text.trim();
  const m = /^(.+?[.!?])(\s|$)/s.exec(clean);
  const first = m ? m[1] : clean;
  return [first, clean.slice(first.length).trim().replace(/\n+/g, " ")];
}

/** One screen: what exists, what comes next, what is broken. Each item leads to its detail. */
export function Home({ snap, onGo }: Props) {
  const k = snap.knowledge;
  const t = snap.structure.totals;
  const caps = k.capabilities.filter((c) => !c.undeclared);
  const items = [...(k.plan?.items ?? [])].sort((a, b) => a.order - b.order);
  const upcoming = items.filter((i) => i.state === "doing" || i.state === "next");
  const openDecisions = (k.plan?.decisions ?? []).filter((d) => d.state === "open");
  const live = (k.problems ?? []).filter((p) => p.state !== "resolved" && p.state !== "discarded");
  const [more, setMore] = useState(false);
  const [title, rest] = k.product?.purpose ? splitPurpose(k.product.purpose) : ["Qué hay, qué sigue y qué está roto", ""];
  const base = k.domains.filter((d) => d.kind === "foundation").length;
  const decisionRows = openDecisions.slice(0, Math.max(0, TOP - upcoming.slice(0, TOP).length));
  const worst = [...live].sort((a, b) => SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity)).slice(0, TOP);

  return (
    <div className="pages-view wide home">
      <header className="ph">
        <div className="eyebrow">{snap.meta.product}</div>
        <h1>{title}</h1>
        {rest && (
          <p className={`purpose ${more ? "open" : ""}`}>{rest}</p>
        )}
        {rest && <button className="link" onClick={() => setMore(!more)}>{more ? "Ver menos" : "Ver más"}</button>}
      </header>
      <div className="home-cols">
        <section className="home-col" aria-label="Qué tenemos">
          <h2>Qué tenemos</h2>
          <p className="muted small">Lo que el código demuestra hoy.</p>
          <ul className="stats">
            <li><b>{t.pages ?? 0}</b> pantallas</li>
            <li><b>{snap.structure.endpoints.length}</b> puntos de entrada del servidor (endpoints)</li>
            <li><b>{snap.database?.tables.length ?? t.tables ?? 0}</b> tablas y vistas</li>
            <li><b>{k.domains.length}</b> dominios{base > 0 && <> ({base} de base técnica)</>}</li>
            <li><b>{caps.length}</b> capacidades</li>
          </ul>
          {caps.length > 0 && <StatusStrip caps={caps} />}
          {k.domains.slice(0, TOP).map((d) => (
            <button key={d.id} className="row-btn" onClick={() => onGo("architecture", { type: "domain", id: d.id })}>
              <span><b>{d.name}</b><small>{d.summary}</small></span>
            </button>
          ))}
          <button className="link" onClick={() => onGo("architecture", null)}>Ver los {pl(k.domains.length, "dominio", "dominios")}</button>
        </section>

        <section className="home-col" aria-label="Qué sigue">
          <h2>Qué sigue</h2>
          <p className="muted small">Lo decidido y lo que falta decidir.</p>
          {!items.length ? <p className="muted">Todavía no hay plan declarado.</p> : (
            <ul className="stats">
              {PLAN_ORDER.filter((s) => items.some((i) => i.state === s)).map((s) => (
                <li key={s}><Mark meta={PLAN_STATE[s]} /> <b>{items.filter((i) => i.state === s).length}</b> {PLAN_STATE[s].label.toLowerCase()}</li>
              ))}
            </ul>
          )}
          {upcoming.slice(0, TOP).map((i) => (
            <button key={i.id} className="row-btn" onClick={() => onGo("plan", { type: "plan", id: i.id })}>
              <Mark meta={PLAN_STATE[i.state]} /><span><b>{i.title}</b><small>{i.summary}</small></span>
            </button>
          ))}
          {decisionRows.map((d) => (
            <button key={d.id} className="row-btn" onClick={() => onGo("plan", { type: "decision", id: d.id })}>
              <Mark meta={PLAN_STATE.undecided} /><span><b>{d.title}</b><small>Por decidir · {pl(d.options.length, "opción", "opciones")}</small></span>
            </button>
          ))}
          <button className="link" onClick={() => onGo("plan", null)}>Ver el plan completo</button>
        </section>

        <section className="home-col" aria-label="Qué está roto">
          <h2>Qué está roto</h2>
          <p className="muted small">Errores, riesgos y huecos conocidos.</p>
          {!(k.problems ?? []).length ? <p className="muted">Todavía no hay problemas registrados.</p> : (
            <ul className="stats">
              {SEVERITY_ORDER.filter((s) => live.some((p) => p.severity === s)).map((s) => (
                <li key={s}><Mark meta={SEVERITY[s]} /> <b>{live.filter((p) => p.severity === s).length}</b> {SEVERITY[s].label.toLowerCase()}{live.filter((p) => p.severity === s).length === 1 ? "" : "s"}</li>
              ))}
              {!live.length && <li>Ninguno abierto.</li>}
            </ul>
          )}
          {worst.map((p) => (
            <button key={p.id} className="row-btn" onClick={() => onGo("problems", { type: "problem", id: p.id })}>
              <Mark meta={SEVERITY[p.severity]} /><span><b>{p.title}</b><small>{p.summary}</small></span>
            </button>
          ))}
          <button className="link" onClick={() => onGo("problems", null)}>Ver todos los problemas</button>
        </section>
      </div>
      {((k.glossary ?? []).length > 0 || (k.permissions ?? []).length > 0 || (k.product?.users ?? []).length > 0) && (
        <div className="home-more">
          {(k.product?.users ?? []).length > 0 && (
            <section aria-label="Quién lo usa">
              <h3>Quién lo usa</h3>
              <ul className="plain">{k.product!.users.map((u) => <li key={u.name}><b>{u.name}</b>: {u.need}</li>)}</ul>
            </section>
          )}
          {(k.permissions ?? []).length > 0 && (
            <section aria-label="Permisos">
              <h3>Permisos</h3>
              {k.permissions!.map((x) => <button key={x.id} className="row-btn" onClick={() => onGo("home", { type: "permission", id: x.id })}><span><b>{x.action}</b><small>{x.who}</small></span></button>)}
            </section>
          )}
          {(k.glossary ?? []).length > 0 && (
            <section aria-label="Glosario">
              <h3>Glosario</h3>
              {k.glossary!.map((g) => <button key={g.term} className="chip-btn" onClick={() => onGo("home", { type: "term", id: g.term })}>{g.term}</button>)}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
