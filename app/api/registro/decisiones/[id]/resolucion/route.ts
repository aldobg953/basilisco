// Aceptar o rechazar una decisión. Se resuelve una sola vez.
import { CuerpoResolucion } from "@/lib/registro/contrato";
import { transaccion } from "@/lib/registro/db";
import { resolver } from "@/lib/registro/escrituras";
import { cuerpo, registro } from "@/lib/registro/ruta";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  return registro(async () => {
    const b = await cuerpo(req, CuerpoResolucion);
    return transaccion((c) => resolver(c, id, b.resolucion));
  });
}
