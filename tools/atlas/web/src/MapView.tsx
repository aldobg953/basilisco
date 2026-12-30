import { asButton } from "./a11y";
import { select } from "d3-selection";
import { pl } from "./data";
import "d3-transition";
import { easeCubicInOut } from "d3-ease";
import { zoom, zoomIdentity, type ZoomBehavior, type ZoomTransform } from "d3-zoom";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Capability, Diff, Relationship, Snapshot } from "./data";
import type { Highlight } from "./highlight";
import { capLink, edgePath, type CapNode, type DomainNode, type Layout } from "./layout";
import type { Lens, Selection } from "./state";
import { ADDED, BRAND, CANVAS, CHANGED, domainHue, EDGE, EDGE_KIND, FAINT, IN_COLOR, INK, OUT_COLOR, PAPER, REMOVED, STATUS } from "./theme";

export interface FocusRequest {
  x: number;
  y: number;
  radius: number;
  nonce: number;
}

interface Props {
  snap: Snapshot;
  layout: Layout;
  lens: Lens;
  sel: Selection | null;
  focus: Highlight | null;
  search: Highlight | null;
  flowStep: number;
  diff: { diff: Diff; base: Snapshot; baseLayout: Layout } | null;
  showFoundation: boolean;
  panelWidth: number;
  bottomInset: number;
  leftInset: number;
  focusRequest: FocusRequest | null;
  onSelect: (s: Selection | null) => void;
}

interface Tip {
  x: number;
  y: number;
  title: string;
  body?: string;
  tag?: { label: string; color: string };
}

const TOP_INSET = 64;

