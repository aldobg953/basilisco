// Envoltura común de las rutas /api/registro/**: sin DATABASE_URL responde 503 con un mensaje claro,
// valida el cuerpo con el contrato y traduce cualquier rechazo de la base a { error, codigo }.
import { connection } from "next/server";
import type { z } from "zod";
import { ESTADO_HTTP, ErrorRegistro, hayBase, traducir } from "./db";

export function responderError(e: unknown) {
  const err = traducir(e);
  if (err.codigo === "interno") console.error(e);
  return Response.json({ error: err.message, codigo: err.codigo }, { status: ESTADO_HTTP[err.codigo] });
}

export async function registro(fn: () => Promise<unknown>, estado = 200): Promise<Response> {
  await connection(); // siempre en tiempo de petición: nunca se prerenderiza ni se guarda en caché
  if (!hayBase()) {
    return Response.json(
      {
        error: "El registro todavía no está conectado (falta DATABASE_URL). Usa los datos de ejemplo mientras tanto.",
        codigo: "sin_base",
      },
      { status: 503 },
    );
  }
  try {
    return Response.json(await fn(), { status: estado });
  } catch (e) {
    return responderError(e);
  }
}

export async function cuerpo<S extends z.ZodType>(req: Request, schema: S): Promise<z.infer<S>> {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    throw new ErrorRegistro("invalido", "El cuerpo debe ser JSON.");
  }
  const r = schema.safeParse(json);
  if (!r.success) throw new ErrorRegistro("invalido", `Cuerpo inválido: ${r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`);
  return r.data;
}
