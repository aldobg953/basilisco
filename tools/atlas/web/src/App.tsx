import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import { diffSnapshots, loadIndex, loadSnapshot, type AtlasIndex, type Snapshot } from "./data";
import { focusFor, searchMatches } from "./highlight";
import { computeLayout } from "./layout";
import { MapView, StatusGlyph, type FocusRequest } from "./MapView";
import { Panel } from "./Panel";
import { Search } from "./Search";
import { DEFAULT_VIEW, readHash, writeHash, type Selection, type ViewState } from "./state";
import { ADDED, CHANGED, domainHue, domainInk, EDGE, IN_COLOR, OUT_COLOR, REMOVED, STATUS } from "./theme";
import { Timeline } from "./Timeline";
import { SystemScene } from "./scene/SystemScene";
import { PagesView } from "./PagesView";
import { DbView } from "./DbView";

const LENSES: { id: ViewState["lens"]; label: string; question: string }[] = [
  { id: "system", label: "Sistema", question: "¿Qué piezas hay y cómo viaja una petición o una navegación?" },
  { id: "data", label: "Base de datos", question: "¿Dónde se guarda cada dato, cómo se enlaza y qué lo separa?" },
  { id: "pages", label: "Páginas", question: "¿Qué pantallas llaman a qué endpoints, servicios y tablas?" },
  { id: "architecture", label: "Dominios", question: "¿Cómo dependen los dominios entre sí?" },
  { id: "capabilities", label: "Capacidades", question: "¿Qué puede hacer hoy?" },
  { id: "flows", label: "Flujos", question: "¿Cómo se comporta?" },
  { id: "evolution", label: "Evolución", question: "¿Cómo ha cambiado?" },
];

