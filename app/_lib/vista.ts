"use client";
// Estado de la vista del maestro que vive solo en el navegador (front):
// - el último diagnóstico generado (o el de demo) y las ediciones del maestro antes de firmar;
// - las confirmaciones del maestro sobre la hipótesis de error ("sí", "no", "no sé");
// - la causa que el alumno escribió primero ("yo creo que me equivoqué porque…").
// No toca lib/almacen.ts; usa claves propias de localStorage.
import { ANALISIS_DEMO } from "@/lib/demo";
import type { Analisis } from "@/lib/tipos";

const K_ANALISIS = "sinapsis:vista:analisis";
const K_CONFIRMA = "sinapsis:vista:confirmaciones";
const K_CAUSA = "sinapsis:vista:causa-alumno";
const EVENTO = "sinapsis:vista:cambio";

function leer<T>(k: string, porDefecto: T): T {
  if (typeof window === "undefined") return porDefecto;
  const raw = localStorage.getItem(k);
  return raw ? (JSON.parse(raw) as T) : porDefecto;
}
function escribir<T>(k: string, v: T) {
  localStorage.setItem(k, JSON.stringify(v));
  window.dispatchEvent(new Event(EVENTO));
}

export const getAnalisis = () => leer<Analisis>(K_ANALISIS, ANALISIS_DEMO);
export const guardarAnalisis = (a: Analisis) => escribir(K_ANALISIS, a);
export const esAnalisisDemo = () => typeof window !== "undefined" && !localStorage.getItem(K_ANALISIS);

export type Confirmacion = "si" | "no" | "no-se";
/** clave: `${alumnoId}:${tipoError}` */
export const getConfirmaciones = () => leer<Record<string, Confirmacion>>(K_CONFIRMA, {});
export const confirmar = (alumnoId: string, tipo: string, c: Confirmacion) =>
  escribir(K_CONFIRMA, { ...getConfirmaciones(), [`${alumnoId}:${tipo}`]: c });

/** Lo que el alumno escribió sobre su error, capturado por el maestro. clave: alumnoId */
export const getCausasAlumno = () => leer<Record<string, string>>(K_CAUSA, {});
export const guardarCausaAlumno = (alumnoId: string, texto: string) =>
  escribir(K_CAUSA, { ...getCausasAlumno(), [alumnoId]: texto });

export function reiniciarVista() {
  [K_ANALISIS, K_CONFIRMA, K_CAUSA].forEach((k) => localStorage.removeItem(k));
  window.dispatchEvent(new Event(EVENTO));
}

export function alCambiarVista(cb: () => void) {
  window.addEventListener(EVENTO, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENTO, cb);
    window.removeEventListener("storage", cb);
  };
}
