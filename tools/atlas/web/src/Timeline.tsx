import { useEffect, useRef } from "react";
import { fmtDate, type AtlasIndex, type IndexEntry, pl } from "./data";

interface Props {
  index: AtlasIndex;
  current: string;
  compare: string | null;
  expanded: boolean;
  panelWidth: number;
  onPick: (id: string) => void;
  onCompare: (id: string | null) => void;
  onExpand: () => void;
}

export function Timeline(p: Props) {
  const snaps = p.index.snapshots;
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    track.current?.querySelector(".tl-item.cur")?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [p.current, p.expanded]);
  if (!snaps.length) return null;
  const changes = (e: IndexEntry) => {
    const d = e.diff_from_previous;
    if (!d) return 0;
    const n = (x?: { added: string[]; removed: string[] }) => (x ? x.added.length + x.removed.length : 0);
    return d.capabilities.added.length + d.capabilities.removed.length + d.capabilities.status_changed.length + d.relationships.added.length + d.relationships.removed.length +
      n(d.endpoints) + n(d.tables) + n(d.pages) + n(d.plan) + (d.plan?.state_changed.length ?? 0) + n(d.problems) + (d.problems?.state_changed.length ?? 0);
  };
  const max = Math.max(1, ...snaps.map(changes));
  return (
    <div className={`timeline ${p.expanded ? "expanded" : ""}`} style={{ right: p.panelWidth }} onClick={(e) => e.stopPropagation()}>
      <div className="tl-head">
        <button className="tl-title" onClick={p.onExpand} title="Línea del tiempo: cada punto es una versión del análisis, hecha sobre una revisión del repositorio">
          Evolución <span className="muted">· {snaps.length} {snaps.length === 1 ? "versión" : "versiones"}</span>
        </button>
        {p.expanded && (
          <span className="tl-help muted small">
            Clic: ver esa revisión · <b>Comparar</b>: fija una base y el mapa marca lo que cambió
            {p.compare && <button className="link small" onClick={() => p.onCompare(null)}> · quitar comparación</button>}
          </span>
        )}
      </div>
      <div className="tl-track" ref={track}>
        {snaps.map((e) => {
          const n = changes(e);
          const cur = e.id === p.current;
          const base = e.id === p.compare;
          const caps = e.status_counts;
          return (
            <div key={e.id} className={`tl-item ${cur ? "cur" : ""} ${base ? "base" : ""} ${e.integrated ? "" : "prov"}`}>
              <button className="tl-dot-btn" onClick={() => p.onPick(e.id)} title={`${e.short || "sin commit"} · ${e.subject}\n${fmtDate(e.date)}${e.integrated ? "" : "\nprovisional: no integrado"}`}>
                <span className="tl-bar" style={{ height: 4 + (n / max) * 22 }} />
                <span className="tl-dot" />
              </button>
              {p.expanded && (
                <div className="tl-label">
                  <code>{e.short || "sin commit"}</code>
                  <span className="tl-subject">{e.label ?? e.subject}</span>
                  <span className="tl-stats muted">
                    {pl((caps.implemented ?? 0) + (caps.verified ?? 0), "capacidad implementada", "capacidades implementadas")} · {pl(e.totals.endpoints, "endpoint", "endpoints")}
                    {n > 0 && <b className="chg"> · {pl(n, "cambio", "cambios")}</b>}
                  </span>
                  {!cur && (
                    <button className={`link small ${base ? "active" : ""}`} onClick={() => p.onCompare(base ? null : e.id)}>{base ? "base ✓" : "comparar"}</button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
