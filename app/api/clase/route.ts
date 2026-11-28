// Módulo micrófono. Recibe audio de la clase → SesionClase.
// Privacidad: sin registro conectado (sin DATABASE_URL, como hoy en producción) el audio se procesa en
// memoria y NO se guarda. Con registro, el audio entra como artefacto de clase solo si todos los inscritos
// tienen consentimiento de audio de clase (lo exige la base); si no, no se guarda y la respuesta lo avisa.
// No hay huella de voz: la atribución sale de los nombres que dice el maestro.
import { geminiAudioJSON } from "@/lib/gemini";
import { grupoParaPrompt } from "@/lib/grupo-prompt";
import { SesionClaseSchema } from "@/lib/tipos";
import { registrarClase } from "@/lib/registro/captura";
import { hayBase, transaccion, traducir } from "@/lib/registro/db";
import { resolverGrupo } from "@/lib/registro/ids";

export const maxDuration = 120;

const instruccionesParaGrupo = (grupo: NonNullable<ReturnType<typeof grupoParaPrompt>>) => `Eres el asistente de una maestra de ${grupo.nivel} en Chihuahua, México. Escucha la grabación de una clase.
${grupo.contexto} Tema planeado: ${grupo.tema}.

Alumnos del grupo:
${grupo.alumnos}

Reglas para atribuir participaciones:
- NO identifiques alumnos por su voz. Atribuye un turno a un alumno SOLO si la maestra (o el maestro) dijo su nombre justo antes ("A ver, Sofía...") o el alumno se nombró a sí mismo.
- Si no hay nombre, etiqueta el turno como "Alumno sin identificar" y no lo incluyas en participaciones.
- Califica cada participación: correcta, parcial o incorrecta, respecto a lo que se preguntó.
- En dudasGrupo pon las confusiones o preguntas que surgieron.
- No inventes nada que no esté en el audio. Escribe todo en español.`;

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const grupo = grupoParaPrompt(form.get("grupoId") ?? undefined);
    if (!grupo) return Response.json({ error: "grupoId debe ser primaria o universidad" }, { status: 400 });
    const audio = form.get("audio");
    if (!(audio instanceof File)) return Response.json({ error: "Falta el campo 'audio'" }, { status: 400 });
    const sesion = await geminiAudioJSON(SesionClaseSchema, audio, instruccionesParaGrupo(grupo));
    // Además de la respuesta de siempre: artefactoId si la clase entró al registro (null si no hay registro).
    let artefactoId: string | null = null;
    let avisoRegistro: string | undefined;
    if (hayBase()) {
      try {
        const r = await transaccion((c) =>
          registrarClase(c, {
            grupoId: resolverGrupo(String(form.get("grupoId") ?? "primaria")),
            audio,
            transcripcion: sesion.transcripcion,
            salida: sesion,
            modelo: process.env.GEMINI_MODEL ?? "gemini-3.8-flash",
            promptVersion: "clase@1",
          }),
        );
        artefactoId = r.artefactoId;
      } catch (e) {
        const err = traducir(e);
        console.error("registro de clase", err.codigo, err.message);
        avisoRegistro = `La clase no se registró (${err.codigo}): ${err.message}`;
      }
    }
    return Response.json({ ...sesion, artefactoId, ...(avisoRegistro ? { avisoRegistro } : {}) });
  } catch (e) {
    console.error(e);
    return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
