import { lazy, Suspense, useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import { diffSnapshots, loadIndex, loadSnapshot, type AtlasIndex, type Snapshot, pl } from "./data";
import { focusFor, searchMatches } from "./highlight";
import { computeLayout } from "./layout";
import { MapView, StatusGlyph, type FocusRequest } from "./MapView";
import { Panel } from "./Panel";
import { Search } from "./Search";
import { DEFAULT_VIEW, readHash, writeHash, type Selection, type ViewState } from "./state";
import { ADDED, CHANGED, domainHue, domainInk, EDGE, IN_COLOR, OUT_COLOR, REMOVED, STATUS } from "./theme";
import { Timeline } from "./Timeline";
import { PagesView } from "./PagesView";
import { DbView } from "./DbView";
import { ContractsView, DATA_TABS } from "./ContractsView";
import { DbList } from "./DbList";
import { Home } from "./Home";
import { Mark, PLAN_ORDER, PLAN_STATE, SEVERITY, SEVERITY_ORDER } from "./marks";
import { PlanView } from "./PlanView";
import { ProblemsView } from "./ProblemsView";
// three.js loads only when the system view opens.
const SystemScene = lazy(() => import("./scene/SystemScene").then((m) => ({ default: m.SystemScene })));

const LENSES: { id: ViewState["lens"]; label: string; question: string }[] = [
  { id: "home", label: "Portada", question: "¿Qué hay, qué sigue y qué está roto?" },
  { id: "system", label: "Sistema", question: "¿Qué piezas hay y cómo viaja una petición o una navegación?" },
  { id: "data", label: "Datos", question: "¿Dónde se guarda cada dato, cómo se enlaza y qué lo separa?" },
  { id: "pages", label: "Páginas", question: "¿Qué pantallas llaman a qué endpoints, servicios y tablas?" },
  { id: "architecture", label: "Dominios", question: "¿Cómo dependen los dominios entre sí?" },
  { id: "capabilities", label: "Capacidades", question: "¿Qué puede hacer hoy?" },
  { id: "flows", label: "Flujos", question: "¿Cómo se comporta?" },
  { id: "plan", label: "Plan", question: "¿Qué está hecho, qué se está haciendo y qué falta decidir?" },
  { id: "problems", label: "Problemas", question: "¿Qué está roto o en riesgo, y quién lo resolverá?" },
  { id: "evolution", label: "Evolución", question: "¿Cómo ha cambiado?" },
];

const NARROW = "(max-width: 820px)";
function useNarrow() {
  const [n, setN] = useState(() => window.matchMedia(NARROW).matches);
  useEffect(() => {
    const m = window.matchMedia(NARROW);
    const f = () => setN(m.matches);
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  return n;
}

export function App() {
  const narrow = useNarrow();
  const [index, setIndex] = useState<AtlasIndex | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<ViewState>(readHash);
  const [snap, setSnap] = useState<Snapshot | null>(null);
  const [base, setBase] = useState<Snapshot | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [previewRule, setPreviewRule] = useState<string | null>(null);
  const [focusReq, setFocusReq] = useState<FocusRequest | null>(null);
  const [legend, setLegend] = useState(false);
  const [intro, setIntro] = useState(true);
  const [rebuilding, setRebuilding] = useState(false);
  const [copied, setCopied] = useState(false);

  // The active lens tab scrolls into view (the tab strip scrolls on phones).
  useEffect(() => {
    document.querySelector(".lenses button.active")?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [view.lens, snap]);

  const update = useCallback((patch: Partial<ViewState>) => setView((v) => ({ ...v, ...patch })), []);
  useEffect(() => writeHash(view), [view]);
  useEffect(() => { if (snap) document.title = `${snap.meta.product} · Atlas`; }, [snap]);
  useEffect(() => {
    const onHash = () => setView(readHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const refreshIndex = useCallback(() => loadIndex().then(setIndex).catch((e) => setError(String(e.message ?? e))), []);
  useEffect(() => { refreshIndex(); }, [refreshIndex]);

  // The server rebuilds when knowledge or code changes; refresh the data without touching the view.
  useEffect(() => {
    let rev: number | null = null;
    let failed: string | null = null;
    let shown = false;
    const id = setInterval(async () => {
      const live = await fetch("/api/live").then((r) => r.json()).catch(() => null);
      if (!live) return;
      const err: string | null = live.error ?? null;
      if (err !== failed) {
        failed = err;
        if (err) { shown = true; setError(`El Atlas no pudo leer el último cambio (se mantiene lo anterior): ${err}`); }
        else if (shown) { shown = false; setError(null); }
      }
      if (rev !== null && live.rev !== rev) refreshIndex();
      rev = live.rev;
    }, 700);
    return () => clearInterval(id);
  }, [refreshIndex]);

  const currentEntry = useMemo(() => {
    if (!index) return null;
    return index.snapshots.find((s) => s.id === view.snap) ?? index.snapshots.find((s) => s.id === index.latest) ?? index.snapshots[index.snapshots.length - 1] ?? null;
  }, [index, view.snap]);
  const baseEntry = useMemo(() => (index && view.cmp ? index.snapshots.find((s) => s.id === view.cmp) ?? null : null), [index, view.cmp]);

  useEffect(() => {
    if (!currentEntry) return;
    loadSnapshot(currentEntry).then(setSnap).catch((e) => setError(String(e.message ?? e)));
  }, [currentEntry]);
  useEffect(() => {
    if (!baseEntry) { setBase(null); return; }
    loadSnapshot(baseEntry).then(setBase).catch(() => setBase(null));
  }, [baseEntry]);

  // In Evolución the diff against the previous snapshot is computed here, so it also covers pages, plan and problems.
  const prevEntry = useMemo(() => {
    if (!index || view.cmp || view.lens !== "evolution" || !currentEntry) return null;
    return index.snapshots[index.snapshots.findIndex((s) => s.id === currentEntry.id) - 1] ?? null;
  }, [index, view.cmp, view.lens, currentEntry]);
  const [prev, setPrev] = useState<Snapshot | null>(null);
  useEffect(() => {
    if (!prevEntry) { setPrev(null); return; }
    loadSnapshot(prevEntry).then(setPrev).catch(() => setPrev(null));
  }, [prevEntry]);

  const baseLayout = useMemo(() => (base ? computeLayout(base) : null), [base]);
  const layout = useMemo(() => (snap ? computeLayout(snap) : null), [snap]);
  const diff = useMemo(() => (snap && base ? diffSnapshots(base, snap) : null), [snap, base]);
  const evoDiff = useMemo(() => (snap && prev ? diffSnapshots(prev, snap) : null), [snap, prev]);

  const sel = view.sel;
  const effectiveSel: Selection | null = previewRule ? { type: "rule", id: previewRule } : sel;
  const focus = useMemo(() => (snap ? focusFor(snap, effectiveSel, view.step) : null), [snap, effectiveSel?.type, effectiveSel?.id, view.step]);
  const search = useMemo(() => (snap && searchOpen ? searchMatches(snap, query) : null), [snap, query, searchOpen]);

  const panelLens = view.lens;
  // In the system view a request plays in the scene with its own step list; no side panel.
  const panelHidden = view.lens === "data" || (view.lens === "plan" && sel?.type === "decision") || (view.lens === "system" && (sel?.type === "endpoint" || sel?.type === "page"));
  const listLens = ["home", "plan", "problems", "architecture", "system", "pages"];
  const panelOpen = !panelHidden && (!!sel || !listLens.includes(panelLens));
  const panelWidth = panelOpen ? (narrow ? window.innerWidth : Math.min(440, Math.max(340, window.innerWidth * 0.3))) : 0;
  const timelineExpanded = view.lens === "evolution";
  const hasTimeline = ["system", "architecture", "capabilities", "flows", "evolution"].includes(view.lens);
  const FOOT = 36; // height of the footer bar (legend, foundation toggle, revision chip)
  const timelineH = hasTimeline ? (timelineExpanded ? 156 : 52) : 0;
  const bottomInset = narrow ? 0 : timelineH + FOOT;

  // Fly the camera to whatever was selected, so context is never lost.
  useEffect(() => {
    if (!layout || !snap) return;
    const nonce = Date.now();
    if (!sel) return;
    if (sel.type === "domain") {
      const d = layout.domains.get(sel.id);
      if (d) setFocusReq({ x: d.x, y: d.y, radius: d.orbit + 210, nonce });
    } else if (sel.type === "capability" || sel.type === "rule" || sel.type === "flow" || sel.type === "relationship") {
      const h = focusFor(snap, sel, 0);
      const pts = [...(h?.domains ?? [])].map((id) => layout.domains.get(id)).filter(Boolean) as { x: number; y: number; orbit: number }[];
      if (!pts.length) return;
      const x0 = Math.min(...pts.map((p) => p.x - p.orbit)), x1 = Math.max(...pts.map((p) => p.x + p.orbit));
      const y0 = Math.min(...pts.map((p) => p.y - p.orbit)), y1 = Math.max(...pts.map((p) => p.y + p.orbit));
      setFocusReq({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, radius: Math.max(x1 - x0, y1 - y0) / 2 + 60, nonce });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel?.type, sel?.id, layout]);

  const select = useCallback((s: Selection | null) => {
    setPreviewRule(null);
    setIntro(false);
    update({ sel: s, step: 0 });
  }, [update]);

  const back = useCallback(() => {
    if (searchOpen) { setSearchOpen(false); return; }
    if (!sel) {
      if (view.lens !== "home") update({ lens: "home" });
      else setFocusReq({ x: 0, y: 0, radius: 0, nonce: Date.now() });
      return;
    }
    if (sel.type === "capability" || sel.type === "rule") {
      const owner = sel.type === "capability" ? snap?.knowledge.capabilities.find((c) => c.id === sel.id)?.domain : snap?.knowledge.rules.find((r) => r.id === sel.id)?.domain;
      if (owner) { select({ type: "domain", id: owner }); return; }
    }
    select(null);
    setFocusReq({ x: 0, y: 0, radius: 0, nonce: Date.now() });
  }, [searchOpen, sel, snap, select, view.lens, update]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.tagName === "INPUT";
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) { e.preventDefault(); setSearchOpen(true); }
      else if (e.key === "Escape" && !typing) back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [back]);

  // Jump to any lens with something selected (used by the home, plan and problem screens).
  const go = useCallback((lens: ViewState["lens"], s: Selection | null) => {
    setPreviewRule(null);
    setIntro(false);
    const dtab = s?.type === "storage" ? "keys" : s?.type === "schema" ? "contracts" : s?.type === "env" ? "env" : "tables";
    update({ lens, sel: s, step: 0, tour: null, dec: null, opt: null, ...(lens === "data" ? { dtab } : {}) });
  }, [update]);

  const share = () => {
    navigator.clipboard?.writeText(window.location.href).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600); }).catch(() => window.prompt("Copia este enlace", window.location.href));
  };

  const rebuild = async () => {
    setRebuilding(true);
    try {
      const res = await fetch("/api/rebuild", { method: "POST" });
      const body = await res.json();
      if (!body.ok) throw new Error(body.error);
      await refreshIndex();
      update({ snap: null });
    } catch (e) {
      setError(`No se pudo reanalizar (se mantiene el último snapshot): ${e instanceof Error ? e.message : e}`);
      setTimeout(() => setError(null), 6000);
    } finally {
      setRebuilding(false);
    }
  };

  if (error && !snap) return <div className="fatal"><h1>Atlas de arquitectura</h1><p>{error}</p><button className="chip-btn" onClick={() => window.location.reload()}>Reintentar</button></div>;
  if (!snap || !layout || !index) return <div className="loading"><div className="loading-orb" />Cargando el mapa…</div>;

  const k = snap.knowledge;
  const declaredCaps = k.capabilities.filter((c) => !c.undeclared);
  const lensLabel = LENSES.find((l) => l.id === view.lens)?.label ?? "Portada";
  const crumbs: { label: string; color?: string; onClick?: () => void }[] = [{ label: lensLabel, onClick: () => { select(null); setFocusReq({ x: 0, y: 0, radius: 0, nonce: Date.now() }); } }];
  if (sel) {
    const domId = sel.type === "domain" ? sel.id : sel.type === "capability" ? k.capabilities.find((c) => c.id === sel.id)?.domain : sel.type === "rule" ? k.rules.find((r) => r.id === sel.id)?.domain : undefined;
    const dom = k.domains.find((d) => d.id === domId);
    if (dom) crumbs.push({ label: dom.name, color: domainInk(dom.id), onClick: () => select({ type: "domain", id: dom.id }) });
    if (sel.type === "capability") crumbs.push({ label: k.capabilities.find((c) => c.id === sel.id)?.name ?? sel.id });
    if (sel.type === "rule") crumbs.push({ label: k.rules.find((r) => r.id === sel.id)?.title ?? sel.id });
    if (sel.type === "plan") crumbs.push({ label: k.plan?.items.find((i) => i.id === sel.id)?.title ?? sel.id });
    if (sel.type === "decision") crumbs.push({ label: k.plan?.decisions.find((d) => d.id === sel.id)?.title ?? sel.id });
    if (sel.type === "problem") crumbs.push({ label: k.problems?.find((p) => p.id === sel.id)?.title ?? sel.id });
    if (sel.type === "page") crumbs.push({ label: sel.id });
    if (sel.type === "endpoint") crumbs.push({ label: sel.id });
    if (sel.type === "flow") crumbs.push({ label: `Flujo: ${k.flows.find((f) => f.id === sel.id)?.name ?? sel.id}` });
    if (sel.type === "relationship") {
      const r = k.relationships.find((x) => x.id === sel.id);
      const nm = (id?: string) => k.domains.find((d) => d.id === id)?.name ?? id;
      crumbs.push({ label: `${nm(r?.from)} → ${nm(r?.to)}` });
    }
  }
  const isLatest = currentEntry?.id === index.latest;
  // The intro suggests the flow that crosses the most domains: the best first tour.
  const tourFlow = [...k.flows].sort((a, b) => new Set(b.steps.map((s) => s.domain)).size - new Set(a.steps.map((s) => s.domain)).size)[0];

  return (
    <div className={`app lens-${view.lens}${narrow ? " narrow" : ""}`} style={{ "--inset": `${bottomInset}px` } as CSSProperties} onClick={() => setLegend(false)}>
      {view.lens === "home" ? (
        <Home snap={snap} onGo={go} />
      ) : view.lens === "plan" ? (
        <PlanView snap={snap} sel={sel} panelWidth={panelWidth} onSelect={select} />
      ) : view.lens === "problems" ? (
        <ProblemsView snap={snap} filter={view.pf} panelWidth={panelWidth} onFilter={(pf) => update({ pf })} onSelect={select} />
      ) : view.lens === "system" ? (
        <Suspense fallback={<div className="loading"><div className="loading-orb" />Cargando la escena…</div>}>
          <SystemScene snap={snap} sel={sel} panelWidth={panelWidth} bottomInset={bottomInset} onSelect={select} />
        </Suspense>
      ) : view.lens === "data" ? (
        <>
          <div className="data-tabs" role="tablist" onClick={(e) => e.stopPropagation()}>
            {DATA_TABS.map((t) => (
              <button key={t.id} role="tab" aria-selected={view.dtab === t.id} className={view.dtab === t.id ? "active" : ""} onClick={() => update({ dtab: t.id, sel: null })}>{t.label}</button>
            ))}
          </div>
          {view.dtab === "tables" && narrow ? <DbList snap={snap} sel={sel} onSelect={select} /> : view.dtab === "tables" ? <DbView snap={snap} view={view} onUpdate={update} /> : <ContractsView snap={snap} tab={view.dtab} sel={sel} onSelect={select} />}
        </>
      ) : view.lens === "pages" ? (
        <PagesView snap={snap} onOpenEndpoint={(id) => { update({ lens: "system" }); select({ type: "endpoint", id }); }} onOpenPage={(route) => { update({ lens: "system" }); select({ type: "page", id: route }); }} />
      ) : view.lens === "architecture" && narrow ? (
        <div className="pages-view">
          <header className="ph"><div className="eyebrow">Dominios</div><h1>Dominios</h1></header>
          {k.domains.map((d) => (
            <button key={d.id} className="row-btn" onClick={() => select({ type: "domain", id: d.id })}>
              <span><b>{d.name}</b><small>{d.summary}</small></span>
            </button>
          ))}
        </div>
      ) : (
      <MapView
        snap={snap}
        layout={layout}
        lens={view.lens}
        sel={sel}
        focus={focus}
        search={search}
        flowStep={view.step}
        diff={diff && base && baseLayout ? { diff, base, baseLayout } : null}
        showFoundation={view.foundation}
        panelWidth={panelWidth}
        bottomInset={bottomInset}
        leftInset={intro && !sel && view.lens === "architecture" ? 380 : 0}
        focusRequest={focusReq}
        onSelect={select}
      />
      )}

      <header className="topbar" onClick={(e) => e.stopPropagation()}>
        <div className="brand" onClick={() => crumbs[0].onClick?.()}>
          <span className="brand-logo">SI</span>
          <span className="brand-product">{snap.meta.product}</span>
        </div>
        <nav className="crumbs">
          {crumbs.map((c, i) => (
            <span key={i} className="crumb-item">
              {i > 0 && <span className="sep">›</span>}
              <button disabled={!c.onClick || i === crumbs.length - 1} onClick={c.onClick} style={c.color ? { color: c.color } : undefined}>{c.label}</button>
            </span>
          ))}
        </nav>
        <div className="lenses" role="tablist">
          {LENSES.map((l) => (
            <button key={l.id} role="tab" aria-selected={view.lens === l.id} className={view.lens === l.id ? "active" : ""} onClick={() => update({ lens: l.id, tour: null, dec: null, opt: null, sel: (l.id === "flows" && sel?.type !== "flow") || sel?.type === "link" ? null : sel })} title={l.question}>
              {l.label}
            </button>
          ))}
        </div>
        <div className="actions">
          <button className="search-trigger" onClick={() => setSearchOpen(true)} title="Buscar (/ o Ctrl+K)">
            <span>Buscar</span><kbd>/</kbd>
          </button>
          <button className="chip-btn" onClick={share} title="Copiar enlace a esta vista">{copied ? "Copiado" : "Enlace"}</button>
        </div>
      </header>

      {!isLatest && (
        <div className="history-banner" onClick={(e) => e.stopPropagation()}>
          Viendo la revisión <code>{snap.meta.short || "sin commit"}</code> · {snap.meta.subject}
          <button className="link" onClick={() => update({ snap: null })}>volver a la actual</button>
        </div>
      )}
      {diff && base && (
        <div className="history-banner compare" onClick={(e) => e.stopPropagation()}>
          Comparando con <code>{base.meta.short}</code>: <span style={{ color: ADDED }}>verde = nuevo</span> · <span style={{ color: CHANGED }}>ámbar = cambió de estado</span> · <span style={{ color: REMOVED }}>rojo punteado = eliminado</span>
          <button className="link" onClick={() => update({ cmp: null })}>quitar</button>
        </div>
      )}

      {intro && !sel && view.lens === "architecture" && (
        <div className="intro" onClick={(e) => e.stopPropagation()}>
          <button className="icon-btn panel-close" onClick={() => setIntro(false)}>×</button>
          <div className="eyebrow">Mapa vivo del sistema</div>
          <h2>{snap.meta.product}, explicado por su propio código</h2>
          <p>
            {pl(k.domains.length, "dominio", "dominios")} y {pl(declaredCaps.length, "capacidad", "capacidades")}. Cada círculo es un dominio de negocio; su anillo muestra cuánto de lo que promete está respaldado por código y pruebas.
            Las flechas indican quién depende de quién.
          </p>
          <div className="intro-actions">
            {k.domains.filter((d) => d.kind === "core").map((d) => (
              <button key={d.id} className="chip-btn" style={{ "--hue": domainHue(d.id) } as CSSProperties} onClick={() => select({ type: "domain", id: d.id })}>{d.name}</button>
            ))}
          </div>
          {tourFlow && (
            <button className="intro-flow" onClick={() => { update({ lens: "flows" }); select({ type: "flow", id: tourFlow.id }); }}>
              Recorrer: {tourFlow.name}
            </button>
          )}
        </div>
      )}

      {!panelHidden && <Panel
        snap={snap}
        index={index}
        lens={panelLens}
        sel={sel}
        step={view.step}
        diff={diff ?? evoDiff}
        compareId={view.cmp}
        onStep={(n) => update({ step: n })}
        onSelect={select}
        onPreviewRule={setPreviewRule}
        onGo={go}
        onClose={() => (sel ? back() : update({ lens: DEFAULT_VIEW.lens }))}
      />}

      {hasTimeline && <Timeline
        index={index}
        current={currentEntry!.id}
        compare={view.cmp}
        expanded={timelineExpanded}
        panelWidth={panelWidth}
        onPick={(id) => update({ snap: id === index.latest ? null : id })}
        onCompare={(id) => update({ cmp: id })}
        onExpand={() => update({ lens: timelineExpanded ? DEFAULT_VIEW.lens : "evolution" })}
      />}

      <div className="footbar" style={{ bottom: timelineH, right: panelWidth }} onClick={(e) => e.stopPropagation()}>
      {view.lens !== "system" && view.lens !== "pages" && view.lens !== "data" && !(narrow && view.lens === "architecture") && <div className="legend-wrap" onClick={(e) => e.stopPropagation()}>
        <button className="legend-btn" onClick={() => setLegend(!legend)}>{["home", "plan", "problems"].includes(view.lens) ? "Leyenda" : "Cómo leer el mapa"}</button>
        {view.lens === "architecture" && <label className="toggle" title="La fundación técnica la usan todos; sus conexiones se ocultan para no tapar las de negocio">
          <input type="checkbox" checked={view.foundation} onChange={(e) => update({ foundation: e.target.checked })} /> conexiones con la fundación
        </label>}
        {legend && ["home", "plan", "problems"].includes(view.lens) && (
          <div className="legend">
            <div className="legend-col">
              <h4>Gravedad</h4>
              {SEVERITY_ORDER.map((s) => <div key={s} className="lg-row"><Mark meta={SEVERITY[s]} size={18} /><span><b>{SEVERITY[s].label}</b><small>{SEVERITY[s].description}</small></span></div>)}
            </div>
            <div className="legend-col">
              <h4>Estado del trabajo</h4>
              {PLAN_ORDER.map((s) => <div key={s} className="lg-row"><Mark meta={PLAN_STATE[s]} size={18} /><span><b>{PLAN_STATE[s].label}</b><small>{PLAN_STATE[s].description}</small></span></div>)}
              <h4>Navegación</h4>
              <small className="muted">Clic: abrir el detalle · Esc: volver · / : buscar</small>
            </div>
          </div>
        )}
        {legend && !["home", "plan", "problems"].includes(view.lens) && (
          <div className="legend">
            <div className="legend-col">
              <h4>Capacidades</h4>
              {(["verified", "implemented", "in_progress", "blocked", "planned", "unknown"] as const).map((s) => (
                <div key={s} className="lg-row">
                  <svg width={18} height={18} viewBox="-9 -9 18 18"><StatusGlyph status={s} r={6.5} /></svg>
                  <span><b>{STATUS[s].label}</b><small>{STATUS[s].description}</small></span>
                </div>
              ))}
            </div>
            <div className="legend-col">
              <h4>Conexiones</h4>
              <div className="lg-row"><svg width={34} height={10}><path d="M2,5 L32,5" stroke={EDGE} strokeWidth={2} /></svg><span><b>Confirmada en código</b><small>imports o claves foráneas; el grosor es la intensidad</small></span></div>
              <div className="lg-row"><svg width={34} height={10}><path d="M2,5 L32,5" stroke={CHANGED} strokeWidth={2} strokeDasharray="3 5" /></svg><span><b>Declarada sin confirmar</b><small>el código no la muestra</small></span></div>
              <div className="lg-row"><svg width={34} height={10}><path d="M2,5 L32,5" stroke={STATUS.planned.color} strokeWidth={2} strokeDasharray="7 6" /></svg><span><b>Planeada</b><small>con fuente citada</small></span></div>
              <div className="lg-row"><svg width={34} height={10}><path d="M2,5 L32,5" stroke={OUT_COLOR} strokeWidth={2} /></svg><span><b>Depende de…</b><small>salientes del elemento seleccionado</small></span></div>
              <div className="lg-row"><svg width={34} height={10}><path d="M2,5 L32,5" stroke={IN_COLOR} strokeWidth={2} /></svg><span><b>…dependen de él</b><small>entrantes</small></span></div>
              <h4>Navegación</h4>
              <small className="muted">Rueda o pellizco: zoom con más detalle al acercarse · Clic: enfocar · Esc: subir un nivel · / : buscar · ← →: pasos de un flujo</small>
            </div>
          </div>
        )}
      </div>}

      <div className="snapshot-chip">
        <span className={`dot ${snap.meta.integrated ? "ok" : "warn"}`} />
        <span title={snap.meta.knowledge_mode}>{snap.meta.kind === "worktree" ? "checkout con cambios" : snap.meta.short || "sin commit"} · {new Date(snap.meta.built_at).toLocaleString("es", { dateStyle: "short", timeStyle: "short" })}</span>
        {isLatest && <button className="link" disabled={rebuilding} onClick={rebuild} title="Vuelve a analizar el checkout actual">{rebuilding ? "analizando…" : "reanalizar"}</button>}
      </div>
      </div>

      <Search snap={snap} open={searchOpen} query={query} onQuery={setQuery} onClose={() => setSearchOpen(false)} onGo={(s) => { setSearchOpen(false); go(s.type === "flow" ? "flows" : s.type === "plan" || s.type === "decision" ? "plan" : s.type === "problem" ? "problems" : s.type === "term" || s.type === "permission" ? "home" : s.type === "page" || s.type === "endpoint" ? "system" : s.type === "table" || s.type === "storage" || s.type === "schema" || s.type === "env" ? "data" : view.lens, s); }} />
      {error && snap && <div className="toast">{error}</div>}
    </div>
  );
}
