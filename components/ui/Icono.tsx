import type { CSSProperties } from "react";
import { cx } from "./cx";

/**
 * Ícono de Material Symbols Rounded (https://fonts.google.com/icons).
 * Configuración de marca: Fill 0 · Weight 400 · Grade 0 · Optical size 24.
 * La fuente se sirve desde la app (app/fonts/material-symbols-rounded.woff2), así no depende de la red en el demo.
 *
 * Regla del proyecto: NUNCA emojis en la UI. Siempre <Icono nombre="..." />.
 * Busca el nombre en https://fonts.google.com/icons (estilo Rounded), p. ej. "mic", "print", "flag", "check".
 *
 * - Decorativo por defecto (aria-hidden). Si el ícono va solo, sin texto, pasa `etiqueta`.
 * - `relleno` activa FILL 1 (para estados activos/seleccionados).
 * - `tamano` en px; por defecto 1.15em para alinearse con el texto que lo acompaña.
 */
export function Icono({
  nombre,
  relleno = false,
  tamano,
  etiqueta,
  className,
}: {
  nombre: string;
  relleno?: boolean;
  tamano?: number;
  etiqueta?: string;
  className?: string;
}) {
  const style = {
    ...(tamano ? { fontSize: tamano } : null),
    ...(relleno ? { "--icono-relleno": 1 } : null),
  } as CSSProperties;
  return (
    <span
      className={cx("icono", className)}
      style={style}
      aria-hidden={etiqueta ? undefined : true}
      role={etiqueta ? "img" : undefined}
      aria-label={etiqueta}
      translate="no"
    >
      {nombre}
    </span>
  );
}
