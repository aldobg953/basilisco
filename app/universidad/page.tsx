"use client";
// Panel del profesor universitario: el mismo cruce voz × papel del panel de primaria, sobre datos ficticios fijos.
import Link from "next/link";
import { useState } from "react";
import { ANALISIS_DEMO_UNI, REVISIONES_DEMO_UNI, SESIONES_DEMO_UNI } from "@/lib/demo";
import { GRUPO_UNI } from "@/lib/grupo";
import type { Cuadrante } from "@/lib/tipos";
import { CuadranteCard, MINUTOS_MISION, MisionCard, ParaManana, type Reporte } from "../_componentes/panel";
import { recientes } from "../_lib/progreso";
import { calcularMetricasUni } from "./_lib/datos";

const ORDEN: Cuadrante[] = ["callado-bien", "domina", "rezago-oculto", "parece-que-entiende"];

export default function PanelUniversidad() {
  const [reportes, setReportes] = useState<Reporte[]>(ANALISIS_DEMO_UNI.reportes);

  const ventana = recientes(SESIONES_DEMO_UNI, REVISIONES_DEMO_UNI);
  const metricas = calcularMetricasUni(ventana.sesiones, ventana.revisiones);
  // Igual que en primaria: sin hojas no hay cruce posible, así que no entran a los cuadrantes.
  const conDatos = metricas.filter((m) => m.desempenoPapel !== null);
  const dudas = ventana.sesiones.flatMap((s) => s.dudasGrupo);

  function editar(alumnoId: string, cambio: (r: Reporte) => Reporte) {
    setReportes((rs) => rs.map((r) => (r.alumnoId === alumnoId ? cambio(r) : r)));
  }

  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">
            {GRUPO_UNI.profesor} · {GRUPO_UNI.materia} · Grupo {GRUPO_UNI.grupo} · {GRUPO_UNI.institucion}
          </p>
          <h1 className="text-3xl font-bold">{GRUPO_UNI.tema}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/universidad/tutoria"
            className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
          >
            Alerta temprana (tutoría) →
          </Link>
          <Link
            href="/universidad/semaforo"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Semáforo de carreras →
          </Link>
          <Link
            href="/rutina"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Rutina del alumno (visión) →
          </Link>
        </div>
      </section>

      <p className="rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-500">
        Grupo y datos <b>ficticios</b> para el demo: aquí se muestran {GRUPO_UNI.alumnos.length} alumnos; un grupo real de{" "}
        {GRUPO_UNI.materia} tendría unos {GRUPO_UNI.tamanoReal}.
      </p>

      <section>
        <h2 className="mb-1 text-lg font-semibold">Voz × Papel</h2>
        <p className="mb-4 text-sm text-slate-500">
          Cruce de lo que cada alumno dijo en clase con lo que hizo en papel
          {ventana.desde ? ` desde el ${ventana.desde} (última semana)` : ""}. Espejo privado para ti, no un ranking.
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          {ORDEN.map((c) => (
            <CuadranteCard
              key={c}
              c={c}
              alumnos={conDatos.filter((m) => m.cuadrante === c)}
              grupo={GRUPO_UNI.alumnos}
              base="/universidad/alumno"
              nivel="universidad"
            />
          ))}
        </div>
      </section>

      <ParaManana dudas={dudas} metricas={conDatos} grupo={GRUPO_UNI.alumnos} />

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">Misiones fuera de la pantalla</h2>
          <p className="text-sm text-slate-500">
            Borrador: revisa y edita antes de firmar. Cada misión dura unos {MINUTOS_MISION} min y la evidencia regresa en papel.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {reportes.map((r) => (
            <MisionCard
              key={r.alumnoId}
              r={r}
              editar={(f) => editar(r.alumnoId, f)}
              grupo={GRUPO_UNI.alumnos}
              base="/universidad/alumno"
              whatsapp={false}
              nivel="universidad"
            />
          ))}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="font-semibold">Planeación de la semana</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {ANALISIS_DEMO_UNI.planeacion.sesiones.map((s, i) => (
              <li key={i} className="flex gap-3 border-t border-slate-100 pt-2">
                <span className="w-24 shrink-0 font-medium">{s.dia}</span>
                <span>{s.actividad}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
