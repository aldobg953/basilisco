// The data lens for what is not a table: browser keys, Zod contracts and environment variable names.

import { useEffect, useRef } from "react";
import { evidenceUrl, type Snapshot, pl } from "./data";
import type { Selection } from "./state";

export type DataTab = "tables" | "keys" | "contracts" | "env";
export const DATA_TABS: { id: DataTab; label: string }[] = [
  { id: "tables", label: "Tablas" },
  { id: "keys", label: "Claves del navegador" },
  { id: "contracts", label: "Contratos" },
  { id: "env", label: "Variables" },
];

interface Props {
  snap: Snapshot;
  tab: Exclude<DataTab, "tables">;
  sel: Selection | null;
  onSelect: (s: Selection | null) => void;
}

function Where({ snap, file, line }: { snap: Snapshot; file: string; line: number }) {
  const url = evidenceUrl(snap.meta, { file, line });
  const code = <code>{file}:{line}</code>;
  return url ? <a href={url} target="_blank" rel="noreferrer">{code}</a> : code;
}

export function ContractsView({ snap, tab, sel, onSelect }: Props) {
  const st = snap.structure;
  const pages = (st.pages ?? []).filter((p) => p.kind === "page");
  const selRef = useRef<HTMLDetailsElement>(null);
  useEffect(() => selRef.current?.scrollIntoView({ block: "center" }), [sel?.id, tab]);
  const open = (type: "storage" | "schema" | "env", id: string) => sel?.type === type && sel.id === id;
  const props = (type: "storage" | "schema" | "env", id: string) => ({
    open: open(type, id) || undefined,
    ref: open(type, id) ? selRef : undefined,
    onToggle: (e: React.SyntheticEvent<HTMLDetailsElement>) => { if (e.currentTarget.open && !open(type, id)) onSelect({ type, id }); },
  });

  return (
    <div className="pages-view contracts">
      {tab === "keys" && (
        <>
          <header className="ph"><div className="eyebrow">Datos · navegador</div><h1>Claves del navegador</h1></header>
          <p className="muted">Lo que la aplicación guarda en el navegador de cada persona, sin pasar por una base de datos.</p>
          {!(st.storage ?? []).length && <p className="muted">El código no usa almacenamiento del navegador, o el lector no encontró ninguna clave.</p>}
          {(st.storage ?? []).map((s) => {
            const by = pages.filter((p) => p.storage.includes(s.key));
            return (
              <details key={s.key} className="page-item" {...props("storage", s.key)}>
                <summary><code>{s.key}</code><span className="chip">{s.uses.length} {s.uses.length === 1 ? "uso" : "usos"}</span></summary>
                <p className="small">Clave del navegador. Se lee en {s.uses.filter((u) => u.mode !== "W").length} lugares y se escribe en {s.uses.filter((u) => u.mode !== "R").length}.</p>
                {by.length > 0 && <p className="small">La usan las pantallas: {by.map((p) => <code key={p.route}>{p.route}</code>)}</p>}
                <ul className="page-trace">{s.uses.map((u) => <li key={`${u.file}:${u.line}`}><b>{u.mode === "R" ? "Lee" : u.mode === "W" ? "Escribe" : "Lee y escribe"}</b> <Where snap={snap} file={u.file} line={u.line} /></li>)}</ul>
              </details>
            );
          })}
        </>
      )}
      {tab === "contracts" && (
        <>
          <header className="ph"><div className="eyebrow">Datos · contratos</div><h1>Contratos de datos</h1></header>
          <p className="muted">Formas que el código exige a los datos que recibe o produce (esquemas Zod).</p>
          {!(st.schemas ?? []).length && <p className="muted">El código no declara esquemas Zod, o el lector no encontró ninguno.</p>}
          {(st.schemas ?? []).map((s) => (
            <details key={s.name} className="page-item" {...props("schema", s.name)}>
              <summary><code>{s.name}</code><span className="chip">{pl(s.fields.length, "campo", "campos")}</span><span className="chip">{s.used_by.length} {s.used_by.length === 1 ? "uso" : "usos"}</span></summary>
              <p className="small">Se define en <Where snap={snap} file={s.file} line={s.line} />.</p>
              <table className="mini"><thead><tr><th>Campo</th><th>Tipo</th></tr></thead><tbody>{s.fields.map((f) => <tr key={f.name}><td><code>{f.name}</code></td><td>{f.type}</td></tr>)}</tbody></table>
              {s.used_by.length > 0 ? <p className="small">Lo usan: {s.used_by.map((u) => <code key={u}>{u}</code>)}</p> : <p className="small muted">Nada lo usa todavía.</p>}
            </details>
          ))}
        </>
      )}
      {tab === "env" && (
        <>
          <header className="ph"><div className="eyebrow">Datos · entorno</div><h1>Variables de entorno</h1></header>
          <p className="muted">Solo se muestra el nombre de cada variable; nunca su valor.</p>
          {!(st.env ?? []).length && <p className="muted">El código no lee variables de entorno, o el lector no encontró ninguna.</p>}
          {(st.env ?? []).map((v) => (
            <details key={v.name} className="page-item" {...props("env", v.name)}>
              <summary><code>{v.name}</code><span className={`chip ${v.documented ? "ok" : "warn"}`}>{v.documented ? "Documentada" : "Sin documentar"}</span><span className="chip">{v.uses.length} {v.uses.length === 1 ? "uso" : "usos"}</span></summary>
              <ul className="page-trace">{v.uses.map((u) => <li key={`${u.file}:${u.line}`}><Where snap={snap} file={u.file} line={u.line} /></li>)}</ul>
            </details>
          ))}
        </>
      )}
    </div>
  );
}
