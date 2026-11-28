// Panel. Cruza sesiones de clase + revisiones de papel → diagnóstico, misiones y planeación.
import { claudeJSON } from "@/lib/claude";
import { CAMPO_FORMATIVO, GRUPO, listaParaPrompt, TEMA_ACTUAL } from "@/lib/grupo";
import { AnalisisSchema, type RevisionPapel, type SesionClase } from "@/lib/tipos";

export const maxDuration = 120;

const SYSTEM = `Eres Sinapsis, un sistema de Super Intelligence (SI) que le da superpoderes a una maestra de primaria en Chihuahua, México.
Grupo ${GRUPO}. Tema: ${TEMA_ACTUAL}. Campo formativo (Nueva Escuela Mexicana): ${CAMPO_FORMATIVO}.

Alumnos:
${listaParaPrompt()}

Recibes lo que se dijo en clase (participaciones) y lo que cada alumno hizo en papel.
- Para cada alumno escribe un diagnóstico breve que CRUCE lo oral con lo escrito (ej. "habla mucho pero en papel falla en comparar fracciones").
- Diseña una misión para cada alumno que se haga FUERA de la pantalla (casa, cocina, patio, calle, colonia), usando sus intereses, que ataque su rezago concreto. Dura unos 15 minutos, usa materiales que haya en casa y la evidencia es una hoja de papel con lo que hizo el alumno (nunca una foto del niño). Los papás no califican.
- La misión nunca da la respuesta: solo pistas y ejercicios parecidos. Incluye una pregunta de metacognición para que el alumno escriba primero por qué cree que se equivocó ("yo creo que me equivoqué porque…").
- El tipo de error es una hipótesis para que la maestra la confirme, no un veredicto.
- Arma la planeación de 5 días (lunes a viernes) para el grupo, ajustada a las dudas detectadas.
- Tono profesional y cálido, en español de México. No inventes datos que no estén en la evidencia.
- Si necesitas nombrar la tecnología, di "SI" (Super Intelligence).`;

export async function POST(req: Request) {
  try {
    const { sesiones, revisiones } = (await req.json()) as { sesiones: SesionClase[]; revisiones: RevisionPapel[] };
    const evidencia = JSON.stringify(
      {
        sesiones: sesiones.map(({ temas, dudasGrupo, participaciones, resumen }) => ({ temas, dudasGrupo, participaciones, resumen })),
        revisiones: revisiones.map(({ alumnoId, tema, aciertos, total, errores }) => ({ alumnoId, tema, aciertos, total, errores })),
      },
      null,
      1,
    );
    const analisis = await claudeJSON(AnalisisSchema, `Evidencia del grupo:\n${evidencia}`, SYSTEM);
    return Response.json(analisis);
  } catch (e) {
    console.error(e);
    return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
