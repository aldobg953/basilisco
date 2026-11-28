import type { ReactNode } from "react";
import type { Cuadrante } from "@/lib/tipos";
import { cx } from "./cx";
import { GlifoCuadrante } from "./GlifoCuadrante";

export type TonoInsignia = "neutro" | "rey" | "lago" | "rezago" | "solido" | "noche";

// Sin bordes ni anillos: el chip se separa del papel solo por su relleno.
const tonos: Record<TonoInsignia, string> = {
  neutro: "bg-hueso-200 text-granito-700",
  rey: "bg-rey-100 text-rey-700",
  lago: "bg-lago-100 text-lago-800",
  // Ámbar: solo para "Rezago oculto".
  rezago: "bg-ambar-100 text-ambar-800",
  solido: "bg-rey-600 text-hueso-50",
  // Sobre el bloque azul de misión.
  noche: "bg-rey-800 text-rey-100",
};

/** Tono que le toca a cada estilo de alumno. */
export const TONO_CUADRANTE: Record<Cuadrante, TonoInsignia> = {
  domina: "rey",
  "callado-bien": "lago",
  "parece-que-entiende": "neutro",
  "rezago-oculto": "rezago",
};

/**
 * Chip o insignia. 24 px de alto, radio de píldora, sin borde.
 * `icono` va antes del texto; para un estilo de alumno usa `cuadrante` y pone su ícono y su tono.
 */
export function Insignia({
  tono,
  icono,
  cuadrante,
  mayusculas,
  className,
  children,
}: {
  tono?: TonoInsignia;
  icono?: ReactNode;
  cuadrante?: Cuadrante;
  mayusculas?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const t = tono ?? (cuadrante ? TONO_CUADRANTE[cuadrante] : "neutro");
  const i = icono ?? (cuadrante ? <GlifoCuadrante cuadrante={cuadrante} tamano={14} /> : null);
  return (
    <span
      className={cx(
        "inline-flex h-6 items-center gap-1.5 rounded-full text-xs leading-none font-medium whitespace-nowrap",
        i ? "pr-2.5 pl-2" : "px-2.5",
        mayusculas && "text-[0.6875rem] font-semibold tracking-[0.1em] uppercase",
        tonos[t],
        className,
      )}
    >
      {i}
      {children}
    </span>
  );
}

/** Ficha de alumno: inicial en círculo + nombre, sobre relleno hueso, sin borde. */
export function FichaAlumno({ nombre, tono = "rey" }: { nombre: string; tono?: "rey" | "lago" | "rezago" | "neutro" }) {
  const circulo = {
    rey: "bg-rey-600 text-hueso-50",
    lago: "bg-lago-700 text-hueso-50",
    rezago: "bg-ambar-700 text-hueso-50",
    neutro: "bg-granito-600 text-hueso-50",
  }[tono];
  return (
    <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-hueso-200 py-0.5 pr-3 pl-0.5 text-[0.8125rem] font-medium text-rey-950">
      <span aria-hidden="true" className={cx("grid size-6 place-items-center rounded-full text-[0.6875rem] font-semibold", circulo)}>
        {nombre.charAt(0)}
      </span>
      {nombre}
    </span>
  );
}
