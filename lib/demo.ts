// Datos de arranque para que el panel nunca se vea vacío en el demo.
// Están diseñados para que cada alumno caiga en un cuadrante distinto.
import type { Analisis, RevisionPapel, SesionClase } from "./tipos";

// Dos semanas de datos para que se vea el progreso de cada alumno contra su propio punto de partida.
export const SESIONES_DEMO: SesionClase[] = [
  {
    id: "demo-sesion-0",
    fecha: "2026-11-20T09:00:00.000Z",
    temas: ["Fracciones: qué es un medio", "Doblar hojas en partes iguales"],
    dudasGrupo: [{ tema: "Fracciones", texto: "¿Si doblo la hoja chueco también es un medio?" }],
    participaciones: [
      { alumnoId: "sofia", intervenciones: 2, calidad: "parcial", evidencia: "Medio es cuando la parto en dos." },
      { alumnoId: "mateo", intervenciones: 3, calidad: "parcial", evidencia: "Este pedazo es más grande, entonces es el medio." },
    ],
    resumen: "Primera clase de fracciones: doblar hojas en medios. Varios alumnos aún no ven que las partes deben ser iguales.",
    transcripcion:
      "Maestra: Sofía, ¿qué es un medio?\nSofía: Medio es cuando la parto en dos.\nMaestra: Mateo, ¿cuál es el medio?\nMateo: Este pedazo es más grande, entonces es el medio.\nAlumno sin identificar: Son dos pedazos.",
  },
  {
    id: "demo-sesion-1",
    fecha: "2026-11-27T09:00:00.000Z",
    temas: ["Fracciones: medios y cuartos", "Repartir una pizza en partes iguales"],
    dudasGrupo: [
      { tema: "Fracciones", texto: "¿Por qué 1/4 es más chico que 1/2 si el 4 es más grande?" },
    ],
    participaciones: [
      { alumnoId: "sofia", intervenciones: 3, calidad: "correcta", evidencia: "Si la parto en cuatro, cada pedazo es un cuarto." },
      { alumnoId: "mateo", intervenciones: 4, calidad: "parcial", evidencia: "Un cuarto es más grande porque cuatro es más que dos." },
      { alumnoId: "diego", intervenciones: 1, calidad: "correcta", evidencia: "Medio es la mitad." },
    ],
    resumen:
      "Se introdujeron medios y cuartos con el ejemplo de la pizza. La confusión principal del grupo: creer que un denominador más grande es una fracción más grande.",
    transcripcion:
      "Maestra: Sofía, si parto la pizza en cuatro, ¿cuánto es cada pedazo?\nSofía: Si la parto en cuatro, cada pedazo es un cuarto.\nMaestra: Mateo, ¿qué es más grande, un medio o un cuarto?\nMateo: Un cuarto es más grande porque cuatro es más que dos.\nMaestra: Diego, ¿qué es un medio?\nDiego: Medio es la mitad.",
  },
];

export const REVISIONES_DEMO: RevisionPapel[] = [
  { id: "demo-r0-1", fecha: "2026-11-20T12:00:00.000Z", alumnoId: "sofia", tema: "Fracciones", aciertos: 7, total: 10, errores: [{ tipo: "Representación", descripcion: "Sombrea partes desiguales en dos ejercicios" }] },
  { id: "demo-r0-2", fecha: "2026-11-20T12:00:00.000Z", alumnoId: "mateo", tema: "Fracciones", aciertos: 3, total: 10, errores: [{ tipo: "Representación", descripcion: "Sombrea partes desiguales" }, { tipo: "Comparación", descripcion: "Elige el pedazo más grande como \"el medio\"" }] },
  { id: "demo-r0-3", fecha: "2026-11-20T12:00:00.000Z", alumnoId: "valentina", tema: "Fracciones", aciertos: 8, total: 10, errores: [{ tipo: "Lectura", descripcion: "Leyó mal una instrucción" }] },
  { id: "demo-r0-4", fecha: "2026-11-20T12:00:00.000Z", alumnoId: "diego", tema: "Fracciones", aciertos: 3, total: 10, errores: [{ tipo: "Representación", descripcion: "No divide la figura en partes iguales" }] },
  { id: "demo-r0-5", fecha: "2026-11-20T12:00:00.000Z", alumnoId: "camila", tema: "Fracciones", aciertos: 2, total: 10, errores: [{ tipo: "Lectura", descripcion: "Invierte numerador y denominador" }] },
  { id: "demo-r1", fecha: "2026-11-27T12:00:00.000Z", alumnoId: "sofia", tema: "Fracciones", aciertos: 9, total: 10, errores: [{ tipo: "Comparación", descripcion: "Confundió 3/8 con 3/4 en un ejercicio" }] },
  { id: "demo-r2", fecha: "2026-11-27T12:00:00.000Z", alumnoId: "mateo", tema: "Fracciones", aciertos: 4, total: 10, errores: [{ tipo: "Comparación", descripcion: "Considera que denominador mayor = fracción mayor" }, { tipo: "Representación", descripcion: "Sombrea partes desiguales" }] },
  { id: "demo-r3", fecha: "2026-11-27T12:00:00.000Z", alumnoId: "valentina", tema: "Fracciones", aciertos: 9, total: 10, errores: [] },
  { id: "demo-r4", fecha: "2026-11-27T12:00:00.000Z", alumnoId: "diego", tema: "Fracciones", aciertos: 5, total: 10, errores: [{ tipo: "Representación", descripcion: "No divide la figura en partes iguales" }] },
  { id: "demo-r5", fecha: "2026-11-27T12:00:00.000Z", alumnoId: "camila", tema: "Fracciones", aciertos: 3, total: 10, errores: [{ tipo: "Lectura", descripcion: "Invierte numerador y denominador" }, { tipo: "Comparación", descripcion: "No identifica la fracción mayor" }] },
];

