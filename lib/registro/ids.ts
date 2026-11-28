// Identificadores deterministas para la siembra del demo: el mismo nombre da siempre el mismo UUID
// (formato versión 5, derivado de SHA-1), así los clientes pueden fijar el id del grupo de 3.º B.
// En operación real los ids los pone la base o la aplicación; esto solo es para datos ficticios.
import { createHash } from "node:crypto";

export function idDeterminista(nombre: string): string {
  const h = createHash("sha1").update(`sinapsis-demo:${nombre}`).digest();
  h[6] = (h[6] & 0x0f) | 0x50;
  h[8] = (h[8] & 0x3f) | 0x80;
  const x = h.subarray(0, 16).toString("hex");
  return `${x.slice(0, 8)}-${x.slice(8, 12)}-${x.slice(12, 16)}-${x.slice(16, 20)}-${x.slice(20, 32)}`;
}

/** Alias de los grupos sembrados, para los clientes que hoy mandan `grupoId: "primaria" | "universidad"`. */
export const GRUPOS_DEMO = {
  primaria: idDeterminista("grupo:primaria"),
  universidad: idDeterminista("grupo:universidad"),
} as const;

export const resolverGrupo = (g: string) => (GRUPOS_DEMO as Record<string, string>)[g] ?? g;
