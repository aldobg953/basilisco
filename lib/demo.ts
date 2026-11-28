// Datos de arranque para que el panel nunca se vea vacío en el demo.
// Están diseñados para que cada alumno caiga en un cuadrante distinto.
import type { RevisionPapel, SesionClase } from "./tipos";

export const SESIONES_DEMO: SesionClase[] = [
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
  { id: "demo-r1", fecha: "2026-11-27T12:00:00.000Z", alumnoId: "sofia", tema: "Fracciones", aciertos: 9, total: 10, errores: [{ tipo: "Comparación", descripcion: "Confundió 3/8 con 3/4 en un ejercicio" }] },
  { id: "demo-r2", fecha: "2026-11-27T12:00:00.000Z", alumnoId: "mateo", tema: "Fracciones", aciertos: 4, total: 10, errores: [{ tipo: "Comparación", descripcion: "Considera que denominador mayor = fracción mayor" }, { tipo: "Representación", descripcion: "Sombrea partes desiguales" }] },
  { id: "demo-r3", fecha: "2026-11-27T12:00:00.000Z", alumnoId: "valentina", tema: "Fracciones", aciertos: 9, total: 10, errores: [] },
  { id: "demo-r4", fecha: "2026-11-27T12:00:00.000Z", alumnoId: "diego", tema: "Fracciones", aciertos: 5, total: 10, errores: [{ tipo: "Representación", descripcion: "No divide la figura en partes iguales" }] },
  { id: "demo-r5", fecha: "2026-11-27T12:00:00.000Z", alumnoId: "camila", tema: "Fracciones", aciertos: 3, total: 10, errores: [{ tipo: "Lectura", descripcion: "Invierte numerador y denominador" }, { tipo: "Comparación", descripcion: "No identifica la fracción mayor" }] },
];
