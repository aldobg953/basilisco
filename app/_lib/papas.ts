"use client";
// Vista de la familia (/papas/[alumno]): traduce el diagnóstico de la maestra a lenguaje de papá
// y convierte el progreso (app/_lib/progreso.ts) en una subida a la montaña por campamentos.
// No guarda nada: solo lee. La marca de misión cumplida vive en app/_lib/misiones.ts.
import { ANALISIS_DEMO } from "@/lib/demo";
import type { Analisis, RevisionPapel, SesionClase } from "@/lib/tipos";
import { avancePapel, lineaDeTiempo, type PuntoProgreso } from "./progreso";

type CopyFamilia = { hoy: string; ayuda: string; tip: string };

// Texto escrito a mano para los datos de demo: el diagnóstico de la maestra es técnico
// ("en papel va de 3/10 a 4/10"); la familia necesita la misma idea sin tecnicismos.
const COPY_DEMO: Record<string, CopyFamilia> = {
  sofia: {
    hoy: "Repartieron una pizza en medios y cuartos. Sofía lo explicó en voz alta sin trabarse: ya domina qué es un cuarto.",
    ayuda: "Solo se le cruzó comparar 3/8 con 3/4. Está lista para retos más difíciles; no hace falta repasar lo básico.",
    tip: "Pregúntele cuál es más grande: ¿3 de 8 pedazos o 3 de 4? Que lo dibuje para convencerle.",
  },
  mateo: {
    hoy: "Repartieron una pizza en medios y cuartos. Mateo levantó la mano varias veces y ya sabe que un medio es partir algo en dos.",
    ayuda: "Cree que un cuarto es más grande que un medio “porque 4 es más que 2”. Es al revés: entre más pedazos, más chiquito cada uno. No es que no entienda; es una idea que se le quedó y se corrige practicando.",
    tip: "Si cenan pizza o quesadillas, pregúntele: ¿prefieres 1 de 2 pedazos o 1 de 4? Que lo diga y luego lo compruebe.",
  },
  valentina: {
    hoy: "Repartieron una pizza en medios y cuartos. Valentina casi no habla en clase, pero su hoja salió casi perfecta: domina medios y cuartos.",
    ayuda: "Lo sabe; lo que le falta es confianza para decirlo en voz alta frente al grupo.",
    tip: "Pídale que le explique a usted qué es un cuarto, como si usted no supiera. Escúchela hasta el final.",
  },
  diego: {
    hoy: "Repartieron una pizza en medios y cuartos. Diego dijo bien que un medio es la mitad, y en su hoja subió dos aciertos en una semana.",
    ayuda: "Cuando parte una figura, le quedan pedazos de distinto tamaño. Con cosas que se puedan doblar y encimar avanza rápido.",
    tip: "En la cocina, que doble una tortilla en 2 y en 4 y encime los pedazos: si no son iguales, que lo intente otra vez.",
  },
  camila: {
    hoy: "Repartieron una pizza en medios y cuartos. Camila escuchó sin participar en voz alta, y en su hoja ya sumó un acierto más que la semana pasada.",
    ayuda: "Escribe al revés los números de la fracción. Arriba va lo que se colorea y abajo cuántos hay en total. Esta semana le ayuda mucho que alguien la acompañe de cerquita.",
    tip: "Con sus juguetes: “de estos 4 animalitos, 1 es perro”. Que lo escriba: 1 arriba, 4 abajo.",
  },
};

// Tipos de error de la revisión en palabras de papá.
const ERROR_FAMILIA: Record<string, string> = {
  Comparación: "saber qué pedazo es más grande",
  Representación: "partir en pedazos iguales",
  Lectura: "leer qué número va arriba y cuál abajo",
};
export const errorEnPalabrasDePapa = (tipo: string) => ERROR_FAMILIA[tipo] ?? tipo.toLowerCase();

/** Copy para la familia. Con datos de demo usa el texto a mano; con un diagnóstico nuevo, lo parte en frases. */
export function copyFamilia(alumnoId: string, analisis: Analisis): CopyFamilia | null {
  const rep = analisis.reportes.find((r) => r.alumnoId === alumnoId);
  if (!rep) return null;
  const demo = ANALISIS_DEMO.reportes.find((r) => r.alumnoId === alumnoId);
  if (demo && demo.diagnostico === rep.diagnostico && COPY_DEMO[alumnoId]) return COPY_DEMO[alumnoId];
  const frases = rep.diagnostico.match(/[^.!?]+[.!?]+/g)?.map((f) => f.trim()) ?? [rep.diagnostico];
  return {
    hoy: frases[0],
    ayuda: frases.slice(1).join(" ") || "Va bien. La maestra le avisa si algo cambia.",
    tip: "Pregúntele qué aprendió hoy y pídale que se lo explique con un dibujo.",
  };
}

export type Subida = {
  linea: PuntoProgreso[];
  /** 0..1 sin contar la misión de esta semana. */
  base: number;
  /** 0..1 con la misión cumplida (si lo está). */
  total: number;
  /** Lo que suma cumplir la misión. */
  bonoMision: number;
  aciertosInicio: number | null;
  aciertosHoy: number | null;
  hojas: number;
  vecesQueHablo: number;
};

export const BONO_MISION = 0.15;

/**
 * La subida se mide contra su propio punto de partida, nunca contra otros niños:
 * 10% por empezar + 60% según su última hoja + hasta 10% por lo que mejoró + 15% por la misión en casa.
 */
export function calcularSubida(
  alumnoId: string,
  sesiones: SesionClase[],
  revisiones: RevisionPapel[],
  misionCumplida: boolean,
): Subida {
  const linea = lineaDeTiempo(alumnoId, sesiones, revisiones);
  const av = avancePapel(linea);
  const base = av ? 0.1 + 0.6 * av.actual + 0.1 * Math.min(1, Math.max(0, av.cambio) * 5) : 0.05;
  const total = Math.min(1, base + (misionCumplida ? BONO_MISION : 0));
  const ultima = [...revisiones].filter((r) => r.alumnoId === alumnoId && r.total > 0).sort((a, b) => a.fecha.localeCompare(b.fecha));
  return {
    linea,
    base,
    total,
    bonoMision: BONO_MISION,
    aciertosInicio: ultima.length ? ultima[0].aciertos : null,
    aciertosHoy: ultima.length ? ultima[ultima.length - 1].aciertos : null,
    hojas: av?.hojas ?? 0,
    vecesQueHablo: linea.reduce((n, p) => n + p.intervenciones, 0),
  };
}

export const CAMPAMENTOS = [
  { en: 0, nombre: "Salida" },
  { en: 0.25, nombre: "Campamento 1" },
  { en: 0.5, nombre: "Campamento 2" },
  { en: 0.75, nombre: "Campamento 3" },
  { en: 1, nombre: "Cumbre" },
] as const;

/** Índice del último campamento alcanzado (0 = salida, 4 = cumbre). */
export const campamentoDe = (p: number) => CAMPAMENTOS.reduce((k, c, i) => (p + 1e-6 >= c.en ? i : k), 0);

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
export function fechaLarga(d: Date) {
  const s = `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`;
  return s[0].toUpperCase() + s.slice(1);
}
