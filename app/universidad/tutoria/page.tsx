"use client";
// Alerta temprana para tutoría: quién está en riesgo en el grupo, con el mismo cruce voz × papel.
// Espejo privado para quien tutora: no es un ranking. El orden es el fijo del grupo (ORDEN_UNI).
import Link from "next/link";
import { CUADRANTES, type Metricas } from "@/lib/almacen";
import { SESIONES_DEMO_UNI, REVISIONES_DEMO_UNI } from "@/lib/demo";
import { GRUPO_UNI } from "@/lib/grupo";
import type { Cuadrante } from "@/lib/tipos";
import { EstadoVacio, FranjaMetricas, Icono, Insignia, Metrica, Tarjeta } from "@/components/ui";
import { erroresDe, lineaDeTiempo, miMarca, recientes, SIN_COMPARAR } from "../../_lib/progreso";
import { alumnoUni, calcularMetricasUni, ORDEN_UNI } from "../_lib/datos";

const EN_RIESGO: Cuadrante[] = ["rezago-oculto", "parece-que-entiende"];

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
const sinExamenes = metricas.filter((m) => m.desempenoPapel === null).length;

export default function Tutoria() {
  return (
    <div className="space-y-12">
      <header className="space-y-3">
        <Link href="/universidad" className="inline-flex items-center gap-1 text-sm text-granito-600 hover:text-rey-950">
          <Icono nombre="arrow_back" tamano={18} />
          Universidad
        </Link>
        <h1 className="text-[2.75rem] leading-[1.05] font-light tracking-[-0.035em] text-rey-950">Alerta temprana</h1>
        <p className="max-w-[64ch] text-[0.9375rem] text-granito-600">
          {GRUPO_UNI.materia}, grupo {GRUPO_UNI.grupo}
          {ventana.desde ? `, última semana desde el ${ventana.desde}` : ""}. Espejo privado para quien tutora, no un ranking: los
          alumnos van en el orden fijo del grupo. La lectura del modelo es una hipótesis; quien tutora decide y firma.
        </p>
      </header>

      <FranjaMetricas titulo="Resumen de la semana" className="lg:grid-cols-3!">
        <Metrica
          etiqueta="En alerta"
          valor={alertas.length}
          de={ORDEN_UNI.length}
          ayuda="Alumnos con exámenes en papel que caen en rezago oculto o parece que entiende."
        />
        <Metrica etiqueta="Sin alerta" valor={sinAlerta} de={ORDEN_UNI.length} ayuda="El resto del grupo en esta ventana." />
        <Metrica
          etiqueta="Sin exámenes aún"
          valor={sinExamenes}
          ayuda="Sin hojas no hay cruce voz × papel; no entran a la alerta para no levantar una falsa alarma."
        />
      </FranjaMetricas>

      {alertas.length === 0 ? (
        <EstadoVacio titulo="Nadie en alerta esta semana" descripcion="Vuelve después de la siguiente clase." />
      ) : (
        <ul className="grid gap-6 md:grid-cols-2">
          {alertas.map((m: Metricas) => {
            const alumno = alumnoUni(m.alumnoId);
            const info = CUADRANTES[m.cuadrante];
            const marca = miMarca(lineaDeTiempo(m.alumnoId, SESIONES_DEMO_UNI, REVISIONES_DEMO_UNI));
            const errores = erroresDe(m.alumnoId, REVISIONES_DEMO_UNI).slice(0, 2);
            return (
              <Tarjeta as="li" key={m.alumnoId} relleno="amplio" className="flex flex-col gap-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-[1.375rem] font-light tracking-[-0.02em] text-rey-950">
                      <Link href={`/universidad/alumno/${m.alumnoId}`} className="hover:text-rey-600">
                        {alumno?.nombre ?? m.alumnoId}
                      </Link>
                    </h2>
                    <p className="text-sm text-granito-600">{alumno?.carrera}</p>
                  </div>
                  <Insignia cuadrante={m.cuadrante}>{info.titulo}</Insignia>
                </div>

                <dl className="divide-y divide-hueso-300 border-y border-hueso-300 text-sm">
                  <div className="flex gap-4 py-2.5">
                    <dt className="w-28 shrink-0 text-granito-600">Tendencia</dt>
                    <dd className="text-rey-950">{marca ? marca.etiqueta : SIN_COMPARAR}</dd>
                  </div>
                  <div className="flex gap-4 py-2.5">
                    <dt className="w-28 shrink-0 text-granito-600">Error frecuente</dt>
                    <dd className="space-y-1 text-rey-950">
                      {errores.length === 0 && <span className="text-granito-500">Sin errores registrados en papel.</span>}
                      {errores.map((e) => (
                        <p key={e.tipo}>
                          {e.tipo}, {e.veces} {e.veces === 1 ? "vez" : "veces"}{" "}
                          <span className="text-granito-500">(hipótesis)</span>
                        </p>
                      ))}
                    </dd>
                  </div>
                </dl>

                <div className="flex gap-3 text-sm">
                  <Icono nombre="lightbulb" tamano={20} className="mt-px text-rey-600" />
                  <p className="text-granito-700">
                    <span className="font-medium text-rey-950">Siguiente paso: </span>
                    {SIGUIENTE_PASO[m.cuadrante]}
                  </p>
                </div>
              </Tarjeta>
            );
          })}
        </ul>
      )}

      <p className="border-t border-hueso-300 pt-4 text-xs text-granito-500">Grupo y datos ficticios para el demo.</p>
    </div>
  );
}
