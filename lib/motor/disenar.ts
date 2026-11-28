/**
 * Diseñador de experimentos: elige el siguiente problema como el que más distingue entre las
 * hipótesis que siguen vivas sobre el alumno.
 *
 * Qué establece:
 * - Hipótesis vivas: errores de concepto con probabilidad estrictamente entre 0.05 y 0.95,
 *   más `gen.correcto` siempre. `gen.descuido` no entra: no predice una respuesta concreta.
 * - Mezcla π_h ∝ probabilidad marginal de cada hipótesis viva (normalizada a 1).
 * - P(r | h) = (1−s)·[r = simular_h(p)] + s·g sobre las respuestas distintas que predicen las
 *   hipótesis; el resto de la masa va a "otra" (s·(1 − m·g) con m respuestas listadas).
 * - Puntos = ganancia de información esperada en nats: H(π) − Σ_r P(r)·H(π | r).
 * - Desempate determinista: más puntos y, a igualdad (tolerancia 1e-12), el primero en el orden
 *   de `candidatos()`.
 * - `excluir` recibe ids de `idProblema` (problemas ya puestos).
 * - Si no hay hipótesis de concepto vivas, todos los puntos valen 0: se elige un problema de
 *   práctica, el que más errores de concepto podría delatar (más oportunidades), y `razon` lo dice.
 * - `predicciones[].probabilidad` es la probabilidad marginal estimada de la hipótesis al decidir
 *   (no el peso normalizado π).
 */

import { CONCEPTOS, constructo, esOportunidad, type CodigoConstructo } from "./catalogo";
import { PARAMETROS, PREVIAS, type Estimacion } from "./estimar";
import { claveRespuesta, enunciado, idProblema, type Problema } from "./problemas";

export const UMBRAL_VIVA = { min: 0.05, max: 0.95 } as const;
const EPS = 1e-12;

function comparar(a: string, b: string): Problema {
  return { tipo: "fraccion.comparar", version: 1, contenido: { a, b } };
}
function ordenar(...fracciones: string[]): Problema {
  return { tipo: "fraccion.ordenar", version: 1, contenido: { fracciones } };
}
function sumar(a: string, b: string): Problema {
  return { tipo: "fraccion.sumar", version: 1, contenido: { a, b } };
}
function representar(partes: number, sombreadas: number, partesIguales: boolean): Problema {
  return { tipo: "fraccion.representar", version: 1, contenido: { partes, sombreadas, partesIguales } };
}
function escribir(partes: number, tomadas: number): Problema {
  return { tipo: "fraccion.escribir", version: 1, contenido: { partes, tomadas } };
}

/** Espacio fijo de problemas candidatos (el orden es el desempate). */
export function candidatos(): Problema[] {
  return [
    // Comparar con mismo numerador
    comparar("1/2", "1/4"),
    comparar("1/3", "1/5"),
    comparar("1/8", "1/2"),
    comparar("2/3", "2/5"),
    comparar("3/8", "3/4"),
    comparar("1/6", "1/3"),
    // Comparar con mismo denominador
    comparar("1/5", "3/5"),
    comparar("3/4", "1/4"),
    comparar("2/6", "5/6"),
    // Comparar con todo distinto o equivalentes
    comparar("2/8", "1/2"),
    comparar("3/8", "1/2"),
    comparar("1/2", "2/4"),
    comparar("2/3", "3/4"),
    // Ordenar fracciones unitarias
    ordenar("1/3", "1/5", "1/2"),
    ordenar("1/4", "1/2", "1/8"),
    ordenar("1/6", "1/3", "1/2"),
    // Ordenar mixtas
    ordenar("2/5", "1/5", "4/5"),
    ordenar("3/4", "1/2", "1/4"),
    ordenar("2/3", "1/6", "1/2"),
    // Sumar con mismo denominador
    sumar("1/4", "2/4"),
    sumar("1/5", "2/5"),
    sumar("2/6", "3/6"),
    sumar("3/8", "2/8"),
    // Sumar con distinto denominador
    sumar("1/2", "1/4"),
    sumar("1/2", "1/3"),
    // Representar con partes iguales
    representar(4, 1, true),
    representar(3, 2, true),
    representar(6, 5, true),
    // Representar con partes desiguales
    representar(4, 1, false),
    representar(3, 1, false),
    representar(5, 2, false),
    // Escribir
    escribir(4, 3),
    escribir(5, 2),
    escribir(8, 3),
    escribir(6, 1),
  ];
}

