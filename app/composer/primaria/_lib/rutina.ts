"use client";
// Rutina del composer de primaria: arma la serie del día con los errores del propio niño y guarda lo que hizo.
// Ejercicios del banco compartido (app/_lib/practica.ts): los mismos que imprime /fichas. Sin red ni API.
// Lo único nuevo que se guarda: los resultados de la rutina (para la racha y "Mi marca"), en localStorage propio.
import type { DiaRacha } from "@/components/ui";
import type { RevisionPapel } from "@/lib/tipos";
import { BANCO, CALENTAMIENTO, ejerciciosALaMedida, filasDeErrores, tiposAPracticar, type EjercicioBanco } from "@/app/_lib/practica";

/** Pista 1 de cada ejercicio: una pregunta guía general por tipo de error. La pista 2 es la del banco. Nunca la respuesta. */
const PREGUNTA_GUIA: Record<string, string> = {
  Comparación: "¿Dibujaste los dos enteros del mismo tamaño? Compara los pedazos, no los números.",
  Representación: "Cuenta tus partes. ¿Todas son del mismo tamaño?",
  Lectura: "Señala el número de arriba y el de abajo. ¿Qué cuenta cada uno?",
};
const PREGUNTA_CALENTAMIENTO = "Imagina que doblas tu círculo como una tortilla. ¿Cómo quedan los dos lados?";
const PREGUNTA_GENERAL = "Lee el ejercicio otra vez, despacio. ¿Qué te pide dibujar?";

export const DISCOS = 2; // un disco por pista
export const MAX_EJERCICIOS = 5; // calentamiento + 4

export type EjercicioRutina = EjercicioBanco & {
  /** Tipo de error que entrena; null en el calentamiento. */
  tipo: string | null;
  /** Pistas graduadas: de la pregunta general a la pista concreta del banco. */
  pistas: [string, string];
};

export type Rutina = {
  /** `errores`: lo que se le cruzó en su hoja. `repaso`: no hay errores pendientes, se repasa para no perder fuerza. */
  modo: "errores" | "repaso";
  tipos: string[];
  ejercicios: EjercicioRutina[];
};

const tipoDe = (id: string) => Object.entries(BANCO).find(([, xs]) => xs.some((e) => e.id === id))?.[0] ?? null;

function conPistas(e: EjercicioBanco, tipo: string | null): EjercicioRutina {
  const guia = tipo ? (PREGUNTA_GUIA[tipo] ?? PREGUNTA_GENERAL) : PREGUNTA_CALENTAMIENTO;
  return { ...e, tipo, pistas: [guia, e.pista] };
}

/**
 * La serie del día: calentamiento + hasta 4 ejercicios de sus tipos de error que se repiten o son nuevos,
 * en el mismo orden que la "Práctica a la medida" impresa. Cada rutina hecha rota el punto de partida dentro de cada tipo,
 * así el niño no repite la misma serie diario. Sin errores pendientes: repaso corto de lo que ya superó.
 */
export function armarRutina(alumnoId: string, revisiones: RevisionPapel[], rutinasHechas: number): Rutina {
  const desde = rutinasHechas % 3;
  const tipos = tiposAPracticar(alumnoId, revisiones);
  if (tipos.length) {
    const ejercicios = ejerciciosALaMedida(tipos, MAX_EJERCICIOS - 1, desde).map((e) => conPistas(e, tipoDe(e.id)));
    return { modo: "errores", tipos, ejercicios: [conPistas(CALENTAMIENTO, null), ...ejercicios] };
  }
  const superados = filasDeErrores(alumnoId, revisiones)
    .filter((f) => f.estado === "superado" && BANCO[f.tipo])
    .map((f) => f.tipo);
  const repaso = superados.length ? superados : Object.keys(BANCO);
  const ejercicios = ejerciciosALaMedida(repaso, 2, desde).map((e) => conPistas(e, tipoDe(e.id)));
  return { modo: "repaso", tipos: [...new Set(ejercicios.map((e) => e.tipo).filter((t): t is string => !!t))], ejercicios: [conPistas(CALENTAMIENTO, null), ...ejercicios] };
}

// ---- Resultados guardados ----
export type Resultado = "sola" | "con-pistas" | "para-clase";
export type RegistroEjercicio = { id: string; tipo: string | null; pistas: number; resultado: Resultado };
export type RegistroRutina = {
  /** ISO de cuando terminó. */
  fecha: string;
  /** Día local YYYY-MM-DD: con esto se cuenta la racha. */
  dia: string;
  ejercicios: RegistroEjercicio[];
  /** Respuesta a "¿cómo lo resolviste?"; null si la saltó. */
  comoLoResolvi: string | null;
};

