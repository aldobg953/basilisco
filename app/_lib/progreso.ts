"use client";
// Helpers de front para la vista del maestro: progreso por alumno en el tiempo y contexto del grupo.
// Solo leen los datos de lib/almacen (no los cambian). El grupo se muestra como promedio, nunca como ranking.
import { ALUMNOS } from "@/lib/grupo";
import type { RevisionPapel, SesionClase } from "@/lib/tipos";

const PESO = { correcta: 1, parcial: 0.5, incorrecta: 0 } as const;
const dia = (iso: string) => iso.slice(0, 10);

export type PuntoProgreso = {
  fecha: string; // YYYY-MM-DD
  intervenciones: number;
  calidadOral: number | null; // 0..1, null si no habló
  papel: number | null; // 0..1, null si no hubo hoja
};

/** Una fila por día con clase u hoja, en orden cronológico. */
export function lineaDeTiempo(alumnoId: string, sesiones: SesionClase[], revisiones: RevisionPapel[]): PuntoProgreso[] {
  const fechas = [...new Set([...sesiones.map((s) => dia(s.fecha)), ...revisiones.map((r) => dia(r.fecha))])].sort();
  return fechas.map((f) => {
    const ps = sesiones.filter((s) => dia(s.fecha) === f).flatMap((s) => s.participaciones).filter((p) => p.alumnoId === alumnoId);
    const rs = revisiones.filter((r) => dia(r.fecha) === f && r.alumnoId === alumnoId && r.total > 0);
    return {
      fecha: f,
      intervenciones: ps.reduce((n, p) => n + p.intervenciones, 0),
      calidadOral: ps.length ? ps.reduce((n, p) => n + PESO[p.calidad], 0) / ps.length : null,
      papel: rs.length ? rs.reduce((n, r) => n + r.aciertos / r.total, 0) / rs.length : null,
    };
  });
}

/** Promedio del grupo por día (papel e intervenciones). Para comparar, no para ordenar alumnos. */
export function promedioGrupo(sesiones: SesionClase[], revisiones: RevisionPapel[]): PuntoProgreso[] {
  const lineas = ALUMNOS.map((a) => lineaDeTiempo(a.id, sesiones, revisiones));
  return (lineas[0] ?? []).map((p, i) => {
    const papeles = lineas.map((l) => l[i].papel).filter((v): v is number => v !== null);
    const orales = lineas.map((l) => l[i].calidadOral).filter((v): v is number => v !== null);
    return {
      fecha: p.fecha,
      intervenciones: lineas.reduce((n, l) => n + l[i].intervenciones, 0) / ALUMNOS.length,
      calidadOral: orales.length ? orales.reduce((a, b) => a + b, 0) / orales.length : null,
      papel: papeles.length ? papeles.reduce((a, b) => a + b, 0) / papeles.length : null,
    };
  });
}

/** Primer y último valor de papel: avance contra su propio punto de partida. */
export function avancePapel(linea: PuntoProgreso[]) {
  const vals = linea.map((p) => p.papel).filter((v): v is number => v !== null);
  if (vals.length === 0) return null;
  return { inicio: vals[0], actual: vals[vals.length - 1], cambio: vals[vals.length - 1] - vals[0], hojas: vals.length };
}

/** Tipos de error del alumno con cuántas veces aparecen (hipótesis del modelo, no veredicto). */
export function erroresDe(alumnoId: string, revisiones: RevisionPapel[]) {
  const cuenta = new Map<string, { tipo: string; veces: number; descripciones: string[]; ultima: string }>();
  for (const r of revisiones.filter((r) => r.alumnoId === alumnoId)) {
    for (const e of r.errores) {
      const c = cuenta.get(e.tipo) ?? { tipo: e.tipo, veces: 0, descripciones: [], ultima: r.fecha };
      c.veces++;
      c.descripciones.push(e.descripcion);
      if (r.fecha > c.ultima) c.ultima = r.fecha;
      cuenta.set(e.tipo, c);
    }
  }
  return [...cuenta.values()].sort((a, b) => b.veces - a.veces);
}

/** Errores más frecuentes del grupo (para "qué explicar mañana"). */
export function erroresDelGrupo(revisiones: RevisionPapel[]) {
  const cuenta = new Map<string, { tipo: string; veces: number; alumnos: Set<string> }>();
  for (const r of revisiones) {
    for (const e of r.errores) {
      const c = cuenta.get(e.tipo) ?? { tipo: e.tipo, veces: 0, alumnos: new Set<string>() };
      c.veces++;
      c.alumnos.add(r.alumnoId);
      cuenta.set(e.tipo, c);
    }
  }
  return [...cuenta.values()].map((c) => ({ ...c, alumnos: [...c.alumnos] })).sort((a, b) => b.veces - a.veces);
}

/** Frases textuales que el alumno dijo en clase, más recientes primero. */
export function frasesDe(alumnoId: string, sesiones: SesionClase[]) {
  return sesiones
    .flatMap((s) => s.participaciones.filter((p) => p.alumnoId === alumnoId).map((p) => ({ fecha: dia(s.fecha), ...p })))
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
}

/** Cobertura de atribución: cuántos turnos de la transcripción quedaron sin nombre. */
export function turnosSinIdentificar(sesiones: SesionClase[]) {
  const lineas = sesiones.flatMap((s) => s.transcripcion.split("\n"));
  const alumnos = lineas.filter((l) => !/^Maestr[oa]:/.test(l) && l.includes(":"));
  const sin = alumnos.filter((l) => l.startsWith("Alumno sin identificar"));
  return { total: alumnos.length, sinIdentificar: sin.length };
}

export const pct = (v: number | null) => (v === null ? "—" : `${Math.round(v * 100)}%`);
