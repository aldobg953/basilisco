"use client";
// Alerta temprana para tutoría: quién está en riesgo en el grupo, con el mismo cruce voz × papel.
// Espejo privado para quien tutora: no es un ranking. El orden es el fijo del grupo (ORDEN_UNI).
import Link from "next/link";
import { CUADRANTES, type Metricas } from "@/lib/almacen";
import { SESIONES_DEMO_UNI, REVISIONES_DEMO_UNI } from "@/lib/demo";
import { GRUPO_UNI } from "@/lib/grupo";
import type { Cuadrante } from "@/lib/tipos";
import { erroresDe, lineaDeTiempo, miMarca, recientes, SIN_COMPARAR } from "../../_lib/progreso";
import { alumnoUni, calcularMetricasUni, ORDEN_UNI } from "../_lib/datos";

const EN_RIESGO: Cuadrante[] = ["rezago-oculto", "parece-que-entiende"];

const COLORES_BADGE: Record<string, string> = {
  emerald: "bg-emerald-100 text-emerald-800",
  sky: "bg-sky-100 text-sky-800",
  amber: "bg-amber-100 text-amber-800",
  rose: "bg-rose-100 text-rose-800",
};

// Sugerencias para quien tutora: nunca la respuesta, solo pistas y ejercicios parecidos.
const SIGUIENTE_PASO: Partial<Record<Cuadrante, string>> = {
  "rezago-oculto":
    "Pregúntale en privado cómo resolvió el último ejercicio y ofrécele un ejercicio parecido (sin darle la respuesta).",
  "parece-que-entiende":
    "Pídele que explique por escrito, con sus palabras, el último ejercicio que falló y por qué cree que se equivocó (puede decir 'no sé').",
};

const ventana = recientes(SESIONES_DEMO_UNI, REVISIONES_DEMO_UNI);
const metricas = calcularMetricasUni(ventana.sesiones, ventana.revisiones);

// Sin hojas no hay cruce posible, así que no entran (mismo criterio que el panel).
// Se recorre ORDEN_UNI para que el orden sea el del grupo y nunca el de un puntaje.
const alertas = ORDEN_UNI.flatMap((id) => {
  const m = metricas.find((x) => x.alumnoId === id);
  return m && m.desempenoPapel !== null && EN_RIESGO.includes(m.cuadrante) ? [m] : [];
});
const sinAlerta = ORDEN_UNI.length - alertas.length;

export default function Tutoria() {
  return (
    <div className="space-y-6">
      <section>
        <Link href="/universidad" className="text-sm text-slate-500 hover:underline">
          ← Panel universitario
        </Link>
        <h1 className="text-3xl font-bold">Alerta temprana · {GRUPO_UNI.materia}</h1>
        {ventana.desde && <p className="text-sm text-slate-500">Última semana, desde el {ventana.desde}.</p>}
      </section>

      <p className="rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-600">
        Espejo privado para quien tutora, no un ranking: los alumnos aparecen en el orden fijo del grupo. La lectura del
        modelo es una hipótesis; quien tutora decide y firma.
      </p>

      {alertas.length === 0 ? (
        <p className="text-slate-600">Nadie en alerta esta semana.</p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {alertas.map((m: Metricas) => {
            const alumno = alumnoUni(m.alumnoId);
            const info = CUADRANTES[m.cuadrante];
            const marca = miMarca(lineaDeTiempo(m.alumnoId, SESIONES_DEMO_UNI, REVISIONES_DEMO_UNI));
            const errores = erroresDe(m.alumnoId, REVISIONES_DEMO_UNI).slice(0, 2);
            return (
              <li key={m.alumnoId} className="space-y-2 rounded-xl border-2 border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-semibold">
                    <Link href={`/universidad/alumno/${m.alumnoId}`} className="hover:underline">
                      {alumno?.nombre ?? m.alumnoId}
                    </Link>
                  </h2>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${COLORES_BADGE[info.color]}`}>
                    {info.titulo}
                  </span>
                </div>
                <p className="text-sm text-slate-500">{alumno?.carrera}</p>
                <p className="text-sm">{marca ? `Tendencia: ${marca.etiqueta}` : SIN_COMPARAR}</p>
                {errores.length === 0 && <p className="text-sm text-slate-400">Sin errores registrados en papel.</p>}
                {errores.map((e) => (
                  <p key={e.tipo} className="text-sm">
                    Error frecuente (hipótesis): {e.tipo} · {e.veces} {e.veces === 1 ? "vez" : "veces"}
                  </p>
                ))}
                <p className="rounded-lg bg-slate-50 p-3 text-sm">
                  <span className="font-semibold">Siguiente paso sugerido: </span>
                  {SIGUIENTE_PASO[m.cuadrante]}
                </p>
              </li>
            );
          })}
        </ul>
      )}

      <p className="text-sm text-slate-500">Sin alerta: {sinAlerta} {sinAlerta === 1 ? "alumno" : "alumnos"}.</p>

      <p className="rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-500">
        Grupo y datos <b>ficticios</b> para el demo.
      </p>
    </div>
  );
}
