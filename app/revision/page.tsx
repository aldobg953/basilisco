"use client";
// Módulo papel (dueño: Jorge). Versión mínima funcional: subir fotos → /api/revision → guardar revisiones.
// Jorge: mejora la UI (vista previa, cámara del celular, marcar errores sobre la hoja), pero conserva agregarRevisiones().
import { useState } from "react";
import { agregarRevisiones } from "@/lib/almacen";
import { nombreDe } from "@/lib/grupo";
import type { RevisionPapel } from "@/lib/tipos";

type Resultado = Omit<RevisionPapel, "id" | "fecha">;

export default function Revision() {
  const [archivos, setArchivos] = useState<File[]>([]);
  const [procesando, setProcesando] = useState(false);
  const [resultado, setResultado] = useState<Resultado[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function revisar() {
    setProcesando(true);
    setError(null);
    try {
      const form = new FormData();
      archivos.forEach((f) => form.append("imagenes", f));
      const r = await fetch("/api/revision", { method: "POST", body: form });
      const json = await r.json();
      if (!r.ok) throw new Error(json.error);
      setResultado(json);
      agregarRevisiones(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setProcesando(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">📄 Revisar hojas en papel</h1>
        <p className="text-sm text-slate-500">Toma foto de las hojas del grupo. Sinapsis lee la letra, califica y detecta el tipo de error.</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          type="file"
          accept="image/*"
          capture="environment"
          multiple
          onChange={(e) => setArchivos(Array.from(e.target.files ?? []))}
          className="text-sm"
        />
        <button
          onClick={revisar}
          disabled={!archivos.length || procesando}
          className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50"
        >
          {procesando ? "Revisando…" : `Revisar ${archivos.length || ""} hoja(s)`}
        </button>
      </div>

      {error && <p className="rounded-lg bg-rose-100 p-3 text-sm text-rose-800">{error}</p>}

      {resultado && (
        <div className="grid gap-4 md:grid-cols-2">
          {resultado.map((r, i) => (
            <article key={i} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex justify-between">
                <h2 className="font-semibold">{nombreDe(r.alumnoId)}</h2>
                <span className="text-sm font-semibold">
                  {r.aciertos}/{r.total}
                </span>
              </div>
              <p className="text-xs text-slate-500">{r.tema}</p>
              <ul className="mt-2 list-disc pl-5 text-sm">
                {r.errores.map((e, j) => (
                  <li key={j}>
                    <b>{e.tipo}:</b> {e.descripcion}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
