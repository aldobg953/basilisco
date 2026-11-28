import type { CSSProperties } from "react";
import { cx } from "./cx";

const mascaras = {
  ninguno: undefined,
  abajo: "linear-gradient(to bottom, transparent, #000 85%)",
  arriba: "linear-gradient(to top, transparent, #000 85%)",
  radial: "radial-gradient(ellipse 70% 60% at 50% 40%, #000 10%, transparent 75%)",
  esquina: "radial-gradient(circle at 100% 0%, #000 0%, transparent 60%)",
} as const;

/**
 * Capa de puntillismo (trama halftone) + grano de papel. Se pone dentro de un contenedor `relative`.
 * Es decorativa: `aria-hidden` y sin eventos de puntero.
 *
 * Regla: la trama vive en bloques grandes (héroe, misión, estados vacíos) y SIEMPRE se desvanece.
 * Nunca detrás de tablas ni de números.
 */
export function Trama({
  tono = "tinta",
  paso = 5,
  opacidad = 0.22,
  desvanecer = "radial",
  grano = false,
  className,
}: {
  /** `tinta` sobre hueso; `hueso` sobre azul noche. */
  tono?: "tinta" | "hueso";
  /** Separación de los puntos en px (4 = fina, 8 = gruesa). */
  paso?: number;
  opacidad?: number;
  desvanecer?: keyof typeof mascaras;
  /** Grano de papel encima. Apagado por defecto: el grano sobre todo es un tic genérico; úsalo solo en el héroe. */
  grano?: boolean;
  className?: string;
}) {
  const color = tono === "tinta" ? "rgb(35 64 200)" : "rgb(251 248 241)";
  const mascara = mascaras[desvanecer];
  const estilo: CSSProperties = {
    backgroundImage: `radial-gradient(circle, ${color} 0.75px, transparent 1.25px)`,
    backgroundSize: `${paso}px ${paso}px`,
    opacity: opacidad,
    maskImage: mascara,
    WebkitMaskImage: mascara,
  };
  return (
    <span aria-hidden="true" className={cx("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      <span className="absolute inset-0" style={estilo} />
      {grano && (
        <span
          className={cx("grano absolute inset-0", tono === "tinta" ? "opacity-[0.18] mix-blend-multiply" : "opacity-25 mix-blend-screen")}
        />
      )}
    </span>
  );
}
