// Lo que el sistema cree de un alumno y por qué (evaluación publicada del dominio, con su evidencia).
import type { NextRequest } from "next/server";
import { pool } from "@/lib/registro/db";
import { expediente } from "@/lib/registro/lecturas";
import { registro } from "@/lib/registro/ruta";

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const dominio = req.nextUrl.searchParams.get("dominio") ?? "mat.fracciones";
  return registro(() => expediente(pool(), id, dominio));
}