export function MapView(p: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const zoomRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const [t, setT] = useState<ZoomTransform>(zoomIdentity);
  const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight });
  const [tip, setTip] = useState<Tip | null>(null);
  const [hoverDomain, setHoverDomain] = useState<string | null>(null);
  const fitted = useRef(false);
  const userMoved = useRef(false);

  useEffect(() => {
    const onResize = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const svg = select(svgRef.current!);
    const z = zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.25, 4.5])
      .on("zoom", (e) => {
        if (e.sourceEvent) userMoved.current = true;
        setT(e.transform);
      });
    svg.call(z).on("dblclick.zoom", null);
    zoomRef.current = z;
  }, []);

  const flyToBox = (x0: number, y0: number, x1: number, y1: number, duration = 750, maxK = 3.2) => {
    const left = p.leftInset;
    const availW = size.w - p.panelWidth - left;
    const availH = size.h - TOP_INSET - p.bottomInset;
    const k = Math.max(0.3, Math.min(maxK, Math.min(availW / Math.max(1, x1 - x0), availH / Math.max(1, y1 - y0)) * 0.92));
    const tx = left + availW / 2 - ((x0 + x1) / 2) * k;
    const ty = TOP_INSET + availH / 2 - ((y0 + y1) / 2) * k;
    const svg = select(svgRef.current!);
    const target = zoomIdentity.translate(tx, ty).scale(k);
    if (duration) svg.transition().duration(duration).ease(easeCubicInOut).call(zoomRef.current!.transform, target);
    else svg.call(zoomRef.current!.transform, target);
  };
  const flyTo = (x: number, y: number, radius: number, duration = 750) => flyToBox(x - radius, y - radius, x + radius, y + radius, duration, 2.2);

  const fitAll = (duration = 750) => {
    const b = p.layout.bounds;
    flyToBox(b.x0, b.y0, b.x1, b.y1, duration, 2.2);
  };

  // Until the user takes the camera, keep the whole map framed (load, resize, intro closing).
  useEffect(() => {
    if (!p.layout.domains.size) return;
    if (!fitted.current && p.focusRequest && p.focusRequest.radius > 0) {
      fitted.current = true;
      flyTo(p.focusRequest.x, p.focusRequest.y, p.focusRequest.radius, 0);
      return;
    }
    if (!fitted.current || (!userMoved.current && !p.sel)) {
      fitAll(fitted.current ? 500 : 0);
      fitted.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.layout, size.w, size.h, p.leftInset]);

  useEffect(() => {
    if (p.focusRequest) {
      if (p.focusRequest.radius <= 0) fitAll();
      else flyTo(p.focusRequest.x, p.focusRequest.y, p.focusRequest.radius);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.focusRequest?.nonce]);

  const k = t.k;
  const { snap, layout, lens, sel } = p;
  const kn = snap.knowledge;
  const foundationSelected = sel?.type === "domain" && layout.domains.get(sel.id)?.domain.kind === "foundation";
  const showFoundationEdges = p.showFoundation || foundationSelected;

  // What is in focus: selection, else live search, else hover.
  const hl = p.focus ?? p.search;
  const hoverSet = useMemo(() => {
    if (!hoverDomain || hl) return null;
    const s = new Set([hoverDomain]);
    for (const r of kn.relationships) {
      if (r.from === hoverDomain) s.add(r.to);
      if (r.to === hoverDomain) s.add(r.from);
    }
    return s;
  }, [hoverDomain, hl, kn.relationships]);

  const domainDim = (id: string) => {
    if (hl) return hl.domains.has(id) ? 1 : 0.16;
    if (hoverSet) return hoverSet.has(id) ? 1 : 0.4;
    return 1;
  };
  const capDim = (c: Capability) => {
    if (hl) return hl.caps.has(c.id) ? 1 : hl.domains.has(c.domain) && !p.search ? 0.45 : 0.12;
    return 1;
  };

  const selectedDomain = sel?.type === "domain" ? sel.id : sel?.type === "capability" ? kn.capabilities.find((c) => c.id === sel.id)?.domain : null;
  const showCaps = lens === "capabilities" || lens === "evolution" || k > 1.15;
  const capLabelsFor = (domainId: string) =>
    k > 1.9 || (lens === "capabilities" && k > 0.6) || (selectedDomain === domainId && k > 0.8) || (hl?.domains.has(domainId) && sel?.type === "capability" && k > 0.8);

  // ---------------------------------------------------------------- diff
  const diffInfo = useMemo(() => {
    if (!p.diff) return null;
    const d = p.diff.diff;
    const statusChanged = new Map(d.capabilities.status_changed.map((s) => [s.id, s]));
    return {
      addedDomains: new Set(d.domains.added),
      changedDomains: new Set(d.domains.changed),
      addedCaps: new Set(d.capabilities.added),
      statusChanged,
      addedRels: new Set(d.relationships.added),
      changedRels: new Set(d.relationships.changed.map((c) => c.id)),
      removedCaps: d.capabilities.removed.map((id) => p.diff!.baseLayout.caps.get(id)).filter(Boolean) as CapNode[],
      removedRels: d.relationships.removed
        .map((id) => p.diff!.base.knowledge.relationships.find((r) => r.id === id))
        .filter(Boolean) as Relationship[],
    };
  }, [p.diff]);

  // ---------------------------------------------------------------- edges
  const edges: ReactNode[] = [];
  const edgeLabels: ReactNode[] = [];
  for (const r of kn.relationships) {
    const a = layout.domains.get(r.from), b = layout.domains.get(r.to);
    if (!a || !b) continue;
    const touchesFoundation = a.domain.kind === "foundation" || b.domain.kind === "foundation";
    if (touchesFoundation && !showFoundationEdges) continue;
    const { d, at } = edgePath(a, b);
    // Keep the label away from the focused domain, whose capability labels surround it.
    const mid = at(selectedDomain === r.from ? 0.7 : selectedDomain === r.to ? 0.3 : 0.5);
    const hot = hl?.relationships.has(r.id);
    const isSel = sel?.type === "relationship" && sel.id === r.id;
    const planned = !r.structural && r.explanations.some((e) => e.lifecycle === "planned");
    const unconfirmed = !r.structural && !planned;
    const explained = r.explanations.length > 0;
    let color = EDGE;
    let marker = "arrow";
    if (hot && selectedDomain) {
      if (r.from === selectedDomain) { color = OUT_COLOR; marker = "arrow-out"; }
      else if (r.to === selectedDomain) { color = IN_COLOR; marker = "arrow-in"; }
    } else if (hot) { color = INK; marker = "arrow-hot"; }
    if (planned) { color = STATUS.planned.color; marker = "arrow-planned"; }
    if (diffInfo?.addedRels.has(r.id)) { color = ADDED; marker = "arrow-added"; }
    const width = (r.weight ? 1 + Math.log1p(r.weight) * 0.9 : 1.6) * (hot ? 1.25 : 1);
    const opacity = hl ? (hot ? 0.95 : 0.06) : hoverSet ? (hoverSet.has(r.from) && hoverSet.has(r.to) && (r.from === hoverDomain || r.to === hoverDomain) ? 0.85 : 0.08) : explained ? 0.5 : 0.28;
    const label = r.explanations[0]?.title || dominantKind(r);
    edges.push(
      <g key={r.id} className="edge" style={{ opacity }}>
        <path d={d} fill="none" stroke={color} strokeWidth={width} strokeDasharray={planned ? "7 6" : unconfirmed ? "3 5" : undefined} markerEnd={`url(#${marker})`} />
        {(hot || isSel) && !planned && <path d={d} fill="none" stroke={color} strokeWidth={Math.max(1.2, width * 0.6)} className="flow-dash" />}
        <path
          d={d}
          fill="none"
          stroke="transparent"
          strokeWidth={14 / Math.min(k, 1.5)}
          className="hit"
          onClick={(e) => { e.stopPropagation(); p.onSelect({ type: "relationship", id: r.id }); }}
          onMouseMove={(e) => setTip({ x: e.clientX, y: e.clientY, title: `${a.domain.name} → ${b.domain.name}`, body: label, tag: planned ? { label: "planeada", color: STATUS.planned.color } : unconfirmed ? { label: "sin confirmar en código", color: CHANGED } : explained ? { label: "explicada", color: "#616161" } : { label: "solo estructural", color: EDGE } })}
          onMouseLeave={() => setTip(null)}
        />
      </g>,
    );
    if ((hot && (k > 0.7 || isSel)) || isSel) {
      edgeLabels.push(
        <g key={`l-${r.id}`} transform={`translate(${mid.x},${mid.y}) scale(${1 / Math.max(k, 0.6)})`} className="edge-label">
          <text textAnchor="middle" dy="0.35em" className="pill-text" stroke={CANVAS} strokeWidth={5} paintOrder="stroke">{trunc(label, 42)}</text>
          <text textAnchor="middle" dy="0.35em" className="pill-text" fill={color}>{trunc(label, 42)}</text>
        </g>,
      );
    }
  }
  if (diffInfo) {
    for (const r of diffInfo.removedRels) {
      const a = p.diff!.baseLayout.domains.get(r.from), b = p.diff!.baseLayout.domains.get(r.to);
      if (!a || !b) continue;
      edges.push(<path key={`rm-${r.id}`} d={edgePath(a, b).d} fill="none" stroke={REMOVED} strokeWidth={1.6} strokeDasharray="4 5" opacity={0.75} />);
    }
  }

  // ---------------------------------------------------------------- capability dependency edges
  const capEdges: ReactNode[] = [];
  const capPairs: [string, string, string][] = [];
  if (p.focus?.capEdges.length) for (const [a, b, kind] of p.focus.capEdges) capPairs.push([a, b, kind]);
  else if (lens === "capabilities" && !hl) {
    for (const c of kn.capabilities) {
      for (const dep of c.depends_on) capPairs.push([c.id, dep, "faint"]);
      for (const dep of c.blocked_by) capPairs.push([c.id, dep, "blocked"]);
    }
  }
  for (const [from, to, kind] of capPairs) {
    const a = layout.caps.get(from), b = layout.caps.get(to);
    if (!a || !b) continue;
    const color = kind === "blocked" ? REMOVED : kind === "in" ? IN_COLOR : kind === "out" ? OUT_COLOR : EDGE;
    capEdges.push(
      <path key={`${from}>${to}`} d={capLink(a, b)} fill="none" stroke={color} strokeWidth={kind === "faint" ? 0.8 : 1.6} opacity={kind === "faint" ? 0.35 : 0.9} strokeDasharray={kind === "blocked" ? "4 3" : undefined} markerEnd={kind === "faint" ? undefined : `url(#arrow-${kind === "blocked" ? "removed" : kind})`} className={kind === "faint" ? undefined : "flow-dash-slow"} />,
    );
  }

  // ---------------------------------------------------------------- flow route
  const flowLayer: ReactNode[] = [];
  const flow = sel?.type === "flow" ? kn.flows.find((f) => f.id === sel.id) : null;
  if (flow) {
    const seen = new Map<string, number>();
    const pts = flow.steps.map((s) => {
      const dn = layout.domains.get(s.domain);
      const j = seen.get(s.domain) ?? 0;
      seen.set(s.domain, j + 1);
      if (!dn) return { x: 0, y: 0, s, missing: true };
      const count = flow.steps.filter((x) => x.domain === s.domain).length;
      // Steps of the same domain sit clockwise on an inner ring, starting at the top.
      const ang = -Math.PI / 2 + (count > 1 ? (j * Math.PI * 2) / count : 0);
      const rr = count > 1 ? dn.r * 0.55 : 0;
      return { x: dn.x + Math.cos(ang) * rr, y: dn.y + Math.sin(ang) * rr, s, missing: false };
    });
    const step = Math.min(p.flowStep, flow.steps.length - 1);
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const dPath = segment(a, b);
      const state = i <= step ? (i === step ? "current" : "past") : "future";
      flowLayer.push(
        <path key={`seg-${i}`} d={dPath} fill="none" stroke={state === "future" ? EDGE : INK} strokeWidth={state === "current" ? 3 : 2} strokeDasharray={state === "future" ? "3 6" : b.s.mode === "async" ? "8 6" : undefined} opacity={state === "future" ? 0.55 : 0.9} markerEnd={state === "future" ? undefined : "url(#arrow-flow)"} className={state === "current" ? "flow-dash" : undefined} />,
      );
    }
    pts.forEach((pt, i) => {
      const state = i < step ? "past" : i === step ? "current" : "future";
      const hue = domainHue(pt.s.domain);
      flowLayer.push(
        <g key={`step-${i}`} transform={`translate(${pt.x},${pt.y}) scale(${1 / Math.max(0.75, Math.min(k, 1.6))})`} className={`flow-step ${state}`} {...asButton(`Paso ${i + 1}: ${pt.s.title}`, () => window.dispatchEvent(new CustomEvent("atlas:step", { detail: i })))} onClick={(e) => { e.stopPropagation(); window.dispatchEvent(new CustomEvent("atlas:step", { detail: i })); }}>
          {state === "current" && <circle r={22} fill="none" stroke={hue} strokeWidth={2} className="pulse" />}
          <circle r={13} fill={state === "future" ? PAPER : hue} stroke={state === "future" ? hue : PAPER} strokeWidth={2} strokeDasharray={pt.s.grounded ? undefined : "2 2"} />
          <text textAnchor="middle" dy="0.36em" className="step-num" fill={state === "future" ? hue : PAPER}>{i + 1}</text>
          {state === "current" && (
            <text y={36} textAnchor="middle" className="step-caption" stroke={CANVAS} strokeWidth={6} paintOrder="stroke" fill={INK}>{trunc(pt.s.title, 46)}</text>
          )}
        </g>,
      );
    });
  }

  // ---------------------------------------------------------------- domains
  const domainNodes: ReactNode[] = [];
  const capNodes: ReactNode[] = [];
  const capLabels: ReactNode[] = [];
  const labelCandidates: { id: string; lx: number; ly: number; right: boolean; text: string; opacity: number; priority: number }[] = [];
  for (const dn of layout.domains.values()) {
    const d = dn.domain;
    const hue = domainHue(d.id);
    const isSel = sel?.type === "domain" && sel.id === d.id;
    const caps = kn.capabilities.filter((c) => c.domain === d.id);
    const declared = caps.filter((c) => !c.undeclared);
    const dim = domainDim(d.id);
    const added = diffInfo?.addedDomains.has(d.id);
    const changed = diffInfo?.changedDomains.has(d.id);
    const foundation = d.kind === "foundation";
    domainNodes.push(
      <g
        key={d.id}
        className={`domain ${isSel ? "selected" : ""}`}
        {...asButton(d.name, () => p.onSelect({ type: "domain", id: d.id }))}
        style={{ transform: `translate(${dn.x}px, ${dn.y}px)`, opacity: dim }}
        onClick={(e) => { e.stopPropagation(); p.onSelect({ type: "domain", id: d.id }); }}
        onMouseEnter={() => setHoverDomain(d.id)}
        onMouseLeave={() => { setHoverDomain(null); setTip(null); }}
        onMouseMove={(e) => k < 0.75 && setTip({ x: e.clientX, y: e.clientY, title: d.name, body: d.summary })}
      >
        {(isSel || added) && <circle r={dn.orbit + 16} fill="none" stroke={added ? ADDED : hue} strokeOpacity={0.5} strokeWidth={1.2} className="halo" />}
        {foundation ? (
          <rect className="domain-body" x={-dn.r * 2.4} y={-dn.r * 0.75} width={dn.r * 4.8} height={dn.r * 1.5} rx={dn.r * 0.75} fill={PAPER} />
        ) : (
          <circle className="domain-body" r={dn.r} fill={PAPER} />
        )}
        {foundation ? (
          <rect x={-dn.r * 2.4} y={-dn.r * 0.75} width={dn.r * 4.8} height={dn.r * 1.5} rx={dn.r * 0.75} fill={`url(#g-${cssId(d.id)})`} stroke={hue} strokeOpacity={0.6} strokeWidth={1.3} strokeDasharray="5 4" />
        ) : (
          <circle r={dn.r} fill={`url(#g-${cssId(d.id)})`} stroke={hue} strokeOpacity={isSel ? 1 : 0.7} strokeWidth={isSel ? 2.2 : 1.4} strokeDasharray={d.kind === "discovered" ? "4 4" : undefined} />
        )}
        {!foundation && !showCaps && selectedDomain !== d.id && <StatusRing r={dn.r + 7} caps={declared} />}
        {(() => {
          // Names stay at 12.5 px or more on screen: when they no longer fit inside the circle they go under it.
          const fs = foundation ? Math.max(15, 12.5 / k) : Math.max(15, dn.r * 0.26, 12.5 / k);
          const detail = !foundation && !flow && lens !== "capabilities" && k >= 1.1;
          const outside = !foundation && !flow && !detail && fs * 0.58 * d.name.length > dn.r * 1.7;
          const y = foundation ? (flow ? -dn.r * 0.75 - 10 : -2) : flow ? -dn.r - 14 : outside ? dn.r + 16 + fs : detail ? -dn.r * 0.18 : 6;
          return (
            <>
              <text className="domain-name" textAnchor="middle" y={y} fontSize={fs}>{d.name}</text>
              {detail && (
                <>
                  <WrappedText text={d.summary} width={dn.r * 1.55} y={-dn.r * 0.18 + 16} size={Math.max(12 / k, dn.r * 0.105)} maxLines={dn.r > 60 ? 3 : 2} className="domain-summary" />
                  <text className="domain-meta" textAnchor="middle" y={dn.r * 0.62} fontSize={Math.max(12 / k, dn.r * 0.1)}>
                    {pl(declared.length, "capacidad", "capacidades")} · {pl(kn.rules.filter((r) => r.domain === d.id).length, "regla", "reglas")}
                  </text>
                </>
              )}
            </>
          );
        })()}
        {foundation && k >= 1.1 && <text className="domain-meta" textAnchor="middle" y={16} fontSize={12}>{showFoundationEdges ? "conexiones visibles" : "todos dependen de ella · conexiones ocultas"}</text>}
        {!d.declared && k >= 1.1 && <text className="domain-meta warn" textAnchor="middle" y={dn.r + 18} fontSize={12}>sin declarar</text>}
        {changed && !added && <circle cx={dn.r * 0.72} cy={-dn.r * 0.72} r={6} fill={CHANGED} stroke={PAPER} strokeWidth={2} />}
      </g>,
    );

    if ((!showCaps && selectedDomain !== d.id && !(hl?.caps.size && sel?.type !== "domain" && caps.some((c) => hl.caps.has(c.id)))) || foundation) continue;
    // bead string per capability group
    for (const arc of layout.arcs.filter((a) => a.domain === d.id)) {
      if (arc.end <= arc.start) continue;
      capNodes.push(<path key={`arc-${d.id}-${arc.group}`} d={arcPath(dn.x, dn.y, dn.orbit, arc.start, arc.end)} fill="none" stroke={hue} strokeOpacity={0.28 * dim} strokeWidth={1.2} />);
    }
    for (const c of caps) {
      const cn = layout.caps.get(c.id);
      if (!cn) continue;
      const cd = Math.min(dim, capDim(c));
      const isCapSel = sel?.type === "capability" && sel.id === c.id;
      const diffTag = diffInfo?.addedCaps.has(c.id) ? "added" : diffInfo?.statusChanged.has(c.id) ? "changed" : null;
      capNodes.push(
        <g key={c.id} className="cap" style={{ transform: `translate(${cn.x}px, ${cn.y}px)`, opacity: cd }} {...asButton(c.name, () => p.onSelect({ type: "capability", id: c.id }))}
          onClick={(e) => { e.stopPropagation(); p.onSelect({ type: "capability", id: c.id }); }}
          onMouseMove={(e) => setTip({ x: e.clientX, y: e.clientY, title: c.name, body: c.undeclared ? c.status_reason : c.summary, tag: { label: STATUS[c.status].label, color: STATUS[c.status].color } })}
          onMouseLeave={() => setTip(null)}>
          {diffTag && <circle r={cn.r + 6} fill="none" stroke={diffTag === "added" ? ADDED : CHANGED} strokeWidth={2} className="pulse-soft" />}
          {isCapSel && <circle r={cn.r + 5} fill="none" stroke={BRAND} strokeWidth={2} />}
          <StatusGlyph status={c.status} r={c.undeclared ? 4.5 : lens === "capabilities" ? cn.r * 1.25 : cn.r} />
          <circle r={cn.r + 6} fill="transparent" />
        </g>,
      );
      if (!flow && (capLabelsFor(d.id) || isCapSel || (hl?.caps.has(c.id) && k > 0.8))) {
        const right = Math.cos(cn.angle) >= -0.05;
        const lx = cn.x + Math.cos(cn.angle) * 13, ly = cn.y + Math.sin(cn.angle) * 13;
        const priority = (isCapSel ? 0 : selectedDomain === d.id || hl?.caps.has(c.id) ? 1 : 2) * 10 + LABEL_RANK[c.status];
        labelCandidates.push({ id: c.id, lx, ly, right, text: trunc(c.name, 40), opacity: cd, priority });
      }
    }
  }
  // Greedy declutter in screen space: most important labels first, skip any that would overlap.
  const placed: { x0: number; y0: number; x1: number; y1: number }[] = [];
  for (const dn of layout.domains.values()) {
    const fs = Math.max(15, dn.r * 0.26) * k;
    const w = dn.domain.name.length * fs * 0.56;
    const cy = (lens === "capabilities" || k < 0.7 ? dn.y + 6 : dn.y - dn.r * 0.18) * k + t.y;
    const cx = dn.x * k + t.x;
    placed.push({ x0: cx - w / 2, x1: cx + w / 2, y0: cy - fs * 0.8, y1: cy + fs * 0.3 });
  }
  const labelScale = 1 / Math.max(k, 0.85);
  for (const l of labelCandidates.sort((a, b) => a.priority - b.priority)) {
    const sx = l.lx * k + t.x, sy = l.ly * k + t.y;
    const w = l.text.length * 5.7 * labelScale * k, h = 14 * labelScale * k;
    const box = { x0: l.right ? sx : sx - w, x1: l.right ? sx + w : sx, y0: sy - h / 2, y1: sy + h / 2 };
    if (placed.some((b) => box.x0 < b.x1 && box.x1 > b.x0 && box.y0 < b.y1 && box.y1 > b.y0)) continue;
    placed.push(box);
    capLabels.push(
      <g key={`lab-${l.id}`} transform={`translate(${l.lx},${l.ly}) scale(${labelScale})`} style={{ opacity: l.opacity }} className="cap-label-g">
        <text textAnchor={l.right ? "start" : "end"} dy="0.35em" className="cap-label" stroke={CANVAS} strokeWidth={5} paintOrder="stroke">{l.text}</text>
      </g>,
    );
  }

  if (diffInfo && showCaps) {
    for (const cn of diffInfo.removedCaps) {
      capNodes.push(<circle key={`rmc-${cn.cap.id}`} cx={cn.x} cy={cn.y} r={7} fill="none" stroke={REMOVED} strokeDasharray="2 2" strokeWidth={1.5} />);
    }
  }

  // Dot grid follows the camera; a fixed vignette gives depth.
  const gridSize = 28;
  return (
    <div className="map-wrap" onMouseLeave={() => setTip(null)}>
      <svg ref={svgRef} className="map" width={size.w} height={size.h} onClick={() => p.onSelect(null)}>
        <defs>
          <radialGradient id="vignette" cx="50%" cy="45%" r="75%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="65%" stopColor={CANVAS} />
            <stop offset="100%" stopColor="#f2f2f2" />
          </radialGradient>
          <pattern id="grid" width={gridSize} height={gridSize} patternUnits="userSpaceOnUse">
            <circle cx={1} cy={1} r={1} fill="#dadada" />
          </pattern>
          {[...layout.domains.values()].map((dn) => (
            <radialGradient key={dn.domain.id} id={`g-${cssId(dn.domain.id)}`} cx="50%" cy="38%" r="70%">
              <stop offset="0%" stopColor={domainHue(dn.domain.id)} stopOpacity={0.16} />
              <stop offset="70%" stopColor={domainHue(dn.domain.id)} stopOpacity={0.06} />
              <stop offset="100%" stopColor={domainHue(dn.domain.id)} stopOpacity={0.04} />
            </radialGradient>
          ))}
          {[
            ["arrow", EDGE], ["arrow-hot", INK], ["arrow-out", OUT_COLOR], ["arrow-in", IN_COLOR], ["arrow-planned", STATUS.planned.color],
            ["arrow-added", ADDED], ["arrow-removed", REMOVED], ["arrow-flow", INK],
          ].map(([id, c]) => (
            <marker key={id} id={id} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto-start-reverse" markerUnits="userSpaceOnUse">
              <path d="M0,1 L9,5 L0,9 z" fill={c} />
            </marker>
          ))}
        </defs>
        <rect width="100%" height="100%" fill="url(#vignette)" />
        <g transform={t.toString()}>
          <rect x={-6000} y={-6000} width={12000} height={12000} fill="url(#grid)" opacity={Math.min(1, 0.45 + k * 0.25)} />
          <g className="layer-edges">{edges}</g>
          <g className="layer-capedges">{capEdges}</g>
          <g className="layer-domains">{domainNodes}</g>
          <g className="layer-caps">{capNodes}</g>
          <g className="layer-flow">{flowLayer}</g>
          <g className="layer-labels">{capLabels}{edgeLabels}</g>
        </g>
      </svg>
      {tip && (
        <div className="tooltip" style={{ left: Math.min(tip.x + 14, size.w - 300), top: tip.y + 14 }}>
          <div className="tooltip-title">{tip.title}</div>
          {tip.tag && <span className="chip" style={{ color: tip.tag.color, borderColor: tip.tag.color + "66" }}>{tip.tag.label}</span>}
          {tip.body && <div className="tooltip-body">{tip.body}</div>}
        </div>
      )}
      <div className="zoom-controls" style={{ right: p.panelWidth + 16, bottom: p.bottomInset + 16 }}>
        <button title="Acercar" onClick={() => select(svgRef.current!).transition().duration(250).call(zoomRef.current!.scaleBy, 1.4)}>+</button>
        <button title="Alejar" onClick={() => select(svgRef.current!).transition().duration(250).call(zoomRef.current!.scaleBy, 1 / 1.4)}>−</button>
        <button title="Ver todo (Esc dos veces)" onClick={() => fitAll()}>⤢</button>
        <div className="zoom-level" title="Nivel de detalle según el zoom">{k < 0.7 ? "Panorama" : k < 1.15 ? "Dominios" : k < 1.9 ? "Capacidades" : "Detalle"}</div>
      </div>
    </div>
  );
}

