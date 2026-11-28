"use client";
// Ficha del alumno para el maestro: espejo privado. Datos ficticios. El maestro revisa y decide; el modelo no califica.
import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { alCambiar, calcularMetricas, CUADRANTES, getRevisiones, getSesiones } from "@/lib/almacen";
import { ALUMNOS, GRUPO, nombreDe } from "@/lib/grupo";
import type { Analisis, Cuadrante, RevisionPapel, SesionClase } from "@/lib/tipos";
import { erroresDe, frasesDe, lineaDeTiempo, pct, puntosPapel, recientes } from "@/app/_lib/progreso";
import { alCambiarVista, getAnalisis, getCausasAlumno, getConfirmaciones, type Confirmacion } from "@/app/_lib/vista";
import Grafica from "@/app/_lib/Grafica";
import BarraAlumnos from "../_componentes/BarraAlumnos";
import HipotesisError from "../_componentes/HipotesisError";
import MetacognicionAlumno from "../_componentes/MetacognicionAlumno";
import PlanTrabajo from "../_componentes/PlanTrabajo";
import TarjetaEstadistica from "../_componentes/TarjetaEstadistica";
import TarjetaMetricas from "../_componentes/TarjetaMetricas";
import { fortalezasDe, resumenAlumno } from "../_componentes/ficha";

const COLORES: Record<string, string> = {
  emerald: "border-emerald-300 bg-emerald-50",
  sky: "border-sky-300 bg-sky-50",
  amber: "border-amber-300 bg-amber-50",
  rose: "border-rose-300 bg-rose-50",
};

const CALIDAD_TEXTO: Record<SesionClase["participaciones"][number]["calidad"], string> = {
  correcta: "bien dicha",
  parcial: "a medias",
  incorrecta: "con error",
};

type Datos = {
  sesiones: SesionClase[];
  revisiones: RevisionPapel[];
  analisis: Analisis;
  confirmaciones: Record<string, Confirmacion>;
  causas: Record<string, string>;
};

const unicos = (xs: string[]) => [...new Set(xs.map((x) => x.trim()).filter(Boolean))];

export default function FichaAlumno() {
  return (
    <Suspense fallback={<p className="text-sm text-slate-500">Cargando ficha…</p>}>
      <Ficha />
    </Suspense>
  );
}

