// Banco de práctica del composer primaria. Ejercicios parecidos al error, nunca su respuesta.
// Solo se mandan al navegador: enunciado, pregunta guía (pista 1) y pista (pista 2). Ninguna solución va aquí.
export type EjercicioPrimaria = { id: string; enunciado: string; pregunta: string; pista: string };

export const BANCO_PRIMARIA: Record<string, EjercicioPrimaria[]> = {
  Comparación: [
    {
      id: "comparacion-1",
      enunciado: "¿Qué es más grande, 1/3 o 1/6? Dibuja las dos.",
      pregunta: "Si partes un entero en más pedazos, ¿cada pedazo queda más grande o más chico?",
      pista: "Dibuja el mismo entero dos veces, una partida en 3 y otra en 6, y compara un pedazo de cada una.",
    },
    {
      id: "comparacion-2",
      enunciado: "¿Qué es más grande, 1/5 o 1/2? Dibuja un rectángulo para cada una.",
      pregunta: "Si los dos rectángulos son del mismo tamaño, ¿cuánto mide cada pedazo en cada uno?",
      pista: "Pon los dos dibujos del mismo tamaño y mira cuánto mide cada pedazo.",
    },
    {
      id: "comparacion-3",
      enunciado: "Escribe > o < entre 2/8 y 2/4. Dibuja las dos del mismo tamaño para comprobarlo.",
      pregunta: "Si los dos dibujos son del mismo tamaño, ¿en cuántos pedazos iguales está partido cada uno?",
      pista: "Cuenta cuántos pedazos pintaste en cada dibujo y compara el tamaño de los pedazos, no solo los números.",
    },
  ],
  Representación: [
    {
      id: "representacion-1",
      enunciado: "Dibuja un rectángulo, divídelo en 4 partes iguales y pinta 3.",
      pregunta: "¿Cómo sabes que las partes son iguales?",
      pista: "Antes de pintar, revisa que las 4 partes tengan el mismo tamaño.",
    },
    {
      id: "representacion-2",
      enunciado: "Dibuja un círculo, divídelo en 8 partes iguales y pinta 5.",
      pregunta: "¿Qué puedes hacer para que las partes queden parejas?",
      pista: "Si lo doblas a la mitad varias veces, las partes quedan más parejas.",
    },
    {
      id: "representacion-3",
      enunciado: "Dibuja una tira, divídela en 6 partes iguales y pinta 2 de ellas.",
      pregunta: "¿Cuántas partes iguales necesitas marcar antes de pintar?",
      pista: "Primero marca las partes y cuéntalas. Luego pinta.",
    },
  ],
  Lectura: [
    {
      id: "lectura-1",
      enunciado: "Lee en voz alta 5/8 y escríbelo con palabras.",
      pregunta: "¿Qué número va arriba y cuál abajo?",
      pista: "El número de abajo dice en cuántas partes iguales se partió el entero.",
    },
    {
      id: "lectura-2",
      enunciado: "Escribe con números: tres cuartos.",
      pregunta: "¿Qué quiere decir la palabra cuartos?",
      pista: "Cuartos quiere decir partes iguales de un entero. ¿Cuántas partes son?",
    },
    {
      id: "lectura-3",
      enunciado: "Una pizza se partió en 6 partes iguales y te comiste 2. Escribe con números la fracción que te comiste.",
      pregunta: "¿Qué es lo que tomaste: las partes que comiste o las que quedaron?",
      pista: "Arriba va lo que tomaste; abajo, en cuántas partes iguales se partió la pizza.",
    },
  ],
};