export type Prediccion = { constructo: CodigoConstructo; respuesta: string; probabilidad: number };

export type Diseno = {
  problema: Problema;
  enunciado: string;
  predicciones: Prediccion[];
  razon: {
    criterio: "ganancia_esperada" | "practica";
    hipotesis: CodigoConstructo[];
    candidatos: { id: string; enunciado: string; puntos: number }[];
    nota: string;
  };
};

export type OpcionesDiseno = { candidatos?: Problema[]; excluir?: string[] };

function entropia(ps: number[]): number {
  let h = 0;
  for (const p of ps) if (p > 0) h -= p * Math.log(p);
  return h;
}

/** Ganancia de información esperada (nats) del problema p para la mezcla de hipótesis dada. */
export function gananciaEsperada(
  p: Problema,
  hipotesis: { codigo: CodigoConstructo; pi: number }[],
): number {
  const { s, g } = PARAMETROS;
  const predichas = hipotesis.map((h) => claveRespuesta(p, constructo(h.codigo).simular(p) as string));
  const respuestas = [...new Set(predichas)];
  const m = respuestas.length;
  const otra = s * (1 - m * g);

  const hPrevia = entropia(hipotesis.map((h) => h.pi));
  let hEsperada = 0;
  const filas: number[][] = respuestas.map((r) =>
    hipotesis.map((h, i) => h.pi * ((1 - s) * (predichas[i] === r ? 1 : 0) + s * g)),
  );
  filas.push(hipotesis.map((h) => h.pi * otra));
  for (const fila of filas) {
    const pr = fila.reduce((a, b) => a + b, 0);
    if (pr <= 0) continue;
    hEsperada += pr * entropia(fila.map((x) => x / pr));
  }
  return hPrevia - hEsperada;
}

export function disenar(
  estimaciones: Pick<Estimacion, "constructo" | "probabilidad">[],
  opciones?: OpcionesDiseno,
): Diseno {
  const prob = (c: CodigoConstructo) =>
    estimaciones.find((e) => e.constructo === c)?.probabilidad ?? PREVIAS[c];

  const vivas = CONCEPTOS.filter((c) => prob(c) > UMBRAL_VIVA.min && prob(c) < UMBRAL_VIVA.max);
  const hipotesisCodigos: CodigoConstructo[] = [...vivas, "gen.correcto"];
  const total = hipotesisCodigos.reduce((a, c) => a + prob(c), 0);
  const mezcla = hipotesisCodigos.map((codigo) => ({ codigo, pi: prob(codigo) / total }));

  const excluir = new Set(opciones?.excluir ?? []);
  const lista = (opciones?.candidatos ?? candidatos()).filter((p) => !excluir.has(idProblema(p)));
  if (lista.length === 0) throw new Error("No quedan problemas candidatos después de excluir.");

  const practica = vivas.length === 0;
  const puntuados = lista.map((p, orden) => ({
    p,
    orden,
    puntos: practica
      ? CONCEPTOS.filter((c) => esOportunidad(c, p)).length
      : gananciaEsperada(p, mezcla),
  }));
  puntuados.sort((a, b) => (Math.abs(b.puntos - a.puntos) > EPS ? b.puntos - a.puntos : a.orden - b.orden));

  const elegido = puntuados[0].p;
  const predicciones: Prediccion[] = hipotesisCodigos.map((codigo) => ({
    constructo: codigo,
    respuesta: constructo(codigo).simular(elegido) as string,
    probabilidad: prob(codigo),
  }));

  return {
    problema: elegido,
    enunciado: enunciado(elegido),
    predicciones,
    razon: {
      criterio: practica ? "practica" : "ganancia_esperada",
      hipotesis: hipotesisCodigos,
      candidatos: puntuados.slice(0, 10).map(({ p, puntos }) => ({
        id: idProblema(p),
        enunciado: enunciado(p),
        puntos,
      })),
      nota: practica
        ? "No queda ninguna hipótesis de error de concepto en duda: problema de práctica que más errores podría delatar (puntos = número de errores de concepto que lo afectan)."
        : `Problema que más distingue entre ${hipotesisCodigos.length} hipótesis (puntos = ganancia de información esperada en nats).`,
    },
  };
}