function StatusRing({ r, caps }: { r: number; caps: Capability[] }) {
  if (!caps.length) return <circle r={r} fill="none" stroke={FAINT} strokeWidth={3} strokeDasharray="2 4" />;
  const order = ["verified", "implemented", "in_progress", "blocked", "planned", "deprecated", "unknown"] as const;
  const gap = caps.length > 1 ? 0.05 : 0;
  const per = (Math.PI * 2) / caps.length;
  let a = -Math.PI / 2;
  const segs: ReactNode[] = [];
  for (const st of order) {
    for (const c of caps.filter((x) => x.status === st)) {
      segs.push(<path key={c.id} d={arcPath(0, 0, r, a + gap / 2, a + per - gap / 2)} stroke={STATUS[st].color} strokeWidth={4} fill="none" strokeLinecap="round" strokeDasharray={STATUS[st].fill === "hollow" ? "2 3" : undefined} opacity={STATUS[st].fill === "hollow" ? 0.8 : 1} />);
      a += per;
    }
  }
  return <g className="status-ring">{segs}</g>;
}

export function StatusGlyph({ status, r }: { status: Capability["status"]; r: number }) {
  const m = STATUS[status];
  if (m.fill === "solid") {
    return (
      <g>
        <circle r={r} fill={m.color} stroke={PAPER} strokeWidth={1.5} />
        {status === "verified" && <path d={`M${-r * 0.45},0 L${-r * 0.1},${r * 0.38} L${r * 0.5},${-r * 0.35}`} fill="none" stroke={PAPER} strokeWidth={1.6} strokeLinecap="round" />}
      </g>
    );
  }
  if (m.fill === "half") {
    return (
      <g>
        <circle r={r} fill={PAPER} stroke={m.color} strokeWidth={1.6} />
        <path d={`M0,${-r} A${r},${r} 0 0 1 0,${r} Z`} fill={m.color} />
      </g>
    );
  }
  return (
    <g>
      <circle r={r} fill={PAPER} stroke={m.color} strokeWidth={1.6} strokeDasharray={m.dash} />
      {status === "blocked" && <path d={`M${-r * 0.45},${-r * 0.45} L${r * 0.45},${r * 0.45} M${r * 0.45},${-r * 0.45} L${-r * 0.45},${r * 0.45}`} stroke={m.color} strokeWidth={1.4} />}
      {status === "deprecated" && <path d={`M${-r},0 L${r},0`} stroke={m.color} strokeWidth={1.4} />}
    </g>
  );
}

