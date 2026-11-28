// Derivaciones de la ficha del alumno. Solo leen datos (lib/almacen y app/_lib/progreso); no cambian nada.
// Comparación SOLO contra el promedio del grupo: nunca posición, ranking ni puntajes de otros alumnos.
import { avancePapel, frasesDe, lineaDeTiempo, promedioGrupo } from "@/app/_lib/progreso";
import type { RevisionPapel, SesionClase } from "@/lib/tipos";
import type { PuntoSerie } from "./GraficaProgreso";

const aPorcentaje = (v: number | null) => (v === null ? null : Math.round(v * 100));

function promedio(vals: (number | null)[]): number | null {
  const xs = vals.filter((v): v is number => v !== null);
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
}

/** Serie 0–100 por fecha: papel del alumno (línea) y promedio del grupo (punteada). */
export function serieProgreso(alumnoId: string, sesiones: SesionClase[], revisiones: RevisionPapel[]): PuntoSerie[] {
  const mapa = new Map<string, PuntoSerie>();
  for (const p of lineaDeTiempo(alumnoId, sesiones, revisiones)) {
    mapa.set(p.fecha, { fecha: p.fecha, alumno: aPorcentaje(p.papel), grupo: null });
  }
  for (const g of promedioGrupo(sesiones, revisiones)) {
    const previo = mapa.get(g.fecha) ?? { fecha: g.fecha, alumno: null, grupo: null };
    mapa.set(g.fecha, { ...previo, grupo: aPorcentaje(g.papel) });
  }
  return [...mapa.values()].sort((a, b) => a.fecha.localeCompare(b.fecha));
}

export type AvanceValor = { inicio: number; actual: number; cambio: number };

/** Participación y desempeño del alumno, cada uno con su punto de partida y el promedio del grupo (0..1). */
export function resumenAlumno(alumnoId: string, sesiones: SesionClase[], revisiones: RevisionPapel[]) {
  const linea = lineaDeTiempo(alumnoId, sesiones, revisiones);
  const grupo = promedioGrupo(sesiones, revisiones);

  const orales = linea.map((p) => p.calidadOral).filter((v): v is number => v !== null);
  const oral: AvanceValor | null = orales.length
    ? { inicio: orales[0], actual: orales[orales.length - 1], cambio: orales[orales.length - 1] - orales[0] }
    : null;

  const papel = avancePapel(linea);

  return {
    intervenciones: linea.reduce((n, p) => n + p.intervenciones, 0),
    // Suma de promedios diarios por alumno = promedio por alumno en todo el periodo.
    intervencionesGrupo: grupo.reduce((n, p) => n + p.intervenciones, 0),
    calidadOral: oral,
    calidadOralGrupo: promedio(grupo.map((p) => p.calidadOral)),
    papel: papel ? { inicio: papel.inicio, actual: papel.actual, cambio: papel.cambio } : null,
    papelGrupo: promedio(grupo.map((p) => p.papel)),
  };
}

/** Lo que domina: hojas con 70% o más y frases dichas correctamente. */
export function fortalezasDe(alumnoId: string, sesiones: SesionClase[], revisiones: RevisionPapel[]) {
  const hojas = revisiones.filter((r) => r.alumnoId === alumnoId && r.total > 0);
  const bien = hojas.filter((r) => r.aciertos / r.total >= 0.7);
  return {
    hojas: hojas.length,
    hojasBien: bien.map((r) => ({ fecha: r.fecha.slice(0, 10), tema: r.tema, aciertos: r.aciertos, total: r.total })),
    frasesBien: frasesDe(alumnoId, sesiones).filter((f) => f.calidad === "correcta"),
  };
}
