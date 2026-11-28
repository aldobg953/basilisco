"use client";
// Módulo papel: fotos de las hojas → /api/revision → el maestro confirma → agregarRevisiones().
// Las fotos se reducen en el navegador (lado largo 2,576 px, JPEG 0.8) y se mandan en lotes de 3
// para no pasar los límites de la API ni de Vercel (docs/investigacion/04 §4).
import { Boton, Icono, Insignia, Progreso, Skeleton, Cargando, cx } from "@/components/ui";
import { useEffect, useMemo, useState, type DragEvent } from "react";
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
  const leyendo = !!progreso && progreso.startsWith("Leyendo");
  const [arrastrando, setArrastrando] = useState(false);

  function soltar(e: DragEvent) {
    e.preventDefault();
    setArrastrando(false);
    const lista = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith("image/"));
    if (lista.length) elegir(lista);
  }

  function usarEjemplo() {
    setError(null);
    setGuardado(false);
    setResultado(HOJAS_EJEMPLO);
  }

  const selectorFotos = (texto: string, variante: "primario" | "secundario") => (
    <label
      className={cx(
        "inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-boton px-4 text-chico font-medium tracking-[-0.01em] whitespace-nowrap [&_.icono]:text-[18px]",
        variante === "primario"
          ? "boton-plastico"
          : "bg-hueso-50 text-rey-950 ring-1 ring-hueso-300 ring-inset hover:bg-white hover:ring-hueso-400",
        progreso && "pointer-events-none opacity-45",
      )}
    >
      <Icono nombre={variante === "primario" ? "photo_camera" : "add_photo_alternate"} />
      {texto}
      <input
        type="file"
        accept="image/*"
        capture="environment"
        multiple
        onChange={(e) => elegir(Array.from(e.target.files ?? []))}
        className="sr-only"
      />
    </label>
  );

  return (
    <div className="mx-auto max-w-4xl space-y-10 pb-16">
      <header className="max-w-2xl space-y-3">
        <h1 className="text-h2 font-light text-rey-950">Revisar hojas en papel</h1>
        <p className="text-cuerpo text-granito-600">
          Toma foto de las hojas del grupo. Sinapsis lee la letra, cuenta aciertos y propone una hipótesis del tipo de
          error. Tú confirmas antes de guardar.
        </p>
      </header>

      {!resultado && !leyendo && archivos.length === 0 && (
        <section className="space-y-10">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setArrastrando(true);
            }}
            onDragLeave={() => setArrastrando(false)}
            onDrop={soltar}
            className={cx(
              "flex flex-col items-center gap-5 rounded-tarjeta border border-dashed px-6 py-16 text-center transition-colors duration-[160ms]",
              arrastrando ? "border-rey-400 bg-rey-50" : "border-hueso-400 bg-hueso-50",
            )}
          >
            <span className="grid size-16 place-items-center rounded-full bg-white text-rey-600 ring-1 ring-hueso-300">
              <Icono nombre="document_scanner" tamano={32} />
            </span>
            <div className="space-y-1.5">
              <p className="text-xl tracking-[-0.02em] text-rey-950">Toma foto de las hojas o arrástralas aquí</p>
              <p className="text-chico text-granito-600">Una foto por hoja. Se reducen en tu equipo antes de enviarse.</p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {selectorFotos("Tomar o elegir fotos", "primario")}
              <Boton variante="fantasma" onClick={usarEjemplo} disabled={!!progreso}>
                Usar hojas de ejemplo
              </Boton>
            </div>
            {progreso && <p className="text-chico text-granito-600">{progreso}</p>}
          </div>

          <div>
            <h2 className="mb-4 text-chico font-medium text-rey-950">Así funciona</h2>
            <ol className="grid gap-6 sm:grid-cols-3">
              {[
                { icono: "photo_camera", titulo: "Fotografía las hojas", texto: "Con el teléfono o desde tu computadora." },
                { icono: "fact_check", titulo: "Sinapsis las lee", texto: "Cuenta aciertos y propone el tipo de error." },
                { icono: "verified", titulo: "Tú confirmas", texto: "Corriges lo que haga falta y se guarda en el panel." },
              ].map((p) => (
                <li key={p.titulo} className="flex gap-3">
                  <Icono nombre={p.icono} tamano={22} className="mt-0.5 shrink-0 text-rey-600" />
                  <div>
                    <p className="text-chico font-medium text-rey-950">{p.titulo}</p>
                    <p className="text-[0.8125rem] text-granito-600">{p.texto}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {archivos.length > 0 && !resultado && !leyendo && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-h3 font-semibold text-rey-950">
                <span className="tabular">{archivos.length}</span> {archivos.length === 1 ? "hoja lista" : "hojas listas"}
              </h2>
              <p className="tabular text-[0.8125rem] text-granito-600">
                {kb(peso)} en total, se mandan de {LOTE} en {LOTE}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {selectorFotos("Cambiar fotos", "secundario")}
              <Boton onClick={revisar} disabled={!!progreso} icono={<Icono nombre="document_scanner" />}>
                {archivos.length === 1 ? "Revisar 1 hoja" : `Revisar ${archivos.length} hojas`}
              </Boton>
            </div>
          </div>
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5 md:grid-cols-6">
            {vistas.map((u, i) => (
              <li key={u} className="group relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={u}
                  alt={`Hoja ${i + 1}`}
                  className="aspect-[3/4] w-full rounded-xl bg-hueso-50 object-cover ring-1 ring-hueso-300"
                />
                <span className="tabular absolute bottom-1.5 left-1.5 rounded-full bg-white/90 px-2 py-0.5 text-[0.6875rem] font-medium text-rey-950">
                  {i + 1}
                </span>
                <button
                  type="button"
                  onClick={() => setArchivos((fs) => fs.filter((_, j) => j !== i))}
                  aria-label={`Quitar hoja ${i + 1}`}
                  className="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-full bg-white/95 text-granito-700 shadow-[0_1px_2px_rgb(0_0_0/0.10)] hover:text-rey-950"
                >
                  <Icono nombre="close" tamano={16} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {leyendo && (
        <Cargando texto={progreso ?? "Leyendo hojas"} className="space-y-4">
          <p className="flex items-center gap-2 text-chico text-granito-600">
            <Icono nombre="progress_activity" className="animate-spin text-rey-600 motion-reduce:animate-none" />
            {progreso}
          </p>
          <div className="space-y-3">
            {Array.from({ length: Math.min(archivos.length || 3, 4) }, (_, i) => (
              <div key={i} className="flex gap-5 rounded-tarjeta bg-hueso-50 p-5">
                <Skeleton className="size-14 shrink-0 rounded-xl" />
                <div className="flex-1 space-y-3">
                  <div className="flex justify-between gap-4">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-6 w-14" />
                  </div>
                  <Skeleton className="h-2.5 w-full rounded-full" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        </Cargando>
      )}

      {error && (
        <p role="alert" className="flex items-start gap-2 rounded-xl bg-ambar-50 px-4 py-3 text-chico text-ambar-800">
          <Icono nombre="error" className="mt-0.5 shrink-0" />
          {error}
        </p>
      )}

      {resultado && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-h3 font-semibold text-rey-950">
                <span className="tabular">{resultado.length}</span> {resultado.length === 1 ? "hoja revisada" : "hojas revisadas"}
              </h2>
              <p className="text-[0.8125rem] text-granito-600">Los errores son hipótesis: revísalos antes de guardar.</p>
            </div>
            <Boton variante="fantasma" tamano="chico" icono={<Icono nombre="restart_alt" />} onClick={() => { setResultado(null); setArchivos([]); setGuardado(false); setError(null); }}>
              Empezar de nuevo
            </Boton>
          </div>

          <ul className="space-y-3">
            {resultado.map((r, i) => {
              const conocido = ALUMNOS.some((a) => a.id === r.alumnoId);
              return (
                <li key={i} className={cx("flex gap-5 rounded-tarjeta bg-hueso-50 p-5", !conocido && "ring-1 ring-ambar-100 ring-inset")}>
                  {conocido ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={`/misiones/${r.alumnoId}.jpg`} alt="" className="size-14 shrink-0 rounded-xl object-cover ring-1 ring-hueso-300" />
                  ) : (
                    <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-white text-granito-500 ring-1 ring-hueso-300">
                      <Icono nombre="person_search" tamano={26} />
                    </span>
                  )}
                  <div className="min-w-0 flex-1 space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        {conocido ? (
                          <h3 className="text-[0.9375rem] font-semibold tracking-[-0.015em] text-rey-950">{nombreDe(r.alumnoId)}</h3>
                        ) : (
                          <select
                            value=""
                            onChange={(e) => asignar(i, e.target.value)}
                            aria-label="Elegir alumno de esta hoja"
                            className="h-8 rounded-full bg-white px-3 text-[0.8125rem] font-medium text-rey-950 ring-1 ring-hueso-300 ring-inset hover:ring-hueso-400"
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
                        <p className="mt-0.5 truncate text-[0.8125rem] text-granito-600">{r.tema}</p>
                      </div>
                      <p className="tabular shrink-0 text-[1.75rem] leading-none font-light tracking-[-0.03em] text-rey-950">
                        {r.aciertos}
                        <span className="text-granito-400">/{r.total}</span>
                      </p>
                    </div>
                    <Progreso
                      valor={r.aciertos}
                      max={r.total || 1}
                      etiqueta="Aciertos"
                      tono={r.total && r.aciertos / r.total < 0.6 ? "rezago" : "rey"}
                      marcador={false}
                    />
                    {r.errores.length > 0 ? (
                      <ul className="divide-y divide-hueso-300 border-t border-hueso-300">
                        {r.errores.map((e, j) => (
                          <li key={j} className="flex items-start gap-3 py-2.5 text-chico text-rey-950">
                            <Insignia tono="neutro" className="shrink-0">{e.tipo}</Insignia>
                            <span className="pt-0.5">{e.descripcion}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="flex items-center gap-1.5 text-chico text-lago-700">
                        <Icono nombre="check" />
                        Sin errores detectados.
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="flex flex-wrap items-center gap-3 border-t border-hueso-300 pt-6">
            {guardado ? (
              <>
                <p className="inline-flex h-10 items-center gap-2 rounded-full bg-lago-50 px-4 text-chico font-medium text-lago-700">
                  <Icono nombre="check" />
                  Guardado en el panel
                </p>
                <Boton variante="secundario" href="/">Ver el panel</Boton>
              </>
            ) : sinNombre > 0 ? (
              <p className="inline-flex h-10 items-center gap-2 text-chico text-ambar-800">
                <Icono nombre="person_search" />
                {sinNombre === 1
                  ? "Elige de quién es la hoja sin nombre para poder guardar."
                  : `Elige de quién son las ${sinNombre} hojas sin nombre para poder guardar.`}
              </p>
            ) : (
              <Boton onClick={guardar} icono={<Icono nombre="check" />}>
                Confirmar y guardar en el panel
              </Boton>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
