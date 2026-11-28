/**
 * Problemas de fracciones (3.º de primaria): qué tipos existen, cuál es la
 * respuesta correcta de cada uno, cómo se normaliza lo que escribió el alumno
 * y el enunciado corto que va en la hoja.
 *
 * Reglas que fija este archivo:
 * - `tipo` + `version: 1` son el arquetipo que se guarda en la base; `contenido` es JSON.
 * - Toda respuesta normalizada es texto canónico: fracciones como "n/d" sin espacios,
 *   listas unidas con ", ", y las palabras clave "iguales" y "no_son_partes_iguales".
 * - Solo en `fraccion.sumar` la respuesta se compara por VALOR (3/4 = 6/8); en los demás
 *   tipos se compara el texto canónico. `claveRespuesta` encapsula esa regla y es lo
 *   único que deben usar los demás módulos para decidir si dos respuestas son la misma.
 * - `idProblema` es estable aunque la base reordene las llaves del JSON (jsonb lo hace).
 */

export type Fraccion = { n: number; d: number };

export type ProblemaComparar = {
  tipo: "fraccion.comparar";
  version: 1;
  contenido: { a: string; b: string };
};
export type ProblemaOrdenar = {
  tipo: "fraccion.ordenar";
  version: 1;
  contenido: { fracciones: string[] };
};
export type ProblemaSumar = {
  tipo: "fraccion.sumar";
  version: 1;
  contenido: { a: string; b: string };
};
export type ProblemaRepresentar = {
  tipo: "fraccion.representar";
  version: 1;
  /** Figura partida en `partes`, `sombreadas` de ellas sombreadas. La hoja debe DIBUJAR si son iguales o no. */
  contenido: { partes: number; sombreadas: number; partesIguales: boolean };
};
export type ProblemaEscribir = {
  tipo: "fraccion.escribir";
  version: 1;
  /** "De `partes` partes iguales se toman `tomadas`". */
  contenido: { partes: number; tomadas: number };
};

export type Problema =
  | ProblemaComparar
  | ProblemaOrdenar
  | ProblemaSumar
  | ProblemaRepresentar
  | ProblemaEscribir;

export type TipoProblema = Problema["tipo"];

export const TIPOS_PROBLEMA: readonly TipoProblema[] = [
  "fraccion.comparar",
  "fraccion.ordenar",
  "fraccion.sumar",
  "fraccion.representar",
  "fraccion.escribir",
];

export const RESPUESTA_IGUALES = "iguales";
export const RESPUESTA_NO_SON_PARTES_IGUALES = "no_son_partes_iguales";

// ---------------------------------------------------------------------------
// Fracciones

/** Lee "n/d" (enteros, d > 0, n >= 0). Tolera espacios ("1 / 2"). No acepta enteros sueltos. */
export function leerFraccion(texto: string): Fraccion | null {
  const m = /^\s*(\d{1,6})\s*\/\s*(\d{1,6})\s*$/.exec(texto);
  if (!m) return null;
  const n = Number(m[1]);
  const d = Number(m[2]);
  if (d === 0) return null;
  return { n, d };
}

export function textoFraccion(f: Fraccion): string {
  return `${f.n}/${f.d}`;
}

/** Negativo si a < b, 0 si valen lo mismo, positivo si a > b. */
export function compararValor(a: Fraccion, b: Fraccion): number {
  return a.n * b.d - b.n * a.d;
}

function mcd(a: number, b: number): number {
  while (b !== 0) [a, b] = [b, a % b];
  return Math.abs(a);
}

export function simplificar(f: Fraccion): Fraccion {
  if (f.n === 0) return { n: 0, d: 1 };
  const k = mcd(f.n, f.d);
  return { n: f.n / k, d: f.d / k };
}

/** Lee una fracción del contenido de un problema; si el contenido está mal formado, falla en voz alta. */
function fraccionDeContenido(texto: string): Fraccion {
  const f = leerFraccion(texto);
  if (!f) throw new Error(`Fracción inválida en el contenido del problema: "${texto}"`);
  return f;
}

// ---------------------------------------------------------------------------
// Respuesta correcta

