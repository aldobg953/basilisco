import { useMemo, useState } from "react";
import type { Snapshot } from "./data";
import { endpointKey, LAYER_LABEL } from "./system";

const GROUPS = [
  { kind: "page", title: "Páginas" },
  { kind: "route", title: "Rutas de servidor" },
];

export function PagesView({ snap, onOpenEndpoint }: { snap: Snapshot; onOpenEndpoint: (id: string) => void }) {
  const [query, setQuery] = useState("");
  const pages = snap.structure.pages ?? [];
  const endpoints = useMemo(() => new Map(snap.structure.endpoints.map((e) => [endpointKey(e), e])), [snap]);
  const q = query.trim().toLowerCase();
  const shown = pages.filter((p) => p.route.toLowerCase().includes(q));

  return (
    <div className="pages-view">
      <header className="ph">
        <div className="eyebrow">Perspectiva · Páginas</div>
        <h1>Qué llama cada página</h1>
      </header>
      {!pages.length ? (
        <p className="muted">Esta revisión no incluye páginas (snapshot anterior al esquema 4).</p>
      ) : (
        <>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filtrar por ruta" aria-label="Filtrar por ruta" />
          {GROUPS.map((g) => {
            const items = shown.filter((p) => p.kind === g.kind);
            if (!items.length) return null;
            return (
              <section className="section" key={g.kind}>
                <h3>{g.title} · {items.length}</h3>
                {items.map((p) => (
                  <details key={`${p.route}|${p.file}`} className="page-item">
                    <summary>
                      <code>{p.route}</code>
                      <span className="chip">{p.calls.length} endpoints</span>
                      <small className="muted">{p.file}</small>
                    </summary>
                    {p.calls.map((c) => {
                      const key = `${c.method} ${c.path}`;
                      const ep = endpoints.get(key);
                      return (
                        <div key={key} className="page-call">
                          <div><b><code>{c.method}</code> <code>{c.path}</code></b></div>
                          {ep ? (
                            <>
                              {ep.summary && <small className="muted">{ep.summary}</small>}
                              <ul className="page-trace">
                                {(ep.trace?.nodes ?? []).map((n, i) => (
                                  <li key={i} style={{ paddingLeft: n.depth * 12 }}>
                                    {LAYER_LABEL[n.layer] ?? n.layer} · {n.qual} <small className="muted">{n.file}:{n.line}</small>
                                    {n.tables.length > 0 && <> → tablas: {n.tables.join(", ")}</>}
                                  </li>
                                ))}
                              </ul>
                              <button className="chip-btn" onClick={() => onOpenEndpoint(key)}>Ver en Sistema</button>
                            </>
                          ) : <small className="muted">no encontrado en el backend</small>}
                        </div>
                      );
                    })}
                  </details>
                ))}
              </section>
            );
          })}
        </>
      )}
    </div>
  );
}
