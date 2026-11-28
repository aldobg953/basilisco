import { z } from "zod";
import { ALUMNOS, CAMPO_FORMATIVO, GRUPO, GRUPO_UNI, TEMA_ACTUAL } from "./grupo";

const GrupoIdSchema = z.enum(["primaria", "universidad"]).default("primaria");

export function grupoParaPrompt(grupoId: unknown) {
  const resultado = GrupoIdSchema.safeParse(grupoId);
  if (!resultado.success) return null;
  const universidad = resultado.data === "universidad";
  const alumnos = universidad ? GRUPO_UNI.alumnos : ALUMNOS;
  return {
    nivel: universidad ? "universidad" : "primaria",
    tema: universidad ? GRUPO_UNI.tema : TEMA_ACTUAL,
    contexto: universidad
      ? `Grupo ${GRUPO_UNI.grupo}. Materia: ${GRUPO_UNI.materia}. Institución: ${GRUPO_UNI.institucion}.`
      : `Grupo ${GRUPO}. Campo formativo (Nueva Escuela Mexicana): ${CAMPO_FORMATIVO}.`,
    alumnos: alumnos.map((a) => `- id "${a.id}": ${a.nombre} (le gusta: ${a.intereses.join(", ")})`).join("\n"),
  };
}
