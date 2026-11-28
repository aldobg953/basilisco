/**
 * Catálogo de constructos: cada hipótesis sobre cómo piensa el alumno es un SIMULADOR que
 * dice qué respondería un alumno que la tiene. Los códigos son los que usan la base y la siembra.
 *
 * Reglas que fija este archivo:
 * - `simular` devuelve la respuesta normalizada que daría ese alumno; si el error no afecta
 *   ese problema, devuelve la respuesta correcta.
 * - `gen.descuido.simular` devuelve null: un descuido no predice una respuesta concreta.
 * - `esOportunidad(E, p)` es true si el simulador de E predice algo distinto de lo correcto
 *   (solo ahí una respuesta puede ser evidencia de E). Excepción: para `gen.descuido` y
 *   `gen.correcto` todo problema es oportunidad (cualquiera puede equivocarse o acertar).
 */

import type { Problema } from "./problemas";
import {
  RESPUESTA_IGUALES,
  claveRespuesta,
  leerFraccion,
  resolver,
  textoFraccion,
  type Fraccion,
} from "./problemas";

export const CODIGOS_CONSTRUCTO = [
  "frac.suma_num_den",
  "frac.denominador_mayor_es_mayor",
  "frac.compara_numeradores",
  "frac.partes_desiguales",
  "frac.invierte_num_den",
  "gen.descuido",
  "gen.correcto",
] as const;

export type CodigoConstructo = (typeof CODIGOS_CONSTRUCTO)[number];
export type Familia = "concepto_erroneo" | "descuido" | "dominio";

export type Constructo = {
  codigo: CodigoConstructo;
  revision: 1;
  dominio: "mat.fracciones" | "general";
  familia: Familia;
  categoria: string;
  /** Frase corta para la maestra. */
  nombre: string;
  /** Frase en palabras de niño, describe la idea, no etiqueta al niño. */
  nombreNino: string;
  descripcion: string;
  /** Respuesta normalizada que daría un alumno con este constructo; null = no predice una respuesta concreta. */
  simular: (p: Problema) => string | null;
};

function frac(texto: string): Fraccion {
  const f = leerFraccion(texto);
  if (!f) throw new Error(`Fracción inválida en el contenido del problema: "${texto}"`);
  return f;
}

/** Ordena de menor a mayor con una comparación propia; empates conservan el orden escrito. */
function ordenarCon(fracciones: string[], cmp: (a: Fraccion, b: Fraccion) => number): string {
  return fracciones
    .map((t, i) => ({ f: frac(t), i }))
    .sort((x, y) => cmp(x.f, y.f) || x.i - y.i)
    .map(({ f }) => textoFraccion(f))
    .join(", ");
}