const K_RUTINAS = "sinapsis:composer-primaria:rutinas";
const EVENTO = "sinapsis:composer-primaria:cambio";

function leerTodo(): Record<string, RegistroRutina[]> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(K_RUTINAS);
    const datos = raw ? (JSON.parse(raw) as unknown) : {};
    return datos && typeof datos === "object" ? (datos as Record<string, RegistroRutina[]>) : {};
  } catch {
    return {};
  }
}

export const getRutinas = (alumnoId: string): RegistroRutina[] => {
  const xs = leerTodo()[alumnoId];
  return Array.isArray(xs) ? xs.filter((r) => r && typeof r.dia === "string" && Array.isArray(r.ejercicios)) : [];
};

/** Guarda una rutina terminada. Devuelve false si el navegador no deja guardar (modo privado, sin espacio). */
export function guardarRutina(alumnoId: string, registro: RegistroRutina): boolean {
  try {
    const todo = leerTodo();
    localStorage.setItem(K_RUTINAS, JSON.stringify({ ...todo, [alumnoId]: [...(todo[alumnoId] ?? []), registro] }));
    window.dispatchEvent(new Event(EVENTO));
    return true;
  } catch {
    return false;
  }
}

/** Borra las rutinas de un alumno (botón de demo). */
export function borrarRutinas(alumnoId: string) {
  try {
    const { [alumnoId]: _fuera, ...resto } = leerTodo();
    void _fuera;
    localStorage.setItem(K_RUTINAS, JSON.stringify(resto));
    window.dispatchEvent(new Event(EVENTO));
  } catch {
    // Sin almacenamiento no hay nada que borrar.
  }
}

export function alCambiarRutinas(cb: () => void) {
  window.addEventListener(EVENTO, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENTO, cb);
    window.removeEventListener("storage", cb);
  };
}

// ---- Racha: días seguidos con rutina, solo contra sí mismo ----
const dos = (n: number) => String(n).padStart(2, "0");
export const diaLocal = (d: Date) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
const sumarDias = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const LETRA = ["D", "L", "M", "Mi", "J", "V", "S"];

/** Días seguidos hasta hoy. Si hoy todavía no la hace, cuenta hasta ayer: en la mañana la racha no se ve en cero. */
export function rachaActual(dias: Set<string>, hoy: Date): number {
  let d = dias.has(diaLocal(hoy)) ? hoy : sumarDias(hoy, -1);
  let n = 0;
  while (dias.has(diaLocal(d))) {
    n++;
    d = sumarDias(d, -1);
  }
  return n;
}

/** La racha más larga que ha tenido. Nunca baja. */
export function mejorRacha(dias: Set<string>): number {
  let mejor = 0;
  for (const dia of dias) {
    const [a, m, d] = dia.split("-").map(Number);
    if (dias.has(diaLocal(sumarDias(new Date(a, m - 1, d), -1)))) continue; // no es inicio de racha
    let n = 0;
    let x = new Date(a, m - 1, d);
    while (dias.has(diaLocal(x))) {
      n++;
      x = sumarDias(x, 1);
    }
    mejor = Math.max(mejor, n);
  }
  return mejor;
}

/**
 * Tira de los últimos 5 días para <Racha>. Hecho = lleno; hoy = tinta; un día sin rutina se achura sin culpa,
 * pero solo después de su primera rutina: antes de empezar, los días quedan neutros.
 */
export function tiraDeDias(dias: Set<string>, hoy: Date): DiaRacha[] {
  const primera = [...dias].sort()[0];
  return Array.from({ length: 5 }, (_, k) => {
    const d = sumarDias(hoy, k - 4);
    const clave = diaLocal(d);
    const estado: DiaRacha["estado"] = dias.has(clave) ? "hecho" : k === 4 ? "hoy" : primera && clave > primera ? "fallo" : "pendiente";
    return { dia: LETRA[d.getDay()], fecha: d.getDate(), estado };
  });
}

export const diasConRutina = (rutinas: RegistroRutina[]) => new Set(rutinas.map((r) => r.dia));

/** Resumen en palabras de una rutina: cuántos salieron solos, con pista o para clase. */
export function resumen(ejercicios: RegistroEjercicio[]) {
  const cuenta = (r: Resultado) => ejercicios.filter((e) => e.resultado === r).length;
  return { sola: cuenta("sola"), conPistas: cuenta("con-pistas"), paraClase: cuenta("para-clase"), total: ejercicios.length };
}
