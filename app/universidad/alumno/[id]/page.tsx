"use client";
// Ficha del alumno universitario para el tutor: espejo privado. Datos ficticios. El tutor revisa y decide; el modelo no califica.
import Link from "next/link";
import { ALUMNO_ID } from "@/app/rutina/datos";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { CUADRANTES } from "@/lib/almacen";
import { ANALISIS_DEMO_UNI, REVISIONES_DEMO_UNI, SESIONES_DEMO_UNI } from "@/lib/demo";
import { GRUPO_UNI } from "@/lib/grupo";
import type { Cuadrante, SesionClase } from "@/lib/tipos";
import { avancePapel, erroresDe, frasesDe, lineaDeTiempo, pct, puntosPapel, recientes } from "@/app/_lib/progreso";
import { alCambiarVista, getCausasAlumno, getConfirmaciones, type Confirmacion } from "@/app/_lib/vista";
import Grafica from "@/app/_lib/Grafica";
import HipotesisError from "@/app/alumno/_componentes/HipotesisError";
import MetacognicionAlumno from "@/app/alumno/_componentes/MetacognicionAlumno";
import PlanTrabajo from "@/app/alumno/_componentes/PlanTrabajo";
import TarjetaEstadistica from "@/app/alumno/_componentes/TarjetaEstadistica";
import TarjetaMetricas from "@/app/alumno/_componentes/TarjetaMetricas";
import { fortalezasDe } from "@/app/alumno/_componentes/ficha";
import { alumnoUni, calcularMetricasUni } from "../../_lib/datos";
import RutaComplemento from "../../_componentes/RutaComplemento";
import { Boton, EstadoVacio, FranjaMetricas, Icono, Insignia, Tarjeta } from "@/components/ui";

const CALIDAD_TEXTO: Record<SesionClase["participaciones"][number]["calidad"], string> = {
  correcta: "bien dicha",
  parcial: "a medias",
  incorrecta: "con error",
};

type Vista = { confirmaciones: Record<string, Confirmacion>; causas: Record<string, string> };

const unicos = (xs: string[]) => [...new Set(xs.map((x) => x.trim()).filter(Boolean))];

const promedio = (xs: (number | null)[]) => {
  const vs = xs.filter((v): v is number => v !== null);
  return vs.length ? vs.reduce((a, b) => a + b, 0) / vs.length : null;
};

// Promedio del grupo universitario por día: mismo criterio que promedioGrupo (app/_lib/progreso.ts), sin usar ALUMNOS de primaria.
const LINEAS_GRUPO = GRUPO_UNI.alumnos.map((a) => lineaDeTiempo(a.id, SESIONES_DEMO_UNI, REVISIONES_DEMO_UNI));
const GRUPO_POR_DIA = (LINEAS_GRUPO[0] ?? []).map((p, i) => ({
  intervenciones: LINEAS_GRUPO.reduce((n, l) => n + l[i].intervenciones, 0) / GRUPO_UNI.alumnos.length,
  calidadOral: promedio(LINEAS_GRUPO.map((l) => l[i].calidadOral)),
  papel: promedio(LINEAS_GRUPO.map((l) => l[i].papel)),
}));
const GRUPO = {
  intervenciones: GRUPO_POR_DIA.reduce((n, p) => n + p.intervenciones, 0),
  calidadOral: promedio(GRUPO_POR_DIA.map((p) => p.calidadOral)),
  papel: promedio(GRUPO_POR_DIA.map((p) => p.papel)),
};

// Participación y desempeño del alumno, cada uno con su punto de partida (mismo criterio que resumenAlumno, sin ALUMNOS).
function resumenUni(alumnoId: string) {
  const linea = lineaDeTiempo(alumnoId, SESIONES_DEMO_UNI, REVISIONES_DEMO_UNI);
  const orales = linea.map((p) => p.calidadOral).filter((v): v is number => v !== null);
  const oral = orales.length
    ? { inicio: orales[0], actual: orales[orales.length - 1], cambio: orales[orales.length - 1] - orales[0] }
    : null;
  return {
    intervenciones: linea.reduce((n, p) => n + p.intervenciones, 0),
    calidadOral: oral,
    papel: avancePapel(linea),
  };
}

export default function FichaAlumnoUniversidad() {
  return (
    <Suspense fallback={<p className="text-sm text-granito-500">Cargando ficha…</p>}>
      <Ficha />
    </Suspense>
  );
}

