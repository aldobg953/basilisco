/** Une clases y descarta las vacías. Sin dependencias (no hace merge de Tailwind: pasa clases que no choquen). */
export function cx(...clases: Array<string | false | null | undefined>): string {
  return clases.filter(Boolean).join(" ");
}
