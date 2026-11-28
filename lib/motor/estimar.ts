/**
 * Estimación exacta de cada constructo a partir de las respuestas del alumno.
 *
 * Qué establece:
 * - Las probabilidades son MARGINALES por constructo (no suman 1): cada una es una
 *   pregunta sí/no independiente ("¿tiene este error?").
 * - logit(probabilidad) = logit(previa) + Σ pesos, donde cada peso es una log-razón de
 *   verosimilitud ln(P(r | tiene E) / P(r | no tiene E)) multiplicada por el `peso` de la
 *   observación (1 = hoja; < 1 = autorreporte). Es exacto: no hay redondeo ni recorte.
 * - Solo cuentan observaciones "leida" con respuesta normalizable. Ilegible, omitida o una
 *   respuesta que no se entiende NO son evidencia: falta de dato no es dato en contra.
 *
 * Parámetros (ver `PARAMETROS`):
 * - s = 0.10: probabilidad de un desliz en cualquier respuesta (alumno sin descuido habitual).
 * - g = 0.10: probabilidad de que un desliz caiga justo en una respuesta concreta
 *   (constante; aproxima 1 / ~10 respuestas plausibles por problema).
 * - sDescuido = 0.30: tasa de deslices de un alumno CON descuido habitual.
 * - Previas: 0.15 para cada error de concepto, 0.20 para `gen.descuido`, 0.30 para `gen.correcto`.
 *
 * Modelos de verosimilitud:
 * - Error de concepto E (solo donde `esOportunidad(E, p)`):
 *   P(r|E) = (1−s)·[r = simular_E(p)] + s·g ;  P(r|¬E) = (1−s)·[r = correcta] + s·g.
 *   Una respuesta que no es ni la predicha ni la correcta pesa 0 (no se lista).
 * - `gen.descuido`: solo cuentan respuestas correctas y respuestas equivocadas que NINGÚN
 *   simulador de concepto predice (las que sí predice alguno las explica ese concepto).
 *   Equivocada sin explicar: P = sDescuido·g contra s·g  -> ln 3 (apoya).
 *   Correcta: P = (1−sDescuido) + sDescuido·g contra (1−s) + s·g  -> ln(0.73/0.91) (contradice).
 * - `gen.correcto`: toda observación leída es oportunidad.
 *   P(r|C) = (1−s)·[r = correcta] + s·g.
 *   P(r|¬C) = mezcla uniforme de K+1 componentes: los K simuladores de concepto, cada uno con
 *   (1−s)·[r = simular_k(p)] + s·g, y un componente "azar" que da g a cualquier respuesta.
 *   Si todos los conceptos aciertan un problema, la correcta apoya un poco (ln(0.91/0.775)).
 */

import {
  CATALOGO,
  CONCEPTOS,
  constructo,
  esOportunidad,
  type CodigoConstructo,
} from "./catalogo";
import { mismaRespuesta, normalizarRespuesta, resolver, type Problema } from "./problemas";

export const PARAMETROS = {
  /** Desliz de un alumno sin descuido habitual. */
  s: 0.1,
  /** Probabilidad de una respuesta concreta dado un desliz o azar. */
  g: 0.1,
  /** Tasa de deslices de un alumno con descuido habitual. */
  sDescuido: 0.3,
} as const;

export const PREVIAS: Readonly<Record<CodigoConstructo, number>> = {
  "frac.suma_num_den": 0.15,
  "frac.denominador_mayor_es_mayor": 0.15,
  "frac.compara_numeradores": 0.15,
  "frac.partes_desiguales": 0.15,
  "frac.invierte_num_den": 0.15,
  "gen.descuido": 0.2,
  "gen.correcto": 0.3,
};

export type EstadoObservacion = "leida" | "ilegible" | "omitida";

export type Observacion = {
  id: string;
  problema: Problema;
  /** Texto crudo tal como lo escribió (o lo transcribió la lectura de la hoja). */
  respuesta: string | null;
  estado: EstadoObservacion;
  /** 1 = hoja; autorreporte < 1. Default 1. */
  peso?: number;
};

