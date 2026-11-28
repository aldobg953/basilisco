// Módulo papel. Recibe fotos de hojas escritas a mano → RevisionPapel[] (forma que el panel ya usa).
// El modelo devuelve dos cosas separadas por hoja: la LECTURA (qué está escrito en cada ejercicio, sin
// juzgar) y la REVISIÓN del prototipo (aciertos, total y errores). Si el registro está conectado, cada hoja
// entra como artefacto con su lectura (salida completa del modelo) y una observación por ejercicio, y la
// respuesta agrega `artefactoId` (null si no se registró, con `avisoRegistro`).
import { z } from "zod";
import { claudeJSON, imagenDeArchivo, MODELO_CLAUDE } from "@/lib/claude";
import { grupoParaPrompt } from "@/lib/grupo-prompt";
import { RevisionPapelSchema } from "@/lib/tipos";
import { registrarHoja } from "@/lib/registro/captura";
import { hayBase, transaccion, traducir } from "@/lib/registro/db";
import { resolverGrupo } from "@/lib/registro/ids";

export const maxDuration = 120;
const PROMPT_VERSION = "revision@2";

const systemParaGrupo = (grupo: NonNullable<ReturnType<typeof grupoParaPrompt>>) => `Revisas hojas de trabajo de alumnos de ${grupo.nivel} escritas a mano, en Chihuahua, México.
${grupo.contexto} Tema: ${grupo.tema}.

Alumnos del grupo:
${grupo.alumnos}

Por cada hoja (una imagen = una hoja), en el mismo orden de las imágenes, entrega dos partes separadas:

1. lectura: SOLO lo que está escrito, sin juzgar si está bien.
- Lee el nombre escrito en la hoja (nombreEscrito, tal cual) y asígnale el alumnoId correspondiente; si no se lee, usa "desconocido".
- Por cada ejercicio: el enunciado como está impreso, la respuesta del alumno literal (aunque esté mal), los pasos que escribió, lo que tachó, el estado ("leida"; "ilegible" si no se alcanza a leer; "omitida" si lo dejó en blanco) y tu confianza en la lectura de 0 a 1.
- Si el ejercicio es de fracciones, describe el problema con su tipo: comparar (a, b: "1/2"), ordenar (fracciones), sumar (a, b), representar (partes, sombreadas, partesIguales según el dibujo) o escribir (partes, tomadas). Si no encaja, tipo "otro". Escribe las respuestas de comparar como la fracción mayor o "iguales"; las de representar con partes desiguales que el alumno marcó así, como "no_son_partes_iguales".
- Si algo no se alcanza a leer, márcalo ilegible; no inventes respuestas.

2. revision: el juicio del prototipo.
- Cuenta cuántos ejercicios hay (total) y cuántos están bien (aciertos). Resuelve tú cada ejercicio para comprobarlo.
- En errores describe el TIPO de error (concepto que falla), no solo "está mal".`;

const Ejercicio = z.object({
  orden: z.number(),
  enunciado: z.string(),
  problema: z.object({
    tipo: z.enum(["fraccion.comparar", "fraccion.ordenar", "fraccion.sumar", "fraccion.representar", "fraccion.escribir", "otro"]),
    a: z.string().nullable(),
    b: z.string().nullable(),
    fracciones: z.array(z.string()).nullable(),
    partes: z.number().nullable(),
    sombreadas: z.number().nullable(),
    partesIguales: z.boolean().nullable(),
    tomadas: z.number().nullable(),
  }),
  estado: z.enum(["leida", "ilegible", "omitida"]),
  respuesta: z.string().nullable().describe("lo que escribió el alumno, literal"),
  pasos: z.array(z.string()),
  tachaduras: z.array(z.string()),
  confianza: z.number().describe("0 a 1"),
});
const RespuestaSchema = z.object({
  hojas: z.array(
    z.object({
      lectura: z.object({
        nombreEscrito: z.string().nullable(),
        alumnoId: z.string().describe("id del alumno según el nombre escrito; 'desconocido' si no se lee"),
        ejercicios: z.array(Ejercicio),
      }),
      revision: RevisionPapelSchema,
    }),
  ),
});

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const grupoId = form.get("grupoId") ?? undefined;
    const grupo = grupoParaPrompt(grupoId);
    if (!grupo) return Response.json({ error: "grupoId debe ser primaria o universidad" }, { status: 400 });
    const archivos = form.getAll("imagenes").filter((f): f is File => f instanceof File);
    if (!archivos.length) return Response.json({ error: "Sube al menos una imagen en 'imagenes'" }, { status: 400 });
    const imagenes = await Promise.all(archivos.map(imagenDeArchivo));
    const salida = await claudeJSON(
      RespuestaSchema,
      [...imagenes, { type: "text", text: `Revisa estas ${imagenes.length} hojas.` }],
      systemParaGrupo(grupo),
    );

    const respuesta = [];
    for (const [i, h] of salida.hojas.entries()) {
      let artefactoId: string | null = null;
      let avisoRegistro: string | undefined;
      if (hayBase() && archivos[i]) {
        try {
          const r = await transaccion((c) =>
            registrarHoja(c, {
              grupoId: resolverGrupo(String(grupoId ?? "primaria")),
              foto: archivos[i],
              hoja: { ...h.lectura, tema: h.revision.tema },
              salida: { ...h, imagen: i },
              modelo: MODELO_CLAUDE,
              promptVersion: PROMPT_VERSION,
            }),
          );
          artefactoId = r.artefactoId;
          if (r.aviso) avisoRegistro = r.aviso;
        } catch (e) {
          const err = traducir(e);
          console.error("registro de hoja", err.codigo, err.message);
          avisoRegistro = `La hoja no se registró (${err.codigo}): ${err.message}`;
        }
      }
      respuesta.push({ ...h.revision, artefactoId, ...(avisoRegistro ? { avisoRegistro } : {}) });
    }
    return Response.json(respuesta);
  } catch (e) {
    console.error(e);
    return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
