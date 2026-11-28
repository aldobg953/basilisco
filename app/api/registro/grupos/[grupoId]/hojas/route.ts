// Hojas del grupo, con y sin dueño. "pendientes", "omitidos" e "ilegibles" son falta de dato, no error.
import { pool } from "@/lib/registro/db";
import { resolverGrupo } from "@/lib/registro/ids";
import { hojas } from "@/lib/registro/lecturas";
import { registro } from "@/lib/registro/ruta";

export async function GET(_req: Request, ctx: { params: Promise<{ grupoId: string }> }) {
  const { grupoId } = await ctx.params;
  return registro(() => hojas(pool(), resolverGrupo(grupoId)));
}