export const CATALOGO: readonly Constructo[] = [
  {
    codigo: "frac.suma_num_den",
    revision: 1,
    dominio: "mat.fracciones",
    familia: "concepto_erroneo",
    categoria: "Suma",
    nombre: "Suma numeradores con numeradores y denominadores con denominadores",
    nombreNino: "Sumar los de arriba y también los de abajo",
    descripcion:
      "Trata la fracción como dos números separados: 1/2 + 1/3 = 2/5. No ve que el denominador dice el tamaño de las partes.",
    simular: (p) => {
      if (p.tipo !== "fraccion.sumar") return resolver(p);
      const a = frac(p.contenido.a);
      const b = frac(p.contenido.b);
      return textoFraccion({ n: a.n + b.n, d: a.d + b.d });
    },
  },
  {
    codigo: "frac.denominador_mayor_es_mayor",
    revision: 1,
    dominio: "mat.fracciones",
    familia: "concepto_erroneo",
    categoria: "Comparación",
    nombre: "Cree que denominador mayor es fracción mayor",
    nombreNino: "Pensar que si el número de abajo es más grande, la fracción es más grande",
    descripcion:
      "Lleva la regla de los números enteros a las fracciones: dice que 1/4 es mayor que 1/2. Al comparar con numeradores iguales elige la de denominador mayor; al ordenar, ordena por denominador.",
    simular: (p) => {
      if (p.tipo === "fraccion.comparar") {
        const a = frac(p.contenido.a);
        const b = frac(p.contenido.b);
        // Solo se predice el error con numeradores iguales y denominadores distintos; fuera de eso, responde bien.
        if (a.n === b.n && a.d !== b.d) return textoFraccion(a.d > b.d ? a : b);
        return resolver(p);
      }
      if (p.tipo === "fraccion.ordenar") {
        return ordenarCon(p.contenido.fracciones, (x, y) => x.d - y.d || x.n - y.n);
      }
      return resolver(p);
    },
  },
  {
    codigo: "frac.compara_numeradores",
    revision: 1,
    dominio: "mat.fracciones",
    familia: "concepto_erroneo",
    categoria: "Comparación",
    nombre: "Compara solo los numeradores",
    nombreNino: "Fijarse solo en el número de arriba",
    descripcion:
      "Ignora el denominador al comparar: si los numeradores son iguales dice que las fracciones son iguales (1/2 y 1/4 \"valen lo mismo\"); si no, elige la de numerador mayor. Al ordenar, ordena por numerador y deja los empates como estaban escritos.",
    simular: (p) => {
      if (p.tipo === "fraccion.comparar") {
        const a = frac(p.contenido.a);
        const b = frac(p.contenido.b);
        if (a.n === b.n) return RESPUESTA_IGUALES;
        return textoFraccion(a.n > b.n ? a : b);
      }
      if (p.tipo === "fraccion.ordenar") {
        return ordenarCon(p.contenido.fracciones, (x, y) => x.n - y.n);
      }
      return resolver(p);
    },
  },
  {
    codigo: "frac.partes_desiguales",
    revision: 1,
    dominio: "mat.fracciones",
    familia: "concepto_erroneo",
    categoria: "Representación",
    nombre: "No exige que las partes sean iguales",
    nombreNino: "Contar pedazos aunque no sean del mismo tamaño",
    descripcion:
      "Cuenta partes sombreadas sobre partes totales aunque la figura esté partida en pedazos de distinto tamaño, y nombra una fracción que no lo es.",
    simular: (p) => {
      if (p.tipo === "fraccion.representar" && !p.contenido.partesIguales) {
        return textoFraccion({ n: p.contenido.sombreadas, d: p.contenido.partes });
      }
      return resolver(p);
    },
  },
  {
    codigo: "frac.invierte_num_den",
    revision: 1,
    dominio: "mat.fracciones",
    familia: "concepto_erroneo",
    categoria: "Lectura",
    nombre: "Invierte numerador y denominador",
    nombreNino: "Poner arriba el total y abajo lo que se toma",
    descripcion:
      "Al escribir o leer una fracción pone el total de partes arriba y las partes tomadas abajo: de 4 partes se toman 3 y escribe 4/3.",
    simular: (p) => {
      if (p.tipo === "fraccion.escribir") {
        return textoFraccion({ n: p.contenido.partes, d: p.contenido.tomadas });
      }
      if (p.tipo === "fraccion.representar" && p.contenido.partesIguales) {
        return textoFraccion({ n: p.contenido.partes, d: p.contenido.sombreadas });
      }
      return resolver(p);
    },
  },
  {
    codigo: "gen.descuido",
    revision: 1,
    dominio: "general",
    familia: "descuido",
    categoria: "Descuido",
    nombre: "Error de cálculo o distracción",
    nombreNino: "Ir muy rápido y equivocarse sin querer",
    descripcion:
      "Una respuesta equivocada que ningún error de concepto del catálogo explica. No predice una respuesta concreta.",
    simular: () => null,
  },
  {
    codigo: "gen.correcto",
    revision: 1,
    dominio: "general",
    familia: "dominio",
    categoria: "Dominio",
    nombre: "Ya lo entiende",
    nombreNino: "Ya le agarraste la onda",
    descripcion: "Responde lo correcto en los problemas donde los errores de concepto se notarían.",
    simular: (p) => resolver(p),
  },
];

const POR_CODIGO = new Map<string, Constructo>(CATALOGO.map((c) => [c.codigo, c]));

export function esCodigoConstructo(x: string): x is CodigoConstructo {
  return POR_CODIGO.has(x);
}

export function constructo(codigo: CodigoConstructo): Constructo {
  const c = POR_CODIGO.get(codigo);
  if (!c) throw new Error(`Constructo desconocido: ${codigo}`);
  return c;
}

/** Códigos de la familia "concepto_erroneo", en orden de catálogo. */
export const CONCEPTOS: readonly CodigoConstructo[] = CATALOGO.filter(
  (c) => c.familia === "concepto_erroneo",
).map((c) => c.codigo);

export function esOportunidad(codigo: CodigoConstructo, p: Problema): boolean {
  const c = constructo(codigo);
  if (c.familia !== "concepto_erroneo") return true;
  const predicha = c.simular(p);
  if (predicha === null) return false;
  return claveRespuesta(p, predicha) !== claveRespuesta(p, resolver(p));
}
