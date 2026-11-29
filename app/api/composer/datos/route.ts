// Datos de ejemplo del composer universitario, con las formas del contrato del alumno.
// Es el respaldo del navegador cuando /api/registro/** no responde (404/503). Nunca trae respuestas ni hipótesis.
import { datosDeEjemplo } from "@/app/composer/universidad/_lib/ejemplo";

export async function GET(req: Request) {
  const alumno = new URL(req.url).searchParams.get("alumno") ?? "";
  const datos = datosDeEjemplo(alumno);
  if (!datos) return Response.json({ error: "No encuentro a ese alumno en el grupo.", codigo: "no_encontrado" }, { status: 404 });
  return Response.json(datos, { headers: { "Cache-Control": "no-store" } });
}
