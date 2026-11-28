"use client";
// Módulo papel: fotos de las hojas → /api/revision → el maestro confirma → agregarRevisiones().
// Las fotos se reducen en el navegador (lado largo 2,576 px, JPEG 0.8) y se mandan en lotes de 3
// para no pasar los límites de la API ni de Vercel (docs/investigacion/04 §4).
import { Icono } from "@/components/ui/Icono";
import { useEffect, useMemo, useState } from "react";
import { agregarRevisiones } from "@/lib/almacen";
import { ALUMNOS, nombreDe } from "@/lib/grupo";
import type { RevisionPapel } from "@/lib/tipos";

type Resultado = Omit<RevisionPapel, "id" | "fecha">;

const LADO_MAX = 2576;
const LOTE = 3;

async function reducir(archivo: File): Promise<File> {
  if (!archivo.type.startsWith("image/")) return archivo;
  try {
    const bitmap = await createImageBitmap(archivo);
    const escala = Math.min(1, LADO_MAX / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * escala);
    canvas.height = Math.round(bitmap.height * escala);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/jpeg", 0.8));
    if (!blob || blob.size >= archivo.size) return archivo;
    return new File([blob], archivo.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return archivo;
  }
}

const mensajeError = (m: string) =>
  /api key|API_KEY|authentication|401/i.test(m)
    ? "Falta configurar la llave de Claude (ANTHROPIC_API_KEY en .env.local)."
    : /413|too large|payload/i.test(m)
      ? "Las fotos pesan demasiado. Manda menos hojas a la vez."
      : m;

// Plan B sin llave de modelo: hojas ficticias del mismo grupo (lib/grupo.ts). Pasan por la misma confirmación
// del maestro. Mateo trae dos hojas buenas y Camila una con errores, como en el guion del demo.
const HOJAS_EJEMPLO: Resultado[] = [
  { alumnoId: "mateo", tema: "Fracciones: medios, cuartos y octavos", aciertos: 9, total: 10, errores: [{ tipo: "Comparación", descripcion: "En un ejercicio dijo que 3/8 es mayor que 3/4." }] },
  { alumnoId: "mateo", tema: "Fracciones: medios, cuartos y octavos", aciertos: 10, total: 10, errores: [] },
  { alumnoId: "camila", tema: "Fracciones: medios, cuartos y octavos", aciertos: 4, total: 10, errores: [{ tipo: "Lectura", descripcion: "Invierte numerador y denominador (escribe 4/1 por 1/4)." }, { tipo: "Comparación", descripcion: "Elige la fracción con el número más grande abajo." }] },
];

const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`);

export default function Revision() {
  const [archivos, setArchivos] = useState<File[]>([]);
  const [progreso, setProgreso] = useState<string | null>(null);
  const [resultado, setResultado] = useState<Resultado[] | null>(null);
  const [guardado, setGuardado] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const vistas = useMemo(() => archivos.map((f) => URL.createObjectURL(f)), [archivos]);
  useEffect(() => () => vistas.forEach((u) => URL.revokeObjectURL(u)), [vistas]);

  async function elegir(lista: File[]) {
    setResultado(null);
    setGuardado(false);
    setError(null);
    setProgreso("Preparando fotos…");
    setArchivos(await Promise.all(lista.map(reducir)));
    setProgreso(null);
  }

  async function revisar() {
    setError(null);
    setGuardado(false);
    const todos: Resultado[] = [];
    try {
      for (let i = 0; i < archivos.length; i += LOTE) {
        const lote = archivos.slice(i, i + LOTE);
        setProgreso(`Leyendo hojas ${i + 1}–${i + lote.length} de ${archivos.length}…`);
        const form = new FormData();
        lote.forEach((f) => form.append("imagenes", f));
        const r = await fetch("/api/revision", { method: "POST", body: form });
        const json = await r.json().catch(() => ({ error: `Error ${r.status}` }));
        if (!r.ok) throw new Error(json.error ?? `Error ${r.status}`);
        todos.push(...json);
      }
      setResultado(todos);
    } catch (e) {
      setError(mensajeError(e instanceof Error ? e.message : String(e)));
      if (todos.length) setResultado(todos);
    } finally {
      setProgreso(null);
    }
  }

  function asignar(i: number, alumnoId: string) {
    setResultado((rs) => rs && rs.map((r, j) => (j === i ? { ...r, alumnoId } : r)));
  }

  function guardar() {
    if (!resultado) return;
    agregarRevisiones(resultado);
    setGuardado(true);
  }

  const sinNombre = resultado?.filter((r) => !ALUMNOS.some((a) => a.id === r.alumnoId)).length ?? 0;
  const peso = archivos.reduce((n, f) => n + f.size, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold"><Icono nombre="document_scanner" /> Revisar hojas en papel</h1>
        <p className="text-sm text-slate-500">
          Toma foto de las hojas del grupo. Sinapsis lee la letra, cuenta aciertos y propone una <b>hipótesis</b> del tipo de
          error. Tú confirmas antes de guardar.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-50">
          <Icono nombre="photo_camera" /> Tomar o elegir fotos
          <input
            type="file"
            accept="image/*"
            capture="environment"
            multiple
            onChange={(e) => elegir(Array.from(e.target.files ?? []))}
            className="hidden"
          />
        </label>
        <button
          onClick={revisar}
          disabled={!archivos.length || !!progreso}
          className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50"
        >
          {progreso ?? `Revisar ${archivos.length || ""} hoja(s)`}
        </button>
        <button
          onClick={() => {
            setError(null);
            setGuardado(false);
            setResultado(HOJAS_EJEMPLO);
          }}
          disabled={!!progreso}
          className="text-sm text-slate-500 underline hover:text-slate-800 disabled:opacity-50"
        >
          Usar hojas de ejemplo (sin cámara)
        </button>
        {archivos.length > 0 && (
          <span className="text-xs text-slate-500">
            {archivos.length} foto(s) · {kb(peso)} · se mandan de {LOTE} en {LOTE}
          </span>
        )}
      </div>

      {vistas.length > 0 && !resultado && (
        <div className="flex flex-wrap gap-2">
          {vistas.map((u, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={u} src={u} alt={`Hoja ${i + 1}`} className="h-28 w-20 rounded border border-slate-200 object-cover" />
          ))}
        </div>
      )}

      {error && <p className="rounded-lg bg-rose-100 p-3 text-sm text-rose-800">{error}</p>}

      {resultado && (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {resultado.map((r, i) => {
              const conocido = ALUMNOS.some((a) => a.id === r.alumnoId);
              return (
                <article key={i} className={`rounded-xl border bg-white p-4 ${conocido ? "border-slate-200" : "border-amber-400"}`}>
                  <div className="flex items-center justify-between gap-2">
                    {conocido ? (
                      <h2 className="font-semibold">{nombreDe(r.alumnoId)}</h2>
                    ) : (
                      <select
                        value=""
                        onChange={(e) => asignar(i, e.target.value)}
                        className="rounded border border-amber-400 bg-amber-50 px-2 py-1 text-sm"
                      >
                        <option value="" disabled>
                          No se leyó el nombre: ¿de quién es?
                        </option>
                        {ALUMNOS.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.nombre}
                          </option>
                        ))}
                      </select>
                    )}
                    <span className="text-sm font-semibold">
                      {r.aciertos}/{r.total}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">{r.tema}</p>
                  {r.errores.length > 0 ? (
                    <>
                      <p className="mt-2 text-xs font-medium uppercase tracking-wide text-slate-400">Hipótesis de error (confírmala)</p>
                      <ul className="mt-1 list-disc pl-5 text-sm">
                        {r.errores.map((e, j) => (
                          <li key={j}>
                            <b>{e.tipo}:</b> {e.descripcion}
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <p className="mt-2 text-sm text-emerald-700">Sin errores detectados.</p>
                  )}
                </article>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={guardar}
              disabled={guardado || sinNombre > 0}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-50"
            >
              {guardado ? <><Icono nombre="check" /> Guardado en el panel</> : "Confirmar y guardar en el panel"}
            </button>
            {sinNombre > 0 && <span className="text-sm text-amber-700">Asigna {sinNombre} hoja(s) sin nombre antes de guardar.</span>}
          </div>
        </>
      )}
    </div>
  );
}
