import type { ReactNode } from "react";
import { cx } from "./cx";

export type TonoInsignia = "neutro" | "rey" | "lago" | "rezago" | "solido" | "contorno" | "noche";

const tonos: Record<TonoInsignia, string> = {
  neutro: "bg-hueso-200/70 text-granito-700 ring-hueso-300",
  rey: "bg-rey-50 text-rey-700 ring-rey-200",
  lago: "bg-lago-50 text-lago-700 ring-lago-200",
  // Ámbar: solo para "Rezago oculto".
  rezago: "bg-ambar-100 text-ambar-800 ring-ambar-400/60",
  solido: "bg-rey-600 text-hueso-50 ring-rey-700",
  contorno: "bg-transparent text-rey-600 ring-rey-300",
  // Sobre el bloque azul de misión.
  noche: "bg-rey-800 text-rey-100 ring-rey-700",
};

/**
 * Chip o insignia. 22 px de alto, radio de píldora, anillo de 1 px (no borde: no mueve el layout).
 * `punto` agrega un círculo de estado de 6 px; `glifo` un símbolo (▲ ◐ ◇ ■) que nunca deja solo al color.
 */
export function Insignia({
  tono = "neutro",
  punto,
  glifo,
  mayusculas,
  className,
  children,
}: {
  tono?: TonoInsignia;
  punto?: boolean;
  glifo?: ReactNode;
  mayusculas?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cx(
        "inline-flex h-[22px] items-center gap-1.5 rounded-full px-2.5 text-xs leading-none font-medium whitespace-nowrap ring-1 ring-inset",
        mayusculas && "text-[0.6875rem] font-semibold tracking-[0.1em] uppercase",
        tonos[tono],
        className,
      )}
    >
      {punto && <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />}
      {glifo && (
        <span aria-hidden="true" className="text-[0.7em] leading-none">
          {glifo}
        </span>
      )}
      {children}
    </span>
  );
}

/** Ficha de alumno: inicial en círculo + nombre. Para los cuadrantes y listas. */
export function FichaAlumno({ nombre, tono = "rey" }: { nombre: string; tono?: "rey" | "lago" | "rezago" | "neutro" }) {
  const circulo = {
    rey: "bg-rey-600 text-hueso-50",
    lago: "bg-lago-700 text-hueso-50",
    rezago: "bg-ambar-700 text-hueso-50",
    neutro: "bg-granito-600 text-hueso-50",
  }[tono];
  return (
    <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-hueso-50 py-0.5 pr-3 pl-0.5 text-[0.8125rem] font-medium text-rey-950 shadow-[0_0_0_1px_rgb(14_23_64/0.08),0_1px_2px_rgb(14_23_64/0.06)]">
      <span aria-hidden="true" className={cx("grid size-6 place-items-center rounded-full text-[0.6875rem] font-semibold", circulo)}>
        {nombre.charAt(0)}
      </span>
      {nombre}
    </span>
  );
}