/** Respuesta correcta, ya normalizada. */
export function resolver(p: Problema): string {
  switch (p.tipo) {
    case "fraccion.comparar": {
      const a = fraccionDeContenido(p.contenido.a);
      const b = fraccionDeContenido(p.contenido.b);
      const c = compararValor(a, b);
      if (c === 0) return RESPUESTA_IGUALES;
      return textoFraccion(c > 0 ? a : b);
    }
    case "fraccion.ordenar": {
      const fs = p.contenido.fracciones.map(fraccionDeContenido);
      return fs
        .map((f, i) => ({ f, i }))
        .sort((x, y) => compararValor(x.f, y.f) || x.i - y.i)
        .map(({ f }) => textoFraccion(f))
        .join(", ");
    }
    case "fraccion.sumar": {
      const a = fraccionDeContenido(p.contenido.a);
      const b = fraccionDeContenido(p.contenido.b);
      // Mismo denominador: se conserva ("1/4 + 2/4 = 3/4"). Distinto: denominador común mínimo.
      if (a.d === b.d) return textoFraccion({ n: a.n + b.n, d: a.d });
      const d = (a.d * b.d) / mcd(a.d, b.d);
      return textoFraccion({ n: a.n * (d / a.d) + b.n * (d / b.d), d });
    }
    case "fraccion.representar":
      if (!p.contenido.partesIguales) return RESPUESTA_NO_SON_PARTES_IGUALES;
      return textoFraccion({ n: p.contenido.sombreadas, d: p.contenido.partes });
    case "fraccion.escribir":
      return textoFraccion({ n: p.contenido.tomadas, d: p.contenido.partes });
  }
}

// ---------------------------------------------------------------------------
// Normalización de lo que escribió el alumno

function limpiar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\s*\/\s*/g, "/")
    .replace(/\s+/g, " ")
    .replace(/[.!¡¿?]+$/g, "")
    .trim();
}

function pareceIguales(t: string): boolean {
  return t === "=" || /^(son )?(las dos )?(valen )?(lo mismo|iguales?)( las dos)?$/.test(t);
}

function pareceNoSonIguales(t: string): boolean {
  return t === "no" || t === "no se puede" || (/\bno\b/.test(t) && /iguales?|mismo tamano/.test(t));
}

/**
 * Convierte el texto crudo del alumno a la forma canónica del tipo de problema.
 * Devuelve null si no se entiende (eso NO es una respuesta equivocada: es falta de dato).
 * - comparar: una de las dos fracciones (si escribió una equivalente a exactamente una, se toma esa)
 *   o "iguales"; otra fracción válida se devuelve tal cual (respuesta entendida pero equivocada).
 * - ordenar: fracciones separadas por comas, punto y coma, "<" o espacios.
 * - sumar: fracción tal como la escribió (sin simplificar); el acierto se decide por valor.
 * - representar: fracción o "no_son_partes_iguales" (acepta "no son partes iguales", "no se puede", "no").
 * - escribir: fracción.
 */
export function normalizarRespuesta(p: Problema, textoCrudo: string): string | null {
  const t = limpiar(textoCrudo);
  if (t === "") return null;
  switch (p.tipo) {
    case "fraccion.comparar": {
      if (pareceIguales(t)) return RESPUESTA_IGUALES;
      const f = leerFraccion(t);
      if (!f) return null;
      const a = fraccionDeContenido(p.contenido.a);
      const b = fraccionDeContenido(p.contenido.b);
      if (f.n === a.n && f.d === a.d) return textoFraccion(a);
      if (f.n === b.n && f.d === b.d) return textoFraccion(b);
      const igualA = compararValor(f, a) === 0;
      const igualB = compararValor(f, b) === 0;
      if (igualA && !igualB) return textoFraccion(a);
      if (igualB && !igualA) return textoFraccion(b);
      return textoFraccion(f);
    }
    case "fraccion.ordenar": {
      const partes = t.split(/[\s,;<]+/).filter((x) => x !== "");
      if (partes.length === 0) return null;
      const fs = partes.map(leerFraccion);
      if (fs.some((f) => f === null)) return null;
      return (fs as Fraccion[]).map(textoFraccion).join(", ");
    }
    case "fraccion.sumar": {
      const f = leerFraccion(t);
      return f ? textoFraccion(f) : null;
    }
    case "fraccion.representar": {
      if (pareceNoSonIguales(t)) return RESPUESTA_NO_SON_PARTES_IGUALES;
      const f = leerFraccion(t);
      return f ? textoFraccion(f) : null;
    }
    case "fraccion.escribir": {
      const f = leerFraccion(t);
      return f ? textoFraccion(f) : null;
    }
  }
}

