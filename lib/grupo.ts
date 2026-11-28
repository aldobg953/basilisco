// Grupo ficticio para el demo (las reglas del hackathon piden datos ficticios).
import type { Alumno } from "./tipos";

export const ESCUELA = "Primaria \"Ignacio Allende\" · Chihuahua, Chih.";
export const GRUPO = "3° B";
export const MAESTRA = "Mtra. Laura Domínguez";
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
