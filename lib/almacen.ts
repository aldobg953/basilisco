"use client";
// Almacén compartido entre páginas: localStorage del navegador.
// Para el demo todo corre en la misma laptop/navegador, así que basta.
import type { Cuadrante, RevisionPapel, SesionClase } from "./tipos";
import { ALUMNOS } from "./grupo";
import { REVISIONES_DEMO, SESIONES_DEMO } from "./demo";

const K_SES = "sinapsis:sesiones";
const K_REV = "sinapsis:revisiones";
const EVENTO = "sinapsis:cambio";

function leer<T>(k: string, porDefecto: T[]): T[] {
  if (typeof window === "undefined") return porDefecto;
  const raw = localStorage.getItem(k);
  return raw ? (JSON.parse(raw) as T[]) : porDefecto;
}
function escribir<T>(k: string, v: T[]) {
  localStorage.setItem(k, JSON.stringify(v));
  window.dispatchEvent(new Event(EVENTO));
}

export const getSesiones = () => leer<SesionClase>(K_SES, SESIONES_DEMO);
export const getRevisiones = () => leer<RevisionPapel>(K_REV, REVISIONES_DEMO);

export const agregarSesion = (s: Omit<SesionClase, "id" | "fecha">) =>
  escribir(K_SES, [...getSesiones(), { ...s, id: crypto.randomUUID(), fecha: new Date().toISOString() }]);

export const agregarRevisiones = (rs: Omit<RevisionPapel, "id" | "fecha">[]) =>
  escribir(K_REV, [
    ...getRevisiones(),
    ...rs.map((r) => ({ ...r, id: crypto.randomUUID(), fecha: new Date().toISOString() })),
  ]);

export function reiniciarDemo() {
  localStorage.removeItem(K_SES);
  localStorage.removeItem(K_REV);
  window.dispatchEvent(new Event(EVENTO));
}

export function alCambiar(cb: () => void) {
  window.addEventListener(EVENTO, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENTO, cb);
    window.removeEventListener("storage", cb);
  };
}

// ---- Métricas por alumno: el cruce voz × papel ----
export type Metricas = {
  alumnoId: string;
  intervenciones: number;
  calidadOral: number; // 0..1
  desempenoPapel: number | null; // 0..1, null si no hay hojas
  cuadrante: Cuadrante;
};

const PESO = { correcta: 1, parcial: 0.5, incorrecta: 0 } as const;

export function calcularMetricas(sesiones: SesionClase[], revisiones: RevisionPapel[]): Metricas[] {
  return ALUMNOS.map((a) => {
    const ps = sesiones.flatMap((s) => s.participaciones).filter((p) => p.alumnoId === a.id);
    const intervenciones = ps.reduce((n, p) => n + p.intervenciones, 0);
    const calidadOral = ps.length ? ps.reduce((n, p) => n + PESO[p.calidad], 0) / ps.length : 0;
    const rs = revisiones.filter((r) => r.alumnoId === a.id && r.total > 0);
    const desempenoPapel = rs.length ? rs.reduce((n, r) => n + r.aciertos / r.total, 0) / rs.length : null;

    const habla = intervenciones >= 2;
    const bienPapel = (desempenoPapel ?? 0) >= 0.7;
    const cuadrante: Cuadrante = habla
      ? bienPapel
        ? "domina"
        : "parece-que-entiende"
      : bienPapel
        ? "callado-bien"
        : "rezago-oculto";
    return { alumnoId: a.id, intervenciones, calidadOral, desempenoPapel, cuadrante };
  });
}

export const CUADRANTES: Record<Cuadrante, { titulo: string; accion: string; color: string }> = {
  domina: { titulo: "Participa y domina", accion: "Retarlo con un nivel más", color: "emerald" },
  "callado-bien": { titulo: "Callado, pero bien en papel", accion: "Darle confianza para hablar", color: "sky" },
  "parece-que-entiende": { titulo: "Habla, pero falla en papel", accion: "Revisar si de verdad entendió", color: "amber" },
  "rezago-oculto": { titulo: "Rezago oculto", accion: "Atención urgente", color: "rose" },
};