function WrappedText({ text, width, y, size, maxLines, className }: { text: string; width: number; y: number; size: number; maxLines: number; className: string }) {
  const words = text.split(/\s+/);
  const perLine = Math.max(8, Math.floor(width / (size * 0.52)));
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > perLine) {
      lines.push(cur.trim());
      cur = w;
      if (lines.length === maxLines) break;
    } else cur += " " + w;
  }
  if (lines.length < maxLines && cur.trim()) lines.push(cur.trim());
  else if (lines.length === maxLines && words.join(" ").length > lines.join(" ").length) lines[maxLines - 1] = trunc(lines[maxLines - 1], perLine - 1) + "…";
  return (
    <text className={className} textAnchor="middle" fontSize={size}>
      {lines.map((l, i) => (
        <tspan key={i} x={0} y={y + i * size * 1.3}>{l}</tspan>
      ))}
    </text>
  );
}

function arcPath(cx: number, cy: number, r: number, a0: number, a1: number) {
  const x0 = cx + Math.cos(a0) * r, y0 = cy + Math.sin(a0) * r;
  const x1 = cx + Math.cos(a1) * r, y1 = cy + Math.sin(a1) * r;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${x0},${y0} A${r},${r} 0 ${large} 1 ${x1},${y1}`;
}

function segment(a: { x: number; y: number }, b: { x: number; y: number }) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 1) {
    return `M${a.x},${a.y} m-1,0`;
  }
  const bend = dist < 80 ? 0.5 : 0.12;
  const cx = (a.x + b.x) / 2 - (dy / dist) * dist * bend;
  const cy = (a.y + b.y) / 2 + (dx / dist) * dist * bend;
  const t = (x: number, y: number, tx: number, ty: number, r: number) => {
    const ddx = tx - x, ddy = ty - y, d = Math.hypot(ddx, ddy) || 1;
    return { x: x + (ddx / d) * r, y: y + (ddy / d) * r };
  };
  const sa = t(a.x, a.y, cx, cy, 15), sb = t(b.x, b.y, cx, cy, 17);
  return `M${sa.x},${sa.y} Q${cx},${cy} ${sb.x},${sb.y}`;
}

function dominantKind(r: Relationship) {
  const top = Object.entries(r.kinds).sort((a, b) => b[1] - a[1])[0];
  return top ? EDGE_KIND[top[0]] ?? top[0] : r.explanations[0]?.kind ?? "";
}

// Pending and partial work is labelled before verified work when space is scarce.
const LABEL_RANK: Record<Capability["status"], number> = { blocked: 0, in_progress: 1, planned: 2, implemented: 3, unknown: 4, verified: 5, deprecated: 6 };
const trunc = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
export const cssId = (s: string) => s.replace(/[^a-zA-Z0-9_-]/g, "_");
export type { DomainNode };
