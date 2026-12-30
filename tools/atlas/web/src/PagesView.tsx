import { useMemo, useState } from "react";
import { pl } from "./data";
import type { Snapshot } from "./data";
import { endpointKey, LAYER_LABEL } from "./system";

const GROUPS = [
  { kinds: ["page"], title: "Pantallas", note: "Cada una es una dirección que alguien puede abrir." },
  { kinds: ["layout", "not-found", "loading", "error"], title: "Marcos y estados", note: "Piezas compartidas: no se cuentan como pantallas." },
];

export function PagesView({ snap, onOpenEndpoint, onOpenPage }: { snap: Snapshot; onOpenEndpoint: (id: string) => void; onOpenPage: (route: string) => void }) {
  const [query, setQuery] = useState("");
  const pages = snap.structure.pages ?? [];
  const endpoints = useMemo(() => new Map(snap.structure.endpoints.map((e) => [endpointKey(e), e])), [snap]);
  // A plain name for each page: the capability that cites it, else the domain that owns its file.
  const names = useMemo(() => {
    const m = new Map<string, string>();
    for (const c of snap.knowledge.capabilities) for (const e of c.evidence) if (e.ref.startsWith("page:") && !m.has(e.ref.slice(5))) m.set(e.ref.slice(5), c.name);
    for (const p of pages) {
      if (m.has(p.route)) continue;
      const mod = p.file.replace(/\.(tsx|ts|jsx|js)$/, "");
      const d = snap.knowledge.domains.find((x) => x.structure.modules.some((y) => y.module === mod));
      if (d) m.set(p.route, d.name);
    }
    return m;
  }, [snap, pages]);
  const q = query.trim().toLowerCase();
  const shown = pages.filter((p) => p.route.toLowerCase().includes(q) || p.file.toLowerCase().includes(q));

  return (
    <div className="pages-view">
      <header className="ph">
        <div className="eyebrow">Perspectiva · Páginas</div>
        <h1>Qué llama cada pantalla</h1>
      </header>
      {!pages.length ? (
        <p className="muted">Esta revisión no encontró pantallas en el código. Revisa <code>pages</code> en <code>tools/atlas/atlas.toml</code>.</p>
      ) : (
        <>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filtrar por ruta o archivo" aria-label="Filtrar por ruta o archivo" />
          {!shown.length && <p className="muted">Ninguna pantalla coincide con «{query}».</p>}
          {GROUPS.map((g) => {
            const items = shown.filter((p) => g.kinds.includes(p.kind));
            if (!items.length) return null;
            return (
              <section className="section" key={g.title}>
                <h3>{g.title} · {items.length}</h3>
                <p className="muted small">{g.note}</p>
                {items.map((p) => (
                  <details key={`${p.route}|${p.file}`} className="page-item">
                    <summary>
                      {names.get(p.route) && <b>{names.get(p.route)}</b>}<code>{p.route}</code>
                      {p.calls.length > 0 ? <span className="chip">{pl(p.calls.length, "llamada", "llamadas")}</span> : p.kind === "page" && <span className="chip">No llama al servidor</span>}
                      <span className="chip">{p.client ? "Corre en el navegador" : "Corre en el servidor"}</span>
                      <small className="muted">{p.file}</small>
                    </summary>
                    {p.layout && <p className="small muted">Marco: <code>{p.layout}</code></p>}
                    {p.storage.length > 0 && <p className="small">Guarda en el navegador: {p.storage.map((s) => <code key={s}>{s}</code>)}</p>}
                    {p.components.length > 0 && <p className="small">Usa {pl(p.components.length, "componente", "componentes")}: {[...new Set(p.components.map((c) => c.split(":").pop() ?? c))].slice(0, 8).join(", ")}{p.components.length > 8 ? "…" : ""}</p>}
                    {p.kind === "page" && <button className="chip-btn" onClick={() => onOpenPage(p.route)}>Ver la navegación en Sistema</button>}
                    
                    {p.calls.map((c) => {
                      const key = `${c.method} ${c.path}`;
                      const ep = endpoints.get(key);
                      return (
                        <div key={key} className="page-call">
                          <div><b><code>{c.method}</code> <code>{c.path}</code></b> <small className="muted">{c.file}:{c.line}</small></div>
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
                              <button className="chip-btn" onClick={() => onOpenEndpoint(key)}>Ver el recorrido en Sistema</button>
                            </>
                          ) : <small className="muted">no se encontró ese endpoint en el código</small>}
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
