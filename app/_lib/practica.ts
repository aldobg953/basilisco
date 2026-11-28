// Práctica compartida entre el papel y el celular: /fichas (hojas impresas) y /composer/primaria (Rutina).
// Un solo banco para que la hoja y el teléfono practiquen lo mismo. Contenido de Jorge (antes vivía en app/fichas/page.tsx).
// Regla: ejercicios parecidos al error, nunca su respuesta; solo pistas, nunca soluciones. Funciona sin red ni API.
import type { Alumno, RevisionPapel } from "@/lib/tipos";
import { erroresQueSeVan, type EstadoError } from "./progreso";

/**
 * Comprobación opcional para el celular: el niño dice qué le salió en su hoja, tocando una opción.
 * La hoja impresa nunca la muestra (la clave de respuestas no se imprime) y el celular nunca enseña cuál era la correcta.
 */
export type Comprobacion = { pregunta: string; opciones: string[]; correcta: number };
export type EjercicioBanco = { id: string; enunciado: string; pista: string; comprueba?: Comprobacion };

// Banco de práctica por tipo de error (offline). Ejercicios parecidos al error, nunca su respuesta; solo pistas, nunca soluciones.
export const BANCO: Record<string, EjercicioBanco[]> = {
  Comparación: [
    {
      id: "comparacion-1",
      enunciado: "¿Qué es más grande, 1/3 o 1/6? Dibuja las dos.",
      pista: "Mira el tamaño de cada pedazo, no el número.",
      comprueba: { pregunta: "¿Cuál te salió más grande?", opciones: ["1/3", "1/6", "Son iguales"], correcta: 0 },
    },
    {
      id: "comparacion-2",
      enunciado: "¿Qué es más grande, 1/5 o 1/2? Dibuja un rectángulo para cada una.",
      pista: "Pon los dos dibujos del mismo tamaño y mira cuánto mide cada pedazo.",
      comprueba: { pregunta: "¿Cuál te salió más grande?", opciones: ["1/5", "1/2", "Son iguales"], correcta: 1 },
    },
    {
      id: "comparacion-3",
      enunciado: "Escribe > o < entre 2/8 y 2/4. Dibuja las dos del mismo tamaño para comprobarlo.",
      pista: "Dibuja el entero igual en las dos y cuenta cuántos pedazos iguales pintaste.",
      comprueba: { pregunta: "¿Qué signo escribiste?", opciones: ["2/8 > 2/4", "2/8 < 2/4", "2/8 = 2/4"], correcta: 1 },
    },
  ],
  Representación: [
    { id: "representacion-1", enunciado: "Dibuja un rectángulo, divídelo en 4 partes iguales y pinta 3.", pista: "Antes de pintar, revisa que las 4 partes sean del mismo tamaño." },
    { id: "representacion-2", enunciado: "Dibuja un círculo, divídelo en 8 partes iguales y pinta 5.", pista: "Si lo doblas a la mitad varias veces, las partes quedan más parejas." },
    { id: "representacion-3", enunciado: "Dibuja una tira, divídela en 6 partes iguales y pinta 2 de ellas.", pista: "Primero marca las partes iguales y cuéntalas antes de pintar." },
  ],
  Lectura: [
    {
      id: "lectura-1",
      enunciado: "Lee en voz alta 5/8 y escríbelo con palabras.",
      pista: "El número de abajo dice en cuántas partes iguales se partió el entero.",
      comprueba: { pregunta: "¿Qué escribiste?", opciones: ["cinco octavos", "ocho quintos", "cinco y ocho"], correcta: 0 },
    },
    {
      id: "lectura-2",
      enunciado: "Escribe con números: tres cuartos.",
      pista: "Cuartos quiere decir partes iguales de un entero. ¿Cuántas partes?",
      comprueba: { pregunta: "¿Qué escribiste?", opciones: ["3/4", "4/3", "1/4"], correcta: 0 },
    },
    {
      id: "lectura-3",
      enunciado: "Una pizza se partió en 6 partes iguales y te comiste 2. Escribe con números la fracción que te comiste.",
      pista: "Arriba va lo que tomaste; abajo, en cuántas partes iguales se partió la pizza.",
      comprueba: { pregunta: "¿Qué escribiste?", opciones: ["2/6", "6/2", "2/4"], correcta: 0 },
    },
  ],
};

// Calentamiento: algo que ya domina, para empezar sin presión.
export const CALENTAMIENTO: EjercicioBanco = {
  id: "calentamiento",
  enunciado: "Dibuja un círculo y píntale la mitad.",
  pista: "Una mitad son 2 partes iguales.",
};

// El registro más reciente por fecha (ISO).
export const masReciente = <T extends { fecha: string }>(xs: T[]): T | undefined =>
  [...xs].sort((x, y) => y.fecha.localeCompare(x.fecha))[0];

/** Errores de la semana de un alumno: M2 (erroresQueSeVan) o, sin historial, los tipos de su última hoja como "nuevo". */
export function filasDeErrores(alumnoId: string, revisiones: RevisionPapel[]): { tipo: string; estado: EstadoError }[] {
  const lista = erroresQueSeVan(alumnoId, revisiones);
  if (lista?.length) return lista;
  const ultima = masReciente(revisiones.filter((r) => r.alumnoId === alumnoId));
  return [...new Set(ultima?.errores.map((e) => e.tipo) ?? [])].map((tipo) => ({ tipo, estado: "nuevo" as const }));
}

/** Tipos que se practican: los que se repiten o son nuevos y tienen ejercicios en el banco. */
export const tiposAPracticar = (alumnoId: string, revisiones: RevisionPapel[]) =>
  filasDeErrores(alumnoId, revisiones)
    .filter((f) => (f.estado === "persistente" || f.estado === "nuevo") && BANCO[f.tipo])
    .map((f) => f.tipo);

/**
 * Ejercicios a la medida, repartidos en round-robin entre los tipos (3 por tipo en el banco).
 * `desde` rota el punto de partida dentro de cada tipo (0 = como la hoja impresa).
 */
export function ejerciciosALaMedida(tipos: string[], max: number, desde = 0): EjercicioBanco[] {
  const ejercicios: EjercicioBanco[] = [];
  for (let i = 0; i < 3 && ejercicios.length < max; i++) {
    for (const t of tipos) {
      const lista = BANCO[t];
      const e = lista?.length ? lista[(i + desde) % lista.length] : undefined;
      if (e && ejercicios.length < max) ejercicios.push(e);
    }
  }
  return ejercicios;
}

// ---- Hoja para la familia: lo mismo en la carta impresa (/fichas) y en "Mi misión" del composer ----
export const MINUTOS_MISION = 15; // Convención de AGENTS.md: misión de unos 15 minutos.

export const introCarta = (a: Alumno) =>
  `Esta semana ${a.nombre} trae una misión para hacer fuera de la pantalla, con lo que le gusta (${a.intereses.join(" y ")}). Es una actividad para hacer en casa, en la calle o en el patio.`;

export const FAMILIA_SI = [
  "Preguntarle “¿cómo lo resolviste?” y escuchar su respuesta.",
  "Si la misión es de un oficio, ser la persona adulta a la que el niño o la niña entrevista.",
  "Dejar que se equivoque y lo intente otra vez.",
];

export const FAMILIA_NO = [
  "No calificarla.",
  "No darle la respuesta. Si se atora, una pista o un ejemplo parecido.",
  "No tomarle fotos al niño o a la niña. La evidencia es en papel.",
];
