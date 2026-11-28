// Datos ficticios de la visión universitaria (/rutina). No pasan por lib/almacen: es una sola pantalla de visión.
// Regla de la SI: cada pista es una PREGUNTA GUÍA. Nunca trae el resultado ni el siguiente paso resuelto.

export type Problema = { enunciado: string; pistas: [string, string, string] };
export type Serie = { tema: string; problemas: Problema[] };

import { GRUPO_UNI } from "@/lib/grupo";

export const MATERIA = GRUPO_UNI.materia; // Cálculo I (Cálculo Diferencial)
export const ALUMNO_ID = "ximena";
export const ALUMNO = GRUPO_UNI.alumnos.find((a) => a.id === ALUMNO_ID)?.nombre ?? "Ximena";
export const TEMA_DE_MANANA = "razones de cambio";
export const PESO_INICIAL = 20; // kg = 4 discos de 5 kg
export const KG_POR_PISTA = 5;
export const RACHA_INICIAL = 11;

export const SERIES: Serie[] = [
  {
    tema: "Regla de la cadena",
    problemas: [
      {
        enunciado: "d/dx [ (3x + 1)⁵ ]",
        pistas: ["¿Qué función está adentro de cuál?", "Si a lo de adentro le llamas u, ¿cuánto vale du/dx?", "¿Qué pasa si derivas u⁵ pensando en u y no en x?"],
      },
      {
        enunciado: "d/dx [ e^(2x) ]",
        pistas: ["¿Cuál es la función de afuera y cuál la de adentro?", "¿Cuál es la derivada de eᵘ respecto a u?", "¿Con qué tienes que multiplicar para pasar de u a x?"],
      },
      {
        enunciado: "d/dx [ sen(x²) ]",
        pistas: ["¿Qué función está adentro de cuál? Nómbralas antes de derivar.", "Si le llamas u a lo de adentro, ¿cuánto vale du/dx?", "¿Qué le pasa a la derivada de afuera cuando la evalúas en u y no en x?"],
      },
      {
        enunciado: "d/dx [ ln(cos x) ]",
        pistas: ["¿Cuántas capas tiene esta función? Cuéntalas de afuera hacia adentro.", "¿Cuál es la derivada de ln u respecto a u?", "Después de derivar ln, ¿qué te falta multiplicar?"],
      },
    ],
  },
  {
    tema: "Producto y cociente",
    problemas: [
      {
        enunciado: "d/dx [ x² · eˣ ]",
        pistas: ["¿Es una suma, un producto o una composición?", "Si f = x² y g = eˣ, ¿cuánto valen f′ y g′?", "¿Cómo se combinan f, g, f′ y g′ en la regla del producto?"],
      },
      {
        enunciado: "d/dx [ x · ln x ]",
        pistas: ["¿Qué dos funciones se están multiplicando?", "¿Cuál es la derivada de ln x?", "Al final, ¿puedes simplificar algún término?"],
      },
      {
        enunciado: "d/dx [ sen x / x ]",
        pistas: ["¿Quién es el numerador y quién el denominador?", "En la regla del cociente, ¿qué va primero en la resta?", "¿Qué queda en el denominador después de derivar?"],
      },
      {
        enunciado: "d/dx [ (x + 1) / (x − 1) ]",
        pistas: ["¿Cuánto valen las derivadas de arriba y de abajo?", "¿Qué pasa con los términos del numerador al restar?", "¿Tu resultado tiene sentido si pruebas x = 2?"],
      },
    ],
  },
  {
    tema: "Derivación implícita",
    problemas: [
      {
        enunciado: "x² + y² = 25,  dy/dx = ?",
        pistas: ["¿Qué significa derivar y² si y depende de x?", "¿De qué lado quedan los términos con dy/dx?", "¿Cómo despejas dy/dx al final?"],
      },
      {
        enunciado: "x · y = 6,  dy/dx = ?",
        pistas: ["El lado izquierdo es un producto: ¿qué regla toca?", "¿Cuánto vale la derivada de una constante?", "¿Qué término contiene dy/dx y cómo lo dejas solo?"],
      },
      {
        enunciado: "sen y = x,  dy/dx = ?",
        pistas: ["¿Qué obtienes al derivar sen y respecto a x?", "¿Qué haces con el cos y para despejar?", "¿Puedes escribir cos y en términos de x?"],
      },
      {
        enunciado: "eʸ = x² + 1,  dy/dx = ?",
        pistas: ["¿Qué cadena aparece al derivar eʸ?", "¿Cuál es la derivada del lado derecho?", "¿Cómo quedas con dy/dx solo, sin dejar eʸ en el camino?"],
      },
    ],
  },
];

/** Problemas que ya iban resueltos al abrir la pantalla (serie 1, problemas 1 y 2): kg levantados en cada uno. */
export const HECHOS_INICIALES: number[][] = [[20, 15], [], []];

export const FUERZA_INICIAL = [
  { tema: "Límites", valor: 82 },
  { tema: "Derivadas", valor: 54 },
  { tema: "Razones de cambio", valor: 31 },
  { tema: "Optimización", valor: 12 },
];
export const TEMA_DE_HOY = "Derivadas";

/** Semana de la racha: L M M J V S D. `hecho` = entrenó ese día. El índice `hoy` se marca al terminar la primera serie. */
export const SEMANA = [
  { dia: "L", fecha: 23, hecho: true },
  { dia: "M", fecha: 24, hecho: true },
  { dia: "Mi", fecha: 25, hecho: true },
  { dia: "J", fecha: 26, hecho: true },
  { dia: "V", fecha: 27, hecho: true },
  { dia: "S", fecha: 28, hecho: false },
  { dia: "D", fecha: 29, hecho: false },
];
export const HOY = 5;

/** Lo que ve el profe-coach: constancia y esfuerzo, nunca calificaciones. kg por día de la semana. */
export const KG_SEMANA = [60, 75, 40, 80, 55, 0, 0];
