// Cliente del alumno: lo que le toca (aplicaciones sin devolver). Nunca respuestas, hipótesis ni predicciones.
import { pool } from "@/lib/registro/db";
import { hoy } from "@/lib/registro/lecturas";
import { registro } from "@/lib/registro/ruta";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  return registro(() => hoy(pool(), id));
}
