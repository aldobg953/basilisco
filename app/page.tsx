"use client";
// Panel del maestro: cruce voz × papel, "para mañana", misiones editables, impresión y Word para firmar.
import { Icono } from "@/components/ui/Icono";
import { Boton } from "@/components/ui/Boton";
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
      <div className="space-y-16 print:hidden">
        <header className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="min-w-0">
              <p className="text-chico text-granito-500">
                {MAESTRA}, grupo {GRUPO}, {ESCUELA.replace(" · ", ", ")}
              </p>
              <h1 className="mt-2 text-[2.75rem] leading-[1.05] font-light tracking-[-0.04em] text-rey-950 sm:text-[3.25rem]">
                {TEMA_ACTUAL}
              </h1>
              <p className="mt-3 text-chico text-granito-500">
                {CAMPO_FORMATIVO}. {sesiones.length} {sesiones.length === 1 ? "clase escuchada" : "clases escuchadas"},{" "}
                {revisiones.length} {revisiones.length === 1 ? "hoja revisada" : "hojas revisadas"}.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Boton variante="secundario" onClick={reiniciar} icono={<Icono nombre="restart_alt" />}>
                Reiniciar demo
              </Boton>
              <Boton variante="secundario" href="/fichas" icono={<Icono nombre="print" />}>
                Fichas
              </Boton>
              <Boton onClick={analizar} cargando={cargando}>
                {cargando ? "Analizando…" : "Generar diagnóstico y misiones"}
              </Boton>
            </div>
          </div>
          {esDemo && (
            <p className="flex items-center gap-1.5 text-[0.8125rem] text-granito-500">
              <Icono nombre="info" tamano={16} className="text-granito-400" />
              Grupo y datos ficticios para el demo. Lo que grabes o fotografíes se suma a estos datos.
            </p>
          )}
        </header>

        {error && (
          <p className="flex items-start gap-2 rounded-tarjeta bg-hueso-50 px-4 py-3 text-chico text-rey-950">
            <Icono nombre="error" tamano={18} className="mt-px text-ambar-700" />
            {error}
          </p>
        )}

        <section>
          <h2 className="text-[1.75rem] leading-tight font-light tracking-[-0.03em] text-rey-950">Voz × Papel</h2>
          <p className="mt-1 mb-6 max-w-2xl text-chico text-granito-500">
            Cruce de lo que cada alumno dijo en clase con lo que hizo en papel
            {ventana.desde ? ` desde el ${ventana.desde} (última semana)` : ""}. Es un espejo privado para ti, no un ranking.
          </p>
          <VozPorPapel metricas={conDatos} />
          {sinDatos.length > 0 && (
            <p className="mt-4 flex items-start gap-1.5 text-[0.8125rem] text-granito-500">
              <Icono nombre="description" tamano={16} className="mt-px text-granito-400" />
              <span>
              <span className="text-rey-950">Sin hojas todavía:</span> {sinDatos.map((m) => nombreDe(m.alumnoId)).join(", ")}. Fotografía su trabajo en{" "}
              <Link href="/revision" className="underline">
                Revisión
              </Link>{" "}
              para ubicarlos.
              </span>
            </p>
          )}
        </section>

        <ParaManana dudas={dudas} metricas={conDatos} />

        {analisis && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <h2 className="text-[1.75rem] leading-tight font-light tracking-[-0.03em] text-rey-950">Misiones fuera de la pantalla</h2>
                <p className="mt-1 text-chico text-granito-500">
                  Borrador: revisa y edita antes de imprimir o firmar. Cada misión dura unos {MINUTOS_MISION} min y la evidencia
                  regresa en papel.
                </p>
                {analisisDemo && (
                  <p className="mt-1 flex items-center gap-1.5 text-[0.8125rem] text-granito-500">
                    <Icono nombre="info" tamano={16} className="text-granito-400" />
                    Diagnóstico de ejemplo. Pulsa “Generar diagnóstico y misiones” para hacerlo con los datos de hoy.
                  </p>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <Boton variante="secundario" onClick={() => window.print()} icono={<Icono nombre="print" />}>
                  Imprimir misiones
                </Boton>
                <Boton variante="secundario" onClick={descargarPapeleo} icono={<Icono nombre="description" />}>
                  Planeación y reporte (Word)
                </Boton>
              </div>
            </div>
            <MisionesCarrusel reportes={analisis.reportes} />
            <div className="grid gap-6 lg:grid-cols-2">
              {analisis.reportes.map((r) => (
                <div key={r.alumnoId} id={`mision-${r.alumnoId}`} className="scroll-mt-6">
                  <MisionCard r={r} editar={(f) => editar(r.alumnoId, f)} />
                </div>
              ))}
            </div>

            <div className="pt-10">
              <h2 className="text-[1.75rem] leading-tight font-light tracking-[-0.03em] text-rey-950">Planeación de la semana</h2>
              <p className="mt-1 text-chico text-granito-500">
                {analisis.planeacion.campoFormativo}. {analisis.planeacion.aprendizajeEsperado}
              </p>
              <table className="mt-6 w-full text-left text-[0.9375rem]">
                <thead>
                  <tr className="border-b border-hueso-300 text-[0.8125rem] text-granito-500">
                    <th className="w-28 py-2.5 pr-4 font-normal">Día</th>
                    <th className="py-2.5 pr-4 font-normal">Actividad</th>
                    <th className="py-2.5 font-normal">Ajuste por el grupo</th>
                  </tr>
                </thead>
                <tbody>
                  {analisis.planeacion.sesiones.map((s, i) => (
                    <tr key={i} className="border-b border-hueso-300 align-top">
                      <td className="py-3.5 pr-4 font-medium text-rey-950">{s.dia}</td>
                      <td className="py-3.5 pr-4 text-rey-950">{s.actividad}</td>
                      <td className="py-3.5 text-granito-600">{s.ajusteGrupo}</td>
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
                {ESCUELA.replace(" · ", ", ")}, grupo {GRUPO}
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