function Ficha() {
  const { id } = useParams<{ id: string }>();
  const [datos, setDatos] = useState<Datos | null>(null);

  useEffect(() => {
    const cargar = () =>
      setDatos({
        sesiones: getSesiones(),
        revisiones: getRevisiones(),
        analisis: getAnalisis(),
        confirmaciones: getConfirmaciones(),
        causas: getCausasAlumno(),
      });
    cargar();
    const quitarAlmacen = alCambiar(cargar);
    const quitarVista = alCambiarVista(cargar);
    return () => {
      quitarAlmacen();
      quitarVista();
    };
  }, []);

  const alumno = ALUMNOS.find((a) => a.id === id);

  if (!datos) return <p className="text-sm text-slate-500">Cargando ficha…</p>;

  if (!alumno) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-2xl font-bold">No encontramos a este alumno</h1>
        <p className="mt-2 text-sm text-slate-500">Revisa el enlace o vuelve al panel del grupo {GRUPO}.</p>
        <Link href="/" className="mt-4 inline-block text-sm font-semibold text-violet-700 hover:underline">
          ← Panel
        </Link>
      </section>
    );
  }

  const { sesiones, revisiones, analisis, confirmaciones, causas } = datos;
  const ventana = recientes(sesiones, revisiones);
  const metrica = calcularMetricas(ventana.sesiones, ventana.revisiones).find((m) => m.alumnoId === alumno.id);
  const cuadrante: Cuadrante = metrica?.cuadrante ?? "callado-bien";
  const sinHojas = metrica?.desempenoPapel === null;
  const info = CUADRANTES[cuadrante];
  const resumen = resumenAlumno(alumno.id, sesiones, revisiones);
  const serie = [{ nombre: alumno.nombre, puntos: puntosPapel(lineaDeTiempo(alumno.id, sesiones, revisiones)) }];
  const fortalezas = fortalezasDe(alumno.id, sesiones, revisiones);
  const errores = erroresDe(alumno.id, revisiones);
  const frases = frasesDe(alumno.id, sesiones);
  const reporte = analisis.reportes.find((r) => r.alumnoId === alumno.id);
  const cambioPts = (d: number) => Math.round(d * 100);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/" className="text-sm text-slate-500 hover:underline">
            ← Panel
          </Link>
          <h1 className="mt-1 text-3xl font-bold">{alumno.nombre}</h1>
          <p className="text-sm text-slate-500">
            Le gusta: {alumno.intereses.join(", ")} · Grupo {GRUPO}
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className={`rounded-xl border-2 px-4 py-2 ${COLORES[info.color]}`}>
            <p className="text-sm font-semibold">{info.titulo}</p>
            <p className="text-xs text-slate-600">Acción sugerida: {info.accion}</p>
            {sinHojas && <p className="text-xs text-slate-500">Provisional: aún no hay hojas de {nombreDe(alumno.id)}.</p>}
          </div>
          <Link
            href={`/alumno/${alumno.id}/expediente`}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
          >
            Expediente para firmar
          </Link>
        </div>
      </header>

      <div className="flex flex-col gap-6 md:flex-row">
        <BarraAlumnos actualId={alumno.id} />

        <div className="min-w-0 flex-1 space-y-8">
          <section>
            <h2 className="mb-3 text-lg font-semibold">Participación y papel</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <TarjetaEstadistica
                titulo="Intervenciones en clase"
                valor={String(resumen.intervenciones)}
                cambioPts={null}
                grupo={`Solo para el maestro · promedio del grupo: ${Math.round(resumen.intervencionesGrupo)} por alumno`}
              />
              <TarjetaEstadistica
                titulo="Calidad oral"
                valor={pct(resumen.calidadOral?.actual ?? null)}
                cambioPts={resumen.calidadOral ? cambioPts(resumen.calidadOral.cambio) : null}
                detalleCambio={resumen.calidadOral ? `desde ${pct(resumen.calidadOral.inicio)}` : undefined}
                grupo={`Solo para el maestro · promedio del grupo: ${pct(resumen.calidadOralGrupo)}`}
              />
              <TarjetaEstadistica
                titulo="Desempeño en papel"
                valor={pct(resumen.papel?.actual ?? null)}
                cambioPts={resumen.papel ? cambioPts(resumen.papel.cambio) : null}
                detalleCambio={resumen.papel ? `desde ${pct(resumen.papel.inicio)}` : undefined}
                grupo={`Solo para el maestro · promedio del grupo: ${pct(resumen.papelGrupo)}`}
              />
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="text-lg font-semibold">Progreso en papel</h2>
            <p className="mb-3 text-sm text-slate-500">Avance de este alumno contra su propio punto de partida.</p>
            <Grafica titulo={`Avance en papel de ${alumno.nombre}`} series={serie} />
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold">Mi marca y señales de progreso</h2>
            <TarjetaMetricas alumnoId={alumno.id} sesiones={sesiones} revisiones={revisiones} />
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="text-lg font-semibold">Lo que domina</h2>
            {fortalezas.hojasBien.length === 0 && fortalezas.frasesBien.length === 0 ? (
              <p className="mt-2 text-sm text-slate-400">Todavía no hay fortalezas registradas.</p>
            ) : (
              <div className="mt-2 grid gap-4 text-sm md:grid-cols-2">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Hojas con 70% o más: {fortalezas.hojasBien.length} de {fortalezas.hojas}
                  </p>
                  <ul className="mt-1 list-disc space-y-1 pl-5">
                    {fortalezas.hojasBien.map((h, i) => (
                      <li key={i}>
                        {h.tema}: {h.aciertos} de {h.total} ({h.fecha})
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Frases bien dichas</p>
                  <ul className="mt-1 list-disc space-y-1 pl-5">
                    {fortalezas.frasesBien.length === 0 && <li className="text-slate-400">—</li>}
                    {fortalezas.frasesBien.slice(0, 3).map((f, i) => (
                      <li key={i}>“{f.evidencia}”</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </section>

          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
            <div>
              <h2 className="text-lg font-semibold">Cosas a trabajar</h2>
              <p className="text-sm text-slate-500">
                Son hipótesis del modelo, no veredictos. Antes de confirmarlas, escucha lo que el alumno piensa.
              </p>
            </div>
            <MetacognicionAlumno key={alumno.id} alumnoId={alumno.id} nombre={alumno.nombre} inicial={causas[alumno.id] ?? ""} />
            {errores.length === 0 ? (
              <p className="text-sm text-slate-400">Sin errores registrados en papel.</p>
            ) : (
              <div className="space-y-3">
                {errores.map((e) => (
                  <HipotesisError
                    key={e.tipo}
                    alumnoId={alumno.id}
                    tipo={e.tipo}
                    veces={e.veces}
                    ejemplos={unicos(e.descripciones).slice(0, 3)}
                    valor={confirmaciones[`${alumno.id}:${e.tipo}`]}
                  />
                ))}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="text-lg font-semibold">Lo que dijo en clase</h2>
            {frases.length === 0 ? (
              <p className="mt-2 text-sm text-slate-400">No hay participaciones registradas.</p>
            ) : (
              <ul className="mt-2 space-y-2 text-sm">
                {frases.map((f, i) => (
                  <li key={i} className="flex flex-wrap items-baseline gap-2 border-t border-slate-100 pt-2">
                    <span className="text-xs text-slate-400">{f.fecha}</span>
                    <span className="text-xs font-medium text-slate-500">· {CALIDAD_TEXTO[f.calidad]}</span>
                    <span className="w-full text-slate-700">“{f.evidencia}”</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="text-lg font-semibold">Plan de trabajo</h2>
            <p className="mb-3 text-sm text-slate-500">Pistas, no respuestas: el alumno llega a la solución con sus manos.</p>
            <PlanTrabajo nombre={alumno.nombre} cuadrante={cuadrante} reporte={reporte} />
          </section>
        </div>
      </div>

      <p className="border-t border-slate-200 pt-4 text-xs text-slate-500">
        Espejo privado para el maestro. Datos ficticios. El maestro revisa y decide; el modelo no califica.
      </p>
    </div>
  );
}
