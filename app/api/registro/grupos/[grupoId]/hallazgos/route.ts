// "¿Quién más?": errores de concepto que comparten varios alumnos del grupo (evaluaciones publicadas).
import type { NextRequest } from "next/server";
import { pool } from "@/lib/registro/db";
import { resolverGrupo } from "@/lib/registro/ids";
import { hallazgos } from "@/lib/registro/lecturas";
import { registro } from "@/lib/registro/ruta";

export async function GET(req: NextRequest, ctx: { params: Promise<{ grupoId: string }> }) {
  const { grupoId } = await ctx.params;
  const dominio = req.nextUrl.searchParams.get("dominio") ?? "mat.fracciones";
  return registro(() => hallazgos(pool(), resolverGrupo(grupoId), dominio));
}
