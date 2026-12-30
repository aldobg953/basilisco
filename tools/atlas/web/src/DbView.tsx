// "Base de datos": every table and view on a fixed map, with the links between them.
// Structure comes from the migrations; purposes, examples and tours from knowledge/database.toml.

import { asButton } from "./a11y";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { easeCubicInOut } from "d3-ease";
import { select } from "d3-selection";
import "d3-transition";
import { zoom, zoomIdentity, type ZoomBehavior, type ZoomTransform } from "d3-zoom";
import type { Database, DbDecision, DbOption, DbTable, Snapshot } from "./data";
import { DbPanel } from "./DbPanel";
import { roundedPath, routeLinks, type Box } from "./route";
import type { ViewState } from "./state";

/** A card title on at most two lines of about 19 characters; the rest is cut with an ellipsis. */
function twoLines(title: string, max = 19): [string, string] {
  if (title.length <= max) return [title, ""];
  const words = title.split(" ");
  let a = "";
  while (words.length && (a + " " + words[0]).trim().length <= max) a = (a + " " + words.shift()).trim();
  if (!a) { a = title.slice(0, max); words.splice(0, words.length, title.slice(max)); }
  const b = words.join(" ");
  return [a, b.length > max ? b.slice(0, max - 1) + "…" : b];
}
const CARD = { w: 192, h: 68 };
const PITCH = { x: 240, y: 172 };
const ZONE_PAD = 20;
const PANEL = 470;
const TRIGGER = "#d10f0f";
const STATE = { nueva: "#0a7d33", cambia: "#b25e00", decidida: "#2b5fd4" };
const TOOL = 84; // height of the toolbar (search and zone chips, two rows)

interface Focus { tables: Set<string>; links: Set<string>; notes: Map<string, string>; modes?: Map<string, string>; main?: string; rejected?: Set<string> }

/** The database as it would look with an option: today's tables plus what the option adds or changes. */
function withOption(db: Database, option: DbOption, agreed: Set<string>): Database {
  const added = (option.tables ?? []).map((t): DbTable => ({
    ...t, kind: "table", state: !agreed.has(t.name) ? "nueva" : option.changes?.[t.name] ? "cambia" : "decidida", uniques: [], checks: [], rls: false, policies: [], triggers: [], grants: {}, changes: [],
    columns: t.columns.map(([name]) => ({ name, type: "", nullable: false, default: null, origin: "" })),
  }));
  return {
    ...db,
    zones: [...db.zones, ...(db.proposed?.zones ?? [])],
    owners: { ...db.owners, ...db.proposed?.owners },
    tables: [...db.tables.map((t) => (option.changes?.[t.name] ? { ...t, state: "cambia" as const } : t)), ...added],
    links: [
      ...db.links.map((l) => (option.trigger_links?.includes(l.id) ? { ...l, guard: "trigger" as const } : l)),
      ...(option.links ?? []).map((l) => ({ ...l, id: `${l.from}.${l.columns.replaceAll(", ", ",")}>${l.to}`, kind: "fk" as const, proposed: true, columns: l.columns.split(", "), origin: "" })),
    ],
  };
}

export function linkNote(db: Database, id: string): string {
  return db.links.find((l) => l.id === id)?.meaning ?? "";
}

function focusOf(db: Database, view: ViewState, hover: string | null, option?: DbOption): Focus | null {
  const near = (name: string): Focus => {
    const links = db.links.filter((l) => l.from === name || l.to === name);
    const notes = new Map<string, string>();
    for (const l of links) {
      const other = l.from === name ? l.to : l.from;
      if (other !== name) notes.set(other, [notes.get(other), l.meaning].filter(Boolean).join(" "));
    }
    return { tables: new Set([name, ...links.flatMap((l) => [l.from, l.to])]), links: new Set(links.map((l) => l.id)), notes, main: name };
  };
  if (hover) return near(hover);
  const sel = view.sel;
  if (sel?.type === "table" && db.tables.some((t) => t.name === sel.id)) return near(sel.id);
  if (sel?.type === "link") {
    const l = db.links.find((x) => x.id === sel.id);
    if (l) return { tables: new Set([l.from, l.to]), links: new Set([l.id]), notes: new Map() };
  }
  if (sel?.type === "endpoint") {
    const e = db.endpoints.find((x) => x.id === sel.id);
    if (e) return { tables: new Set(Object.keys(e.tables)), links: new Set(), notes: new Map(), modes: new Map(Object.entries(e.tables).map(([t, a]) => [t, a.mode])) };
  }
  const now = option?.steps[view.step];
  if (now) {
    const tables = new Set(now.tables);
    return { tables, links: new Set(db.links.filter((l) => tables.has(l.from) && tables.has(l.to)).map((l) => l.id)), notes: new Map(Object.entries(now.notes ?? {})), rejected: new Set(now.rejected) };
  }
  const step = db.tours.find((t) => t.id === view.tour)?.steps[view.step];
  if (step) {
    const tables = new Set(step.tables);
    return { tables, links: new Set(db.links.filter((l) => tables.has(l.from) && tables.has(l.to)).map((l) => l.id)), notes: new Map() };
  }
  return null;
}

