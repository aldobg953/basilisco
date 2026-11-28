"use client";
// Panel del maestro: cruce voz × papel, "para mañana", misiones editables, impresión y Word para firmar.
import Link from "next/link";
import { useEffect, useState } from "react";
import { alCambiar, calcularMetricas, CUADRANTES, getRevisiones, getSesiones, reiniciarDemo, type Metricas } from "@/lib/almacen";
import { ALUMNOS, CAMPO_FORMATIVO, ESCUELA, GRUPO, MAESTRA, nombreDe, TEMA_ACTUAL } from "@/lib/grupo";
import type { Analisis, Cuadrante, RevisionPapel, SesionClase } from "@/lib/tipos";
import { alCambiarVista, esAnalisisDemo, getAnalisis, guardarAnalisis, reiniciarVista } from "./_lib/vista";

const COLORES: Record<string, string> = {
  emerald: "border-emerald-300 bg-emerald-50",
  sky: "border-sky-300 bg-sky-50",
  amber: "border-amber-300 bg-amber-50",
  rose: "border-rose-300 bg-rose-50",
};
const ORDEN: Cuadrante[] = ["callado-bien", "domina", "rezago-oculto", "parece-que-entiende"];
// Tope de la misión: muy por debajo del límite del 双减 (promedio de 60 min al día en 3.º–6.º; docs/investigacion/05 §1.4).
const MINUTOS_MISION = 15;

type Reporte = Analisis["reportes"][number];

// El cuadrante muestra cómo está el alumno AHORA: solo la evidencia de los últimos 7 días (contando desde el registro
// más reciente). Así una hoja nueva pesa lo que debe y no se diluye con semanas viejas (docs/investigacion/04 §3).
// El historial completo se usa en el diagnóstico y en el progreso por alumno.
const DIAS_VENTANA = 7;
function recientes(sesiones: SesionClase[], revisiones: RevisionPapel[]) {
  const fechas = [...sesiones, ...revisiones].map((x) => Date.parse(x.fecha)).filter((n) => !Number.isNaN(n));
  if (!fechas.length) return { sesiones, revisiones, desde: null as string | null };
  const corte = Math.max(...fechas) - DIAS_VENTANA * 24 * 3600 * 1000;
  const dentro = (x: { fecha: string }) => Date.parse(x.fecha) > corte;
  return {
    sesiones: sesiones.filter(dentro),
    revisiones: revisiones.filter(dentro),
    desde: new Date(corte).toLocaleDateString("es-MX", { day: "numeric", month: "long" }),
  };
}

// La evidencia de una misión va en papel, nunca en foto del niño (AGENTS.md, invariantes de pedagogía).
const evidenciaEnPapel = (texto: string) =>
  /foto|fotograf|video|selfie/i.test(texto) ? "Dibuja o escribe en el recuadro de esta hoja lo que hiciste." : texto;

const textoWhatsApp = (r: Reporte) =>
  `Hola. Esta es la misión de ${nombreDe(r.alumnoId)} (${GRUPO}) para esta semana: "${r.mision.titulo}". ` +
  `${r.mision.instrucciones} Toma unos ${MINUTOS_MISION} minutos. ${nombreDe(r.alumnoId)} lleva su evidencia en papel ` +
  `a clase; no hace falta que ustedes la califiquen. Gracias. ${MAESTRA}`;

