import type { CSSProperties, ReactNode } from "react";
import { pl } from "./data";
import type { Database, DbDecision, DbLink, DbOption, DbTable, DbTour, Snapshot } from "./data";
import type { ViewState } from "./state";

interface Props {
  db: Database;
  snap: Snapshot;
  view: ViewState;
  tour: DbTour | undefined;
  decision?: DbDecision;
  option?: DbOption;
  width: number;
  onUpdate: (patch: Partial<ViewState>) => void;
  onPick: (sel: ViewState["sel"]) => void;
}

const PRIVILEGE: Record<string, string> = { select: "leer", insert: "agregar", update: "modificar", delete: "borrar" };

export function DbPanel(p: Props) {
  const { db, view } = p;
  const sel = view.sel;
  const table = sel?.type === "table" ? db.tables.find((t) => t.name === sel.id) : undefined;
  const link = sel?.type === "link" ? db.links.find((l) => l.id === sel.id) : undefined;
  const endpoint = sel?.type === "endpoint" && db.endpoints.some((e) => e.id === sel.id) ? sel.id : null;
  const detail = table?.state ? <ProposedTable {...p} t={table} /> : table ? <TableInfo {...p} t={table} /> : link?.proposed || link?.guard ? <ProposedLink {...p} l={link} /> : link ? <LinkInfo {...p} l={link} /> : endpoint ? <EndpointInfo {...p} id={endpoint} /> : null;
  return (
    <aside className="panel db-panel" style={{ width: p.width }}>
      {p.decision && p.option && <DecisionBar {...p} decision={p.decision} option={p.option} />}
      {p.tour && <TourBar {...p} tour={p.tour} />}
      <div className="panel-scroll" key={`${sel?.type}:${sel?.id}`}>
        {detail ? <><button className="link db-back" onClick={() => p.onPick(null)}>← {p.decision ? "Volver a la comparación" : p.tour ? "Volver al recorrido" : "Volver al inicio"}</button>{detail}</> : p.decision && p.option ? <DecisionStep {...p} decision={p.decision} option={p.option} /> : p.tour ? <TourStep {...p} tour={p.tour} /> : <Home {...p} />}
      </div>
    </aside>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return <section className="section"><h3>{title}</h3>{hint && <p className="hint">{hint}</p>}{children}</section>;
}

function TableName({ db, name, onPick }: { db: Database; name: string; onPick: Props["onPick"] }) {
  const t = db.tables.find((x) => x.name === name);
  const color = db.zones.find((z) => z.id === t?.zone)?.color;
  return <button className="chip-btn" style={{ "--hue": color } as CSSProperties} onClick={() => onPick({ type: "table", id: name })}>{t?.title ?? name}</button>;
}

/** Example rows, tinted by whose data they are. */
function Rows({ db, t, mark = [], only }: { db: Database; t: DbTable; mark?: string[]; only?: DbTable["rows"] }) {
  const rows = only ?? t.rows;
  const known = t.columns.map((c) => c.name).filter((c) => rows.some((r) => r[c] !== undefined));
  const cols = rows.some((r) => Object.keys(r).some((c) => !known.includes(c))) ? [...new Set(rows.flatMap((r) => Object.keys(r)))] : known;
  const owner = (r: DbTable["rows"][number]) => Object.entries(db.owners).find(([k]) => Object.values(r).some((v) => String(v).startsWith(k) || String(v).includes(`-${k}`)))?.[1];
  return (
    <div className="db-rows">
      <table>
        <thead><tr>{cols.map((c) => <th key={c} className={mark.includes(c) ? "mark" : ""}>{c}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => {
          const o = owner(r);
          return <tr key={i} title={o && `Fila de ${o.title}`}>{cols.map((c, j) => (
            <td key={c} style={o && j === 0 ? { boxShadow: `inset 4px 0 ${o.color}` } : undefined} className={mark.includes(c) ? "mark" : ""}>{r[c] === undefined ? <i>vacío</i> : r[c] === "" ? <i>(ninguna)</i> : typeof r[c] === "boolean" ? (r[c] ? "sí" : "no") : typeof r[c] === "number" && c.startsWith("p") && c.includes("price") || c === "price_mxn" ? Number(r[c]).toLocaleString("es-MX") : <>{/^#[0-9A-F]{6}$/i.test(String(r[c])) && <i className="db-swatch" style={{ background: String(r[c]) }} />}{String(r[c])}</>}</td>
          ))}</tr>;
        })}</tbody>
      </table>
    </div>
  );
}

function Owners({ db }: { db: Database }) {
  return <p className="hint db-owners"><b className="chip warn">ejemplo</b> Datos ficticios. Borde: {Object.values(db.owners).map((o) => <span key={o.title}><i style={{ background: o.color }} />{o.title}</span>)}</p>;
}

const GUARD: Record<string, string> = { llave: "Llave: la base compara dos datos y rechaza lo que no coincide.", trigger: "Trigger: un código dentro de la base que revisa cada cambio.", rls: "RLS: la base esconde las filas ajenas.", check: "Validación: una condición que la base exige en cada fila.", codigo: "Código: el programa revisa antes de guardar; la base no.", igual: "", equipo: "" };

function DecisionBar({ decision, option, view, onUpdate }: Props & { decision: DbDecision; option: DbOption }) {
  const go = (step: number) => onUpdate({ step, sel: null });
  const last = decision.situations.length - 1;
  return (
    <div className="db-tour">
      <div className="db-dec-top">{decision.decided ? <span className="chip ok">decidida, sin implementar</span> : <span className="chip warn">pendiente de tu decisión</span>}<button className="link" onClick={() => onUpdate({ dec: null, opt: null, step: 0, sel: null })}>Salir</button></div>
      <b className="db-dec-title">{decision.id}. {decision.title}</b>
      {!decision.decided && <div className="db-opts">{decision.options.map((o) => (
        <button key={o.id} className={o.id === option.id ? "on" : ""} onClick={() => onUpdate({ opt: o.id, sel: null })}><b>{o.id}</b> {o.title}</button>
      ))}</div>}
      <div className="db-tour-actions">
        <button className="icon-btn" disabled={view.step === 0} onClick={() => go(view.step - 1)}>←</button>
        <div className="db-dots">{decision.situations.map((s, i) => <button key={s} title={s} className={i === view.step ? "on" : ""} onClick={() => go(i)} />)}</div>
        <button className="icon-btn primary" disabled={view.step >= last} onClick={() => go(view.step + 1)}>→</button>
      </div>
    </div>
  );
}

function DecisionStep({ db, decision, option, view, onPick, onUpdate }: Props & { decision: DbDecision; option: DbOption }) {
  const i = Math.min(view.step, decision.situations.length - 1);
  const step = option.steps[i];
  const aspects: [string, keyof DbOption][] = [["Cómo funciona", "how"], ["A favor", "pros"], ["En contra", "cons"], ["Costo", "cost"], ["Qué cambia hoy", "today"], ["Frente a lo ya decidido", "conflicts"]];
  return (
    <>
      <header className="ph">
        <div className="eyebrow">Situación {i + 1} de {decision.situations.length}</div>
        <h1>{decision.situations[i]}</h1>
        {i === 0 && <p className="lede">{decision.problem}</p>}
      </header>
      {!decision.decided && <div className="db-versus">{decision.options.map((o) => (
        <button key={o.id} className={o.id === option.id ? "on" : ""} onClick={() => onUpdate({ opt: o.id, sel: null })}><b>Opción {o.id}</b><span><Code text={o.steps[i].short} /></span></button>
      ))}</div>}
      <Section title={decision.decided ? "En el mapa" : `En el mapa: opción ${option.id}`}>
        <p><Code text={step.text} /></p>
        {step.guard && <p className={`db-guard ${step.guard.kind}`}><b>{["igual", "equipo"].includes(step.guard.kind) ? "" : "Quién lo impide: "}</b>{step.guard.text}{GUARD[step.guard.kind] && <small>{GUARD[step.guard.kind]}</small>}</p>}
      </Section>
      {step.rows && <Section title="Filas de ejemplo"><Owners db={db} />
        {step.rows.map((r) => {
          const t = db.tables.find((x) => x.name === r.table)!;
          return <div key={r.table} className="db-example"><TableName db={db} name={r.table} onPick={onPick} />{r.title && <span className="hint"> {r.title}</span>}<Rows db={db} t={t} only={r.rows} mark={["site_id", "brand_id", "owner_kind", "owner_id"]} /></div>;
        })}
      </Section>}
      {i === 0 && <>
        <Section title={decision.decided ? "Lo decidido" : "Las opciones completas"}>
          <table className="db-compare"><thead><tr><th />{decision.options.map((o) => <th key={o.id}>{o.id}. {o.title}</th>)}</tr></thead>
            <tbody>{aspects.map(([label, key]) => <tr key={key}><th>{label}</th>{decision.options.map((o) => <td key={o.id}><Code text={String(o[key])} /></td>)}</tr>)}</tbody></table>
        </Section>
      </>}
      <Section title="Cómo leer el mapa">
        <p className="db-key"><i style={{ borderColor: "#0a7d33" }} /> tabla nueva <i style={{ borderColor: "#b25e00" }} /> tabla que cambia <i style={{ borderColor: "#2b5fd4" }} /> tabla ya decidida <em>· · ·</em> enlace vigilado por un trigger</p>
        <p className="hint">{decision.note} Nada de esto está implementado. Fuente: <code>{decision.source}</code></p>
      </Section>
    </>
  );
}

function ProposedTable({ db, option, decision, t, onPick }: Props & { t: DbTable }) {
  const change = option?.changes?.[t.name];
  const own = option?.tables?.find((x) => x.name === t.name);
  const links = db.links.filter((l) => l.proposed && (l.from === t.name || l.to === t.name));
  const rows = change?.rows ?? (own ? t.rows : undefined);
  // A changed table is shown with the columns its example uses: the rest stay as today.
  const shape = rows && change ? { ...t, columns: Object.keys(rows[0]).map((name) => ({ name, type: "", nullable: false, default: null, origin: "" })) } : t;
  return (
    <>
      <header className="ph">
        <div className="eyebrow">{t.state === "decidida" ? "Tabla decidida, sin implementar" : decision?.decided ? "Existe hoy y cambia · decidido, sin implementar" : `${t.state === "nueva" ? "Tabla nueva" : own ? "Tabla decidida que cambiaría" : "Existe hoy y cambiaría"} · opción ${option?.id}, sin decidir`}</div>
        <h1>{t.title}</h1><p className="muted"><code>{t.name}</code></p>
        <p className="lede"><Code text={change ? change.why : t.purpose} /></p>
      </header>
      {change && <Section title="Antes y después"><p className="db-before"><code>{change.before}</code></p><p className="db-after"><code>{change.after}</code></p></Section>}
      {rows && <Section title="Filas de ejemplo"><Owners db={db} /><Rows db={db} t={shape} only={rows} mark={["site_id", "brand_id", "owner_kind", "owner_id"]} /></Section>}
      {own && !change && <Section title="Columnas principales"><div className="db-cols">{own.columns.map(([name, text]) => <div key={name}><code>{name}</code><span>{text}{own.pk.includes(name) && <small>parte de la llave</small>}</span></div>)}</div></Section>}
      {links.length > 0 && <Section title="Enlaces">{links.map((l) => <button key={l.id} className="row-btn" onClick={() => onPick({ type: "link", id: l.id })}><span><b>{db.tables.find((x) => x.name === (l.from === t.name ? l.to : l.from))?.title}</b><small>{l.meaning}</small></span><span className={`status-text ${l.guard === "trigger" ? "db-w" : ""}`}>{l.guard}</span></button>)}</Section>}
    </>
  );
}

function ProposedLink({ db, option, decision, l, onPick }: Props & { l: DbLink }) {
  return (
    <header className="ph">
      <div className="eyebrow">{l.proposed ? "Enlace propuesto" : "Existe hoy como llave"} · {decision?.decided ? "decidido, sin implementar" : `opción ${option?.id}, sin decidir`}</div>
      <h1 className="db-link-title"><TableName db={db} name={l.from} onPick={onPick} /> → <TableName db={db} name={l.to} onPick={onPick} /></h1>
      <p className="lede">{l.meaning}</p>
      <p><b>Quién lo vigilaría:</b> {GUARD[l.guard ?? "llave"]}</p>
      <p><code>{l.columns?.join(", ")}</code></p>
    </header>
  );
}

const count = (db: Database, state: string) => db.proposed!.roadmap.flatMap((x) => x.items).filter((x) => x.state === state).length;

function Home({ db, onUpdate }: Props) {
  const views = db.tables.filter((t) => t.kind === "view").length;
  return (
    <>
      <header className="ph">
        <div className="eyebrow">Base de datos · hoy</div>
        <h1>{pl(db.tables.length - views, "tabla", "tablas")} y {views} vistas</h1>
        <p className="lede">Una <b>tabla</b> guarda filas del mismo tipo, como una hoja de cálculo. Una <b>vista</b> (borde punteado) es una consulta guardada: no almacena nada. Una <b>flecha</b> dice «cada fila de aquí apunta a una fila de allá».</p>
      </header>
      {db.tours.length > 0 && <Section title="Recorridos">
        {db.tours.map((t) => (
          <button key={t.id} className="row-btn" onClick={() => onUpdate({ tour: t.id, dec: null, opt: null, step: 0, sel: null })}><span className="play">›</span><span><b>{t.title}</b><small>{t.summary}</small></span></button>
        ))}
      </Section>}
      {db.proposed && db.proposed.roadmap.some((x) => x.items.length > 0) && <Section title={`Avance: ${count(db, "decidida")} de ${db.proposed.roadmap.flatMap((x) => x.items).length} decisiones`} hint="Las decisiones con flecha se pueden ver en el mapa.">
        {db.proposed.roadmap.map((stage, i) => <div key={stage.title} className="db-stage"><b>{i + 1}. {stage.title}</b>{stage.items.map((x) => {
          const d = db.proposed!.decisions.find((y) => y.id === x.id);
          return <button key={x.id} className={`db-road ${x.state}`} disabled={!d} onClick={() => d && onUpdate({ dec: d.id, opt: d.options[0].id, tour: null, step: 0, sel: null })}><i /><code>{x.id}</code><span>{x.title}{x.covers && <small>Incluye {x.covers}</small>}</span>{d && "→"}</button>;
        })}</div>)}
      </Section>}
      <Section title="Zonas">
        {db.zones.map((z) => <p key={z.id} className="db-zone-row"><i style={{ background: z.color }} /><span><b>{z.title}.</b> {z.summary}</span></p>)}
      </Section>
      <Section title="Ver qué tablas usa un endpoint" hint="Un endpoint es un punto de entrada del servidor: una acción que una pantalla puede pedir.">
        <select className="db-select" aria-label="Elegir un endpoint" value="" onChange={(e) => onUpdate({ sel: { type: "endpoint", id: e.target.value } })}>
          <option value="" disabled>Elige uno de {db.endpoints.length}…</option>
          {db.endpoints.map((e) => <option key={e.id} value={e.id}>{e.id.replace("/api/admin/v1", "")}</option>)}
        </select>
      </Section>
    </>
  );
}

function TourBar({ tour, view, onUpdate }: Props & { tour: DbTour }) {
  const go = (step: number) => onUpdate({ step, sel: null });
  return (
    <div className="db-tour">
      <div className="eyebrow">{tour.title} · {view.step + 1} de {tour.steps.length}</div>
      <div className="db-tour-actions">
        <button className="icon-btn" disabled={view.step === 0} onClick={() => go(view.step - 1)}>←</button>
        <div className="db-dots">{tour.steps.map((s, i) => <button key={i} title={s.title} className={i === view.step ? "on" : ""} onClick={() => go(i)} />)}</div>
        <button className="icon-btn primary" disabled={view.step >= tour.steps.length - 1} onClick={() => go(view.step + 1)}>→</button>
        <button className="link" onClick={() => onUpdate({ tour: null, step: 0, sel: null })}>Salir</button>
      </div>
    </div>
  );
}

function TourStep({ db, tour, view, onPick }: Props & { tour: DbTour }) {
  const step = tour.steps[view.step] ?? tour.steps[0];
  const shown = step.tables.slice(0, 4).map((n) => db.tables.find((t) => t.name === n)!).filter(Boolean);
  return (
    <>
      <header className="ph"><h1>{step.title}</h1><p className="lede"><Code text={step.text} /></p></header>
      <Section title="Filas de ejemplo"><Owners db={db} />
        {shown.map((t) => <div key={t.name} className="db-example"><TableName db={db} name={t.name} onPick={onPick} /><Rows db={db} t={t} mark={["site_id", "brand_id"]} /></div>)}
        {step.tables.length > shown.length && <p className="hint">Y {pl(step.tables.length - shown.length, "tabla", "tablas")} más, iluminadas en el mapa.</p>}
      </Section>
    </>
  );
}

function Code({ text }: { text: string }) {
  return <>{text.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((x, i) => (x.startsWith("`") ? <code key={i}>{x.slice(1, -1)}</code> : x.startsWith("**") ? <b key={i}>{x.slice(2, -2)}</b> : x))}</>;
}

function TableInfo({ db, t, onPick }: Props & { t: DbTable }) {
  const zone = db.zones.find((z) => z.id === t.zone)!;
  const out = db.links.filter((l) => l.from === t.name), into = db.links.filter((l) => l.to === t.name && l.from !== t.name);
  const users = db.endpoints.filter((e) => e.tables[t.name]);
  const unique = t.uniques.map((u) => u.join(" + "));
  const linkRow = (l: DbLink, other: string) => (
    <button key={l.id} className="row-btn" onClick={() => onPick({ type: "link", id: l.id })}><span><b>{db.tables.find((x) => x.name === other)?.title}</b><small>{l.meaning}</small></span><code>{l.columns ? l.columns.join(", ") : "lee"}</code></button>
  );
  return (
    <>
      <header className="ph" style={{ "--hue": zone.color } as CSSProperties}>
        <div className="eyebrow">{zone.title} · {t.kind === "view" ? "vista" : "tabla"}</div>
        <h1>{t.title}</h1>
        <p className="muted"><code>{t.name}</code></p>
        <p className="lede"><Code text={t.purpose} /></p>
      </header>
      <Section title="Filas de ejemplo"><Owners db={db} /><Rows db={db} t={t} mark={["site_id", "brand_id"]} /></Section>
      {out.length > 0 && <Section title={t.kind === "view" ? "Lee de" : "Apunta a"} hint={t.kind === "view" ? "De dónde saca sus datos." : "Llave foránea: la base rechaza la fila si lo apuntado no existe."}>{out.map((l) => linkRow(l, l.to))}</Section>}
      {into.length > 0 && <Section title="Le apuntan">{into.map((l) => linkRow(l, l.from))}</Section>}
      <Section title={`Columnas · ${t.columns.length}`} hint="Cada columna es un dato de la fila. «Obligatoria» = no puede quedar vacía.">
        <div className="db-cols">{t.columns.map((c) => (
          <div key={c.name} title={c.origin}>
            <code>{c.name}</code>
            <span>{db.columns[c.name]}<small>{c.type && <abbr title={db.types[c.type]}>{c.type}</abbr>}{t.kind === "table" && (t.pk.includes(c.name) ? " · llave" : c.nullable ? "" : " · obligatoria")}{c.default ? ` · por defecto: ${c.default}` : ""}</small></span>
          </div>
        ))}</div>
      </Section>
      {t.pk.length > 0 && <Section title="Llave primaria" hint="Lo que identifica a cada fila; no se puede repetir.">
        <p><code>{t.pk.join(" + ")}</code></p>
        {unique.length > 0 && <><p className="hint">Tampoco se puede repetir:</p>{unique.map((u) => <p key={u}><code>{u}</code></p>)}</>}
      </Section>}
      <Section title="Quién puede leer o escribir" hint="Un rol es el usuario con el que un programa entra a la base. Lo que no está concedido, está prohibido.">
        {Object.keys(t.grants).length === 0 && <p className="muted">Nadie además del dueño de la base.</p>}
        {Object.entries(t.grants).map(([role, g]) => (
          <div key={role} className="db-grant"><b>{db.roles[role] ?? role}</b> <code>{role}</code>
            <ul>{Object.entries(g).map(([k, v]) => <li key={k}>{PRIVILEGE[k] ?? k}{Array.isArray(v) && <>: solo {v.map((c, i) => <span key={c}>{i > 0 && ", "}<code>{c}</code></span>)}</>}</li>)}</ul>
          </div>
        ))}
      </Section>
      {t.kind === "table" && <Section title="RLS (seguridad por fila)" hint="La base esconde las filas de otros sitios, aunque el código se equivoque.">
        {t.rls ? <><p><span className="chip ok">Activa</span> Solo se ven y se escriben filas del sitio en uso.</p>{t.policies.map((x) => <p key={x.name}><code>{x.sql}</code></p>)}</> : <p><span className="chip">No tiene</span> {t.columns.some((c) => c.name === "site_id") ? "Aquí el filtro por sitio depende del código." : "No guarda datos de un solo sitio."}</p>}
      </Section>}
      {t.triggers.length > 0 && <Section title="Triggers" hint="Reglas que la base ejecuta sola cuando alguien intenta un cambio.">
        {t.triggers.map((x) => <p key={x.name} className="db-trigger" title={x.origin}><b>{db.functions[x.function] ?? "No verificado."}</b>{x.args.length > 0 && <small>{x.args.join(", ")}</small>}<code>{x.name} · {x.when} {x.event}</code></p>)}
      </Section>}
      {t.checks.length > 0 && <Section title="Validaciones (CHECK)" hint="Condiciones que toda fila debe cumplir."><ul className="bullets">{t.checks.map((c) => <li key={c.name}><code>{c.sql}</code></li>)}</ul></Section>}
      <Section title={`Endpoints que la usan · ${users.length}`} hint="Lo que el código puede llegar a leer o escribir, según el análisis del código.">
        {["W", "RW", "R"].map((mode) => users.filter((e) => e.tables[t.name].mode === mode).map((e) => <EndpointRow key={e.id} e={e} mode={mode} onPick={onPick} />))}
        {users.length === 0 && <p className="muted">Ninguno: {t.grants.hg_maint ? "se usa desde la línea de comandos." : "no se encontró uso en la API."}</p>}
      </Section>
      <Section title="Dónde se define" hint="Migración: archivo que cambia la estructura de la base, en orden.">{t.changes.map((c) => <p key={c}><code>{c}</code></p>)}</Section>
    </>
  );
}

function EndpointRow({ e, mode, onPick }: { e: Database["endpoints"][number]; mode: string; onPick: Props["onPick"] }) {
  return <button className="row-btn" onClick={() => onPick({ type: "endpoint", id: e.id })}><span><b>{e.id.replace("/api/admin/v1", "")}</b></span><span className={`status-text ${mode === "R" ? "db-r" : "db-w"}`}>{mode === "RW" ? "lee y escribe" : mode === "W" ? "escribe" : "lee"}</span></button>;
}

function canDelete(t: DbTable): { blocked: boolean; api: boolean } {
  return { blocked: t.triggers.some((x) => x.function === "deny_mutation" && x.event.includes("DELETE")), api: !!t.grants.hg_app?.delete };
}

function LinkInfo({ db, l, onPick }: Props & { l: DbLink }) {
  const from = db.tables.find((t) => t.name === l.from)!, to = db.tables.find((t) => t.name === l.to)!;
  const row = l.columns && from.rows.find((r) => l.columns!.every((c) => r[c] !== undefined));
  const target = row && to.rows.find((r) => l.target_columns!.every((c, i) => r[c] === row[l.columns![i]]));
  const a = canDelete(to), b = canDelete(from);
  return (
    <>
      <header className="ph">
        <div className="eyebrow">{l.kind === "fk" ? "Enlace (llave foránea)" : "Lectura de una vista"}</div>
        <h1 className="db-link-title"><TableName db={db} name={l.from} onPick={onPick} /> → <TableName db={db} name={l.to} onPick={onPick} /></h1>
        <p className="lede">{l.meaning}</p>
      </header>
      {l.kind === "fk" ? <>
        <Section title="Ejemplo"><Owners db={db} />
          {row && target ? <>
            <p>Esta fila de <b>{from.title}</b>…</p><Rows db={db} t={from} only={[row]} mark={l.columns} />
            <p>…apunta a esta de <b>{to.title}</b>:</p><Rows db={db} t={to} only={[target]} mark={l.target_columns} />
          </> : <p className="muted">En los ejemplos esta columna está vacía: el enlace es opcional.</p>}
        </Section>
        <Section title="Qué pasa si se borra un lado">
          <p><b>Borrar en «{to.title}»:</b> {a.blocked ? "imposible. Un trigger rechaza todo borrado en esa tabla." : `la base lo rechaza mientras una fila de «${from.title}» le apunte.`}{!a.blocked && !a.api && " Además, la API del panel no tiene permiso de borrar ahí."}</p>
          <p><b>Borrar en «{from.title}»:</b> {b.blocked ? "imposible. Un trigger rechaza todo borrado en esa tabla." : b.api ? `se puede; «${to.title}» queda igual.` : `no rompería «${to.title}», pero la API del panel no tiene permiso de borrar ahí.`}</p>
        </Section>
        <Section title="Dato técnico" hint={l.on_delete === "restrict" ? "RESTRICT: no dejar borrar lo que está en uso." : "Sin regla escrita (NO ACTION): en la práctica, tampoco deja borrar lo que está en uso."}>
          <p><code>{l.from} ({l.columns!.join(", ")}) → {l.to} ({l.target_columns!.join(", ")})</code></p>
          {l.columns!.length > 1 && <p className="hint">Usa varias columnas a la vez.</p>}
          <p><code>{l.origin}</code></p>
        </Section>
      </> : <Section title="Qué significa"><p>La vista no guarda nada: cada vez que alguien la consulta, lee «{to.title}». Si cambia ahí, cambia aquí.</p><p><code>{l.origin}</code></p></Section>}
    </>
  );
}

function EndpointInfo({ db, snap, id, onPick }: Props & { id: string }) {
  const e = db.endpoints.find((x) => x.id === id)!;
  const cap = snap.knowledge.capabilities.find((c) => !c.undeclared && c.evidence.some((x) => x.kind === "endpoint" && x.label === id));
  const group = (title: string, modes: string[]) => {
    const names = Object.entries(e.tables).filter(([, a]) => modes.includes(a.mode));
    return names.length > 0 && <Section title={title}>{names.map(([name, a]) => (
      <details key={name} className="db-via"><summary><TableName db={db} name={name} onPick={onPick} /></summary>{a.via.map((v) => <p key={v}><code>{v}</code></p>)}</details>
    ))}</Section>;
  };
  return (
    <>
      <header className="ph">
        <div className="eyebrow">Endpoint</div>
        <h1 className="db-endpoint">{id}</h1>
        <p className="lede">{cap ? cap.summary : e.summary}</p>
      </header>
      {group("Escribe en", ["W", "RW"])}
      {group("Solo lee", ["R"])}
      <p className="hint">Abre cada tabla para ver qué función la toca. Es lo que el código puede llegar a hacer, no lo que hace cada petición.</p>
      <Section title="Dónde está"><p><code>{e.origin}</code></p></Section>
    </>
  );
}
