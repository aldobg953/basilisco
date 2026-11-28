"use client";

import { useId, useRef, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "./cx";

export type Pestana = { id: string; etiqueta: ReactNode; cuenta?: number };

/**
 * Pestañas en píldora con indicador que se desliza (calendar-admin.jpg › Overview/Calendar, credit-card-app.jpg › tab bar).
 * Controlado: pasa `activa` y `onCambio`. Teclado: ← → Inicio Fin (patrón ARIA tabs).
 * `flotante` = barra inferior oscura en pill, para móvil.
 */
export function TabsPill({
  pestanas,
  activa,
  onCambio,
  etiqueta,
  flotante,
  className,
}: {
  pestanas: Pestana[];
  activa: string;
  onCambio: (id: string) => void;
  etiqueta: string;
  flotante?: boolean;
  className?: string;
}) {
  const base = useId();
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const i = Math.max(0, pestanas.findIndex((p) => p.id === activa));

  function teclado(e: KeyboardEvent) {
    const n = pestanas.length;
    const destino = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (destino === undefined) return;
    e.preventDefault();
    onCambio(pestanas[destino].id);
    refs.current[destino]?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label={etiqueta}
      onKeyDown={teclado}
      className={cx(
        "relative inline-grid auto-cols-fr grid-flow-col rounded-full p-1",
        flotante ? "sobre-noche bg-rey-950 shadow-lamina-alta" : "bg-hueso-200/80 ring-1 ring-inset ring-hueso-300",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cx(
          "absolute inset-y-1 left-1 rounded-full transition-transform duration-[320ms] ease-subida",
          flotante ? "bg-rey-700" : "bg-hueso-50 shadow-[0_1px_2px_rgb(14_23_64/0.08),0_0_0_1px_rgb(14_23_64/0.05)]",
        )}
        style={{ width: `calc((100% - 0.5rem) / ${pestanas.length})`, transform: `translateX(${i * 100}%)` }}
      />
      {pestanas.map((p, k) => {
        const sel = k === i;
        return (
          <button
            key={p.id}
            ref={(n) => {
              refs.current[k] = n;
            }}
            id={`${base}-${p.id}`}
            role="tab"
            type="button"
            aria-selected={sel}
            tabIndex={sel ? 0 : -1}
            onClick={() => onCambio(p.id)}
            className={cx(
              "relative z-10 inline-flex h-8 items-center justify-center gap-1.5 rounded-full px-4 text-[0.8125rem] font-medium whitespace-nowrap transition-colors duration-[160ms]",
              flotante
                ? sel ? "text-hueso-50" : "text-rey-300 hover:text-hueso-50"
                : sel ? "text-rey-950" : "text-granito-600 hover:text-rey-950",
            )}
          >
            {p.etiqueta}
            {p.cuenta !== undefined && (
              <span className={cx("tabular rounded-full px-1.5 text-[0.6875rem] leading-4", sel ? "bg-rey-600 text-hueso-50" : "bg-hueso-300/70 text-granito-700")}>
                {p.cuenta}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
