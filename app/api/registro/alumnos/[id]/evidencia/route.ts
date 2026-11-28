// Evidencia vigente de un alumno, o la de un momento pasado con ?al=<fecha ISO>.
import type { NextRequest } from "next/server";
import { pool } from "@/lib/registro/db";
import { evidencia } from "@/lib/registro/lecturas";
import { registro } from "@/lib/registro/ruta";

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const al = req.nextUrl.searchParams.get("al") ?? undefined;
  return registro(async () => ({ observaciones: await evidencia(pool(), id, al) }));
}
