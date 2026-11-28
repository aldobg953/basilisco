// Entregar al alumno una decisión ya aceptada. Devuelve el código que se imprime en su hoja.
import { transaccion } from "@/lib/registro/db";
import { aplicar } from "@/lib/registro/escrituras";
import { registro } from "@/lib/registro/ruta";

export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  return registro(() => transaccion((c) => aplicar(c, id)), 201);
}
