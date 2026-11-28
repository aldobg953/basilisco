// Diseña el siguiente problema de un alumno: el que más distingue entre sus hipótesis vivas (motor).
// Crea una ejecución de diseño, la decisión (propuesta, espera a la maestra) y la predicción bajo cada
// hipótesis, congelada al cerrar. Devuelve la decisión en la forma del contrato.
import type { NextRequest } from "next/server";
import { transaccion } from "@/lib/registro/db";
import { disenarYProponer } from "@/lib/registro/disenar";
import { decision } from "@/lib/registro/lecturas";
import { registro } from "@/lib/registro/ruta";

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const dominio = req.nextUrl.searchParams.get("dominio") ?? "mat.fracciones";
  return registro(
    () =>
      transaccion(async (c) => {
        const { decisionId } = await disenarYProponer(c, id, dominio);
        return { decision: await decision(c, decisionId) };
      }),
    201,
  );
}