export default function Panel() {
  const [sesiones, setSesiones] = useState<SesionClase[]>([]);
  const [revisiones, setRevisiones] = useState<RevisionPapel[]>([]);
  const [analisis, setAnalisis] = useState<Analisis | null>(null);
  const [analisisDemo, setAnalisisDemo] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const cargar = () => {
      setSesiones(getSesiones());
      setRevisiones(getRevisiones());
    };
    const cargarVista = () => {
      setAnalisis(getAnalisis());
      setAnalisisDemo(esAnalisisDemo());
    };
    cargar();
    cargarVista();
    const quitar = alCambiar(cargar);
    const quitarVista = alCambiarVista(cargarVista);
    return () => {
      quitar();
      quitarVista();
    };
  }, []);

  const ventana = recientes(sesiones, revisiones);
  const metricas = calcularMetricas(ventana.sesiones, ventana.revisiones);
  // Sin hojas no hay cruce posible: se muestra aparte para no levantar una falsa alarma de "rezago oculto".
  const sinDatos = metricas.filter((m) => m.desempenoPapel === null);
  const conDatos = metricas.filter((m) => m.desempenoPapel !== null);
  const dudas = ventana.sesiones.flatMap((s) => s.dudasGrupo);
  const esDemo = [...sesiones, ...revisiones].some((x) => x.id.startsWith("demo-"));

  async function analizar() {
    setCargando(true);
    setError(null);
    try {
      const r = await fetch("/api/analisis", { method: "POST", body: JSON.stringify({ sesiones, revisiones }) });
      const json = await r.json();
      if (!r.ok) throw new Error(json.error);
      guardarAnalisis(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setCargando(false);
    }
  }

  function editar(alumnoId: string, cambio: (r: Reporte) => Reporte) {
    if (!analisis) return;
    guardarAnalisis({ ...analisis, reportes: analisis.reportes.map((r) => (r.alumnoId === alumnoId ? cambio(r) : r)) });
  }

  function reiniciar() {
    reiniciarDemo();
    reiniciarVista();
  }

  async function descargarPapeleo() {
    try {
      const r = await fetch("/api/papeleo", { method: "POST", body: JSON.stringify({ analisis }) });
      if (!r.ok) throw new Error("No se pudo generar el Word.");
      const url = URL.createObjectURL(await r.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = `sinapsis-${GRUPO}-planeacion.docx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  return (
    <>
      <div className="space-y-8 print:hidden">
        <section className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">
              {MAESTRA} · Grupo {GRUPO} · {ESCUELA}
            </p>
            <h1 className="text-3xl font-bold">{TEMA_ACTUAL}</h1>
            <p className="text-sm text-slate-500">
              {CAMPO_FORMATIVO} · {sesiones.length} clase(s) escuchada(s) · {revisiones.length} hoja(s) revisada(s)
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={reiniciar} className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-600 hover:bg-white">
              Reiniciar demo
            </button>
            <button
              onClick={analizar}
              disabled={cargando}
              className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50"
            >
              {cargando ? "Analizando…" : "Generar diagnóstico y misiones"}
            </button>
          </div>
        </section>

        {esDemo && (
          <p className="rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-500">
            Grupo y datos <b>ficticios</b> para el demo. Lo que grabes o fotografíes se suma a estos datos.
          </p>
        )}

        {error && <p className="rounded-lg bg-rose-100 p-3 text-sm text-rose-800">{error}</p>}

        <section>
          <h2 className="mb-1 text-lg font-semibold">Voz × Papel</h2>
          <p className="mb-4 text-sm text-slate-500">
            Cruce de lo que cada alumno dijo en clase con lo que hizo en papel
            {ventana.desde ? ` desde el ${ventana.desde} (última semana)` : ""}. Es un espejo privado para ti, no un ranking.
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            {ORDEN.map((c) => (
              <CuadranteCard key={c} c={c} alumnos={conDatos.filter((m) => m.cuadrante === c)} />
            ))}
          </div>
          {sinDatos.length > 0 && (
            <p className="mt-3 rounded-lg border border-dashed border-slate-300 p-3 text-sm text-slate-500">
              <b>Sin hojas todavía:</b> {sinDatos.map((m) => nombreDe(m.alumnoId)).join(", ")}. Fotografía su trabajo en{" "}
              <Link href="/revision" className="underline">
                Revisión
              </Link>{" "}
              para ubicarlos.
            </p>
          )}
        </section>

        <ParaManana dudas={dudas} metricas={conDatos} />

        {analisis && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold">Misiones fuera de la pantalla</h2>
                {analisisDemo && (
                  <p className="text-xs font-medium text-amber-700">
                    Diagnóstico de ejemplo. Pulsa “Generar diagnóstico y misiones” para hacerlo con los datos de hoy.
                  </p>
                )}
                <p className="text-sm text-slate-500">
                  Borrador: revisa y edita antes de imprimir o firmar. Cada misión dura unos {MINUTOS_MISION} min y la evidencia
                  regresa en papel.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => window.print()}
                  className="rounded-lg border border-slate-900 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-white"
                >
                  🖨 Imprimir misiones
                </button>
                <button onClick={descargarPapeleo} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700">
                  📝 Planeación + reporte para firmar (Word)
                </button>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {analisis.reportes.map((r) => (
                <MisionCard key={r.alumnoId} r={r} editar={(f) => editar(r.alumnoId, f)} />
              ))}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="font-semibold">Planeación de la semana</h3>
              <p className="text-sm text-slate-500">
                {analisis.planeacion.campoFormativo} · {analisis.planeacion.aprendizajeEsperado}
              </p>
              <table className="mt-3 w-full text-left text-sm">
                <thead className="text-xs uppercase text-slate-400">
                  <tr>
                    <th className="py-1 pr-3">Día</th>
                    <th className="py-1 pr-3">Actividad</th>
                    <th className="py-1">Ajuste por el grupo</th>
                  </tr>
                </thead>
                <tbody>
                  {analisis.planeacion.sesiones.map((s, i) => (
                    <tr key={i} className="border-t border-slate-100 align-top">
                      <td className="py-2 pr-3 font-medium">{s.dia}</td>
                      <td className="py-2 pr-3">{s.actividad}</td>
                      <td className="py-2 text-slate-600">{s.ajusteGrupo}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>

      {analisis && <HojasImprimibles reportes={analisis.reportes} />}
    </>
  );
}

function CuadranteCard({ c, alumnos }: { c: Cuadrante; alumnos: Metricas[] }) {
  const info = CUADRANTES[c];
  return (
    <div className={`rounded-xl border-2 p-4 ${COLORES[info.color]}`}>
      <div className="flex items-baseline justify-between">
        <h3 className="font-semibold">{info.titulo}</h3>
        <span className="text-xs text-slate-500">{info.accion}</span>
      </div>
      <ul className="mt-3 space-y-1">
        {alumnos.length === 0 && <li className="text-sm text-slate-400">—</li>}
        {alumnos.map((m) => (
          <li key={m.alumnoId} className="flex justify-between text-sm">
            <span className="font-medium">
              <Link href={`/alumno/${m.alumnoId}`} className="hover:underline">
                {nombreDe(m.alumnoId)}
              </Link>{" "}
              <span className="text-xs font-normal text-slate-500">
                ({ALUMNOS.find((a) => a.id === m.alumnoId)?.intereses.join(", ")})
              </span>
            </span>
            <span className="text-slate-600">
              🎙 {m.intervenciones} · 📄 {m.desempenoPapel === null ? "sin hojas" : `${Math.round(m.desempenoPapel * 100)}%`}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// "Qué explicar mañana y a quién mirar": la hoja del maestro del ciclo chino (docs/investigacion/05 §1.3).
function ParaManana({ dudas, metricas }: { dudas: SesionClase["dudasGrupo"]; metricas: Metricas[] }) {
  const mirar = metricas.filter((m) => m.cuadrante === "rezago-oculto" || m.cuadrante === "parece-que-entiende");
  const retar = metricas.filter((m) => m.cuadrante === "domina");
  const animar = metricas.filter((m) => m.cuadrante === "callado-bien");
  if (!dudas.length && !mirar.length && !retar.length && !animar.length) return null;
  const nombres = (ms: Metricas[]) => ms.map((m) => nombreDe(m.alumnoId)).join(", ");
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4">
      <h2 className="text-lg font-semibold">Para mañana</h2>
      <div className="mt-3 grid gap-4 text-sm md:grid-cols-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Explicar al grupo</p>
          {dudas.length ? (
            <ul className="mt-1 list-disc space-y-1 pl-5">
              {dudas.map((d, i) => (
                <li key={i}>
                  <span className="font-medium">{d.tema}:</span> {d.texto}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-slate-400">Sin dudas registradas.</p>
          )}
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">A quién mirar</p>
          <p className="mt-1">{mirar.length ? nombres(mirar) : "—"}</p>
          <p className="mt-1 text-xs text-slate-500">Pídeles que expliquen cómo lo resolvieron, en voz alta o en papel.</p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Retar y animar</p>
          <p className="mt-1">
            {retar.length > 0 && (
              <>
                <b>Un nivel más:</b> {nombres(retar)}.{" "}
              </>
            )}
            {animar.length > 0 && (
              <>
                <b>Darle la palabra:</b> {nombres(animar)}.
              </>
            )}
            {!retar.length && !animar.length && "—"}
          </p>
        </div>
      </div>
    </section>
  );
}

function MisionCard({ r, editar }: { r: Reporte; editar: (f: (r: Reporte) => Reporte) => void }) {
  const [editando, setEditando] = useState(false);
  const campo = "w-full rounded border border-slate-300 bg-white p-2 text-sm";
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-semibold">
          <Link href={`/alumno/${r.alumnoId}`} className="hover:underline">
            {nombreDe(r.alumnoId)}
          </Link>
        </h3>
        <div className="flex gap-3 text-xs">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(textoWhatsApp(r))}`}
            target="_blank"
            rel="noreferrer"
            className="text-emerald-700 hover:underline"
          >
            Enviar a la familia (WhatsApp)
          </a>
          <button onClick={() => setEditando((e) => !e)} className="text-violet-700 hover:underline">
            {editando ? "Listo" : "Editar"}
          </button>
        </div>
      </div>
      {editando ? (
        <div className="mt-2 space-y-2">
          <textarea
            className={campo}
            rows={3}
            value={r.diagnostico}
            onChange={(e) => editar((x) => ({ ...x, diagnostico: e.target.value }))}
          />
          <input
            className={campo}
            value={r.mision.titulo}
            onChange={(e) => editar((x) => ({ ...x, mision: { ...x.mision, titulo: e.target.value } }))}
          />
          <textarea
            className={campo}
            rows={4}
            value={r.mision.instrucciones}
            onChange={(e) => editar((x) => ({ ...x, mision: { ...x.mision, instrucciones: e.target.value } }))}
          />
          <input
            className={campo}
            value={r.mision.evidencia}
            onChange={(e) => editar((x) => ({ ...x, mision: { ...x.mision, evidencia: e.target.value } }))}
          />
        </div>
      ) : (
        <>
          <p className="mt-1 text-sm text-slate-600">{r.diagnostico}</p>
          <div className="mt-3 rounded-lg bg-violet-50 p-3 text-sm">
            <p className="font-semibold text-violet-800">🎯 {r.mision.titulo}</p>
            <p className="mt-1">{r.mision.instrucciones}</p>
            <p className="mt-1 text-xs text-slate-500">Evidencia en papel: {evidenciaEnPapel(r.mision.evidencia)}</p>
          </div>
        </>
      )}
    </article>
  );
}

// Una hoja tamaño carta por alumno. El niño la llena en casa y la trae; la maestra la fotografía en /revision
// y el ciclo se cierra: papel → datos → papel → datos.
function HojasImprimibles({ reportes }: { reportes: Reporte[] }) {
  const hoy = new Date().toLocaleDateString("es-MX", { dateStyle: "long" });
  return (
    <div className="hidden print:block">
      {reportes.map((r) => (
        <section key={r.alumnoId} className="flex min-h-[25cm] break-after-page flex-col gap-4 p-2 text-black">
          <header className="flex items-baseline justify-between border-b-2 border-black pb-2">
            <div>
              <p className="text-xs">
                {ESCUELA} · Grupo {GRUPO}
              </p>
              <h1 className="text-2xl font-bold">Misión de {nombreDe(r.alumnoId)}</h1>
            </div>
            <p className="text-right text-xs">
              {hoy}
              <br />⏱ unos {MINUTOS_MISION} minutos
            </p>
          </header>
          <div>
            <h2 className="text-xl font-semibold">🎯 {r.mision.titulo}</h2>
            <p className="mt-1 text-base leading-relaxed">{r.mision.instrucciones}</p>
          </div>
          <div className="flex-1 rounded-lg border-2 border-dashed border-black p-3">
            <p className="text-sm font-semibold">Mi evidencia</p>
            <p className="text-xs">{evidenciaEnPapel(r.mision.evidencia)}</p>
          </div>
          <div className="space-y-3 text-sm">
            <p>
              <b>¿Cómo lo resolví?</b> ______________________________________________________________
            </p>
            <p>
              <b>Si me equivoqué, yo creo que fue porque…</b> ____________________________________________ □ No sé
            </p>
            <p>
              <b>¿Qué tan seguro estoy de mi respuesta?</b> □ Nada □ Un poco □ Mucho
            </p>
          </div>
          <footer className="border-t border-black pt-2 text-xs">
            Trae esta hoja a clase. Tu maestra la fotografía en Sinapsis y la usa para tu siguiente misión. La familia no
            necesita calificarla.
          </footer>
        </section>
      ))}
    </div>
  );
}
