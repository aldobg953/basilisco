// Derivaciones de la ficha del alumno que no existen en app/_lib/progreso. Solo leen datos; no cambian nada.
// Comparación SOLO contra el promedio del grupo (solo para el maestro): nunca posición ni ranking.
import { avancePapel, frasesDe, lineaDeTiempo, promedioGrupo } from "@/app/_lib/progreso";
import type { RevisionPapel, SesionClase } from "@/lib/tipos";

function promedio(vals: (number | null)[]): number | null {
  const xs = vals.filter((v): v is number => v !== null);
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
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
