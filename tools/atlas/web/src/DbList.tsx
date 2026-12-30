// The data lens on phones: the same tables as the card map, as a list grouped by zone.

import { useEffect, useRef } from "react";
import type { Snapshot } from "./data";
import type { Selection } from "./state";

interface Props {
  snap: Snapshot;
  sel: Selection | null;
  onSelect: (s: Selection | null) => void;
}

export function DbList({ snap, sel, onSelect }: Props) {
  const db = snap.database;
  const open = useRef<HTMLDetailsElement>(null);
  useEffect(() => open.current?.scrollIntoView({ block: "center" }), [sel?.id]);
  if (!db?.tables.length) return <div className="pages-view contracts"><p className="muted">Esta revisión no incluye tablas: no hay esquema declarado en <code>atlas.toml</code> o el lector no encontró ninguna.</p></div>;
  const zoneIds = new Set(db.zones.map((z) => z.id));
  const groups = [...db.zones, ...(db.tables.some((t) => !zoneIds.has(t.zone)) ? [{ id: "", title: "Sin zona", summary: "Tablas que ninguna zona reclama.", color: "" }] : [])];
  return (
    <div className="pages-view contracts">
      <header className="ph"><div className="eyebrow">Datos · tablas</div><h1>Tablas por zona</h1></header>
      {groups.map((z) => {
        const tables = db.tables.filter((t) => (zoneIds.has(t.zone) ? t.zone : "") === z.id);
        if (!tables.length) return null;
        return (
          <section className="section" key={z.id}>
            <h3>{z.title} · {tables.length}</h3>
            <p className="muted small">{z.summary}</p>
            {tables.map((t) => {
              const links = db.links.filter((l) => l.from === t.name || l.to === t.name);
              const isSel = sel?.type === "table" && sel.id === t.name;
              return (
                <details key={t.name} className="page-item" open={isSel || undefined} ref={isSel ? open : undefined} onToggle={(e) => { if (e.currentTarget.open && !isSel) onSelect({ type: "table", id: t.name }); }}>
                  <summary><b>{t.title || t.name}</b><code>{t.name}</code>{t.kind === "view" && <span className="chip">Vista</span>}</summary>
                  <p className="small">{t.purpose || "Sin descripción declarada."}</p>
                  <p className="small muted">Columnas: {t.columns.map((c) => `${c.name} (${c.type})`).join(", ")}</p>
                  {links.length > 0 && (
                    <ul className="page-trace">
                      {links.map((l) => (
                        <li key={l.id}>{l.from === t.name ? `Apunta a ${l.to}` : `La referencia ${l.from}`}{l.columns?.length ? ` por ${l.columns.join(", ")}` : ""}{l.meaning ? `: ${l.meaning}` : ""}</li>
                      ))}
                    </ul>
                  )}
                </details>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}