// Diagnóstico y misiones de arranque: el panel, la ficha del alumno y las hojas imprimibles
// funcionan sin llaves de API. Al generar uno nuevo en el panel, este se reemplaza.
// Misiones: fuera de la pantalla, ~15 min, materiales de casa, evidencia en papel, sin que el adulto califique.
export const ANALISIS_DEMO: Analisis = {
  reportes: [
    {
      alumnoId: "sofia",
      diagnostico: "Explica bien en voz alta y en papel subió de 7/10 a 9/10. Su único tropiezo fue comparar fracciones con distinto denominador (3/8 y 3/4). Está lista para un reto más.",
      mision: { titulo: "Huevos de dinosaurio en partes", instrucciones: "Dibuja 4 huevos de dinosaurio del mismo tamaño. Divide uno en medios, otro en cuartos y otro en octavos. Colorea 3 partes de los dos últimos y decide cuál tiene más cascarón pintado.", evidencia: "La hoja con los 4 huevos y una frase: \"tiene más el de… porque…\"" },
    },
    {
      alumnoId: "mateo",
      diagnostico: "Participa mucho, pero en papel va de 3/10 a 4/10. La hipótesis: cree que un denominador más grande es una fracción más grande (lo dijo en clase y lo repite en la hoja). Conviene confirmarlo con él.",
      mision: { titulo: "La cancha partida", instrucciones: "Dibuja dos canchas de futbol del mismo tamaño. Parte una en 2 y otra en 4 partes iguales. Pinta una parte de cada una y compáralas: ¿en cuál corre más espacio un jugador?", evidencia: "Las dos canchas dibujadas y su respuesta escrita" },
    },
    {
      alumnoId: "valentina",
      diagnostico: "Casi no habla en clase, pero en papel sube de 8/10 a 9/10 y no tuvo errores la última vez. Domina medios y cuartos. Darle la palabra puede ayudar al grupo.",
      mision: { titulo: "Explícale a un astronauta", instrucciones: "Inventa un mensaje para un astronauta que no sabe qué es un cuarto. Usa una hoja doblada para mostrarlo y practica explicarlo en voz alta a alguien de casa.", evidencia: "La hoja doblada con el mensaje escrito en ella" },
    },
    {
      alumnoId: "diego",
      diagnostico: "Habla poco y en papel subió de 3/10 a 5/10. Su error que se repite: no divide la figura en partes iguales. Con material concreto puede avanzar rápido.",
      mision: { titulo: "Tortillas en partes iguales", instrucciones: "Con ayuda de alguien de casa, dobla una tortilla (o un círculo de papel) en 2 y luego en 4 partes iguales. Revisa que los pedazos queden del mismo tamaño encimándolos.", evidencia: "Dibujo de la tortilla con las líneas de doblez y cuántas partes salieron" },
    },
    {
      alumnoId: "camila",
      diagnostico: "No participó en voz y en papel va de 2/10 a 3/10. Invierte numerador y denominador. Es el caso que más atención necesita esta semana; la hipótesis de error es para confirmarla con ella.",
      mision: { titulo: "Patas de animales", instrucciones: "Dibuja 4 perritos. Colorea 1. Escribe arriba cuántos coloreaste y abajo cuántos hay en total. Repite con 3 gatos coloreando 2.", evidencia: "La hoja con los dibujos y las dos fracciones escritas" },
    },
  ],
  planeacion: {
    campoFormativo: "Saberes y pensamiento científico",
    aprendizajeEsperado: "Fracciones: medios, cuartos y octavos (contenido NEM)",
    sesiones: [
      { dia: "Lunes", actividad: "Doblar hojas en medios, cuartos y octavos; comparar pedazos encimándolos.", ajusteGrupo: "Atender la duda: ¿por qué 1/4 es más chico que 1/2?" },
      { dia: "Martes", actividad: "Repartir tortillas de papel en partes iguales por equipos.", ajusteGrupo: "Diego y Camila trabajan con material concreto." },
      { dia: "Miércoles", actividad: "Leer y escribir fracciones: arriba lo coloreado, abajo el total.", ajusteGrupo: "Revisar la inversión numerador/denominador." },
      { dia: "Jueves", actividad: "Comparar fracciones con dibujos del mismo tamaño.", ajusteGrupo: "Mateo explica su razonamiento en voz alta." },
      { dia: "Viernes", actividad: "Revisión de misiones en papel y hoja corta de práctica.", ajusteGrupo: "Valentina presenta su explicación al grupo." },
    ],
  },
};
