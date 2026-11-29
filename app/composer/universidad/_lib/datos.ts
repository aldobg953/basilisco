// Capa de datos del composer universitario (cliente y servidor).
// Tipos del contrato real: lib/registro/contrato.ts (manda sobre db/contratos.md).
// Intenta el registro real (/api/registro/alumnos/:id/hoy y /marca) y, si responde 404/503 o no hay red, cae a los datos de ejemplo.
// Nada de aquí trae respuestas, hipótesis ni datos de otro alumno.

// Formas del contrato real (lib/registro/contrato.ts manda). Solo tipos: el Zod no viaja al navegador.
import type { z } from "zod";
import type { Alumno, RespuestaHoy, RespuestaMarca, Tarea, CuerpoRespuestas as CuerpoRespuestasZ } from "@/lib/registro/contrato";

export type { Alumno, Tarea };
export type Id = string;
export type Hoy = z.infer<typeof RespuestaHoy>;
export type Marca = z.infer<typeof RespuestaMarca>;

/** Lo que el contrato del alumno aún no trae y el composer necesita (ver el reporte del PR). Solo existe en los datos de ejemplo. */
export type Extras = {
  materia: { nombre: string; corto: string; grupo: string; profesor: string; temaActual: string; unidades: { nombre: string; clases: { fecha: string; temas: string[] }[] }[] };
  /** Hojas revisadas y firmadas por su profesor: lo único que se muestra como calificación. */
  hojas: { fecha: string; tema: string; aciertos: number; total: number }[];
};

export type DatosAlumno = { hoy: Hoy; marca: Marca | null; extras: Extras | null; origen: "registro" | "ejemplo" };

/** Enunciado tal como lo pinta el composer. El contrato lo deja como `unknown`; estas son las formas que sabemos pintar. */
export type Enunciado = {
  /** Tipo de problema (campo del contrato). */
  tipo?: string;
  texto: string;
  formato: "opcion" | "numero" | "hueco" | "ordenar" | "abierta";
  pasos?: string[];
  opciones?: string[];
  piezas?: { id: string; texto: string }[];
};

export function leerEnunciado(e: unknown): Enunciado {
  if (typeof e === "string") return { texto: e, formato: "abierta" };
  if (e && typeof e === "object") {
    const x = e as Partial<Enunciado> & { texto?: string | null };
    const formatos = ["opcion", "numero", "hueco", "ordenar", "abierta"];
    const formato = (formatos.includes(String(x.formato)) ? x.formato : formatos.includes(String(x.tipo)) ? x.tipo : "abierta") as Enunciado["formato"];
    return { ...x, texto: typeof x.texto === "string" ? x.texto : "Sin dato", formato };
  }
  return { texto: "Sin dato", formato: "abierta" };
}

// ───────────────────────── Ids ─────────────────────────
// Hoy los alumnos del demo se llaman por texto ("valeria"). El registro usa UUID opacos.
// UNA sola función traduce; cuando el inicio de sesión real llegue, se cambia aquí.

function hex(texto: string, largo: number) {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  let out = "";
  while (out.length < largo) {
    for (let i = 0; i < texto.length; i++) {
      h1 = Math.imul(h1 ^ texto.charCodeAt(i), 16777619) >>> 0;
      h2 = Math.imul(h2 ^ texto.charCodeAt(i), 2246822519) >>> 0;
    }
    out += h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0");
    texto += out;
  }
  return out.slice(0, largo);
}