export function App() {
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
    const id = setInterval(async () => {
      const live = await fetch("/api/live").then((r) => r.json()).catch(() => null);
      if (!live) return;
      if (live.error !== failed) { failed = live.error; setError(failed && `El Atlas no pudo leer el último cambio (se mantiene lo anterior): ${failed}`); }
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

  const baseLayout = useMemo(() => (base ? computeLayout(base) : null), [base]);
  const layout = useMemo(() => (snap ? computeLayout(snap) : null), [snap]);
  const diff = useMemo(() => (snap && base ? diffSnapshots(base, snap) : null), [snap, base]);

  const sel = view.sel;
  const effectiveSel: Selection | null = previewRule ? { type: "rule", id: previewRule } : sel;
  const focus = useMemo(() => (snap ? focusFor(snap, effectiveSel, view.step) : null), [snap, effectiveSel?.type, effectiveSel?.id, view.step]);
  const search = useMemo(() => (snap && searchOpen ? searchMatches(snap, query) : null), [snap, query, searchOpen]);

  const panelLens = view.lens;
  // In the system view a request plays in the scene with its own step list; no side panel.
  const panelHidden = view.lens === "data" || (view.lens === "system" && sel?.type === "endpoint");
  const panelOpen = !panelHidden && (!!sel || (panelLens !== "architecture" && panelLens !== "system" && panelLens !== "pages"));
  const panelWidth = panelOpen ? Math.min(440, Math.max(340, window.innerWidth * 0.3)) : 0;
  const timelineExpanded = view.lens === "evolution";
  const bottomInset = timelineExpanded ? 150 : 48;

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
    if (!sel) { setFocusReq({ x: 0, y: 0, radius: 0, nonce: Date.now() }); return; }
    if (sel.type === "capability" || sel.type === "rule") {
      const owner = sel.type === "capability" ? snap?.knowledge.capabilities.find((c) => c.id === sel.id)?.domain : snap?.knowledge.rules.find((r) => r.id === sel.id)?.domain;
      if (owner) { select({ type: "domain", id: owner }); return; }
    }
    select(null);
    setFocusReq({ x: 0, y: 0, radius: 0, nonce: Date.now() });
  }, [searchOpen, sel, snap, select]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.tagName === "INPUT";
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) { e.preventDefault(); setSearchOpen(true); }
      else if (e.key === "Escape" && !typing) back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [back]);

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

  if (error && !snap) return <div className="fatal"><h1>Atlas de arquitectura</h1><p>{error}</p></div>;
  if (!snap || !layout || !index) return <div className="loading"><div className="loading-orb" />Cargando el mapa…</div>;

  const k = snap.knowledge;
  const declaredCaps = k.capabilities.filter((c) => !c.undeclared);
  const crumbs: { label: string; color?: string; onClick?: () => void }[] = [{ label: "Panorama", onClick: () => { select(null); setFocusReq({ x: 0, y: 0, radius: 0, nonce: Date.now() }); } }];
  if (sel) {
    const domId = sel.type === "domain" ? sel.id : sel.type === "capability" ? k.capabilities.find((c) => c.id === sel.id)?.domain : sel.type === "rule" ? k.rules.find((r) => r.id === sel.id)?.domain : undefined;
    const dom = k.domains.find((d) => d.id === domId);
    if (dom) crumbs.push({ label: dom.name, color: domainInk(dom.id), onClick: () => select({ type: "domain", id: dom.id }) });
    if (sel.type === "capability") crumbs.push({ label: k.capabilities.find((c) => c.id === sel.id)?.name ?? sel.id });
    if (sel.type === "rule") crumbs.push({ label: k.rules.find((r) => r.id === sel.id)?.title ?? sel.id });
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
    <div className={`app lens-${view.lens}`} onClick={() => setLegend(false)}>
      {view.lens === "system" ? (
        <SystemScene snap={snap} sel={sel} panelWidth={panelWidth} bottomInset={bottomInset} onSelect={select} />
      ) : view.lens === "data" ? (
        <DbView snap={snap} view={view} onUpdate={update} />
      ) : view.lens === "pages" ? (
        <PagesView snap={snap} onOpenEndpoint={(id) => { update({ lens: "system" }); select({ type: "endpoint", id }); }} />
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
            <span>Buscar concepto…</span><kbd>/</kbd>
          </button>
          <button className="icon-btn" onClick={share} title="Copiar enlace a esta vista">{copied ? "Copiado" : "Enlace"}</button>
        </div>
      </header>

      {!isLatest && (
        <div className="history-banner" onClick={(e) => e.stopPropagation()}>
          Viendo la revisión <code>{snap.meta.short}</code> · {snap.meta.subject}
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
            {k.domains.filter((d) => d.kind !== "foundation").length} dominios y {declaredCaps.length} capacidades. Cada círculo es un dominio de negocio; su anillo muestra cuánto de lo que promete está respaldado por código y pruebas.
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
        diff={diff}
        compareId={view.cmp}
        onStep={(n) => update({ step: n })}
        onSelect={select}
        onPreviewRule={setPreviewRule}
        onClose={() => (sel ? back() : update({ lens: DEFAULT_VIEW.lens }))}
      />}

      {view.lens !== "data" && <Timeline
        index={index}
        current={currentEntry!.id}
        compare={view.cmp}
        expanded={timelineExpanded}
        panelWidth={panelWidth}
        onPick={(id) => update({ snap: id === index.latest ? null : id })}
        onCompare={(id) => update({ cmp: id })}
        onExpand={() => update({ lens: timelineExpanded ? DEFAULT_VIEW.lens : "evolution" })}
      />}

      {view.lens !== "system" && view.lens !== "pages" && view.lens !== "data" && <div className="legend-wrap" style={{ bottom: bottomInset + 12 }} onClick={(e) => e.stopPropagation()}>
        <button className="legend-btn" onClick={() => setLegend(!legend)}>Cómo leer el mapa</button>
        <label className="toggle" title="La fundación técnica la usan todos; sus conexiones se ocultan para no tapar las de negocio">
          <input type="checkbox" checked={view.foundation} onChange={(e) => update({ foundation: e.target.checked })} /> conexiones con la fundación
        </label>
        {legend && (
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

      {view.lens !== "data" && <div className="snapshot-chip" style={{ right: panelWidth + 80, bottom: bottomInset + 14 }} onClick={(e) => e.stopPropagation()}>
        <span className={`dot ${snap.meta.integrated ? "ok" : "warn"}`} />
        <span title={snap.meta.knowledge_mode}>{snap.meta.kind === "worktree" ? "checkout con cambios" : snap.meta.short} · {new Date(snap.meta.built_at).toLocaleString("es", { dateStyle: "short", timeStyle: "short" })}</span>
        {isLatest && <button className="link" disabled={rebuilding} onClick={rebuild} title="Vuelve a analizar el checkout actual">{rebuilding ? "analizando…" : "reanalizar"}</button>}
      </div>}

      <Search snap={snap} open={searchOpen} query={query} onQuery={setQuery} onClose={() => setSearchOpen(false)} onGo={(s) => { setSearchOpen(false); select(s); if (s.type === "flow") update({ lens: "flows" }); }} />
      {error && snap && <div className="toast">{error}</div>}
    </div>
  );
}
