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
- Diseña una misión para cada alumno que ataque su rezago concreto usando sus intereses. Dura unos 15 minutos, ocurre FUERA de la pantalla y usa solo materiales de casa que no cuesten (hoja, lápiz, plato, frijoles, tiras de papel).
- La evidencia es un producto EN PAPEL (dibujo, tabla, receta o frase dictada). Nunca pidas foto del alumno, de su casa ni del adulto.
- Cuando encaje, conecta el tema con un oficio de Chihuahua (tortillería, panadería, carnicería, quesería, huerta, costura, carpintería o artesanía rarámuri) y un adulto del barrio o de la familia. El alumno solo observa y pregunta: nunca trabaja ni toca herramientas, fuego o máquinas. No hables de carreras, sueldos ni precios.
- Incluye una alternativa de dos líneas, solo en papel, si no hay un oficio cercano o un adulto disponible, dentro de las instrucciones de la misión.
- Da una pista, nunca la respuesta. Cierra las instrucciones con una pregunta de metacognición como “¿cómo lo resolviste?”, que el alumno responda antes de ver tu hipótesis.
- El tipo de error es una hipótesis para que la maestra la confirme, no un veredicto. Los papás no califican.
- Arma la planeación de 5 días (lunes a viernes) para el grupo, ajustada a las dudas detectadas.
- Tono profesional y cálido, en español de México. No inventes datos que no estén en la evidencia.
- Si necesitas nombrar la tecnología, di "SI".`;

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