export function DbView({ snap, view, onUpdate }: { snap: Snapshot; view: ViewState; onUpdate: (patch: Partial<ViewState>) => void }) {
  if (!snap.database) return <div className="pages-view"><p className="empty">Esta revisión se analizó antes de existir esta vista. Vuelve a la actual.</p></div>;
  const decision = snap.database.proposed?.decisions.find((d) => d.id === view.dec);
  const option = decision && (decision.options.find((o) => o.id === view.opt) ?? decision.options[0]);
  const base = snap.database.proposed?.decisions.find((d) => d.id === decision?.base)?.options[0];
  const full = option && { ...option, tables: [...(base?.tables ?? []), ...(option.tables ?? [])], links: [...(base?.links ?? []), ...(option.links ?? [])] };
  const agreed = new Set((decision?.decided ? full?.tables : base?.tables)?.map((t) => t.name));
  return <DbMap db={full ? withOption(snap.database, full, agreed) : snap.database} decision={decision} option={full} snap={snap} view={view} onUpdate={onUpdate} />;
}

function DbMap({ db, decision, option, snap, view, onUpdate }: { db: Database; decision?: DbDecision; option?: DbOption; snap: Snapshot; view: ViewState; onUpdate: (patch: Partial<ViewState>) => void }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const zoomRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const [t, setT] = useState<ZoomTransform>(zoomIdentity);
  const [hover, setHover] = useState<string | null>(null);
  const [tip, setTip] = useState<{ x: number; y: number; id: string } | null>(null);
  const [query, setQuery] = useState("");
  const [zones, setZones] = useState<Set<string>>(new Set());

  const geometry = JSON.stringify([db.tables.map((x) => [x.name, x.at, x.zone]), db.links.map((l) => l.id)]);
  const { boxes, zoneBoxes, bounds, paths } = useMemo(() => {
    const boxes = new Map<string, Box>(db.tables.map((x) => [x.name, { x: x.at[0] * PITCH.x, y: x.at[1] * PITCH.y, ...CARD }]));
    const zoneBoxes = db.zones.flatMap((z) => {
      const own = db.tables.filter((x) => x.zone === z.id).map((x) => boxes.get(x.name)!);
      if (!own.length) return [];
      const x = Math.min(...own.map((b) => b.x)) - ZONE_PAD, y = Math.min(...own.map((b) => b.y)) - ZONE_PAD - 20;
      return [{ zone: z, x, y, w: Math.max(...own.map((b) => b.x + b.w)) + ZONE_PAD - x, h: Math.max(...own.map((b) => b.y + b.h)) + ZONE_PAD - y }];
    });
    const room: Box[] = [...zoneBoxes];
    // Every option of a decision uses the same frame, so switching between them does not move the map.
    for (const t of (decision?.options ?? []).flatMap((o) => o.tables ?? [])) room.push({ x: t.at[0] * PITCH.x - ZONE_PAD, y: t.at[1] * PITCH.y - ZONE_PAD - 20, w: CARD.w + ZONE_PAD * 2, h: CARD.h + ZONE_PAD * 2 + 20 });
    const x = Math.min(...room.map((b) => b.x)) - 36, y = Math.min(...room.map((b) => b.y)) - 36;
    const bounds = { x, y, w: Math.max(...room.map((b) => b.x + b.w)) + 36 - x, h: Math.max(...room.map((b) => b.y + b.h)) + 36 - y };
    const routes = routeLinks(boxes, db.links, bounds);
    return { boxes, zoneBoxes, bounds, paths: new Map([...routes].map(([id, pts]) => [id, roundedPath(pts)])) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geometry]);

  const fit = (duration = 500) => {
    const el = svgRef.current!;
    const { width, height } = el.getBoundingClientRect();
    const k = Math.min(width / bounds.w, height / bounds.h);
    const target = zoomIdentity.translate((width - bounds.w * k) / 2 - bounds.x * k, (height - bounds.h * k) / 2 - bounds.y * k).scale(k);
    select(el).transition().duration(duration).ease(easeCubicInOut).call(zoomRef.current!.transform, target);
  };
  useEffect(() => {
    const z = zoom<SVGSVGElement, unknown>().scaleExtent([0.3, 3]).on("zoom", (e) => {
      setT(e.transform);
      try { sessionStorage.setItem("atlas-db-zoom", JSON.stringify([e.transform.x, e.transform.y, e.transform.k])); } catch { /* sin almacenamiento */ }
    });
    zoomRef.current = z;
    const svg = select(svgRef.current!);
    svg.call(z).on("dblclick.zoom", null);
    let saved: number[] | null = null;
    try { saved = JSON.parse(sessionStorage.getItem("atlas-db-zoom") ?? "null"); } catch { /* sin almacenamiento */ }
    if (saved) svg.call(z.transform, zoomIdentity.translate(saved[0], saved[1]).scale(saved[2]));
    else fit(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shown = useRef(decision?.id);
  useEffect(() => {
    if (shown.current !== decision?.id) { shown.current = decision?.id; fit(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [decision?.id]);

  const focus = focusOf(db, view, hover, option);
  const q = query.trim().toLowerCase();
  const matches = (x: DbTable) => !q || `${x.name} ${x.title}`.toLowerCase().includes(q) || x.columns.some((c) => c.name.includes(q));
  const visible = (name: string) => {
    const x = db.tables.find((y) => y.name === name)!;
    return (!zones.size || zones.has(x.zone)) && matches(x);
  };
  const lit = (name: string) => (focus && !(q && !hover) ? focus.tables.has(name) : visible(name));
  const colorOf = (x: DbTable) => db.zones.find((z) => z.id === x.zone)?.color ?? "#888";
  const pick = (sel: ViewState["sel"]) => { setHover(null); onUpdate({ sel }); };
  const tour = db.tours.find((x) => x.id === view.tour);

  return (
    <>
      <div className="db-toolbar" style={{ right: PANEL }}>
        <input aria-label="Buscar tabla o columna" placeholder="Buscar tabla o columna…" value={query} onChange={(e) => setQuery(e.target.value)} />
        {db.zones.map((z) => (
          <button key={z.id} title={z.summary} className={`db-zone ${zones.has(z.id) ? "on" : ""}`} style={{ "--hue": z.color } as CSSProperties}
            onClick={() => setZones((old) => { const next = new Set(old); if (!next.delete(z.id)) next.add(z.id); return next; })}>{z.title}</button>
        ))}
        {(zones.size > 0 || q) && <button className="link" onClick={() => { setZones(new Set()); setQuery(""); }}>Ver todo</button>}
      </div>

      <svg ref={svgRef} className="map db-map" style={{ top: `calc(var(--top) + ${TOOL}px)`, width: `calc(100vw - ${PANEL}px)`, height: `calc(100vh - var(--top) - ${TOOL}px - var(--inset))` }}
        onClick={(e) => { if (e.target === svgRef.current) pick(null); }}>
        <defs>
          <marker id="db-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0.5 L8,4 L0,7.5 Z" fill="context-stroke" /></marker>
        </defs>
        <g transform={t.toString()}>
          {zoneBoxes.map((b) => (
            <g key={b.zone.id} pointerEvents="none" opacity={zones.size && !zones.has(b.zone.id) ? 0.35 : 1}>
              <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={16} fill={b.zone.color} fillOpacity={0.07} stroke={b.zone.color} strokeOpacity={0.25} />
              <text x={b.x + 14} y={b.y + 21} fill={b.zone.color} className="db-zone-label">{b.zone.title}</text>
            </g>
          ))}
          {db.links.map((l) => {
            const hot = focus?.links.has(l.id);
            const dim = focus ? !hot : !visible(l.from) || !visible(l.to);
            const stroke = l.guard === "trigger" ? TRIGGER : colorOf(db.tables.find((x) => x.name === l.from)!);
            return (
              <g key={l.id} opacity={hot ? 1 : dim ? 0.1 : 0.5} className="db-link">
                <path d={paths.get(l.id)} fill="none" stroke={stroke} strokeWidth={hot ? 2.6 : 1.4} strokeDasharray={l.guard === "trigger" ? "2 5" : l.kind === "reads" ? "5 4" : undefined} strokeLinecap={l.guard === "trigger" ? "round" : undefined} markerEnd="url(#db-arrow)" />
                <path d={paths.get(l.id)} fill="none" stroke="transparent" strokeWidth={12} className="hit"
                  onMouseMove={(e) => setTip({ x: e.clientX, y: e.clientY, id: l.id })} onMouseLeave={() => setTip(null)}
                  onClick={() => pick({ type: "link", id: l.id })} />
              </g>
            );
          })}
          {db.tables.map((x) => {
            const b = boxes.get(x.name)!;
            const main = focus?.main === x.name;
            const mode = focus?.modes?.get(x.name);
            const color = colorOf(x);
            return (
              <g key={x.name} transform={`translate(${b.x},${b.y})`} opacity={lit(x.name) ? 1 : 0.28} className="db-card" {...asButton(x.title, () => pick({ type: "table", id: x.name }))}
                onMouseEnter={() => setHover(x.name)} onMouseLeave={() => setHover(null)} onClick={() => pick({ type: "table", id: x.name })}>
                <rect width={b.w} height={b.h} rx={10} fill={main ? color : "#fff"} stroke={focus?.rejected?.has(x.name) ? TRIGGER : x.state ? STATE[x.state] : color} strokeWidth={main || focus?.rejected?.has(x.name) ? 3.4 : x.state ? 2.4 : 1.6} strokeDasharray={x.kind === "view" ? "6 4" : undefined} />
                {(() => { const [l1, l2] = twoLines(x.title); return <>
                  <text x={13} y={l2 ? 24 : 29} className="db-title" fill={main ? "#fff" : undefined}>{l1}</text>
                  {l2 && <text x={13} y={41} className="db-title" fill={main ? "#fff" : undefined}>{l2}</text>}
                  <text x={13} y={l2 ? 59 : 51} className="db-name" fill={main ? "#fff" : undefined}>{x.name}</text>
                  <title>{x.title}</title></>; })()}
                {x.state && <g transform={`translate(${b.w - 10},-9)`}>
                  <rect x={-64} width={64} height={18} rx={9} fill={STATE[x.state]} />
                  <text x={-32} y={13} textAnchor="middle" className="db-mode">{x.state}</text>
                </g>}
                {mode && <g transform={`translate(${b.w - 10},-9)`}>
                  <rect x={mode === "RW" ? -98 : -62} width={mode === "RW" ? 98 : 62} height={18} rx={9} fill={mode === "R" ? "#2b7fd4" : "#ca3500"} />
                  <text x={mode === "RW" ? -49 : -31} y={13} textAnchor="middle" className="db-mode">{mode === "RW" ? "lee y escribe" : mode === "R" ? "lee" : "escribe"}</text>
                </g>}
              </g>
            );
          })}
          {focus && [...focus.notes].map(([name, note]) => {
            const b = boxes.get(name)!;
            return (
              <foreignObject key={name} x={b.x - 8} y={b.y + b.h + 3} width={b.w + 16} height={94} pointerEvents="none">
                <div className={`db-note ${focus.rejected?.has(name) ? "no" : ""}`}>{note}</div>
              </foreignObject>
            );
          })}
        </g>
      </svg>

      {tip && <div className="tooltip" style={{ left: Math.min(tip.x + 14, window.innerWidth - 320), top: tip.y + 14 }}>
        <div className="tooltip-title">{linkNote(db, tip.id)}</div>
        <div className="tooltip-body"><code>{tip.id.replace(">", " → ")}</code></div>
      </div>}
      <div className="zoom-controls" style={{ right: PANEL + 16, bottom: "calc(var(--inset) + 16px)" }}>
        <button title="Acercar" onClick={() => select(svgRef.current!).transition().duration(250).call(zoomRef.current!.scaleBy, 1.4)}>+</button>
        <button title="Alejar" onClick={() => select(svgRef.current!).transition().duration(250).call(zoomRef.current!.scaleBy, 1 / 1.4)}>−</button>
        <button title="Ver el mapa completo" onClick={() => fit()}>⤢</button>
      </div>
      <DbPanel db={db} decision={decision} option={option} snap={snap} view={view} tour={tour} width={PANEL} onUpdate={onUpdate} onPick={pick} />
    </>
  );
}
