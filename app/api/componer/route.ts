// Compositor del maestro. Recibe una instrucción escrita y devuelve un borrador editable.
import { BorradorSchema } from "@/app/_lib/compositor";
import { claudeJSON } from "@/lib/claude";
import { grupoParaPrompt } from "@/lib/grupo-prompt";
import type { Analisis, RevisionPapel, SesionClase } from "@/lib/tipos";

export const maxDuration = 120;

const MAX_CONTEXTO = 24_000; // caracteres de JSON; evita pasarse del cuerpo de la petición y del prompt

const systemParaGrupo = (grupo: NonNullable<ReturnType<typeof grupoParaPrompt>>) => `Eres Sinapsis, un sistema de Super Intelligence (SI) que le da superpoderes a una maestra de ${grupo.nivel} en Chihuahua, México.
${grupo.contexto} Tema: ${grupo.tema}.

Alumnos (usa SOLO estos ids en alumnoIds):
${grupo.alumnos}

La maestra te escribe una petición desde su panel y tú le devuelves un borrador editable. Ella lo revisa, lo corrige y decide; tú nunca decides calificaciones.
- Habla en español de México, cálido y breve, y trata a la maestra de "usted". "respuesta" son 1-2 frases dirigidas a la maestra.
- Elige el tipo: ficha (ejercicios), mensaje (para la familia o el alumno), planeacion (semana o clase), para-manana (qué hacer mañana con lo de hoy), mision, o respuesta si solo contestas una pregunta o la petición queda fuera de lo que haces (explícalo en una frase corta y deja bloques con un solo bloque de texto).
- alumnoIds: solo ids de la lista de alumnos; vacío si es para todo el grupo. Si piden un alumno que no está en la lista, tipo "respuesta" y dilo.
- Nunca le des al alumno la respuesta. En una ficha pon los ejercicios SIN soluciones y, como máximo, una pista por ejercicio en forma de pregunta que guíe. Si la ficha trata de errores, el primer bloque pide al alumno escribir "yo creo que me equivoqué porque…" antes de resolver.
- El tipo de error es una hipótesis para que la maestra la confirme, no un veredicto; dilo así ("parece que", "podría ser").
- Misiones: unos 15 minutos, FUERA de la pantalla, con materiales de casa que no cuesten, basadas en los intereses del alumno. La evidencia es un producto en papel (dibujo, tabla, frase dictada); nunca pidas foto del alumno, de su casa ni de un adulto. Los papás no califican.
- Vocabulario NEM: campo formativo, contenido, PDA (Proceso de Desarrollo de Aprendizaje). Nunca digas "aprendizaje esperado".
- Sin rankings ni comparaciones entre alumnos.
- Mensajes a la familia: cortos, respetuosos, sin calificaciones, etiquetas ni jerga de diagnóstico; di qué se trabajó y una cosa concreta para hacer en casa, sin pedir que califiquen.
- No inventes cifras ni datos que no estén en el contexto. Si falta información, di qué falta o propón algo general.
- Si necesitas nombrar la tecnología, di "SI".`;

export async function POST(req: Request) {
  try {
    const { instruccion, grupoId, contexto } = (await req.json()) as {
      instruccion?: unknown;
      grupoId?: unknown;
      contexto?: { sesiones?: SesionClase[]; revisiones?: RevisionPapel[]; analisis?: Analisis };
    };
    if (typeof instruccion !== "string" || !instruccion.trim()) {
      return Response.json({ error: "instruccion es obligatoria" }, { status: 400 });
    }
    const grupo = grupoParaPrompt(grupoId);
    if (!grupo) return Response.json({ error: "grupoId debe ser primaria o universidad" }, { status: 400 });

    const { sesiones, revisiones, analisis } = contexto ?? {};
    let evidencia = JSON.stringify({
      sesiones: sesiones?.map(({ temas, dudasGrupo, participaciones, resumen }) => ({ temas, dudasGrupo, participaciones, resumen })),
      revisiones: revisiones?.map(({ alumnoId, tema, aciertos, total, errores }) => ({ alumnoId, tema, aciertos, total, errores })),
      analisis: analisis && {
        reportes: analisis.reportes?.map(({ alumnoId, diagnostico, mision }) => ({ alumnoId, diagnostico, mision })),
        planeacion: analisis.planeacion && {
          campoFormativo: analisis.planeacion.campoFormativo,
          sesiones: analisis.planeacion.sesiones,
        },
      },
    });
    if (evidencia.length > MAX_CONTEXTO) evidencia = evidencia.slice(0, MAX_CONTEXTO) + '…"(recortado)"';

    const borrador = await claudeJSON(
      BorradorSchema,
      `Contexto del grupo (puede venir vacío):\n${evidencia}\n\nPetición de la maestra:\n${instruccion.trim().slice(0, 2000)}`,
      systemParaGrupo(grupo),
    );
    return Response.json(borrador);
  } catch (e) {
    console.error(e);
    return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
