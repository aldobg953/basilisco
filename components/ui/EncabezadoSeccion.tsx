import type { ReactNode } from "react";
import { cx } from "./cx";

type Nivel = "h1" | "h2" | "h3";

/**
 * Titular Inter 300 con tracking negativo + bajada opcional. `etiqueta` es opcional y en oración:
 * úsala solo si da contexto real (no como adorno encima de cada titular).
 * Lleva una regla de 1 px arriba, como en la lámina de la marca.
 */
export function EncabezadoSeccion({
  etiqueta,
  titulo,
  descripcion,
  accion,
  nivel = "h2",
  tamano = "seccion",
  regla = true,
  className,
}: {
  etiqueta?: ReactNode;
  titulo: ReactNode;
  descripcion?: ReactNode;
  accion?: ReactNode;
  nivel?: Nivel;
  /** `pagina` = 64 px, `seccion` = 36 px, `bloque` = 24 px. */
  tamano?: "pagina" | "seccion" | "bloque";
  regla?: boolean;
  className?: string;
}) {
  const Titulo = nivel;
  const tamanos = {
    pagina: "text-[2.75rem] leading-none tracking-[-0.045em] sm:text-h1",
    seccion: "text-[1.875rem] leading-[1.1] tracking-[-0.03em] sm:text-h2",
    bloque: "text-2xl leading-tight tracking-[-0.025em]",
  };
  return (
    <header className={cx(regla && "border-t border-rey-200 pt-5", "flex flex-wrap items-end justify-between gap-x-8 gap-y-3", className)}>
      <div className="max-w-2xl min-w-0">
        {etiqueta && <p className="etiqueta mb-3 text-lago-700">{etiqueta}</p>}
        <Titulo className={cx("font-light text-rey-600", tamanos[tamano])}>{titulo}</Titulo>
        {descripcion && <p className="mt-3 max-w-[60ch] text-cuerpo text-granito-600">{descripcion}</p>}
      </div>
      {accion && <div className="shrink-0">{accion}</div>}
    </header>
  );
}
