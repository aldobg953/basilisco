// Lo que el sistema propone y espera aprobación. ?estado=propuesta | aceptada | rechazada (sin filtro: todas).
import type { NextRequest } from "next/server";
import { pool } from "@/lib/registro/db";
import { resolverGrupo } from "@/lib/registro/ids";
import { decisiones } from "@/lib/registro/lecturas";
import { registro } from "@/lib/registro/ruta";

export async function GET(req: NextRequest, ctx: { params: Promise<{ grupoId: string }> }) {
  const { grupoId } = await ctx.params;
  return registro(() => decisiones(pool(), resolverGrupo(grupoId), req.nextUrl.searchParams.get("estado")));
}
