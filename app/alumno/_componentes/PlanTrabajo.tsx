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
          <p className="text-sm text-slate-600">{reporte.diagnostico}</p>
          <div className="rounded-lg bg-violet-50 p-3 text-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-violet-700">
              Misión fuera de la pantalla · unos {MINUTOS_MISION} min
            </p>
            <p className="mt-1 font-semibold text-violet-800"><Icono nombre="flag" /> {reporte.mision.titulo}</p>
            <p className="mt-1">{reporte.mision.instrucciones}</p>
            <p className="mt-2 text-xs text-slate-600">Evidencia en papel: {evidenciaEnPapel(reporte.mision.evidencia, nivel)}</p>
          </div>
        </>
      ) : (
        <p className="rounded-lg border border-dashed border-slate-300 p-3 text-sm text-slate-500">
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
        <h4 className="font-semibold">Esta semana con {nombre}</h4>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
          {(nivel === "universidad" ? PASOS_UNIVERSIDAD : PASOS_POR_CUADRANTE)[cuadrante].map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ol>
      </div>
    </div>
  );
}
