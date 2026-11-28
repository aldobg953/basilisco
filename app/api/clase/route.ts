// Módulo micrófono (dueño: Walter). Recibe audio de la clase → SesionClase.
// Privacidad: el audio se procesa en memoria y NO se guarda. No hay huella de voz:
// la atribución sale de los nombres que dice el maestro.
import { geminiAudioJSON } from "@/lib/gemini";
import { listaParaPrompt, TEMA_ACTUAL } from "@/lib/grupo";
import { SesionClaseSchema } from "@/lib/tipos";

export const maxDuration = 120;

const INSTRUCCIONES = `Eres el asistente de una maestra de primaria en Chihuahua, México. Escucha la grabación de una clase.
Tema planeado: ${TEMA_ACTUAL}.

Alumnos del grupo:
${listaParaPrompt()}

Reglas para atribuir participaciones:
- NO identifiques alumnos por su voz. Atribuye un turno a un alumno SOLO si la maestra (o el maestro) dijo su nombre justo antes ("A ver, Sofía...") o el alumno se nombró a sí mismo.
- Si no hay nombre, etiqueta el turno como "Alumno sin identificar" y no lo incluyas en participaciones.
- Califica cada participación: correcta, parcial o incorrecta, respecto a lo que se preguntó.
- En dudasGrupo pon las confusiones o preguntas que surgieron.
- No inventes nada que no esté en el audio. Escribe todo en español.`;

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const audio = form.get("audio");
    if (!(audio instanceof File)) return Response.json({ error: "Falta el campo 'audio'" }, { status: 400 });
    const sesion = await geminiAudioJSON(SesionClaseSchema, audio, INSTRUCCIONES);
    return Response.json(sesion);
  } catch (e) {
    console.error(e);
    return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
