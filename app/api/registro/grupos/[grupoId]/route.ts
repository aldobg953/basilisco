// Lista del grupo. `grupoId` es el UUID del grupo; "primaria" y "universidad" se aceptan como alias de los sembrados.
import { pool } from "@/lib/registro/db";
import { resolverGrupo } from "@/lib/registro/ids";
import { grupo } from "@/lib/registro/lecturas";
import { registro } from "@/lib/registro/ruta";

export async function GET(_req: Request, ctx: { params: Promise<{ grupoId: string }> }) {
  const { grupoId } = await ctx.params;
  return registro(() => grupo(pool(), resolverGrupo(grupoId)));
}
