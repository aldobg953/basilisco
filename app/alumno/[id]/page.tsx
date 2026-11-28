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
import { Boton, Icono, Insignia, Tarjeta } from "@/components/ui";
import BarraAlumnos from "../_componentes/BarraAlumnos";
import HipotesisError from "../_componentes/HipotesisError";
import MetacognicionAlumno from "../_componentes/MetacognicionAlumno";
import PlanTrabajo from "../_componentes/PlanTrabajo";
import TarjetaEstadistica from "../_componentes/TarjetaEstadistica";
import TarjetaMetricas from "../_componentes/TarjetaMetricas";
import { fortalezasDe, resumenAlumno } from "../_componentes/ficha";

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
    <Suspense fallback={<p className="text-sm text-granito-500">Cargando ficha…</p>}>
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

  if (!datos) return <p className="text-sm text-granito-500">Cargando ficha…</p>;

  if (!alumno) {
    return (
      <Tarjeta as="section" relleno="amplio">
        <h1 className="text-2xl font-light tracking-[-0.03em]">No encontramos a este alumno</h1>
        <p className="mt-2 text-sm text-granito-600">Revisa el enlace o vuelve al panel del grupo {GRUPO}.</p>
        <Boton href="/" variante="secundario" tamano="chico" className="mt-5" icono={<Icono nombre="arrow_back" />}>
          Panel
        </Boton>
      </Tarjeta>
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
    <div className="space-y-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-granito-500 transition-colors hover:text-rey-950"
      >
        <Icono nombre="arrow_back" tamano={18} />
        Panel
      </Link>

      <header className="overflow-hidden rounded-tarjeta bg-hueso-50">
        <div className="relative h-36 sm:h-44">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/misiones/${alumno.id}.jpg`} alt="" className="absolute inset-0 h-full w-full object-cover" />
        </div>
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 px-5 pb-6 sm:px-8">
          <div className="flex min-w-0 items-end gap-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/misiones/${alumno.id}.jpg`}
              alt=""
              className="relative z-10 -mt-12 size-24 shrink-0 rounded-full object-cover object-[30%_50%] ring-4 ring-hueso-50 sm:-mt-14 sm:size-28"
            />
            <div className="min-w-0 pb-1">
              <h1 className="text-[2.25rem] leading-none font-light tracking-[-0.04em] text-rey-950 sm:text-[2.75rem]">
                {alumno.nombre}
              </h1>
              <p className="mt-2 text-sm text-granito-500">
                Le gusta {alumno.intereses.join(", ")}. Grupo {GRUPO}.
              </p>
            </div>
          </div>
          <Boton href={`/alumno/${alumno.id}/expediente`} icono={<Icono nombre="draw" />}>
            Expediente para firmar
          </Boton>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-hueso-300 px-5 py-4 sm:px-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/cuadrantes/${cuadrante}.jpg`} alt="" className="size-10 shrink-0 rounded-lg object-cover" />
          <div className="min-w-0 flex-1">
            <Insignia cuadrante={cuadrante}>{info.titulo}</Insignia>
            <p className="mt-1.5 text-sm text-granito-600">
              Acción sugerida: {info.accion}.
              {sinHojas && <span className="text-granito-500"> Provisional: aún no hay hojas de {nombreDe(alumno.id)}.</span>}
            </p>
          </div>
        </div>
      </header>

      <div className="flex flex-col gap-8 md:flex-row">
        <BarraAlumnos actualId={alumno.id} />

        <div className="min-w-0 flex-1 space-y-12">
          <section>
            <h2 className="mb-4 text-xl font-medium tracking-[-0.02em]">Participación y papel</h2>
            <dl
              aria-label="Participación y papel"
              className="grid gap-px overflow-hidden rounded-tarjeta border border-hueso-300 bg-hueso-300 sm:grid-cols-3"
            >
              <TarjetaEstadistica
                titulo="Intervenciones en clase"
                valor={String(resumen.intervenciones)}
                cambioPts={null}
                grupo={`Promedio del grupo: ${Math.round(resumen.intervencionesGrupo)} por alumno. Solo para el maestro.`}
              />
              <TarjetaEstadistica
                titulo="Calidad oral"
                valor={pct(resumen.calidadOral?.actual ?? null)}
                cambioPts={resumen.calidadOral ? cambioPts(resumen.calidadOral.cambio) : null}
                detalleCambio={resumen.calidadOral ? `desde ${pct(resumen.calidadOral.inicio)}` : undefined}
                grupo={`Promedio del grupo: ${pct(resumen.calidadOralGrupo)}. Solo para el maestro.`}
              />
              <TarjetaEstadistica
                titulo="Desempeño en papel"
                valor={pct(resumen.papel?.actual ?? null)}
                cambioPts={resumen.papel ? cambioPts(resumen.papel.cambio) : null}
                detalleCambio={resumen.papel ? `desde ${pct(resumen.papel.inicio)}` : undefined}
                grupo={`Promedio del grupo: ${pct(resumen.papelGrupo)}. Solo para el maestro.`}
              />
            </dl>
          </section>

          <section>
            <h2 className="text-xl font-medium tracking-[-0.02em]">Progreso en papel</h2>
            <p className="mt-1 mb-4 text-sm text-granito-500">Avance de este alumno contra su propio punto de partida.</p>
            <Grafica titulo={`Avance en papel de ${alumno.nombre}`} series={serie} />
          </section>

          <section>
            <h2 className="mb-4 text-xl font-medium tracking-[-0.02em]">Mi marca y señales de progreso</h2>
            <TarjetaMetricas alumnoId={alumno.id} sesiones={sesiones} revisiones={revisiones} />
          </section>

          <section>
            <h2 className="mb-4 text-xl font-medium tracking-[-0.02em]">Lo que domina</h2>
            {fortalezas.hojasBien.length === 0 && fortalezas.frasesBien.length === 0 ? (
              <p className="rounded-tarjeta bg-hueso-50 p-5 text-sm text-granito-500">Todavía no hay fortalezas registradas.</p>
            ) : (
              <div className="grid gap-3 text-sm md:grid-cols-2">
                <Tarjeta>
                  <p className="text-[0.8125rem] font-medium text-granito-600 tabular-nums">
                    Hojas con 70% o más: {fortalezas.hojasBien.length} de {fortalezas.hojas}
                  </p>
                  <ul className="mt-3 divide-y divide-hueso-300">
                    {fortalezas.hojasBien.map((h, i) => (
                      <li key={i} className="flex items-baseline justify-between gap-3 py-2">
                        <span className="text-rey-950">{h.tema}</span>
                        <span className="shrink-0 text-xs text-granito-500 tabular-nums">
                          {h.aciertos} de {h.total}, {h.fecha}
                        </span>
                      </li>
                    ))}
                  </ul>
                </Tarjeta>
                <Tarjeta>
                  <p className="text-[0.8125rem] font-medium text-granito-600">Frases bien dichas</p>
                  <ul className="mt-3 space-y-3">
                    {fortalezas.frasesBien.length === 0 && <li className="text-granito-500">Sin frases todavía.</li>}
                    {fortalezas.frasesBien.slice(0, 3).map((f, i) => (
                      <li key={i} className="border-l-2 border-rey-200 pl-3 leading-relaxed text-granito-700">
                        “{f.evidencia}”
                      </li>
                    ))}
                  </ul>
                </Tarjeta>
              </div>
            )}
          </section>

          <section className="space-y-3">
            <div className="mb-4">
              <h2 className="text-xl font-medium tracking-[-0.02em]">Cosas a trabajar</h2>
              <p className="mt-1 text-sm text-granito-500">
                Son hipótesis del modelo, no veredictos. Antes de confirmarlas, escucha lo que el alumno piensa.
              </p>
            </div>
            <MetacognicionAlumno key={alumno.id} alumnoId={alumno.id} nombre={alumno.nombre} inicial={causas[alumno.id] ?? ""} />
            {errores.length === 0 ? (
              <p className="rounded-tarjeta bg-hueso-50 p-5 text-sm text-granito-500">Sin errores registrados en papel.</p>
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

          <section>
            <h2 className="mb-4 text-xl font-medium tracking-[-0.02em]">Lo que dijo en clase</h2>
            {frases.length === 0 ? (
              <p className="rounded-tarjeta bg-hueso-50 p-5 text-sm text-granito-500">No hay participaciones registradas.</p>
            ) : (
              <ul className="divide-y divide-hueso-300 overflow-hidden rounded-tarjeta border border-hueso-300 text-sm">
                {frases.map((f, i) => (
                  <li key={i} className="grid gap-1 px-5 py-3.5 sm:grid-cols-[7rem_1fr] sm:gap-4">
                    <span className="flex flex-col gap-1 text-xs text-granito-500 tabular-nums">
                      {f.fecha}
                      <span
                        className={
                          f.calidad === "correcta"
                            ? "text-lago-700"
                            : f.calidad === "incorrecta"
                              ? "text-ambar-800"
                              : "text-granito-600"
                        }
                      >
                        {CALIDAD_TEXTO[f.calidad]}
                      </span>
                    </span>
                    <span className="leading-relaxed text-rey-950">“{f.evidencia}”</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h2 className="text-xl font-medium tracking-[-0.02em]">Plan de trabajo</h2>
            <p className="mt-1 mb-4 text-sm text-granito-500">Pistas, no respuestas: el alumno llega a la solución con sus manos.</p>
            <Tarjeta relleno="amplio">
              <PlanTrabajo nombre={alumno.nombre} cuadrante={cuadrante} reporte={reporte} />
            </Tarjeta>
          </section>
        </div>
      </div>

      <p className="border-t border-hueso-300 pt-4 text-xs text-granito-500">
        Espejo privado para el maestro. Datos ficticios. El maestro revisa y decide; el modelo no califica.
      </p>
    </div>
  );
}
