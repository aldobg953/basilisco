"use client";
// Panel del maestro: cruce voz × papel, "para mañana", misiones editables, impresión y Word para firmar.
import { Icono } from "@/components/ui/Icono";
import { Boton } from "@/components/ui/Boton";
import Link from "next/link";
import { useEffect, useState } from "react";
import { alCambiar, calcularMetricas, getRevisiones, getSesiones, reiniciarDemo } from "@/lib/almacen";
import { ESCUELA, GRUPO, MAESTRA, nombreDe, TEMA_ACTUAL } from "@/lib/grupo";
import type { Analisis, RevisionPapel, SesionClase } from "@/lib/tipos";
import { VozPorPapel } from "./_componentes/VozPorPapel";
import { MisionesCarrusel } from "./_componentes/MisionesCarrusel";
import { evidenciaEnPapel, MINUTOS_MISION, MisionCard, type Reporte } from "./_componentes/panel";
import { Hoy } from "./_componentes/Hoy";
import { Compositor } from "./_componentes/Compositor";
import { recientes } from "./_lib/progreso";
import { alCambiarVista, esAnalisisDemo, getAnalisis, guardarAnalisis, reiniciarVista } from "./_lib/vista";


export default function Panel() {
  const [sesiones, setSesiones] = useState<SesionClase[]>([]);
  const [revisiones, setRevisiones] = useState<RevisionPapel[]>([]);
  const [analisis, setAnalisis] = useState<Analisis | null>(null);
  const [analisisDemo, setAnalisisDemo] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [seleccion, setSeleccion] = useState<string | null>(null);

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
  const misionActiva = analisis?.reportes.find((r) => r.alumnoId === seleccion) ?? analisis?.reportes[0];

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
      <div className="space-y-14 print:hidden">
        <header className="flex flex-wrap items-end justify-between gap-6">
          <div className="min-w-0">
            <p className="text-chico text-granito-500">
              {GRUPO}, {TEMA_ACTUAL.toLowerCase()}
            </p>
            <h1 className="mt-1 text-[2.25rem] leading-tight font-medium tracking-[-0.035em] text-rey-950">
              Hola, {MAESTRA.split(" ")[1] ?? MAESTRA}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Boton variante="secundario" href="/revision" icono={<Icono nombre="document_scanner" />}>
              Revisar hojas
            </Boton>
            <Boton href="/clase" icono={<Icono nombre="mic" />}>
              Grabar clase
            </Boton>
          </div>
        </header>

        <Compositor
          grupoId="primaria"
          sesiones={sesiones}
          revisiones={revisiones}
          analisis={analisis}
          onUsarMision={(id, mision) => editar(id, (r) => ({ ...r, mision }))}
        />

        {error && (
          <p className="flex items-start gap-2 rounded-xl bg-hueso-50 px-4 py-3 text-chico text-rey-950">
            <Icono nombre="error" tamano={18} className="mt-px text-ambar-700" />
            {error}
          </p>
        )}

        <section>
          <h2 className="mb-4 text-[1.25rem] font-medium tracking-[-0.02em] text-rey-950">Hoy</h2>
          <Hoy dudas={dudas} metricas={conDatos} />
        </section>

        <section>
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2 className="text-[1.25rem] font-medium tracking-[-0.02em] text-rey-950">Tu grupo</h2>
            <span className="text-[0.8125rem] text-granito-500">{ventana.desde ? `Desde el ${ventana.desde}` : ""}</span>
          </div>
          <VozPorPapel metricas={conDatos} />
          {sinDatos.length > 0 && (
            <p className="mt-3 text-[0.8125rem] text-granito-500">
              Sin hojas: {sinDatos.map((m) => nombreDe(m.alumnoId)).join(", ")}.{" "}
              <Link href="/revision" className="text-rey-600 hover:underline">
                Revisar sus hojas
              </Link>
            </p>
          )}
        </section>

        {analisis && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-[1.25rem] font-medium tracking-[-0.02em] text-rey-950">Misiones de la semana</h2>
                <p className="mt-0.5 text-[0.8125rem] text-granito-500">
                  {analisisDemo ? "Borrador de ejemplo" : "Borrador"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Boton variante="fantasma" onClick={() => window.print()} icono={<Icono nombre="print" />}>
                  Imprimir
                </Boton>
                <Boton variante="fantasma" href="/fichas" icono={<Icono nombre="assignment" />}>
                  Fichas
                </Boton>
                <Boton variante="secundario" onClick={analizar} cargando={cargando} icono={<Icono nombre="refresh" />}>
                  {cargando ? "Actualizando…" : "Actualizar con lo de hoy"}
                </Boton>
              </div>
            </div>
            <MisionesCarrusel
              reportes={analisis.reportes}
              seleccion={misionActiva?.alumnoId}
              onSeleccionar={setSeleccion}
            />
            {misionActiva && (
              <div className="max-w-3xl">
                <MisionCard key={misionActiva.alumnoId} r={misionActiva} editar={(f) => editar(misionActiva.alumnoId, f)} />
              </div>
            )}
          </section>
        )}

        {analisis && (
          <section id="planeacion" className="scroll-mt-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-[1.25rem] font-medium tracking-[-0.02em] text-rey-950">Planeación de la semana</h2>
                <p className="mt-0.5 text-[0.8125rem] text-granito-500">{analisis.planeacion.campoFormativo}</p>
              </div>
              <Boton onClick={descargarPapeleo} icono={<Icono nombre="download" />}>
                Descargar para firmar
              </Boton>
            </div>
            <div className="mt-5 overflow-hidden rounded-2xl bg-white ring-1 ring-black/[0.06]">
              {analisis.planeacion.sesiones.map((s, i) => (
                <div key={i} className="grid gap-1 border-b border-hueso-300 px-5 py-4 last:border-0 sm:grid-cols-[7rem_1fr_1fr] sm:gap-6">
                  <span className="font-medium text-rey-950">{s.dia}</span>
                  <span className="text-rey-950">{s.actividad}</span>
                  <span className="text-chico text-granito-500">{s.ajusteGrupo}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-hueso-300 pt-5 text-[0.8125rem] text-granito-500">
          <span>
            {sesiones.length} {sesiones.length === 1 ? "clase escuchada" : "clases escuchadas"}, {revisiones.length}{" "}
            {revisiones.length === 1 ? "hoja revisada" : "hojas revisadas"}.
          </span>
          <button type="button" onClick={reiniciar} className="inline-flex items-center gap-1 hover:text-rey-950">
            <Icono nombre="restart_alt" tamano={16} /> Reiniciar demo
          </button>
        </footer>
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
        <section key={r.alumnoId} className="flex min-h-[25cm] break-after-page flex-col gap-4 p-2 text-black last:break-after-auto print:min-h-[31cm] print:gap-3 print:[zoom:0.8]">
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