function Ficha() {
  const { id } = useParams<{ id: string }>();
  const [vista, setVista] = useState<Vista | null>(null);

  useEffect(() => {
    const cargar = () => setVista({ confirmaciones: getConfirmaciones(), causas: getCausasAlumno() });
    cargar();
    return alCambiarVista(cargar);
  }, []);

  const alumno = alumnoUni(id);

  if (!vista) return <p className="text-sm text-granito-500">Cargando ficha…</p>;

  if (!alumno) {
    return (
      <EstadoVacio
        titulo="No encontramos a este alumno"
        descripcion={`Revisa el enlace o vuelve al panel del grupo ${GRUPO_UNI.grupo}.`}
        accion={
          <Boton href="/universidad" variante="secundario">
            Volver a Universidad
          </Boton>
        }
      />
    );
  }

  const { confirmaciones, causas } = vista;
  const ventana = recientes(SESIONES_DEMO_UNI, REVISIONES_DEMO_UNI);
  const metrica = calcularMetricasUni(ventana.sesiones, ventana.revisiones).find((m) => m.alumnoId === alumno.id);
  const cuadrante: Cuadrante = metrica?.cuadrante ?? "callado-bien";
  const sinHojas = metrica?.desempenoPapel === null;
  const info = CUADRANTES[cuadrante];
  const resumen = resumenUni(alumno.id);
  const serie = [
    {
      nombre: alumno.nombre,
      color: "#2340c8",
      puntos: puntosPapel(lineaDeTiempo(alumno.id, SESIONES_DEMO_UNI, REVISIONES_DEMO_UNI)),
    },
  ];
  const fortalezas = fortalezasDe(alumno.id, SESIONES_DEMO_UNI, REVISIONES_DEMO_UNI);
  const errores = erroresDe(alumno.id, REVISIONES_DEMO_UNI);
  const frases = frasesDe(alumno.id, SESIONES_DEMO_UNI);
  const reporte = ANALISIS_DEMO_UNI.reportes.find((r) => r.alumnoId === alumno.id);
  const cambioPts = (d: number) => Math.round(d * 100);

  return (
    <div className="space-y-16">
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-granito-600">
          <Link href="/universidad" className="inline-flex items-center gap-1 hover:text-rey-950">
            <Icono nombre="arrow_back" tamano={18} />
            Universidad
          </Link>
          <Link href="/universidad/tutoria" className="hover:text-rey-950">
            Alerta temprana
          </Link>
          {alumno.id === ALUMNO_ID && (
            <Link href="/rutina" className="inline-flex items-center gap-1 hover:text-rey-950">
              <Icono nombre="fitness_center" tamano={18} />
              Su rutina de hoy
            </Link>
          )}
        </div>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-[2.75rem] leading-[1.05] font-light tracking-[-0.035em] text-rey-950 sm:text-[3.25rem]">
              {alumno.nombre}
            </h1>
            <p className="text-[0.9375rem] text-granito-600">
              {alumno.carrera}, grupo {GRUPO_UNI.grupo}. Le gusta: {alumno.intereses.join(", ")}.
            </p>
          </div>
          <div className="max-w-sm space-y-1.5 sm:text-right">
            <Insignia cuadrante={cuadrante}>{info.titulo}</Insignia>
            <p className="text-sm text-granito-600">Acción sugerida: {info.accion}</p>
            {sinHojas && <p className="text-xs text-granito-500">Provisional: aún no hay exámenes de {alumno.nombre}.</p>}
          </div>
        </div>
      </header>

      <section className="space-y-4">
        <h2 className="text-[1.625rem] font-light tracking-[-0.025em] text-rey-950">Participación y papel</h2>
        <FranjaMetricas titulo="Participación y papel" className="lg:grid-cols-3!">
          <TarjetaEstadistica
            titulo="Intervenciones en clase"
            valor={String(resumen.intervenciones)}
            cambioPts={null}
            grupo={`Solo para el tutor. Promedio del grupo: ${Math.round(GRUPO.intervenciones)} por alumno`}
          />
          <TarjetaEstadistica
            titulo="Calidad oral"
            valor={pct(resumen.calidadOral?.actual ?? null)}
            cambioPts={resumen.calidadOral ? cambioPts(resumen.calidadOral.cambio) : null}
            detalleCambio={resumen.calidadOral ? `desde ${pct(resumen.calidadOral.inicio)}` : undefined}
            grupo={`Solo para el tutor. Promedio del grupo: ${pct(GRUPO.calidadOral)}`}
          />
          <TarjetaEstadistica
            titulo="Desempeño en papel"
            valor={pct(resumen.papel?.actual ?? null)}
            cambioPts={resumen.papel ? cambioPts(resumen.papel.cambio) : null}
            detalleCambio={resumen.papel ? `desde ${pct(resumen.papel.inicio)}` : undefined}
            grupo={`Solo para el tutor. Promedio del grupo: ${pct(GRUPO.papel)}`}
          />
        </FranjaMetricas>
      </section>

      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-[1.625rem] font-light tracking-[-0.025em] text-rey-950">Progreso en papel</h2>
          <p className="text-sm text-granito-600">Avance de este alumno contra su propio punto de partida.</p>
        </div>
        <Tarjeta relleno="amplio">
          <Grafica titulo={`Avance en papel de ${alumno.nombre}`} series={serie} />
        </Tarjeta>
      </section>

      <section className="space-y-4">
        <h2 className="text-[1.625rem] font-light tracking-[-0.025em] text-rey-950">Mi marca y señales de progreso</h2>
        <TarjetaMetricas alumnoId={alumno.id} sesiones={SESIONES_DEMO_UNI} revisiones={REVISIONES_DEMO_UNI} nivel="universidad" />
      </section>

      <section className="space-y-4">
        <h2 className="text-[1.625rem] font-light tracking-[-0.025em] text-rey-950">Lo que domina</h2>
        {fortalezas.hojasBien.length === 0 && fortalezas.frasesBien.length === 0 ? (
          <p className="text-sm text-granito-500">Todavía no hay fortalezas registradas.</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            <Tarjeta>
              <p className="text-[0.8125rem] font-medium text-granito-600">
                Exámenes con 70 % o más: {fortalezas.hojasBien.length} de {fortalezas.hojas}
              </p>
              <ul className="mt-3 divide-y divide-hueso-300 text-sm">
                {fortalezas.hojasBien.map((h, i) => (
                  <li key={i} className="flex justify-between gap-4 py-2.5">
                    <span className="text-rey-950">{h.tema}</span>
                    <span className="tabular shrink-0 text-granito-600">
                      {h.aciertos} de {h.total}, {h.fecha}
                    </span>
                  </li>
                ))}
              </ul>
            </Tarjeta>
            <Tarjeta>
              <p className="text-[0.8125rem] font-medium text-granito-600">Frases bien dichas</p>
              <ul className="mt-3 divide-y divide-hueso-300 text-sm">
                {fortalezas.frasesBien.length === 0 && <li className="py-2.5 text-granito-500">Sin frases registradas.</li>}
                {fortalezas.frasesBien.slice(0, 3).map((f, i) => (
                  <li key={i} className="py-2.5 text-rey-950">
                    “{f.evidencia}”
                  </li>
                ))}
              </ul>
            </Tarjeta>
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-[1.625rem] font-light tracking-[-0.025em] text-rey-950">Cosas a trabajar</h2>
          <p className="text-sm text-granito-600">
            Son hipótesis del modelo, no veredictos. Antes de confirmarlas, escucha lo que el alumno piensa.
          </p>
        </div>
        <MetacognicionAlumno key={alumno.id} alumnoId={alumno.id} nombre={alumno.nombre} inicial={causas[alumno.id] ?? ""} />
        {errores.length === 0 ? (
          <p className="text-sm text-granito-500">Sin errores registrados en papel.</p>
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
                nivel="universidad"
              />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-[1.625rem] font-light tracking-[-0.025em] text-rey-950">Lo que dijo en clase</h2>
        {frases.length === 0 ? (
          <p className="text-sm text-granito-500">No hay participaciones registradas.</p>
        ) : (
          <ul className="divide-y divide-hueso-300 border-y border-hueso-300 text-[0.9375rem]">
            {frases.map((f, i) => (
              <li key={i} className="grid gap-x-6 gap-y-1 py-3.5 sm:grid-cols-[7rem_6rem_minmax(0,1fr)]">
                <span className="tabular text-sm text-granito-500">{f.fecha}</span>
                <span className="text-sm text-granito-600">{CALIDAD_TEXTO[f.calidad]}</span>
                <span className="text-rey-950">“{f.evidencia}”</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-[1.625rem] font-light tracking-[-0.025em] text-rey-950">Plan de trabajo</h2>
          <p className="text-sm text-granito-600">Pistas, no respuestas: el alumno llega a la solución con sus manos.</p>
        </div>
        <PlanTrabajo nombre={alumno.nombre} cuadrante={cuadrante} reporte={reporte} nivel="universidad" />
      </section>

      <RutaComplemento carrera={alumno.carrera} />

      <p className="border-t border-hueso-300 pt-4 text-xs text-granito-500">
        Espejo privado para el tutor. Grupo y datos ficticios. El tutor revisa y decide; el modelo no califica.
      </p>
    </div>
  );
}
