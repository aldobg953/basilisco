// Composer universitario · práctica rápida: 5 reactivos contra los errores del propio alumno.
// Con llave: Claude arma la serie (JSON validado con Zod). Sin llave o si falla: serie de respaldo del demo.
// Métodos con evidencia (docs/investigacion/12-metodos-de-practica.md): recuperación, intercalado y ejemplos desvanecidos.
import { claudeJSON, hayLlaveClaude } from "@/lib/claude";
import {
  ITEMS_POR_SERIE,
  MAX_PISTAS,
  expedienteDe,
  expedienteParaPrompt,
  normalizarPractica,
  practicaDeRespaldo,
  PracticaSchema,
} from "@/lib/composer";

export const maxDuration = 120;

const SYSTEM = `Eres Sinapsis, la Super Intelligence (SI) de un gimnasio para la mente. Armas una práctica rápida de Cálculo I para un estudiante universitario.

Reglas de la serie:
- Exactamente ${ITEMS_POR_SERIE} reactivos cortos (se resuelven en 1-2 minutos cada uno, de cabeza o con poquito papel).
- Atacan los errores del expediente: primero los persistentes y los nuevos; luego uno superado para repasarlo (recuperación espaciada).
- Intercala: nunca dos reactivos seguidos del mismo tipo de error.
- Al menos 2 reactivos son ejemplo-desvanecido: en "pasos" das el procedimiento resuelto y en el último paso dejas ___ donde va lo que el alumno completa; las opciones son candidatos para ese hueco.
- Opción múltiple con 4 opciones. Las incorrectas son justo los errores típicos del alumno (orden invertido de la resta, olvidar la derivada de adentro, decir que 0/0 vale 0, cancelar términos sueltos...).
- Problemas NUEVOS: distintos a los de sus hojas y a los de clase, para no resolverle ninguna tarea.
- ${MAX_PISTAS} pistas por reactivo, como preguntas guía de lo general a lo concreto. Ninguna pista dice la respuesta.
- Español de México, tono de coach, sin regaños. Matemáticas en texto plano (x², (3x + 2)⁵, x → 2), sin LaTeX.
- Si hace falta nombrar la tecnología, di siempre "SI" (Super Intelligence); no uses ninguna otra sigla ni otro nombre para ella.
- No hables de calificaciones.`;

export async function POST(req: Request) {
  let alumnoId: unknown;
  try {
    ({ alumnoId } = (await req.json()) as { alumnoId?: unknown });
  } catch {
    return Response.json({ error: "No entendí la petición." }, { status: 400 });
  }
  const expediente = typeof alumnoId === "string" ? expedienteDe(alumnoId) : null;
  if (!expediente) return Response.json({ error: "No encuentro a ese alumno en el grupo." }, { status: 404 });

  const respaldo = practicaDeRespaldo(expediente);
  if (!hayLlaveClaude()) {
    return Response.json({
      items: respaldo,
      origen: "respaldo",
      aviso: "Serie de repaso armada con tus errores, sin conectarme al modelo (falta la llave).",
    });
  }

  try {
    const { items } = await claudeJSON(PracticaSchema, `Expediente del alumno:\n${expedienteParaPrompt(expediente)}`, SYSTEM);
    return Response.json({ items: normalizarPractica(items, respaldo), origen: "modelo" });
  } catch (e) {
    console.error(e);
    return Response.json({
      items: respaldo,
      origen: "respaldo",
      aviso: "No pude armar una serie nueva; aquí va una de repaso con tus errores.",
    });
  }
}
