// Módulo papel (dueño: Jorge). Recibe fotos de hojas escritas a mano → RevisionPapel[].
import { z } from "zod";
import { claudeJSON, imagenDeArchivo } from "@/lib/claude";
import { listaParaPrompt, TEMA_ACTUAL } from "@/lib/grupo";
import { RevisionPapelSchema } from "@/lib/tipos";

export const maxDuration = 120;

const SYSTEM = `Revisas hojas de trabajo de alumnos de primaria escritas a mano, en Chihuahua, México.
Tema: ${TEMA_ACTUAL}.

Alumnos del grupo:
${listaParaPrompt()}

Por cada hoja (una imagen = una hoja):
- Lee el nombre escrito en la hoja y asígnale el alumnoId correspondiente; si no se lee, usa "desconocido".
- Cuenta cuántos ejercicios hay (total) y cuántos están bien (aciertos). Resuelve tú cada ejercicio para comprobarlo.
- En errores describe el TIPO de error (concepto que falla), no solo "está mal".
- Si algo no se alcanza a leer, dilo en la descripción del error; no inventes respuestas.`;

const RespuestaSchema = z.object({ revisiones: z.array(RevisionPapelSchema) });

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const archivos = form.getAll("imagenes").filter((f): f is File => f instanceof File);
    if (!archivos.length) return Response.json({ error: "Sube al menos una imagen en 'imagenes'" }, { status: 400 });
    const imagenes = await Promise.all(archivos.map(imagenDeArchivo));
    const { revisiones } = await claudeJSON(
      RespuestaSchema,
      [...imagenes, { type: "text", text: `Revisa estas ${imagenes.length} hojas.` }],
      SYSTEM,
    );
    return Response.json(revisiones);
  } catch (e) {
    console.error(e);
    return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