export type Evidencia = { observacionId: string; sentido: "apoya" | "contradice"; peso: number };

export type Estimacion = {
  constructo: CodigoConstructo;
  revision: 1;
  previa: number;
  probabilidad: number;
  evidencia: Evidencia[];
};

export type Valoracion = { observacionId: string; acierto: boolean };

export type ResultadoEstimacion = { estimaciones: Estimacion[]; valoraciones: Valoracion[] };

export function logit(p: number): number {
  return Math.log(p / (1 - p));
}

export function logistica(x: number): number {
  return 1 / (1 + Math.exp(-x));
}

/** Verosimilitud de "este simulador" para la respuesta r: (1−s)·[r = predicha] + s·g. */
export function verosimilitud(p: Problema, r: string, predicha: string): number {
  const { s, g } = PARAMETROS;
  return (1 - s) * (mismaRespuesta(p, r, predicha) ? 1 : 0) + s * g;
}

/** Log-razón ln(P(r|E)/P(r|¬E)) de una respuesta normalizada, sin multiplicar por el peso de la observación. 0 si no es oportunidad. */
export function logRazon(codigo: CodigoConstructo, p: Problema, r: string): number {
  const { s, g, sDescuido } = PARAMETROS;
  const correcta = resolver(p);
  const esCorrecta = mismaRespuesta(p, r, correcta);
  const c = constructo(codigo);

  if (c.familia === "concepto_erroneo") {
    if (!esOportunidad(codigo, p)) return 0;
    const predicha = c.simular(p) as string;
    return Math.log(verosimilitud(p, r, predicha) / verosimilitud(p, r, correcta));
  }

  if (codigo === "gen.descuido") {
    if (esCorrecta) return Math.log((1 - sDescuido + sDescuido * g) / (1 - s + s * g));
    const explicada = CONCEPTOS.some((k) => {
      const pred = constructo(k).simular(p);
      return pred !== null && mismaRespuesta(p, r, pred);
    });
    if (explicada) return 0;
    return Math.log((sDescuido * g) / (s * g));
  }

  // gen.correcto
  const pC = verosimilitud(p, r, correcta);
  let suma = g; // componente "azar"
  for (const k of CONCEPTOS) suma += verosimilitud(p, r, constructo(k).simular(p) as string);
  const pNoC = suma / (CONCEPTOS.length + 1);
  return Math.log(pC / pNoC);
}

function validarProbabilidad(codigo: string, x: number): number {
  if (!(x > 0 && x < 1)) throw new Error(`Previa fuera de (0, 1) para ${codigo}: ${x}`);
  return x;
}

export function estimar(
  observaciones: Observacion[],
  previas?: Partial<Record<CodigoConstructo, number>>,
): ResultadoEstimacion {
  const leidas: { id: string; problema: Problema; r: string; peso: number }[] = [];
  const valoraciones: Valoracion[] = [];

  for (const o of observaciones) {
    if (o.estado !== "leida" || o.respuesta === null) continue;
    const r = normalizarRespuesta(o.problema, o.respuesta);
    if (r === null) continue;
    const peso = o.peso ?? 1;
    if (!(peso >= 0)) throw new Error(`Peso inválido en la observación ${o.id}: ${peso}`);
    leidas.push({ id: o.id, problema: o.problema, r, peso });
    valoraciones.push({ observacionId: o.id, acierto: mismaRespuesta(o.problema, r, resolver(o.problema)) });
  }

  const estimaciones: Estimacion[] = CATALOGO.map((c) => {
    const previa = validarProbabilidad(c.codigo, previas?.[c.codigo] ?? PREVIAS[c.codigo]);
    const evidencia: Evidencia[] = [];
    let total = logit(previa);
    for (const o of leidas) {
      const peso = logRazon(c.codigo, o.problema, o.r) * o.peso;
      if (peso === 0) continue;
      total += peso;
      evidencia.push({ observacionId: o.id, sentido: peso > 0 ? "apoya" : "contradice", peso });
    }
    return { constructo: c.codigo, revision: 1, previa, probabilidad: logistica(total), evidencia };
  });

  return { estimaciones, valoraciones };
}
