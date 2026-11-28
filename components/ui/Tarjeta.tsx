import type { ComponentProps, ElementType, ReactNode } from "react";
import { cx } from "./cx";

type TarjetaProps<T extends ElementType = "div"> = {
  as?: T;
  /** Eleva al pasar el cursor. Úsalo solo si toda la tarjeta es clicable. */
  interactiva?: boolean;
  /** `ninguno` cuando adentro hay una tabla o una franja de métricas que llega al borde. */
  relleno?: "ninguno" | "normal" | "amplio";
  /** `noche`: bloque de impacto azul (misión). Usa texto hueso. */
  tono?: "papel" | "noche";
} & Omit<ComponentProps<T>, "as">;

const rellenos = { ninguno: "", normal: "p-5", amplio: "p-6 sm:p-8" };

/** Lámina: radio casi recto (4 px), borde de 1 px hueso y sombra en capas. */
export function Tarjeta<T extends ElementType = "div">({
  as,
  interactiva,
  relleno = "normal",
  tono = "papel",
  className,
  ...resto
}: TarjetaProps<T>) {
  const Comp: ElementType = as ?? "div";
  return (
    <Comp
      className={cx(
        "relative rounded-tarjeta",
        tono === "papel"
          ? "border border-hueso-300 bg-hueso-50 text-rey-950 shadow-lamina"
          : "sobre-noche overflow-hidden bg-rey-900 text-hueso-50 shadow-lamina-alta ring-1 ring-rey-800",
        rellenos[relleno],
        interactiva &&
          "transition-[box-shadow,border-color,transform] duration-[160ms] hover:-translate-y-px hover:border-hueso-400 hover:shadow-lamina-alta",
        className,
      )}
      {...resto}
    />
  );
}

/** Encabezado interno de tarjeta (estilo Polaris): título 15 px 600 a la izquierda, acción a la derecha. */
export function TarjetaEncabezado({
  titulo,
  detalle,
  accion,
  className,
}: {
  titulo: ReactNode;
  detalle?: ReactNode;
  accion?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("flex items-start justify-between gap-4", className)}>
      <div className="min-w-0">
        <h3 className="text-[0.9375rem] leading-snug font-semibold tracking-[-0.015em]">{titulo}</h3>
        {detalle && <p className="mt-0.5 text-chico text-granito-600">{detalle}</p>}
      </div>
      {accion && <div className="-my-1 shrink-0">{accion}</div>}
    </div>
  );
}
