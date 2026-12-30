import type { Status } from "./data";

// Hues for domains known today; unknown (new or discovered) domains get a stable
// colour from the fallback palette, so new domains need no UI change.
const KNOWN_HUES: Record<string, string> = {
  sheets: "#2f7d6d",
  class: "#b4691f",
  panel: "#2340c8",
  groups: "#5f7a2e",
  registry: "#3b6ea5",
  engine: "#a14a3d",
  families: "#8a6f3c",
  "student-chat": "#2a8aa0",
  university: "#6b7a8f",
  showcase: "#a87c2a",
  platform: "#78859b",
  foundation: "#8d8d8d",
};
const FALLBACK = ["#2f7d6d", "#b4691f", "#3b6ea5", "#5f7a2e", "#a14a3d", "#2a8aa0", "#8a6f3c", "#6b7a8f"];

export function domainHue(id: string): string {
  if (KNOWN_HUES[id]) return KNOWN_HUES[id];
  if (id.startsWith("discovered:")) return "#9e9e9e";
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return FALLBACK[h % FALLBACK.length];
}

export interface StatusMeta {
  label: string;
  short: string;
  color: string;
  fill: "solid" | "half" | "hollow";
  dash?: string;
  description: string;
}

export const STATUS: Record<Status, StatusMeta> = {
  verified: { label: "Verificada", short: "Verif.", color: "#16692d", fill: "solid", description: "Código completo y pruebas de integración que pasaron en la ejecución registrada." },
  implemented: { label: "Implementada", short: "Impl.", color: "#2340c8", fill: "solid", description: "Código completo, sin validación suficiente registrada." },
  in_progress: { label: "En implementación", short: "En curso", color: "#7a5c00", fill: "half", description: "Parte del código existe, o el trabajo está en una rama sin integrar." },
  blocked: { label: "Bloqueada", short: "Bloq.", color: "#b42318", fill: "hollow", description: "No implementada y depende de algo que tampoco lo está." },
  planned: { label: "Planeada", short: "Plan", color: "#0e7490", fill: "hollow", dash: "3 3", description: "Objetivo declarado con fuente citada; sin código todavía." },
  deprecated: { label: "Obsoleta", short: "Obs.", color: "#666666", fill: "hollow", description: "Declarada como reemplazada." },
  unknown: { label: "Sin evidencia", short: "?", color: "#666666", fill: "hollow", dash: "1 3", description: "Sin evidencia resoluble y sin plan citado. Atlas no adivina." },
};

export const STATUS_PLURAL: Record<Status, string> = {
  verified: "verificadas", implemented: "implementadas", in_progress: "en implementación", blocked: "bloqueadas", planned: "planeadas", deprecated: "obsoletas", unknown: "sin evidencia",
};

export const CERTAINTY: Record<string, { label: string; color: string; description: string }> = {
  confirmed: { label: "Confirmada", color: "#16692d", description: "Toda su evidencia de código existe en esta revisión." },
  inferred: { label: "Inferida", color: "#7a5c00", description: "Interpretación razonable del código que necesita confirmación." },
  planned: { label: "Planeada", color: "#0e7490", description: "Declarada como objetivo; no implementada." },
  stale: { label: "Desactualizada", color: "#b42318", description: "Declarada como confirmada, pero su evidencia ya no existe." },
  unconfirmed: { label: "Sin confirmar", color: "#7a5c00", description: "Declarada, pero el código no muestra la conexión." },
};

// Structural edge kinds are derived from imports and foreign keys.
export const EDGE_KIND: Record<string, string> = {
  invokes: "invoca servicios",
  "accesses-data": "accede a sus datos",
  "uses-model": "usa sus modelos",
  "shares-contract": "comparte contratos",
  "uses-dependency": "usa sus comprobaciones de acceso",
  "uses-core": "usa su núcleo",
  references: "referencia sus tablas (FK)",
  triggers: "dispara",
  "belongs-to": "pertenece a",
  reads: "lee",
  copies: "copia",
  "guarded-by": "protegido por",
  planned: "planeada",
};

export const STEP_KIND: Record<string, string> = {
  request: "Petición",
  validation: "Validación",
  query: "Consulta",
  "state-change": "Cambio de estado",
  event: "Evento",
  response: "Respuesta",
  error: "Error",
  operation: "Operación",
};

export const KIND_LABEL: Record<string, string> = {
  core: "Dominio central",
  supporting: "Dominio de soporte",
  foundation: "Fundación técnica",
  discovered: "Descubierto sin declarar",
};

export const OUT_COLOR = "#b03a00"; // this domain depends on…
export const IN_COLOR = "#1f64b0"; // …depends on this domain
export const ADDED = "#16692d";
export const REMOVED = "#b42318";
export const CHANGED = "#7a5c00";

// Tokens follow AGENTS.md Rule #3 of this repository: theme colors used inside the SVG map,
// where CSS variables are not available to every attribute.
export const INK = "#1e1e1e";
export const PAPER = "#ffffff";
export const CANVAS = "#fafafa";
export const BRAND = "#2340c8";
export const EDGE = "#9e9e9e";
export const FAINT = "#e0e0e0";

// Domain hues are mid-tones for fills and strokes; text on white needs a darker ink.
export function domainInk(id: string): string {
  const hex = domainHue(id).slice(1);
  const mix = (i: number) => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.68 + 0x1e * 0.32);
  return `#${[0, 2, 4].map((i) => mix(i).toString(16).padStart(2, "0")).join("")}`;
}