/**
 * Clave de igualdad entre respuestas YA normalizadas. En `sumar` es la fracción simplificada
 * (se compara por valor); en los demás tipos es el propio texto canónico.
 */
export function claveRespuesta(p: Problema, respuestaNormalizada: string): string {
  if (p.tipo === "fraccion.sumar") {
    const f = leerFraccion(respuestaNormalizada);
    if (f) return textoFraccion(simplificar(f));
  }
  return respuestaNormalizada;
}

export function mismaRespuesta(p: Problema, r1: string, r2: string): boolean {
  return claveRespuesta(p, r1) === claveRespuesta(p, r2);
}

/** true/false si la respuesta se entiende; null si no se pudo normalizar. */
export function esAcierto(p: Problema, respuestaCruda: string): boolean | null {
  const r = normalizarRespuesta(p, respuestaCruda);
  if (r === null) return null;
  return mismaRespuesta(p, r, resolver(p));
}

// ---------------------------------------------------------------------------
// Enunciado e identidad

/** Texto corto para la hoja. En `representar` la figura dibujada lleva la información de si las partes son iguales. */
export function enunciado(p: Problema): string {
  switch (p.tipo) {
    case "fraccion.comparar":
      return `¿Cuál es más grande: ${p.contenido.a} o ${p.contenido.b}? Si valen lo mismo, escribe "iguales".`;
    case "fraccion.ordenar":
      return `Ordena de la más chica a la más grande: ${p.contenido.fracciones.join(", ")}.`;
    case "fraccion.sumar":
      return `¿Cuánto es ${p.contenido.a} + ${p.contenido.b}?`;
    case "fraccion.representar":
      return `Mira la figura: está partida en ${p.contenido.partes} partes y ${p.contenido.sombreadas} ${
        p.contenido.sombreadas === 1 ? "está sombreada" : "están sombreadas"
      }. ¿Qué fracción está sombreada? Si las partes no son iguales, escribe "no son partes iguales".`;
    case "fraccion.escribir":
      return `Un pastel se parte en ${p.contenido.partes} partes iguales y te comes ${p.contenido.tomadas}. Escribe con números qué fracción del pastel te comiste.`;
  }
}

function jsonCanonico(x: unknown): string {
  if (Array.isArray(x)) return `[${x.map(jsonCanonico).join(",")}]`;
  if (x !== null && typeof x === "object") {
    const o = x as Record<string, unknown>;
    return `{${Object.keys(o)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${jsonCanonico(o[k])}`)
      .join(",")}}`;
  }
  return JSON.stringify(x);
}

/** Identificador estable del problema: `tipo@version:json` con llaves ordenadas. */
export function idProblema(p: Problema): string {
  return `${p.tipo}@${p.version}:${jsonCanonico(p.contenido)}`;
}

/** Valida un problema que viene de la base o de un modelo. Devuelve null si no es válido. */
export function validarProblema(x: unknown): Problema | null {
  if (x === null || typeof x !== "object") return null;
  const o = x as { tipo?: unknown; version?: unknown; contenido?: unknown };
  if (o.version !== 1 || o.contenido === null || typeof o.contenido !== "object") return null;
  const c = o.contenido as Record<string, unknown>;
  const esFrac = (v: unknown) => typeof v === "string" && leerFraccion(v) !== null;
  const esEntero = (v: unknown, min: number) => typeof v === "number" && Number.isInteger(v) && v >= min;
  switch (o.tipo) {
    case "fraccion.comparar":
    case "fraccion.sumar":
      return esFrac(c.a) && esFrac(c.b) ? (x as Problema) : null;
    case "fraccion.ordenar":
      return Array.isArray(c.fracciones) && c.fracciones.length >= 2 && c.fracciones.every(esFrac)
        ? (x as Problema)
        : null;
    case "fraccion.representar":
      return esEntero(c.partes, 1) &&
        esEntero(c.sombreadas, 0) &&
        (c.sombreadas as number) <= (c.partes as number) &&
        typeof c.partesIguales === "boolean"
        ? (x as Problema)
        : null;
    case "fraccion.escribir":
      return esEntero(c.partes, 1) && esEntero(c.tomadas, 0) && (c.tomadas as number) <= (c.partes as number)
        ? (x as Problema)
        : null;
    default:
      return null;
  }
}
