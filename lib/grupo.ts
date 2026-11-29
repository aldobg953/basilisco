// Grupo ficticio para el demo (las reglas del hackathon piden datos ficticios).
import type { Alumno } from "./tipos";

export const ESCUELA = "Primaria \"Ignacio Allende\" · Chihuahua, Chih.";
export const GRUPO = "3° B";
export const MAESTRA = "Mtra. Carolina Domínguez";
export const TEMA_ACTUAL = "Fracciones: medios, cuartos y octavos";
export const CAMPO_FORMATIVO = "Saberes y pensamiento científico";

export const ALUMNOS: Alumno[] = [
  { id: "sofia", nombre: "Sofía", intereses: ["dinosaurios", "dibujar"] },
  { id: "mateo", nombre: "Mateo", intereses: ["futbol", "videojuegos"] },
  { id: "valentina", nombre: "Valentina", intereses: ["planetas", "astronautas"] },
  { id: "diego", nombre: "Diego", intereses: ["cocinar", "camiones"] },
  { id: "camila", nombre: "Camila", intereses: ["animales", "música"] },
];

export const nombreDe = (id: string) => ALUMNOS.find((a) => a.id === id)?.nombre ?? id;

export const listaParaPrompt = () =>
  ALUMNOS.map((a) => `- id "${a.id}": ${a.nombre} (le gusta: ${a.intereses.join(", ")})`).join("\n");

// ---- Grupo universitario ficticio (Cálculo I) ----
// Nombres y datos ficticios. El grupo real tendría unos 40 alumnos (docs/alcance.md); el demo muestra 8 para que se lea bien.
export type AlumnoUni = Alumno & { carrera: string };

export const GRUPO_UNI = {
  institucion: "Instituto Tecnológico (ficticio) · Chihuahua",
  materia: "Cálculo I (Cálculo Diferencial)",
  grupo: "1A",
  profesor: "Dr. Ricardo Salazar (ficticio)",
  tema: "Límites y derivadas",
  tamanoReal: 40, // el grupo real tendría unos 40 alumnos (docs/alcance.md); el demo muestra 8 para que se lea bien
  alumnos: [
    { id: "ximena", nombre: "Ximena", intereses: ["béisbol", "cocina"], carrera: "Ingeniería Industrial" },
    { id: "emilio", nombre: "Emilio", intereses: ["robótica", "drones"], carrera: "Ingeniería Mecatrónica" },
    { id: "paola", nombre: "Paola", intereses: ["videojuegos", "fotografía"], carrera: "Ingeniería en Sistemas Computacionales" },
    { id: "jesus", nombre: "Jesús", intereses: ["motos", "béisbol"], carrera: "Ingeniería Industrial" },
    { id: "fernanda", nombre: "Fernanda", intereses: ["música", "cocina"], carrera: "Ingeniería Mecatrónica" },
    { id: "adrian", nombre: "Adrián", intereses: ["videojuegos", "motos"], carrera: "Ingeniería Industrial" },
    { id: "daniela", nombre: "Daniela", intereses: ["fotografía", "música"], carrera: "Ingeniería en Sistemas Computacionales" },
    { id: "luis", nombre: "Luis", intereses: ["drones", "robótica"], carrera: "Ingeniería Mecatrónica" },
  ] as AlumnoUni[],
};

export const nombreDeUni = (id: string) => GRUPO_UNI.alumnos.find((a) => a.id === id)?.nombre ?? id;
