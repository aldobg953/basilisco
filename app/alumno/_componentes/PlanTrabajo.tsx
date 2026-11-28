// Plan de trabajo del alumno: misión fuera de la pantalla (de getAnalisis) y pasos del maestro según su cuadrante.
// Regla: nunca dar la respuesta al alumno, solo pistas. La evidencia va en papel, nunca en foto del niño.
import Link from "next/link";
import { Icono } from "@/components/ui/Icono";
import type { Nivel } from "@/app/_componentes/nivel";
import type { Analisis, Cuadrante } from "@/lib/tipos";

type Reporte = Analisis["reportes"][number];

const MINUTOS_MISION = 15;

// Texto fijo por cuadrante. Sin cifras: solo acciones para el maestro.
export const PASOS_POR_CUADRANTE: Record<Cuadrante, string[]> = {
  domina: [
    "Ponle un problema un nivel más difícil y pídele que explique cómo lo resolvió.",
    "Deja que revise, sin darle la respuesta, el razonamiento de un compañero.",
    "Al cerrar la semana, pregúntale qué reto le sirvió y cuál no.",
  ],
  "callado-bien": [
    "Pídele una respuesta corta en voz alta al inicio de la clase, sin presión.",
    "Dale un rol visible en el equipo, como leer la pregunta o repartir el material.",
    "Pídele que escriba al lado de su respuesta cómo la pensó.",
  ],
  "parece-que-entiende": [
    "Pídele que explique con sus palabras una respuesta que ya dio, antes de corregirla.",
    "Pregúntale ¿cómo llegaste a eso?, en lugar de decirle si está bien o mal.",
    "Compara su explicación oral con su hoja; si no coinciden, retoma el tema con material concreto.",
  ],
  "rezago-oculto": [
    "Siéntalo cerca y trabaja con material concreto (hojas dobladas, fichas) antes que con la hoja.",
    "Dale pistas en pasos cortos; nunca la respuesta completa.",
    "Al terminar la clase, revisa su hoja con él y confirma la hipótesis de error.",
  ],
};

// Universidad: solo cambian los pasos que hablan de hojas o de material de primaria; el resto es el mismo.
const PASOS_UNIVERSIDAD: Record<Cuadrante, string[]> = {
  ...PASOS_POR_CUADRANTE,
  "parece-que-entiende": [
    "Pídele que explique con sus palabras una respuesta que ya dio, antes de corregirla.",
    "Pregúntale ¿cómo llegaste a eso?, en lugar de decirle si está bien o mal.",
    "Compara su explicación oral con su examen; si no coinciden, retoma el tema con ejemplos guiados.",
  ],
  "rezago-oculto": [
    "Siéntalo cerca y trabaja primero con ejemplos guiados en papel, antes de volver al examen.",
    "Dale pistas en pasos cortos; nunca la respuesta completa.",
    "Al terminar la clase, revisa su examen con él y confirma la hipótesis de error.",
  ],
};

// La evidencia de una misión va en papel, nunca en foto del niño (AGENTS.md, invariantes de pedagogía).
const evidenciaEnPapel = (texto: string, nivel: Nivel) =>
  /foto|fotograf|video|selfie/i.test(texto)
    ? nivel === "universidad"
      ? "Dibuja o escribe en tu cuaderno lo que hiciste."
      : "Dibuja o escribe en el recuadro de la hoja lo que hiciste."
    : texto;

type Props = {
  nombre: string;
  cuadrante: Cuadrante;
  reporte: Reporte | undefined;
  nivel?: Nivel;
};

export default function PlanTrabajo({ nombre, cuadrante, reporte, nivel = "primaria" }: Props) {
  return (
    <div className="space-y-4">
      {reporte ? (
        <>
          <p className="text-sm leading-relaxed text-granito-700">{reporte.diagnostico}</p>
          <div className="rounded-xl bg-white p-4 text-sm ring-1 ring-hueso-300">
            <p className="flex items-center gap-1.5 text-[0.8125rem] text-granito-500">
              <Icono nombre="flag" tamano={16} className="text-rey-600" />
              Misión fuera de la pantalla, unos {MINUTOS_MISION} min
            </p>
            <p className="mt-2 text-[0.9375rem] font-semibold tracking-[-0.015em] text-rey-950">{reporte.mision.titulo}</p>
            <p className="mt-1 leading-relaxed text-granito-700">{reporte.mision.instrucciones}</p>
            <p className="mt-3 text-xs text-granito-500">Evidencia en papel: {evidenciaEnPapel(reporte.mision.evidencia, nivel)}</p>
          </div>
        </>
      ) : (
        <p className="rounded-xl bg-white p-4 text-sm text-granito-500 ring-1 ring-hueso-300">
          Aún no hay misión para {nombre}.{" "}
          {nivel === "universidad" ? (
            <>
              Genera el diagnóstico desde el{" "}
              <Link href="/universidad" className="font-medium underline">
                panel del profesor
              </Link>
              .
            </>
          ) : (
            "Genera el diagnóstico desde el Panel."
          )}
        </p>
      )}

      <div>
        <h4 className="text-[0.9375rem] font-semibold tracking-[-0.015em] text-rey-950">Esta semana con {nombre}</h4>
        <ol className="mt-3 space-y-2.5 text-sm">
          {(nivel === "universidad" ? PASOS_UNIVERSIDAD : PASOS_POR_CUADRANTE)[cuadrante].map((p, i) => (
            <li key={p} className="flex gap-3">
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-hueso-200 text-[0.6875rem] font-medium text-granito-600 tabular-nums">
                {i + 1}
              </span>
              <span className="leading-relaxed text-granito-700">{p}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
