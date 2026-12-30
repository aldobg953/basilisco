import { useEffect, useMemo, useState, type ReactNode } from "react";
import { STATUS_ORDER, evidenceUrl, fmtDate, type AtlasIndex, type Capability, type Diff, type Evidence, type Flow, type Rule, type Snapshot, type Status, pl } from "./data";
import { Mark, PLAN_STATE, PROBLEM_STATE } from "./marks";
import { DecisionDetail, PermissionDetail, PlanDetail, ProblemDetail, TermDetail } from "./PlanPanel";
import type { Lens, Selection } from "./state";
import { buildSystem, endpointKey, LAYER_LABEL, shortName, type SystemModel } from "./system";
import { ADDED, CERTAINTY, STATUS_PLURAL, domainHue, domainInk, EDGE_KIND, IN_COLOR, KIND_LABEL, OUT_COLOR, REMOVED, STATUS, STEP_KIND } from "./theme";

interface Props {
  snap: Snapshot;
  index: AtlasIndex;
  lens: Lens;
  sel: Selection | null;
  step: number;
  diff: Diff | null;
  compareId: string | null;
  onStep: (n: number) => void;
  onSelect: (s: Selection | null) => void;
  onPreviewRule: (id: string | null) => void;
  onGo: (lens: Lens, sel: Selection | null) => void;
  onClose: () => void;
}

export function Panel(p: Props) {
  const { snap, sel } = p;
  let body: ReactNode = null;
  let crumb: ReactNode = null;
  const k = snap.knowledge;
  if (sel?.type === "domain") {
    const d = k.domains.find((x) => x.id === sel.id);
    body = d ? <DomainView {...p} id={d.id} /> : <Missing what="dominio" />;
  } else if (sel?.type === "capability") {
    const c = k.capabilities.find((x) => x.id === sel.id);
    body = c ? <CapabilityView {...p} cap={c} /> : <Missing what="capacidad" />;
    if (c) crumb = <Crumb snap={snap} domain={c.domain} onSelect={p.onSelect} />;
  } else if (sel?.type === "relationship") {
    body = <RelationshipView {...p} id={sel.id} />;
  } else if (sel?.type === "rule") {
    const r = k.rules.find((x) => x.id === sel.id);
    body = r ? <RuleCard rule={r} {...p} open /> : <Missing what="regla" />;
    if (r) crumb = <Crumb snap={snap} domain={r.domain} onSelect={p.onSelect} />;
  } else if (sel?.type === "flow") {
    const f = k.flows.find((x) => x.id === sel.id);
    body = f ? <FlowView {...p} flow={f} /> : <Missing what="flujo" />;
  } else if (sel?.type === "plan") {
    body = <PlanDetail snap={snap} id={sel.id} onSelect={p.onSelect} onGo={p.onGo} />;
  } else if (sel?.type === "decision") {
    body = <DecisionDetail snap={snap} id={sel.id} onSelect={p.onSelect} onGo={p.onGo} />;
  } else if (sel?.type === "term") {
    body = <TermDetail snap={snap} id={sel.id} onSelect={p.onSelect} onGo={p.onGo} />;
  } else if (sel?.type === "permission") {
    body = <PermissionDetail snap={snap} id={sel.id} onSelect={p.onSelect} onGo={p.onGo} />;
  } else if (sel?.type === "problem") {
    body = <ProblemDetail snap={snap} id={sel.id} onSelect={p.onSelect} onGo={p.onGo} />;
  } else if (sel?.type === "module" || sel?.type === "table" || sel?.type === "endpoint" || sel?.type === "component") {
    body = <SystemDetail {...p} sel={sel} />;
    const domain = sel.type === "module" || sel.type === "table" || sel.type === "endpoint" ? ownerDomain(snap, sel) : null;
    if (domain) crumb = <Crumb snap={snap} domain={domain} onSelect={p.onSelect} />;
  } else if (p.lens === "capabilities") {
    body = <CapabilitiesOverview {...p} />;
  } else if (p.lens === "flows") {
    body = <FlowList {...p} />;
  } else if (p.lens === "evolution") {
    body = <EvolutionView {...p} />;
  }
  if (!body) return null;
  return (
    <aside className="panel" onClick={(e) => e.stopPropagation()}>
      <div className="panel-top">
        {crumb}
        <button className="icon-btn panel-close" title="Cerrar (Esc)" onClick={p.onClose}>×</button>
      </div>
      <div className="panel-scroll">{body}</div>
    </aside>
  );
}

function Missing({ what }: { what: string }) {
  return <div className="empty">Este {what} no existe en el snapshot seleccionado. Puede haberse añadido o eliminado en otra revisión.</div>;
}

function Crumb({ snap, domain, onSelect }: { snap: Snapshot; domain: string; onSelect: Props["onSelect"] }) {
  const d = snap.knowledge.domains.find((x) => x.id === domain);
  if (!d) return null;
  return (
    <button className="crumb" onClick={() => onSelect({ type: "domain", id: d.id })} style={{ color: domainInk(d.id) }}>
      ← {d.name}
    </button>
  );
}

// ---------------------------------------------------------------- domain

function DomainView(p: Props & { id: string }) {
  const k = p.snap.knowledge;
  const d = k.domains.find((x) => x.id === p.id)!;
  const hue = domainHue(d.id);
  const caps = k.capabilities.filter((c) => c.domain === d.id);
  const declared = caps.filter((c) => !c.undeclared);
  const rules = k.rules.filter((r) => r.domain === d.id || r.domains.includes(d.id));
  const outgoing = k.relationships.filter((r) => r.from === d.id);
  const incoming = k.relationships.filter((r) => r.to === d.id);
  const flows = k.flows.filter((f) => f.steps.some((s) => s.domain === d.id));
  const groups = groupBy(caps, (c) => (c.undeclared ? "Sin declarar" : c.group));
  const name = (id: string) => k.domains.find((x) => x.id === id)?.name ?? id;
  return (
    <>
      <header className="ph" style={{ ["--hue" as string]: hue }}>
        <div className="eyebrow">{KIND_LABEL[d.kind] ?? d.kind}</div>
        <h1>{d.name}</h1>
        <p className="lede">{d.summary}</p>
      </header>
      {!d.declared && (
        <div className="notice warn">
          Atlas detectó este grupo de módulos en el código, pero nadie ha declarado qué responsabilidad de negocio tiene. Añade <code>tools/atlas/knowledge/domains/{d.id.replace("discovered:", "")}.toml</code> para explicarlo.
        </div>
      )}
      {d.responsibility && (
        <Section title="Para qué existe">
          {d.responsibility.trim().split(/\n\s*\n/).map((para, i) => <p key={i} className="prose">{para.trim()}</p>)}
        </Section>
      )}
      <Section title="Qué funciona y qué falta" hint="Cada punto es una capacidad. El estado se deriva de la evidencia del código y de las pruebas, no de lo declarado.">
        <StatusStrip caps={declared} />
        {Object.entries(groups).map(([g, list]) => (
          <div key={g} className="cap-group">
            <div className="cap-group-title">{g}</div>
            {list.map((c) => <CapRow key={c.id} cap={c} onSelect={p.onSelect} />)}
          </div>
        ))}
      </Section>
      {rules.length > 0 && (
        <Section title={`Reglas de negocio · ${rules.length}`} hint="Pasa el cursor sobre una regla para ver en el mapa qué gobierna.">
          {rules.map((r) => <RuleCard key={r.id} rule={r} {...p} />)}
        </Section>
      )}
      <Section title="Relaciones">
        <RelList title="Depende de" color={OUT_COLOR} rels={outgoing} other={(r) => name(r.to)} onSelect={p.onSelect} />
        <RelList title="Dependen de este dominio" color={IN_COLOR} rels={incoming} other={(r) => name(r.from)} onSelect={p.onSelect} />
      </Section>
      {flows.length > 0 && (
        <Section title="Flujos en los que participa">
          {flows.map((f) => (
            <button key={f.id} className="row-btn" onClick={() => p.onSelect({ type: "flow", id: f.id })}>
              <span className="play">›</span>
              <span>
                <b>{f.name}</b>
                <small>{pl(f.steps.length, "paso", "pasos")} · {f.steps.filter((s) => s.domain === d.id).length} en {d.name}</small>
              </span>
            </button>
          ))}
        </Section>
      )}
      {d.glossary && d.glossary.length > 0 && (
        <Section title="Vocabulario">
          <dl className="glossary">
            {d.glossary.map((g) => (
              <div key={g.term}><dt>{g.term}</dt><dd>{g.meaning}</dd></div>
            ))}
          </dl>
        </Section>
      )}
      <Details title="Detalles técnicos">
        <p className="muted small">{pl(d.structure.modules.length, "módulo", "módulos")} · {d.structure.loc.toLocaleString("es")} líneas · declarado en <code>{d.source ?? "—"}</code></p>
        <TechList title="Endpoints" items={d.structure.endpoints} />
        <TechList title="Tablas" items={d.structure.tables} />
        <TechList title="Módulos" items={d.structure.modules.map((m) => `${m.layer.padEnd(10)} ${m.module}`)} />
      </Details>
    </>
  );
}

