// Plan and problem states and severities: always color AND shape AND text.

import type { PlanState, ProblemState, ProblemType, Severity } from "./data";

type Shape = "triangle" | "diamond" | "circle" | "ring" | "square" | "half" | "check" | "dash" | "dashed";
export interface MarkMeta { label: string; color: string; shape: Shape; description: string }

export const SEVERITY: Record<Severity, MarkMeta> = {
  critical: { label: "Crítica", color: "#b42318", shape: "triangle", description: "Puede dañar a personas o datos, o dejar el producto inservible." },
  high: { label: "Alta", color: "#9c4608", shape: "diamond", description: "Rompe algo importante o expone información." },
  medium: { label: "Media", color: "#7a5c00", shape: "circle", description: "Molesta o limita, pero hay manera de seguir." },
  low: { label: "Baja", color: "#616161", shape: "ring", description: "Mejora pendiente sin efecto grave hoy." },
};
export const SEVERITY_ORDER: Severity[] = ["critical", "high", "medium", "low"];

export const PLAN_STATE: Record<PlanState, MarkMeta> = {
  done: { label: "Hecho", color: "#16692d", shape: "check", description: "Ya está en el código integrado." },
  doing: { label: "En curso", color: "#7a5c00", shape: "half", description: "Hay trabajo en una rama o PR sin integrar." },
  next: { label: "Siguiente", color: "#2340c8", shape: "ring", description: "Decidido; puede esperar a otro trabajo." },
  undecided: { label: "Por decidir", color: "#0e7490", shape: "dashed", description: "Falta elegir entre opciones antes de empezar." },
  dropped: { label: "Descartado", color: "#666666", shape: "dash", description: "Se decidió no hacerlo." },
};
export const PLAN_ORDER: PlanState[] = ["done", "doing", "next", "undecided", "dropped"];

export const PROBLEM_STATE: Record<ProblemState, MarkMeta> = {
  open: { label: "Abierto", color: "#b42318", shape: "ring", description: "Nadie lo ha resuelto." },
  decided: { label: "Decidido", color: "#2340c8", shape: "square", description: "Ya se eligió la solución; falta hacerla." },
  doing: { label: "En curso", color: "#7a5c00", shape: "half", description: "Se está resolviendo." },
  resolved: { label: "Resuelto", color: "#16692d", shape: "check", description: "Resuelto con commit y comprobación." },
  discarded: { label: "Descartado", color: "#666666", shape: "dash", description: "No se va a resolver; el motivo está anotado." },
};
export const PROBLEM_STATE_ORDER: ProblemState[] = ["open", "decided", "doing", "resolved", "discarded"];

export const PROBLEM_TYPE: Record<ProblemType, string> = {
  error: "Error",
  security: "Seguridad",
  performance: "Rendimiento",
  accessibility: "Accesibilidad",
  data: "Datos",
  debt: "Deuda",
  "missing-test": "Prueba faltante",
  contradiction: "Contradicción",
};

export function Mark({ meta, size = 14 }: { meta: MarkMeta; size?: number }) {
  const c = meta.color;
  const body = {
    triangle: <path d="M7 1.5 13 12.5H1Z" fill={c} />,
    diamond: <path d="M7 1 13 7 7 13 1 7Z" fill={c} />,
    circle: <circle cx="7" cy="7" r="5.5" fill={c} />,
    square: <rect x="2" y="2" width="10" height="10" rx="2" fill={c} />,
    ring: <circle cx="7" cy="7" r="5" fill="none" stroke={c} strokeWidth="2" />,
    dashed: <circle cx="7" cy="7" r="5" fill="none" stroke={c} strokeWidth="2" strokeDasharray="3 2.4" />,
    half: <><circle cx="7" cy="7" r="5" fill="none" stroke={c} strokeWidth="2" /><path d="M7 2a5 5 0 0 0 0 10Z" fill={c} /></>,
    check: <><circle cx="7" cy="7" r="6" fill={c} /><path d="m4.2 7.2 2 2 3.6-4" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></>,
    dash: <><circle cx="7" cy="7" r="5" fill="none" stroke={c} strokeWidth="2" /><path d="M4.5 7h5" stroke={c} strokeWidth="2" strokeLinecap="round" /></>,
  }[meta.shape];
  return <svg className="mark" width={size} height={size} viewBox="0 0 14 14" role="img" aria-label={meta.label}><title>{meta.label}</title>{body}</svg>;
}

/** Mark plus its word, so state never depends on color alone. */
export function MarkLabel({ meta }: { meta: MarkMeta }) {
  return <span className="mark-label" style={{ color: meta.color }}><Mark meta={meta} /> {meta.label}</span>;
}
