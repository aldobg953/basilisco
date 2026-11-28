// Cliente del alumno: lo que respondió en el celular a una aplicación ya aceptada por la maestra.
// Entra como evidencia de menor peso que una hoja fotografiada (autorreporte); nunca como calificación.
import { CuerpoRespuestas } from "@/lib/registro/contrato";
import { registrarRespuestas } from "@/lib/registro/captura";
import { transaccion } from "@/lib/registro/db";
import { cuerpo, registro } from "@/lib/registro/ruta";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  return registro(async () => {
    const b = await cuerpo(req, CuerpoRespuestas);
    return transaccion((c) => registrarRespuestas(c, id, b.respuestas));
  }, 201);
}