function RelList({ title, color, rels, other, onSelect }: { title: string; color: string; rels: Snapshot["knowledge"]["relationships"]; other: (r: Snapshot["knowledge"]["relationships"][number]) => string; onSelect: Props["onSelect"] }) {
  if (!rels.length) return null;
  const sorted = [...rels].sort((a, b) => b.explanations.length - a.explanations.length || b.weight - a.weight);
  return (
    <div className="rel-list">
      <div className="rel-title" style={{ color }}>{title}</div>
      {sorted.map((r) => (
        <button key={r.id} className="row-btn" onClick={() => onSelect({ type: "relationship", id: r.id })}>
          <span className="dot" style={{ background: color }} />
          <span>
            <b>{other(r)}</b>
            <small>
              {r.explanations[0]?.title ?? `${Object.keys(r.kinds).map((x) => EDGE_KIND[x] ?? x).join(", ")} · solo estructural`}
              {!r.structural && <em className="tag-warn"> · {r.explanations[0]?.certainty === "planned" ? "planeada" : "sin confirmar en código"}</em>}
            </small>
          </span>
        </button>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- capability

function CapabilityView(p: Props & { cap: Capability }) {
  const c = p.cap;
  const k = p.snap.knowledge;
  const st = STATUS[c.status];
  const capName = (id: string) => k.capabilities.find((x) => x.id === id);
  const dependents = k.capabilities.filter((x) => x.depends_on.includes(c.id) || x.blocked_by.includes(c.id));
  const rules = k.rules.filter((r) => r.capabilities.includes(c.id));
  const flows = k.flows.filter((f) => f.capabilities.includes(c.id));
  const domain = k.domains.find((d) => d.id === c.domain);
  return (
    <>
      <header className="ph" style={{ ["--hue" as string]: domainHue(c.domain) }}>
        <div className="eyebrow">{domain?.name} · {c.undeclared ? "Sin declarar" : c.group}</div>
        <h1>{c.name}</h1>
        <p className="lede">{c.summary}</p>
      </header>
      <div className="status-card" style={{ borderColor: st.color + "55" }}>
        <div className="status-head">
          <StatusDot status={c.status} />
          <b style={{ color: st.color }}>{st.label}</b>
        </div>
        <p>{c.status_reason}</p>
        <p className="muted small">Criterio: {p.snap.knowledge.status_criteria[c.status]}</p>
      </div>
      {!c.undeclared && <Ladder cap={c} snap={p.snap} />}
      {c.actors.length > 0 && <Section title="Quién la usa"><Bullets items={c.actors} /></Section>}
      {c.requires.length > 0 && <Section title="Qué necesita"><Bullets items={c.requires} /></Section>}
      {c.produces.length > 0 && <Section title="Qué produce"><Bullets items={c.produces} /></Section>}
      {(c.depends_on.length > 0 || c.blocked_by.length > 0) && (
        <Section title="Depende de" hint="Flechas naranjas en el mapa.">
          {[...new Set([...c.blocked_by, ...c.depends_on])].map((id) => {
            const o = capName(id);
            return o ? <CapRow key={id} cap={o} onSelect={p.onSelect} note={c.blocked_by.includes(id) ? "bloqueante" : undefined} /> : <div key={id} className="muted small">{id} (no existe en este snapshot)</div>;
          })}
        </Section>
      )}
      {dependents.length > 0 && (
        <Section title="Afecta a" hint="Capacidades que dependen de esta (flechas azules). Si esta falla o cambia, se ven afectadas.">
          {dependents.map((o) => <CapRow key={o.id} cap={o} onSelect={p.onSelect} />)}
        </Section>
      )}
      {c.completion && c.completion.length > 0 && <Section title="Qué falta para darla por completa"><Bullets items={c.completion} /></Section>}
      {rules.length > 0 && <Section title="Reglas que la gobiernan">{rules.map((r) => <RuleCard key={r.id} rule={r} {...p} />)}</Section>}
      {flows.length > 0 && (
        <Section title="Recorrer en un flujo">
          {flows.map((f) => (
            <button key={f.id} className="row-btn" onClick={() => p.onSelect({ type: "flow", id: f.id })}>
              <span className="play">›</span><span><b>{f.name}</b><small>{pl(f.steps.length, "paso", "pasos")}</small></span>
            </button>
          ))}
        </Section>
      )}
      {c.sources && c.sources.length > 0 && <Section title="Fuente del plan"><EvidenceList items={c.sources} snap={p.snap} /></Section>}
      <Details title={`Evidencia (${c.evidence.length}) y pruebas (${c.tests.length})`} open={c.undeclared}>
        <EvidenceList items={c.evidence} snap={p.snap} />
        {c.tests.length > 0 && (
          <div className="tests">
            {c.tests.map((t) => (
              <div key={t.path} className="test-row">
                <span className={`layer layer-${t.layer}`}>{t.layer ?? "?"}</span>
                <a href={evidenceUrl(p.snap.meta, { file: t.path, line: null }) ?? undefined} target="_blank" rel="noreferrer"><code>{t.path.replace("tests/", "")}</code></a>
                <span className="muted small">{t.how === "declared" ? "declarada" : t.how === "calls endpoint" ? "llama al endpoint" : "importa el módulo"}{t.result ? ` · ${t.result}` : ""}</span>
              </div>
            ))}
          </div>
        )}
      </Details>
    </>
  );
}

function Ladder({ cap, snap }: { cap: Capability; snap: Snapshot }) {
  const l = cap.ladder;
  const executed = l.executed;
  const steps: { label: string; state: "ok" | "partial" | "no" | "na"; note: string }[] = [
    { label: "Código", state: l.code === "complete" ? "ok" : l.code === "partial" ? "partial" : "no", note: l.code === "complete" ? "toda la evidencia existe" : l.code === "partial" ? "solo una parte existe" : l.code === "missing" ? "la evidencia declarada no existe" : "sin evidencia de código" },
    { label: "Pruebas unitarias", state: l.unit_tests ? "ok" : "no", note: l.unit_tests ? "hay pruebas sin base de datos" : "ninguna detectada" },
    { label: "Pruebas de integración", state: l.integration_tests ? "ok" : "no", note: l.integration_tests ? "base de datos real / HTTP" : "ninguna la cubre" },
    {
      label: "Ejecución registrada",
      state: executed ? (executed.failed ? "partial" : "ok") : "na",
      note: executed ? `${executed.passed} pasaron, ${executed.failed} fallaron` : snap.meta.test_run ? "sus pruebas no aparecen en la ejecución registrada" : "no hay ejecución registrada para esta revisión",
    },
  ];
  return (
    <div className="ladder" title="Escalera de evidencia: cada peldaño exige el anterior">
      {steps.map((s, i) => (
        <div key={i} className={`rung ${s.state}`}>
          <span className="rung-mark">{s.state === "ok" ? "✓" : s.state === "partial" ? "◐" : s.state === "na" ? "–" : "○"}</span>
          <span><b>{s.label}</b><small>{s.note}</small></span>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- relationship

function RelationshipView(p: Props & { id: string }) {
  const k = p.snap.knowledge;
  const r = k.relationships.find((x) => x.id === p.id);
  if (!r) return <Missing what="relación" />;
  const from = k.domains.find((d) => d.id === r.from), to = k.domains.find((d) => d.id === r.to);
  const total = Object.values(r.kinds).reduce((a, b) => a + b, 0);
  return (
    <>
      <header className="ph rel-head">
        <div className="eyebrow">Relación</div>
        <h1>
          <button className="link" style={{ color: domainInk(r.from) }} onClick={() => p.onSelect({ type: "domain", id: r.from })}>{from?.name ?? r.from}</button>
          <span className="arrow">→</span>
          <button className="link" style={{ color: domainInk(r.to) }} onClick={() => p.onSelect({ type: "domain", id: r.to })}>{to?.name ?? r.to}</button>
        </h1>
        <p className="lede">{r.structural ? `${from?.name} depende de ${to?.name} en el código.` : "Declarada por el equipo; el código de esta revisión no muestra la conexión."}</p>
      </header>
      {r.explanations.length === 0 && (
        <div className="notice">
          Conexión solo estructural: el código la demuestra, pero nadie ha explicado todavía por qué existe. Puedes añadir una explicación en <code>[[relationships]]</code> del dominio.
        </div>
      )}
      {r.explanations.map((e, i) => (
        <div key={i} className="explain">
          <div className="explain-head">
            <b>{e.title || EDGE_KIND[e.kind] || e.kind}</b>
            <Certainty c={e.certainty} />
            <span className="chip">{e.mode === "async" ? "asíncrona" : "síncrona"}</span>
          </div>
          {e.why && <Field label="Por qué existe" text={e.why} />}
          {e.data && <Field label="Qué información se intercambia" text={e.data} />}
          {e.operations && <Field label="Qué operaciones la producen" text={e.operations} />}
          {e.failure && <Field label="Qué pasa si falla" text={e.failure} />}
          {e.evidence.length > 0 && <EvidenceList items={e.evidence} snap={p.snap} compact />}
        </div>
      ))}
      {total > 0 && (
        <Section title="Lo que muestra el código" hint="Derivado automáticamente de imports y claves foráneas.">
          <div className="kind-bars">
            {Object.entries(r.kinds).sort((a, b) => b[1] - a[1]).map(([kind, n]) => (
              <div key={kind} className="kind-bar">
                <span>{EDGE_KIND[kind] ?? kind}</span>
                <span className="bar"><i style={{ width: `${(n / total) * 100}%` }} /></span>
                <span className="muted">{n}</span>
              </div>
            ))}
          </div>
          <Details title={`Puntos de contacto (${r.evidence.length})`}>
            <ul className="contacts">
              {r.evidence.map((e, i) => (
                <li key={i}>
                  <a href={evidenceUrl(p.snap.meta, e) ?? undefined} target="_blank" rel="noreferrer"><code>{e.file}:{e.line}</code></a>
                  <small>{e.detail}</small>
                </li>
              ))}
            </ul>
          </Details>
        </Section>
      )}
    </>
  );
}

// ---------------------------------------------------------------- rules

function RuleCard(p: Props & { rule: Rule; open?: boolean }) {
  const r = p.rule;
  const [open, setOpen] = useState(!!p.open);
  const caps = r.capabilities.map((id) => p.snap.knowledge.capabilities.find((c) => c.id === id)).filter(Boolean) as Capability[];
  return (
    <div className={`rule ${open ? "open" : ""}`} onMouseEnter={() => p.onPreviewRule(r.id)} onMouseLeave={() => p.onPreviewRule(null)}>
      <button className="rule-head" onClick={() => setOpen(!open)}>
        <span className="rule-title">{r.title}</span>
        <Certainty c={r.certainty} />
      </button>
      {open && (
        <div className="rule-body">
          <Field label="Cuándo" text={r.condition} />
          {r.exceptions && <Field label="Excepciones" text={r.exceptions} />}
          <Field label="Resultado" text={r.outcome} />
          {caps.length > 0 && (
            <div className="rule-caps">
              {caps.map((c) => (
                <button key={c.id} className="chip-btn" onClick={() => p.onSelect({ type: "capability", id: c.id })}><StatusDot status={c.status} small /> {c.name}</button>
              ))}
            </div>
          )}
          <EvidenceList items={r.evidence} snap={p.snap} compact />
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- flows

function FlowList(p: Props) {
  const k = p.snap.knowledge;
  return (
    <>
      <header className="ph">
        <div className="eyebrow">Perspectiva · Flujos</div>
        <h1>Cómo se comporta el sistema</h1>
        <p className="lede">Elige un proceso y recórrelo paso a paso sobre el mapa: qué lo dispara, qué dominio actúa, qué se valida, qué cambia y qué pasa si algo falla.</p>
      </header>
      <div className="notice">
        Los flujos se reconstruyen por análisis estático y declaraciones del equipo, y cada paso enlaza la evidencia que lo sostiene. No son telemetría ni una ejecución real.
      </div>
      {k.flows.map((f) => (
        <button key={f.id} className="flow-card" onClick={() => p.onSelect({ type: "flow", id: f.id })}>
          <div className="flow-route">
            {f.steps.map((s, i) => <span key={i} style={{ background: domainHue(s.domain) }} title={s.title} />)}
          </div>
          <b>{f.name}</b>
          <small>{f.summary}</small>
          <small className="muted">{pl(f.steps.length, "paso", "pasos")} · {pl(new Set(f.steps.map((s) => s.domain)).size, "dominio", "dominios")} · {f.grounded_steps}/{pl(f.steps.length, "paso", "pasos")} con evidencia verificada</small>
        </button>
      ))}
    </>
  );
}

function FlowView(p: Props & { flow: Flow }) {
  const f = p.flow;
  const k = p.snap.knowledge;
  const step = Math.min(p.step, f.steps.length - 1);
  const s = f.steps[step];
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    if (step >= f.steps.length - 1) { setPlaying(false); return; }
    const id = window.setTimeout(() => p.onStep(step + 1), 2600);
    return () => window.clearTimeout(id);
  }, [playing, step, f.steps.length, p]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      if (e.key === "ArrowRight") p.onStep(Math.min(step + 1, f.steps.length - 1));
      if (e.key === "ArrowLeft") p.onStep(Math.max(step - 1, 0));
      if (e.key === " ") { e.preventDefault(); setPlaying((x) => !x); }
    };
    const onStepEvt = (e: Event) => p.onStep((e as CustomEvent<number>).detail);
    window.addEventListener("keydown", onKey);
    window.addEventListener("atlas:step", onStepEvt);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("atlas:step", onStepEvt); };
  }, [step, f.steps.length, p]);
  const domainName = (id: string) => k.domains.find((d) => d.id === id)?.name ?? id;
  return (
    <>
      <header className="ph">
        <div className="eyebrow">Flujo · {f.nature === "static" ? "reconstruido del código" : f.nature}</div>
        <h1>{f.name}</h1>
        <p className="lede">{f.summary}</p>
        {f.trigger && <p className="trigger"><b>Disparador:</b> {f.trigger}</p>}
      </header>
      <div className="player">
        <button className="icon-btn" onClick={() => p.onStep(Math.max(0, step - 1))} disabled={step === 0} title="Paso anterior (←)">‹</button>
        <button className="icon-btn primary" onClick={() => { if (step >= f.steps.length - 1) p.onStep(0); setPlaying(!playing); }} title="Reproducir (espacio)">{playing ? "Pausa" : "Reproducir"}</button>
        <button className="icon-btn" onClick={() => p.onStep(Math.min(f.steps.length - 1, step + 1))} disabled={step >= f.steps.length - 1} title="Paso siguiente (→)">›</button>
        <div className="player-track">
          {f.steps.map((x, i) => (
            <button key={i} className={`tick ${i === step ? "cur" : i < step ? "past" : ""}`} style={{ ["--hue" as string]: domainHue(x.domain) }} onClick={() => p.onStep(i)} title={`${i + 1}. ${x.title}`} />
          ))}
        </div>
        <span className="muted small">{step + 1}/{f.steps.length}</span>
      </div>
      {s && (
        <div className="step-card" style={{ ["--hue" as string]: domainHue(s.domain) }}>
          <div className="step-meta">
            <span className="chip" style={{ color: domainInk(s.domain) }}>{domainName(s.domain)}</span>
            <span className="chip">{STEP_KIND[s.kind] ?? s.kind}</span>
            {s.mode === "async" && <span className="chip">asíncrono</span>}
            <span className={`chip ${s.grounded ? "ok" : "warn"}`} title={s.grounded ? "Toda la evidencia de este paso existe en el código de esta revisión" : "Parte de la evidencia no se encontró o el paso no cita código"}>{s.grounded ? "evidencia verificada" : "sin evidencia completa"}</span>
          </div>
          <h2>{step + 1}. {s.title}</h2>
          <p className="prose">{s.detail}</p>
          {s.branches.length > 0 && (
            <div className="branches">
              <div className="branches-title">Caminos alternativos</div>
              {s.branches.map((b, i) => (
                <div key={i} className="branch"><span className="branch-when">Si {lowerFirst(b.when)}</span><span className="branch-out">→ {b.outcome}</span></div>
              ))}
            </div>
          )}
          <EvidenceList items={s.evidence} snap={p.snap} compact />
        </div>
      )}
      <Section title="Todos los pasos">
        <ol className="step-list">
          {f.steps.map((x, i) => (
            <li key={i} className={i === step ? "cur" : ""} onClick={() => p.onStep(i)}>
              <span className="dot" style={{ background: domainHue(x.domain) }} />
              <span><b>{x.title}</b><small>{domainName(x.domain)} · {STEP_KIND[x.kind] ?? x.kind}</small></span>
            </li>
          ))}
        </ol>
      </Section>
      <p className="muted small">Reconstruido por análisis estático y declaraciones verificadas contra el código. No representa una ejecución real ni telemetría.</p>
    </>
  );
}

// ---------------------------------------------------------------- capabilities overview

function CapabilitiesOverview(p: Props) {
  const k = p.snap.knowledge;
  const declared = k.capabilities.filter((c) => !c.undeclared);
  const [filter, setFilter] = useState<Status | null>(null);
  const byDomain = groupBy(declared.filter((c) => !filter || c.status === filter), (c) => c.domain);
  const undeclared = k.capabilities.filter((c) => c.undeclared);
  const blocked = declared.filter((c) => (c.blocking ?? []).length > 0 || c.status === "blocked");
  return (
    <>
      <header className="ph">
        <div className="eyebrow">Perspectiva · Capacidades</div>
        <h1>¿Qué puede hacer hoy?</h1>
        <p className="lede">Cada punto del mapa es algo que el sistema permite hacer. Su forma y color dicen cuánta evidencia lo respalda.</p>
      </header>
      <StatusStrip caps={declared} onFilter={setFilter} filter={filter} />
      <div className="criteria">
        {STATUS_ORDER.map((s) => (
          <div key={s} className="crit"><StatusDot status={s} /><span><b>{STATUS[s].label}</b><small>{k.status_criteria[s]}</small></span></div>
        ))}
      </div>
      {!p.snap.meta.test_run && (
        <div className="notice">
          Esta revisión no tiene una ejecución de pruebas registrada, así que ninguna capacidad puede figurar como <b>verificada</b>. Registra una con <code>atlas.py build --junit</code>.
        </div>
      )}
      {blocked.length > 0 && (
        <Section title="Bloqueos" hint="Capacidades que esperan a otras.">
          {blocked.map((c) => <CapRow key={c.id} cap={c} onSelect={p.onSelect} note={`espera: ${(c.blocking ?? c.blocked_by).join(", ")}`} />)}
        </Section>
      )}
      {Object.entries(byDomain).map(([dom, caps]) => (
        <Section key={dom} title={k.domains.find((d) => d.id === dom)?.name ?? dom} accent={domainHue(dom)}>
          {caps.map((c) => <CapRow key={c.id} cap={c} onSelect={p.onSelect} />)}
        </Section>
      ))}
      {undeclared.length > 0 && (
        <Section title="Operaciones sin explicar" hint="Endpoints que existen en el código pero no pertenecen a ninguna capacidad declarada.">
          {undeclared.map((c) => <CapRow key={c.id} cap={c} onSelect={p.onSelect} note={`${c.evidence.length} endpoint(s)`} />)}
        </Section>
      )}
    </>
  );
}

// ---------------------------------------------------------------- evolution

function EvolutionView(p: Props) {
  const k = p.snap.knowledge;
  const entry = p.index.snapshots.find((e) => e.id === p.snap.meta.id);
  const d = p.diff ?? entry?.diff_from_previous ?? null;
  const base = p.compareId ? p.index.snapshots.find((e) => e.id === p.compareId) : p.index.snapshots[p.index.snapshots.findIndex((e) => e.id === p.snap.meta.id) - 1];
  const capName = (id: string) => k.capabilities.find((c) => c.id === id)?.name ?? id;
  const iterations = p.index.iterations;
  return (
    <>
      <header className="ph">
        <div className="eyebrow">Perspectiva · Evolución</div>
        <h1>{p.snap.meta.subject}</h1>
        <p className="lede">
          <code>{p.snap.meta.short || "sin commit"}</code> · {fmtDate(p.snap.meta.date)}{p.snap.meta.author ? ` · ${p.snap.meta.author}` : ""}
          {p.snap.meta.kind === "worktree" && " · cambios sin confirmar"}
          {!p.snap.meta.integrated && <span className="tag-warn"> · provisional (no integrado en {p.index.integration_ref})</span>}
        </p>
      </header>
      <div className="notice">
        Cada snapshot aplica las declaraciones actuales al código de esa revisión: lo que cambia entre snapshots es lo que el código demuestra. {p.compareId ? "Comparando con la revisión base elegida en la línea de tiempo." : "Comparado con el snapshot anterior. Usa «Comparar» en la línea de tiempo para elegir otra base."}
      </div>
      {!d && (
        <div className="empty">
          {p.index.snapshots.length <= 1
            ? "Solo hay un snapshot. La comparación aparece cuando haya otra revisión: ejecuta de nuevo el análisis después de un cambio."
            : "Es el primer snapshot de la línea de tiempo: no hay revisión anterior con la que comparar."}
        </div>
      )}
      {d && base && <p className="muted small">Desde <code>{base.short}</code> {base.subject}</p>}
      {d && base && !!base.test_run !== !!p.snap.meta.test_run && (
        <div className="notice warn">
          {p.snap.meta.test_run ? "Esta revisión" : "La revisión base"} tiene una ejecución de pruebas registrada y {p.snap.meta.test_run ? "la base" : "esta"} no. Para no confundir pruebas con código, esta comparación trata «verificada» como «implementada» en ambos lados.
        </div>
      )}
      {d && d.empty && <div className="empty">Sin cambios relevantes de arquitectura respecto a la base.</div>}
      {d && !d.empty && (
        <>
          <div className="diff-grid">
            <DiffStat label="Capacidades" add={d.capabilities.added.length} rem={d.capabilities.removed.length} chg={d.capabilities.status_changed.length} />
            <DiffStat label="Reglas" add={d.rules.added.length} rem={d.rules.removed.length} chg={d.rules.certainty_changed.length} />
            <DiffStat label="Relaciones" add={d.relationships.added.length} rem={d.relationships.removed.length} chg={d.relationships.changed.length} />
            {d.pages && <DiffStat label="Pantallas" add={d.pages.added.length} rem={d.pages.removed.length} />}
            {d.plan && <DiffStat label="Plan" add={d.plan.added.length} rem={d.plan.removed.length} chg={d.plan.state_changed.length} />}
            {d.problems && <DiffStat label="Problemas" add={d.problems.added.length} rem={d.problems.removed.length} chg={d.problems.state_changed.length} />}
            <DiffStat label="Endpoints" add={d.endpoints.added.length} rem={d.endpoints.removed.length} />
            <DiffStat label="Tablas" add={d.tables.added.length} rem={d.tables.removed.length} />
            <DiffStat label="Pruebas" add={d.tests.files_added.length} rem={d.tests.files_removed.length} extra={`${d.tests.functions_delta >= 0 ? "+" : ""}${d.tests.functions_delta} funciones`} />
          </div>
          {d.domains.added.length + d.domains.changed.length > 0 && (
            <Section title="Dominios afectados">
              <div className="rule-caps">
                {[...d.domains.added, ...d.domains.changed].map((id) => (
                  <button key={id} className="chip-btn" onClick={() => p.onSelect({ type: "domain", id })} style={{ color: domainInk(id) }}>{k.domains.find((x) => x.id === id)?.name ?? id}{d.domains.added.includes(id) ? " · nuevo" : ""}</button>
                ))}
              </div>
            </Section>
          )}
          {d.capabilities.status_changed.length > 0 && (
            <Section title="Cambios de estado">
              {d.capabilities.status_changed.map((s) => (
                <button key={s.id} className="row-btn" onClick={() => p.onSelect({ type: "capability", id: s.id })}>
                  <StatusDot status={s.from} small /> <span className="arrow">→</span> <StatusDot status={s.to} small />
                  <span><b>{capName(s.id)}</b><small>{STATUS[s.from].label} → {STATUS[s.to].label}</small></span>
                </button>
              ))}
            </Section>
          )}
          <DiffList title="Capacidades que aparecen" items={d.capabilities.added.map(capName)} color={ADDED} />
          <DiffList title="Capacidades que desaparecen" items={d.capabilities.removed} color={REMOVED} />
          {d.plan && d.plan.state_changed.length > 0 && (
            <Section title="Plan: cambios de estado">
              {d.plan.state_changed.map((s) => (
                <button key={s.id} className="row-btn" onClick={() => p.onSelect({ type: "plan", id: s.id })}>
                  <Mark meta={PLAN_STATE[s.from]} /> <span className="arrow">→</span> <Mark meta={PLAN_STATE[s.to]} />
                  <span><b>{k.plan?.items.find((i) => i.id === s.id)?.title ?? s.id}</b><small>{PLAN_STATE[s.from].label} → {PLAN_STATE[s.to].label}</small></span>
                </button>
              ))}
            </Section>
          )}
          {d.problems && d.problems.state_changed.length > 0 && (
            <Section title="Problemas: cambios de estado">
              {d.problems.state_changed.map((s) => (
                <button key={s.id} className="row-btn" onClick={() => p.onSelect({ type: "problem", id: s.id })}>
                  <Mark meta={PROBLEM_STATE[s.from]} /> <span className="arrow">→</span> <Mark meta={PROBLEM_STATE[s.to]} />
                  <span><b>{k.problems?.find((i) => i.id === s.id)?.title ?? s.id}</b><small>{PROBLEM_STATE[s.from].label} → {PROBLEM_STATE[s.to].label}</small></span>
                </button>
              ))}
            </Section>
          )}
          <DiffList title="Pantallas nuevas" items={d.pages?.added ?? []} color={ADDED} mono />
          <DiffList title="Pantallas eliminadas" items={d.pages?.removed ?? []} color={REMOVED} mono />
          <DiffList title="Puntos del plan nuevos" items={(d.plan?.added ?? []).map((id) => k.plan?.items.find((i) => i.id === id)?.title ?? id)} color={ADDED} />
          <DiffList title="Puntos del plan que desaparecen" items={d.plan?.removed ?? []} color={REMOVED} />
          <DiffList title="Problemas nuevos" items={(d.problems?.added ?? []).map((id) => k.problems?.find((i) => i.id === id)?.title ?? id)} color={ADDED} />
          <DiffList title="Problemas que desaparecen del registro" items={d.problems?.removed ?? []} color={REMOVED} />
          <DiffList title="Relaciones nuevas" items={d.relationships.added} color={ADDED} />
          <DiffList title="Relaciones eliminadas" items={d.relationships.removed} color={REMOVED} />
          <DiffList title="Endpoints nuevos" items={d.endpoints.added} color={ADDED} mono />
          <DiffList title="Endpoints eliminados" items={d.endpoints.removed} color={REMOVED} mono />
          <DiffList title="Tablas nuevas" items={d.tables.added} color={ADDED} mono />
          <DiffList title="Tablas eliminadas" items={d.tables.removed} color={REMOVED} mono />
        </>
      )}
      <Section title={`Iteraciones registradas por agentes · ${iterations.length}`} hint="Declaraciones de quien hizo el cambio. Atlas comprueba sus commits y afirmaciones; no las da por ciertas.">
        {iterations.length === 0 && <div className="muted small">Ninguna todavía. Se registran con «atlas.py iteration»; ver tools/atlas/README.md.</div>}
        {iterations.map((it) => (
          <div key={it.id} className="iteration">
            <div className="iteration-head">
              <b>{it.goal ?? it.id}</b>
              <span className={`chip ${it.state === "integrated" ? "ok" : "warn"}`}>{it.state === "integrated" ? "integrada" : it.state === "provisional" ? "provisional" : "solo declarada"}</span>
            </div>
            <small className="muted">{[it.agent, it.date, it.branch, it.pr].filter(Boolean).join(" · ")}{it.commit_checks.length === 0 ? " · sin commits registrados" : ""}</small>
            {it.claim_checks.length > 0 && (
              <ul className="claims">
                {it.claim_checks.map((c, i) => <li key={i} className={c.ok ? "ok" : "bad"}>{c.ok ? "✓" : "✗"} {c.claim}{c.note ? ` — ${c.note}` : ""}</li>)}
              </ul>
            )}
            {it.verification && it.verification.length > 0 && (
              <ul className="claims">{it.verification.map((v, i) => <li key={i}><code>{v.command}</code> → {v.result}{v.summary ? ` (${v.summary})` : ""}</li>)}</ul>
            )}
            {it.pending && it.pending.length > 0 && <Bullets items={it.pending.map((x) => `Pendiente: ${x}`)} />}
          </div>
        ))}
      </Section>
    </>
  );
}

function DiffStat({ label, add, rem, chg, extra }: { label: string; add: number; rem: number; chg?: number; extra?: string }) {
  return (
    <div className={`diff-stat ${add + rem + (chg ?? 0) === 0 ? "quiet" : ""}`}>
      <span className="muted small">{label}</span>
      <span><b className="add">+{add}</b> <b className="rem">−{rem}</b>{chg ? <b className="chg"> ~{chg}</b> : null}</span>
      {extra && <small className="muted">{extra}</small>}
    </div>
  );
}

function DiffList({ title, items, color, mono }: { title: string; items: string[]; color: string; mono?: boolean }) {
  if (!items.length) return null;
  return (
    <Section title={`${title} · ${items.length}`}>
      <ul className="diff-list">{items.slice(0, 40).map((x) => <li key={x} style={{ borderColor: color }}>{mono ? <code>{x}</code> : x}</li>)}</ul>
      {items.length > 40 && <div className="muted small">y {items.length - 40} más</div>}
    </Section>
  );
}

// ---------------------------------------------------------------- shared bits

export function StatusDot({ status, small }: { status: Status; small?: boolean }) {
  const m = STATUS[status];
  const s = small ? 9 : 11;
  const style: React.CSSProperties = { width: s, height: s, borderColor: m.color };
  if (m.fill === "solid") style.background = m.color;
  if (m.fill === "half") style.background = `linear-gradient(90deg, transparent 50%, ${m.color} 50%)`;
  if (m.fill === "hollow") style.borderStyle = m.dash ? "dashed" : "solid";
  return <span className="status-dot" style={style} title={m.label} />;
}

export function StatusStrip({ caps, onFilter, filter }: { caps: Capability[]; onFilter?: (s: Status | null) => void; filter?: Status | null }) {
  const counts = useMemo(() => {
    const m: Partial<Record<Status, number>> = {};
    for (const c of caps) m[c.status] = (m[c.status] ?? 0) + 1;
    return m;
  }, [caps]);
  if (!caps.length) return <div className="muted small">Sin capacidades declaradas.</div>;
  return (
    <div className="status-strip">
      <div className="strip-label">Estado de las {pl(caps.length, "capacidad", "capacidades")}</div>
      <div className="strip-bar">
        {STATUS_ORDER.filter((s) => counts[s]).map((s) => (
          <i key={s} style={{ flex: counts[s], background: STATUS[s].fill === "hollow" ? "transparent" : STATUS[s].color, borderColor: STATUS[s].color }} className={STATUS[s].fill} />
        ))}
      </div>
      <div className="strip-legend">
        {STATUS_ORDER.filter((s) => counts[s]).map((s) => (
          <button key={s} className={`strip-item ${filter === s ? "active" : ""}`} onClick={() => onFilter?.(filter === s ? null : s)} disabled={!onFilter} title={STATUS[s].description}>
            <StatusDot status={s} small /> {counts[s]} {counts[s] === 1 ? STATUS[s].label.toLowerCase() : STATUS_PLURAL[s]}
          </button>
        ))}
      </div>
    </div>
  );
}

function CapRow({ cap, onSelect, note }: { cap: Capability; onSelect: Props["onSelect"]; note?: string }) {
  return (
    <button className="row-btn cap-row" onClick={() => onSelect({ type: "capability", id: cap.id })}>
      <StatusDot status={cap.status} />
      <span>
        <b>{cap.name}</b>
        <small>{note ?? cap.summary}</small>
      </span>
      <span className="status-text" style={{ color: STATUS[cap.status].color }}>{STATUS[cap.status].short}</span>
    </button>
  );
}

function Certainty({ c }: { c: string }) {
  const m = CERTAINTY[c] ?? { label: c, color: "#9e9e9e", description: "" };
  return <span className="chip" style={{ color: m.color, borderColor: m.color + "55" }} title={m.description}>{m.label}</span>;
}

export function EvidenceList({ items, snap, compact }: { items: Evidence[]; snap: Snapshot; compact?: boolean }) {
  if (!items.length) return null;
  return (
    <ul className={`evidence ${compact ? "compact" : ""}`}>
      {items.map((e) => {
        const url = evidenceUrl(snap.meta, e);
        const icon = e.ok === true ? "✓" : e.ok === false ? "✗" : "•";
        return (
          <li key={e.ref} className={e.ok === true ? "ok" : e.ok === false ? "bad" : "ext"} title={e.ok === false ? "No se encontró en el código de esta revisión" : e.ok === null ? "Fuente externa o humana: se registra, no cuenta como evidencia de código" : e.summary || ""}>
            <span className="ev-icon">{icon}</span>
            <span className="ev-kind">{EV_KIND[e.kind] ?? e.kind}</span>
            {url && e.ok ? <a href={url} target="_blank" rel="noreferrer"><code>{shortRef(e)}</code></a> : <code>{shortRef(e)}</code>}
          </li>
        );
      })}
    </ul>
  );
}

const EV_KIND: Record<string, string> = { page: "pantalla", env: "variable", storage: "navegador", endpoint: "endpoint", symbol: "código", table: "tabla", test: "prueba", file: "archivo", doc: "doc", pr: "PR", decision: "decisión" };

function shortRef(e: Evidence) {
  if (e.kind === "symbol") return e.label.replace(/^app\./, "");
  if (e.kind === "test") return e.ref.slice(5).replace("tests/", "");
  if (e.kind === "file") return e.ref.slice(5);
  return e.label;
}

export function Section({ title, hint, children, accent }: { title: string; hint?: string; children: ReactNode; accent?: string }) {
  return (
    <section className="section">
      <h3 style={accent ? { color: accent } : undefined}>{title}</h3>
      {hint && <p className="hint">{hint}</p>}
      {children}
    </section>
  );
}

function Details({ title, children, open }: { title: string; children: ReactNode; open?: boolean }) {
  return (
    <details className="details" open={open}>
      <summary>{title}</summary>
      <div className="details-body">{children}</div>
    </details>
  );
}

function TechList({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div className="tech">
      <div className="tech-title">{title} · {items.length}</div>
      <ul>{items.map((x) => <li key={x}><code>{x}</code></li>)}</ul>
    </div>
  );
}

export function Field({ label, text }: { label: string; text: string }) {
  return (
    <div className="field">
      <div className="field-label">{label}</div>
      <div className="field-text">{text}</div>
    </div>
  );
}

export function Bullets({ items }: { items: string[] }) {
  return <ul className="bullets">{items.map((x, i) => <li key={i}>{x}</li>)}</ul>;
}

function groupBy<T>(xs: T[], key: (x: T) => string): Record<string, T[]> {
  const out: Record<string, T[]> = {};
  for (const x of xs) (out[key(x)] ??= []).push(x);
  return out;
}

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

// ------------------------------------------------------------------ system lens details

function ownerDomain(snap: Snapshot, sel: Selection): string | null {
  const doms = snap.knowledge.domains;
  if (sel.type === "module") return doms.find((d) => d.structure.modules.some((m) => m.module === sel.id))?.id ?? null;
  if (sel.type === "table") return doms.find((d) => d.structure.tables.includes(sel.id))?.id ?? null;
  if (sel.type === "endpoint") return doms.find((d) => d.structure.endpoints.includes(sel.id))?.id ?? null;
  return null;
}

function SystemDetail(p: Props & { sel: Selection }) {
  const sys = useMemo(() => buildSystem(p.snap), [p.snap]);
  if (p.sel.type === "module") return <ModuleDetail {...p} sys={sys} id={p.sel.id} />;
  if (p.sel.type === "table") return <TableDetail {...p} sys={sys} id={p.sel.id} />;
  if (p.sel.type === "endpoint") return <EndpointDetail {...p} sys={sys} id={p.sel.id} />;
  return <ComponentDetail {...p} sys={sys} id={p.sel.id} />;
}

function ModLink({ sys, id, onSelect }: { sys: SystemModel; id: string; onSelect: Props["onSelect"] }) {
  const m = sys.modules.get(id);
  return (
    <button className="row-btn" onClick={() => onSelect({ type: "module", id })}>
      <span>
        <b>{m ? shortName(m) : id}</b>
        <small>{m ? `${LAYER_LABEL[m.layer] ?? m.layer} · ${m.path}` : id}</small>
      </span>
    </button>
  );
}

function TableLink({ name, note, onSelect }: { name: string; note?: string; onSelect: Props["onSelect"] }) {
  return (
    <button className="row-btn" onClick={() => onSelect({ type: "table", id: name })}>
      <span><b><code>{name}</code></b>{note && <small>{note}</small>}</span>
    </button>
  );
}

function EndpointLink({ ep, onSelect }: { ep: { method: string; path: string; summary: string }; onSelect: Props["onSelect"] }) {
  return (
    <button className="row-btn" onClick={() => onSelect({ type: "endpoint", id: endpointKey(ep) })}>
      <span><b><code>{ep.method} {ep.path.replace("/api/v1", "")}</code></b>{ep.summary && <small>{ep.summary}</small>}</span>
    </button>
  );
}

function ModuleDetail(p: Props & { sys: SystemModel; id: string }) {
  const { sys, snap } = p;
  const m = sys.modules.get(p.id);
  if (!m) return <Missing what="módulo" />;
  const eps = sys.endpointsByModule.get(m.module) ?? [];
  const tables = sys.tablesByModule.get(m.module) ?? [];
  const uses = m.imports.filter((x) => sys.modules.get(x)?.layer !== "core");
  const core = m.imports.length - uses.length;
  const url = evidenceUrl(snap.meta, { file: m.path, line: null });
  return (
    <>
      <header className="ph" style={{ ["--hue" as string]: domainHue(m.domain) }}>
        <div className="eyebrow">{LAYER_LABEL[m.layer] ?? m.layer}</div>
        <h1>{shortName(m)}</h1>
        <p className="lede">{m.doc || "Sin docstring."}</p>
        <p className="muted small">{url ? <a href={url} target="_blank" rel="noreferrer"><code>{m.path}</code></a> : <code>{m.path}</code>} · {m.loc} líneas</p>
      </header>
      {eps.length > 0 && <Section title={`Endpoints · ${eps.length}`} hint="Elige uno para ver qué servicios, repositorios y tablas toca.">{eps.map((e) => <EndpointLink key={endpointKey(e)} ep={e} onSelect={p.onSelect} />)}</Section>}
      {tables.length > 0 && <Section title="Tablas que define">{tables.map((t) => <TableLink key={t.table} name={t.table} note={`${t.columns.length} columnas`} onSelect={p.onSelect} />)}</Section>}
      {sys.hasImports ? (
        <>
          <Section title={`Usa · ${uses.length}`} hint={core ? `Además usa ${core} módulo(s) de la fundación técnica.` : undefined}>
            {uses.length ? uses.map((x) => <ModLink key={x} sys={sys} id={x} onSelect={p.onSelect} />) : <p className="muted small">Ningún otro módulo de la aplicación.</p>}
          </Section>
          <Section title={`Lo usan · ${m.importedBy.length}`}>
            {m.importedBy.length ? m.importedBy.map((x) => <ModLink key={x} sys={sys} id={x} onSelect={p.onSelect} />) : <p className="muted small">Ningún módulo lo importa.</p>}
          </Section>
        </>
      ) : <div className="notice">Este snapshot no incluye el grafo de imports. Reanaliza para ver qué usa este módulo.</div>}
    </>
  );
}

function TableDetail(p: Props & { sys: SystemModel; id: string }) {
  const { sys, snap } = p;
  const t = sys.tables.get(p.id);
  if (!t) {
    const d = snap.database?.tables.find((x) => x.name === p.id);
    if (!d) return <Missing what="tabla" />;
    return (
      <>
        <header className="ph"><div className="eyebrow">{d.kind === "view" ? "Vista" : "Tabla"}</div><h1><code>{d.name}</code></h1><p className="lede">{d.purpose || d.title}</p></header>
        <Section title={`Columnas · ${d.columns.length}`}>
          <ul className="bullets mono-list">{d.columns.map((c) => <li key={c.name}><code>{c.name}</code> <span className="muted small">{c.type}</span></li>)}</ul>
        </Section>
      </>
    );
  }
  const domain = sys.tableDomain.get(t.table) ?? "";
  const incoming = snap.structure.tables.flatMap((o) => o.foreign_keys.filter((fk) => fk.target_table === t.table).map((fk) => ({ table: o.table, fk })));
  const users = snap.structure.endpoints.filter((e) => e.trace?.nodes.some((n) => n.tables.includes(t.table)));
  const url = evidenceUrl(snap.meta, { file: t.path, line: t.line });
  return (
    <>
      <header className="ph" style={{ ["--hue" as string]: domainHue(domain) }}>
        <div className="eyebrow">Tabla</div>
        <h1><code>{t.table}</code></h1>
        <p className="lede">{t.doc}</p>
        <p className="muted small">Definida en {url ? <a href={url} target="_blank" rel="noreferrer"><code>{t.path}:{t.line}</code></a> : <code>{t.path}:{t.line}</code>}</p>
      </header>
      <Section title={`Columnas · ${t.columns.length}`}>
        <ul className="bullets mono-list">{t.columns.map((c) => {
          const fk = t.foreign_keys.find((x) => x.column === c);
          return <li key={c}><code>{c}</code>{fk && <> → <button className="link" onClick={() => p.onSelect({ type: "table", id: fk.target_table })}><code>{fk.target}</code></button>{fk.ondelete ? <span className="muted small"> ({fk.ondelete})</span> : null}</>}</li>;
        })}</ul>
      </Section>
      {incoming.length > 0 && <Section title={`La referencian · ${incoming.length}`}>{incoming.map(({ table, fk }) => <TableLink key={`${table}.${fk.column}`} name={table} note={`${table}.${fk.column}${fk.ondelete ? ` · ${fk.ondelete}` : ""}`} onSelect={p.onSelect} />)}</Section>}
      <Section title="Quién la toca" hint="Endpoints cuyo recorrido llega a esta tabla.">
        {users.length ? users.map((e) => <EndpointLink key={endpointKey(e)} ep={e} onSelect={p.onSelect} />) : <p className="muted small">Ningún endpoint llega a ella en los recorridos analizados.</p>}
      </Section>
    </>
  );
}

function EndpointDetail(p: Props & { sys: SystemModel; id: string }) {
  const { snap } = p;
  const ep = snap.structure.endpoints.find((e) => endpointKey(e) === p.id);
  if (!ep) return <Missing what="endpoint" />;
  const nodes = ep.trace?.nodes ?? [];
  const tables = [...new Set(nodes.flatMap((n) => n.tables))].sort();
  const clients = (snap.knowledge.system?.clients ?? []).filter((c) => c.endpoints.some((e) => e.label === p.id));
  const caps = snap.knowledge.capabilities.filter((c) => !c.undeclared && c.evidence.some((e) => e.kind === "endpoint" && e.label === p.id));
  const url = evidenceUrl(snap.meta, ep);
  return (
    <>
      <header className="ph">
        <div className="eyebrow">Endpoint</div>
        <h1><code>{ep.method} {ep.path}</code></h1>
        <p className="lede">{ep.summary || "Sin docstring."}</p>
        <p className="muted small">{url ? <a href={url} target="_blank" rel="noreferrer"><code>{ep.function}</code></a> : <code>{ep.function}</code>}{ep.dependencies.length > 0 && <> · requiere {ep.dependencies.map((d) => <code key={d}> {d}</code>)}</>} · responde {ep.status_code ?? 200}</p>
      </header>
      <Section title="Lo llama">
        {clients.length ? clients.map((c) => <p key={c.id} className="small"><b>{c.name}</b> <span className="muted">· {c.endpoints.find((e) => e.label === p.id)?.how === "declared" ? "declarado" : "por regla"}</span></p>) : <p className="muted small">Ninguna app asignada. Se asigna en <code>{snap.knowledge.system?.source}</code>.</p>}
      </Section>
      <Section title={`Recorrido · ${nodes.length} funciones`} hint="Las llamadas que hace el código, en orden, desde el handler hasta los repositorios. Es estático: incluye todas las ramas posibles.">
        {nodes.length ? (
          <ul className="trace-list">
            {nodes.map((n, i) => {
              const href = evidenceUrl(snap.meta, n);
              return (
                <li key={i} style={{ paddingLeft: n.depth * 12 }}>
                  <span className={`trace-layer l-${n.layer}`}>{LAYER_LABEL[n.layer] ?? n.layer}</span>
                  {href ? <a href={href} target="_blank" rel="noreferrer"><code>{n.module.split(".").pop()}.{n.qual}</code></a> : <code>{n.module.split(".").pop()}.{n.qual}</code>}
                  {n.tables.length > 0 && <small className="muted"> → {n.tables.join(", ")}</small>}
                </li>
              );
            })}
          </ul>
        ) : <p className="muted small">Este snapshot no tiene el recorrido. Reanaliza para verlo.</p>}
        {ep.trace?.truncated && <p className="muted small">Recorrido recortado: es más profundo de lo que Atlas sigue.</p>}
      </Section>
      {tables.length > 0 && <Section title={`Tablas que toca · ${tables.length}`}>{tables.map((t) => <TableLink key={t} name={t} onSelect={p.onSelect} />)}</Section>}
      {caps.length > 0 && <Section title="Capacidades que lo citan">{caps.map((c) => <CapRow key={c.id} cap={c} onSelect={p.onSelect} />)}</Section>}
    </>
  );
}

function ComponentDetail(p: Props & { sys: SystemModel; id: string }) {
  const sysDecl = p.snap.knowledge.system;
  const part = [...(sysDecl?.clients ?? []), ...(sysDecl?.infrastructure ?? [])].find((x) => x.id === p.id);
  if (!part) return <Missing what="componente" />;
  const isClient = sysDecl?.clients.includes(part);
  const eps = part.endpoints.map((e) => p.snap.structure.endpoints.find((x) => endpointKey(x) === e.label)).filter(Boolean) as Snapshot["structure"]["endpoints"];
  return (
    <>
      <header className="ph">
        <div className="eyebrow">{isClient ? `Cliente · ${part.audience ?? ""}` : "Infraestructura"}</div>
        <h1>{part.name}</h1>
        <p className="lede">{part.summary ?? part.role}</p>
        {(part.tech || part.repo) && <p className="muted small">{part.tech}{part.repo && <> · repositorio <code>{part.repo}</code></>}</p>}
      </header>
      {isClient && (
        <Section title={`Endpoints que llama · ${eps.length}`}>
          {eps.length ? eps.map((e) => <EndpointLink key={endpointKey(e)} ep={e} onSelect={p.onSelect} />) : <p className="muted small">Sin conectar todavía. Se conecta declarando en <code>{sysDecl?.source}</code> los endpoints que llama.</p>}
          <EvidenceList items={part.endpoints.filter((e) => !e.ok)} snap={p.snap} compact />
        </Section>
      )}
      {part.evidence.length > 0 && <Section title="Dónde está en el código"><EvidenceList items={part.evidence} snap={p.snap} /></Section>}
      <p className="muted small">Declarado en <code>{sysDecl?.source}</code>.</p>
    </>
  );
}
