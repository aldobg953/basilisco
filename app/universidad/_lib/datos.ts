// Datos del grupo universitario: métricas y orden fijo de listado.
// El cálculo replica calcularMetricas (lib/almacen.ts) sobre GRUPO_UNI.
import type { Cuadrante, RevisionPapel, SesionClase } from "@/lib/tipos";
import type { Metricas } from "@/lib/almacen";
import { GRUPO_UNI } from "@/lib/grupo";

const PESO = { correcta: 1, parcial: 0.5, incorrecta: 0 } as const;

// Espejo de calcularMetricas para el grupo universitario; pendiente: parametrizar por grupoId (docs/para-walter.md)
export function calcularMetricasUni(sesiones: SesionClase[], revisiones: RevisionPapel[]): Metricas[] {
  return GRUPO_UNI.alumnos.map((a) => {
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

// Orden fijo de listado (nunca se ordena por puntaje).
export const ORDEN_UNI = GRUPO_UNI.alumnos.map((a) => a.id);

export const alumnoUni = (id: string) => GRUPO_UNI.alumnos.find((a) => a.id === id);
