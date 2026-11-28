// Cálculos puros de la vista de grupo del maestro. Sin React: solo leen datos y devuelven resúmenes.
// Ningún resultado se ordena por puntaje: todas las listas de alumnos van alfabéticas por nombre.
import type { Cuadrante, RevisionPapel, SesionClase } from "@/lib/tipos";
import { ALUMNOS, nombreDe } from "@/lib/grupo";
import { calcularMetricas } from "@/lib/almacen";
import {
  avancePapel,
  erroresDelGrupo,
  lineaDeTiempo,
  promedioGrupo,
  turnosSinIdentificar,
} from "@/app/_lib/progreso";

export type AlumnoRef = { id: string; nombre: string };

export type FilaAlumno = {
  id: string;
  nombre: string;
  inicio: number | null; // 0..1
  ahora: number | null; // 0..1
  cambio: number | null; // puntos porcentuales enteros
  difVsGrupo: number | null; // puntos porcentuales enteros
  intervenciones: number;
  hojas: number;
};

export type ResumenGrupo = {
  clases: number;
  hojas: number;
  papelActual: number | null;
  papelCambioPts: number | null;
  participacionPorClase: number | null;
  turnosTotal: number;
  turnosSinIdentificar: number;
  pctConNombre: number | null;
};

export type PuntoSerie = { fecha: string; valor: number }; // valor 0..1

export type ErrorGrupo = { tipo: string; veces: number; alumnos: AlumnoRef[] };

const porNombre = (a: AlumnoRef, b: AlumnoRef) => a.nombre.localeCompare(b.nombre, "es");
const aPuntos = (a: number, b: number) => Math.round((a - b) * 100);
const refDe = (id: string): AlumnoRef => ({ id, nombre: nombreDe(id) });

/** Serie del promedio de papel del grupo, solo días con hoja. */
export function serieGrupo(sesiones: SesionClase[], revisiones: RevisionPapel[]): PuntoSerie[] {
  return promedioGrupo(sesiones, revisiones)
    .filter((p) => p.papel !== null)
    .map((p) => ({ fecha: p.fecha, valor: p.papel as number }));
}

export function resumenGrupo(sesiones: SesionClase[], revisiones: RevisionPapel[]): ResumenGrupo {
  const serie = serieGrupo(sesiones, revisiones);
  const primero = serie[0];
  const ultimo = serie[serie.length - 1];

  const intervencionesTotal = sesiones
    .flatMap((s) => s.participaciones)
    .reduce((n, p) => n + p.intervenciones, 0);
  const { total, sinIdentificar } = turnosSinIdentificar(sesiones);

  return {
    clases: sesiones.length,
    hojas: revisiones.length,
    papelActual: ultimo ? ultimo.valor : null,
    papelCambioPts: serie.length >= 2 ? aPuntos(ultimo.valor, primero.valor) : null,
    participacionPorClase: sesiones.length ? intervencionesTotal / (sesiones.length * ALUMNOS.length) : null,
    turnosTotal: total,
    turnosSinIdentificar: sinIdentificar,
    pctConNombre: total === 0 ? null : (total - sinIdentificar) / total,
  };
}

export function filasAlumnos(sesiones: SesionClase[], revisiones: RevisionPapel[]): FilaAlumno[] {
  const serie = serieGrupo(sesiones, revisiones);
  const papelGrupo = serie.length ? serie[serie.length - 1].valor : null;

  return ALUMNOS.map((a) => {
    const av = avancePapel(lineaDeTiempo(a.id, sesiones, revisiones));
    const ahora = av ? av.actual : null;
    const intervenciones = sesiones
      .flatMap((s) => s.participaciones)
      .filter((p) => p.alumnoId === a.id)
      .reduce((n, p) => n + p.intervenciones, 0);

    return {
      id: a.id,
      nombre: a.nombre,
      inicio: av ? av.inicio : null,
      ahora,
      cambio: av ? aPuntos(av.actual, av.inicio) : null,
      difVsGrupo: ahora !== null && papelGrupo !== null ? aPuntos(ahora, papelGrupo) : null,
      intervenciones,
      hojas: av ? av.hojas : 0,
    };
  }).sort(porNombre);
}

export function alumnosPorCuadrante(sesiones: SesionClase[], revisiones: RevisionPapel[]): Record<Cuadrante, AlumnoRef[]> {
  const grupos: Record<Cuadrante, AlumnoRef[]> = {
    domina: [],
    "callado-bien": [],
    "parece-que-entiende": [],
    "rezago-oculto": [],
  };
  for (const m of calcularMetricas(sesiones, revisiones)) {
    if (m.cuadrante) grupos[m.cuadrante].push(refDe(m.alumnoId)); // sin hojas: no entra a ningún cuadrante
  }
  for (const k of Object.keys(grupos) as Cuadrante[]) {
    grupos[k].sort(porNombre);
  }
  return grupos;
}

export function erroresAgrupados(revisiones: RevisionPapel[]): ErrorGrupo[] {
  return erroresDelGrupo(revisiones)
    .map((e) => ({ tipo: e.tipo, veces: e.veces, alumnos: e.alumnos.map(refDe).sort(porNombre) }))
    .sort((a, b) => a.tipo.localeCompare(b.tipo, "es"));
}