/** UUID estable (forma v4) a partir de un texto: para los ids de ejemplo. */
export function uuidDe(texto: string): Id {
  const h = hex(texto, 32);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

export const idRegistro = (alumnoComposer: string): Id => uuidDe(`alumno:${alumnoComposer}`);

// ───────────────────────── Carga ─────────────────────────

const RESPALDO = new Set([404, 503]);

async function intentar<T>(url: string, senal?: AbortSignal): Promise<T | "respaldo"> {
  try {
    const r = await fetch(url, { signal: senal ?? AbortSignal.timeout(2500), cache: "no-store" });
    if (RESPALDO.has(r.status) || !r.ok) return "respaldo";
    return (await r.json()) as T;
  } catch {
    return "respaldo";
  }
}

/**
 * Datos del alumno: registro real si responde; si no, el respaldo (el servidor lo arma directo, el navegador lo pide a
 * /api/composer/datos). `base` es el origen ("" en el navegador).
 */
export async function cargarDatos(alumno: string, base: string, respaldo: () => Promise<DatosAlumno>, senal?: AbortSignal): Promise<DatosAlumno> {
  const id = idRegistro(alumno);
  const hoy = await intentar<Hoy>(`${base}/api/registro/alumnos/${id}/hoy`, senal);
  if (hoy === "respaldo") return respaldo();
  const marca = await intentar<Marca>(`${base}/api/registro/alumnos/${id}/marca?dominio=mat.calculo`, senal);
  return { hoy, marca: marca === "respaldo" ? null : marca, extras: null, origen: "registro" };
}

export const cargarDatosCliente = (alumno: string, senal?: AbortSignal) =>
  cargarDatos(alumno, "", async () => {
    const r = await fetch(`/api/composer/datos?alumno=${encodeURIComponent(alumno)}`, { cache: "no-store", signal: senal });
    if (!r.ok) throw new Error("sin datos");
    return (await r.json()) as DatosAlumno;
  }, senal);

// ───────────────────────── Respuestas al registro ─────────────────────────
// Sobre una tarea asignada se manda lo que hizo: su respuesta, su causa (antes de cualquier corrección) y su confianza previa.
// Si el registro no está (404/503), queda pendiente en este navegador.

export type CuerpoRespuestas = z.input<typeof CuerpoRespuestasZ>;

export function cuerpoRespuestas(itemId: Id, valor: unknown, causa: string, confianza: number | null, pistasUsadas: number): CuerpoRespuestas {
  const respuestas: CuerpoRespuestas["respuestas"] = [{ itemId, tipo: "respuesta_en_pantalla", contenido: valor, pistasUsadas }];
  if (causa.trim()) respuestas.push({ itemId, tipo: "causa_propia", contenido: causa.trim() });
  if (confianza !== null) respuestas.push({ itemId, tipo: "confianza_previa", contenido: confianza });
  return { respuestas };
}

const CLAVE_PENDIENTES = "sinapsis:composer-uni:pendientes";

export type EnvioRegistro = "enviado" | "pendiente" | "sin_consentimiento";

export async function enviarRespuestas(aplicacionId: Id, cuerpo: CuerpoRespuestas): Promise<EnvioRegistro> {
  try {
    const r = await fetch(`/api/registro/aplicaciones/${aplicacionId}/respuestas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cuerpo),
    });
    if (r.ok) return "enviado";
    const e = (await r.json().catch(() => null)) as { codigo?: string } | null;
    if (e?.codigo === "sin_consentimiento") return "sin_consentimiento";
  } catch {
    // sin red: queda pendiente
  }
  try {
    const previos = JSON.parse(localStorage.getItem(CLAVE_PENDIENTES) ?? "[]") as unknown[];
    localStorage.setItem(CLAVE_PENDIENTES, JSON.stringify([...(Array.isArray(previos) ? previos : []), { aplicacionId, cuerpo, en: new Date().toISOString() }].slice(-100)));
  } catch {
    // navegador sin almacenamiento: se pierde el pendiente, no la conversación
  }
  return "pendiente";
}

// ───────────────────────── Vistas (las mismas en el chat y en los menús) ─────────────────────────

export const CLASE_TEXTO: Record<Tarea["clase"], string> = { hoja: "Hoja", mision: "Misión", defensa: "Defensa oral" };

export function vistaTarea(t: Tarea) {
  return {
    aplicacionId: t.aplicacionId,
    clase: t.clase,
    titulo: t.titulo,
    codigo: t.codigo,
    lugar: t.lugar,
    problemas: t.problemas.length,
    asignadaEn: t.asignadaEn,
    devuelta: t.devuelta,
  };
}

export type VistaTarea = ReturnType<typeof vistaTarea>;

export function pasosDe(t: Tarea): string[] {
  if (t.clase === "defensa") return ["Repasa cómo resolviste tu hoja", "Elige un paso que puedas explicar en un minuto", "Tu profe agenda la defensa en el aula"];
  if (t.clase === "mision") {
    const e = leerEnunciado(t.problemas[0]?.enunciado);
    const frases = e.texto.split(/(?<=\.)\s+/).filter((f) => f.trim().length > 3);
    return [...frases, ...(e.pasos ?? []).map((p) => `Entrega: ${p}`)];
  }
  return t.problemas.map((p) => `Problema ${p.orden}: ${leerEnunciado(p.enunciado).texto}`);
}

