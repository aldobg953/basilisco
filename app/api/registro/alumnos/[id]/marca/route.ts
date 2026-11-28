// Cliente del alumno: su avance contra sí mismo, hoja por hoja. Sin nombres ni códigos de constructo.
import type { NextRequest } from "next/server";
import { pool } from "@/lib/registro/db";
import { marca } from "@/lib/registro/lecturas";
import { registro } from "@/lib/registro/ruta";

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  return registro(() => marca(pool(), id, req.nextUrl.searchParams.get("dominio")));
}
