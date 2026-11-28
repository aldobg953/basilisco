"use client";
// Panel del profesor universitario: el mismo cruce voz × papel del panel de primaria, sobre datos ficticios fijos.
import Link from "next/link";
import { useState } from "react";
import { Icono } from "@/components/ui";
import { ANALISIS_DEMO_UNI, REVISIONES_DEMO_UNI, SESIONES_DEMO_UNI } from "@/lib/demo";
import { GRUPO_UNI } from "@/lib/grupo";
import { MINUTOS_MISION, MisionCard, ParaManana, type Reporte } from "../_componentes/panel";
import { VozPorPapel } from "../_componentes/VozPorPapel";
import { recientes } from "../_lib/progreso";
import { calcularMetricasUni } from "./_lib/datos";

// Un mosaico por sección: el color vive en la imagen, no en cajas pintadas.
const SECCIONES = [
  {
    href: "/universidad/tutoria",
    img: "/universidad/tutoria.jpg",
    icono: "support_agent",
    titulo: "Alerta temprana",
    texto: "Quién necesita una conversación esta semana, con el siguiente paso sugerido.",
    obra: "Biblioteca de Leiden, Woudanus, 1610",
  },
  {
    href: "/universidad/semaforo",
    img: "/universidad/semaforo.jpg",
    icono: "map",
    titulo: "Semáforo de carreras",
    texto: "Señal de demanda por campo en Chihuahua. Guía para conversar, no un ranking.",
    obra: "Valle de México, José María Velasco, 1888",
  },
  {
    href: "/rutina",
    img: "/universidad/rutina.jpg",
    icono: "fitness_center",
    titulo: "Rutina del alumno",
    texto: "Series de problemas como en el gimnasio: cada pista es una pregunta, nunca la respuesta.",
    obra: "Gymnastiek, G. L. Funke, Rijksmuseum",
  },
];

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
    <div className="space-y-16">
      <header className="space-y-3 pt-2">
        <p className="text-[0.9375rem] text-granito-600">
          {GRUPO_UNI.profesor}, {GRUPO_UNI.materia}, grupo {GRUPO_UNI.grupo}, {GRUPO_UNI.institucion}
        </p>
        <h1 className="max-w-[22ch] text-[2.75rem] leading-[1.05] font-light tracking-[-0.035em] text-rey-950 sm:text-[3.25rem]">
          {GRUPO_UNI.tema}
        </h1>
        <p className="max-w-[60ch] text-[0.9375rem] text-granito-600">
          Tú eres el coach: Sinapsis te dice quién habla y no resuelve, quién resuelve y no habla, y qué rutina le toca a cada
          quien. Datos ficticios: aquí hay {GRUPO_UNI.alumnos.length} alumnos; un grupo real de {GRUPO_UNI.materia} tendría
          unos {GRUPO_UNI.tamanoReal}.
        </p>
      </header>

      <section aria-label="Secciones" className="grid gap-6 md:grid-cols-3">
        {SECCIONES.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className="group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-hueso-200 md:aspect-[3/4]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={s.img}
              alt=""
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
            <span className="absolute inset-0 bg-[linear-gradient(to_top,rgb(6_10_30/0.9)_0%,rgb(6_10_30/0.62)_42%,rgb(6_10_30/0.08)_75%,transparent_100%)]" />
            <span className="absolute inset-x-5 bottom-5 text-white">
              <span className="flex items-center gap-2 text-[1.375rem] leading-tight font-normal tracking-[-0.02em]">
                <Icono nombre={s.icono} tamano={22} />
                {s.titulo}
              </span>
              <span className="mt-2 block text-sm leading-snug text-white/85">{s.texto}</span>
              <span className="mt-3 block text-[0.6875rem] text-white/65">{s.obra}</span>
            </span>
          </Link>
        ))}
      </section>

      <section className="space-y-5">
        <div className="space-y-1">
          <h2 className="text-[1.625rem] font-light tracking-[-0.025em] text-rey-950">Voz × Papel</h2>
          <p className="max-w-[64ch] text-sm text-granito-600">
            Lo que cada alumno dijo en clase cruzado con lo que hizo en papel
            {ventana.desde ? `, desde el ${ventana.desde}` : ""}. Espejo privado para ti, no un ranking.
          </p>
        </div>
        <VozPorPapel metricas={conDatos} grupo={GRUPO_UNI.alumnos} base="/universidad/alumno" sinPapel="sin exámenes" />
      </section>

      <ParaManana dudas={dudas} metricas={conDatos} grupo={GRUPO_UNI.alumnos} />

      <section className="space-y-5">
        <div className="space-y-1">
          <h2 className="text-[1.625rem] font-light tracking-[-0.025em] text-rey-950">Misiones fuera de la pantalla</h2>
          <p className="max-w-[64ch] text-sm text-granito-600">
            Borrador: revisa y edita antes de firmar. Cada misión dura unos {MINUTOS_MISION} min y la evidencia regresa en papel.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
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
      </section>

      <section className="space-y-4">
        <h2 className="text-[1.625rem] font-light tracking-[-0.025em] text-rey-950">Planeación de la semana</h2>
        <ul className="divide-y divide-hueso-300 border-y border-hueso-300 text-[0.9375rem]">
          {ANALISIS_DEMO_UNI.planeacion.sesiones.map((s, i) => (
            <li key={i} className="flex gap-6 py-3.5">
              <span className="w-24 shrink-0 font-medium text-rey-950">{s.dia}</span>
              <span className="text-granito-700">{s.actividad}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
