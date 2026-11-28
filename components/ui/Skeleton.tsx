import type { ReactNode } from "react";
import { cx } from "./cx";

/**
 * Bloque de carga con brillo que barre de derecha a izquierda (Polaris).
 * Decorativo: el contenedor que carga debe llevar `aria-busy` y un texto para lectores (ver `Cargando`).
 */
export function Skeleton({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        "block rounded-[3px] bg-hueso-200",
        "bg-[linear-gradient(90deg,transparent_0%,rgb(251_248_241/0.75)_50%,transparent_100%)] bg-size-[200%_100%] bg-no-repeat animate-brillo",
        "motion-reduce:animate-none",
        className,
      )}
    />
  );
}

/** Líneas de texto falsas: la última más corta, como un párrafo real. */
export function SkeletonTexto({ lineas = 3, className }: { lineas?: number; className?: string }) {
  return (
    <span className={cx("flex flex-col gap-2", className)} aria-hidden="true">
      {Array.from({ length: lineas }, (_, i) => (
        <Skeleton key={i} className={cx("h-3", i === lineas - 1 ? "w-3/5" : "w-full")} />
      ))}
    </span>
  );
}

/** Envoltura accesible para un estado de carga: anuncia el texto y marca la región como ocupada. */
export function Cargando({ texto, children, className }: { texto: string; children: ReactNode; className?: string }) {
  return (
    <div role="status" aria-busy="true" className={className}>
      <span className="sr-only">{texto}</span>
      {children}
    </div>
  );
}
