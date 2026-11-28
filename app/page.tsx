"use client";
// Panel del maestro: cruce voz × papel, "para mañana", misiones editables, impresión y Word para firmar.
import { Icono } from "@/components/ui/Icono";
import Link from "next/link";
import { useEffect, useState } from "react";
import { alCambiar, calcularMetricas, getRevisiones, getSesiones, reiniciarDemo } from "@/lib/almacen";
import { CAMPO_FORMATIVO, ESCUELA, GRUPO, MAESTRA, nombreDe, TEMA_ACTUAL } from "@/lib/grupo";
import type { Analisis, RevisionPapel, SesionClase } from "@/lib/tipos";
import { VozPorPapel } from "./_componentes/VozPorPapel";
import { MisionesCarrusel } from "./_componentes/MisionesCarrusel";
import { evidenciaEnPapel, MINUTOS_MISION, ParaManana, MisionCard, type Reporte } from "./_componentes/panel";
import { recientes } from "./_lib/progreso";
import { alCambiarVista, esAnalisisDemo, getAnalisis, guardarAnalisis, reiniciarVista } from "./_lib/vista";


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
      const json = await r.json().catch(() => ({ error: `Error ${r.status}` }));
      if (!r.ok) throw new Error(json.error ?? `Error ${r.status}`);
      guardarAnalisis(json);
    } catch (e) {
      const m = e instanceof Error ? e.message : String(e);
      setError(
        /api key|API_KEY|authentication|401/i.test(m)
          ? "Sin llave de modelo no se puede generar un diagnóstico nuevo. Abajo sigue el diagnóstico de ejemplo; puedes editarlo, imprimirlo y bajar el Word."
          : m,
      );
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
            <Link href="/fichas" className="rounded-lg border border-slate-900 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-white">
              <Icono nombre="print" /> Fichas de entrenamiento
            </Link>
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
          <VozPorPapel metricas={conDatos} />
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
                  <Icono nombre="print" /> Imprimir misiones
                </button>
                <button onClick={descargarPapeleo} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700">
                  <Icono nombre="description" /> Planeación + reporte para firmar (Word)
                </button>
              </div>
            </div>
            <MisionesCarrusel reportes={analisis.reportes} />
            <div className="grid gap-4 md:grid-cols-2">
              {analisis.reportes.map((r) => (
                <div key={r.alumnoId} id={`mision-${r.alumnoId}`} className="scroll-mt-6">
                  <MisionCard r={r} editar={(f) => editar(r.alumnoId, f)} />
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="font-semibold">Planeación de la semana</h3>
              <p className="text-sm text-slate-500">
                {analisis.planeacion.campoFormativo} · {analisis.planeacion.contenido} · PDA: {analisis.planeacion.pda}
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
              <br /><Icono nombre="timer" /> unos {MINUTOS_MISION} minutos
            </p>
          </header>
          <div>
            <h2 className="text-xl font-semibold"><Icono nombre="flag" /> {r.mision.titulo}</h2>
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
