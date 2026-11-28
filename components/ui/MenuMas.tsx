"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "./cx";

export type OpcionMenu = {
  etiqueta: string;
  icono?: ReactNode;
  alElegir: () => void;
  /** Acción que borra o descarta: va al final, separada y en tinta oscura (no en rojo). */
  destructiva?: boolean;
  deshabilitada?: boolean;
};

/**
 * Menú "⋯" que crece desde su botón (more-menu.mp4, dropdown-z-index.mp4).
 * Capas: borde 1 px + sombra alta + z-50, así nunca queda debajo de la tarjeta vecina.
 * Teclado: Enter/Espacio/↓ abre, ↑ ↓ recorre, Esc cierra y devuelve el foco al botón.
 */
export function MenuMas({
  opciones,
  etiqueta = "Más acciones",
  alinear = "fin",
  className,
}: {
  opciones: OpcionMenu[];
  etiqueta?: string;
  alinear?: "inicio" | "fin";
  className?: string;
}) {
  const [abierto, setAbierto] = useState(false);
  const id = useId();
  const raiz = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const items = useRef<Array<HTMLButtonElement | null>>([]);
  const normales = opciones.filter((o) => !o.destructiva);
  const destructivas = opciones.filter((o) => o.destructiva);
  const orden = [...normales, ...destructivas];

  useEffect(() => {
    if (!abierto) return;
    items.current.find((b) => b && !b.disabled)?.focus();
    const fuera = (e: PointerEvent) => {
      if (!raiz.current?.contains(e.target as Node)) setAbierto(false);
    };
    document.addEventListener("pointerdown", fuera);
    return () => document.removeEventListener("pointerdown", fuera);
  }, [abierto]);

  function cerrar(devolverFoco = true) {
    setAbierto(false);
    if (devolverFoco) boton.current?.focus();
  }

  function teclado(e: KeyboardEvent) {
    if (e.key === "Escape") return cerrar();
    if (e.key === "Tab") return setAbierto(false);
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const vivos = items.current.filter((b): b is HTMLButtonElement => !!b && !b.disabled);
    const actual = vivos.indexOf(document.activeElement as HTMLButtonElement);
    const sig = e.key === "ArrowDown" ? (actual + 1) % vivos.length : (actual - 1 + vivos.length) % vivos.length;
    vivos[sig]?.focus();
  }

  return (
    <div ref={raiz} className={cx("relative inline-block", className)} onKeyDown={teclado}>
      <button
        ref={boton}
        type="button"
        aria-label={etiqueta}
        aria-haspopup="menu"
        aria-expanded={abierto}
        aria-controls={abierto ? id : undefined}
        onClick={() => setAbierto((a) => !a)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !abierto) {
            e.preventDefault();
            setAbierto(true);
          }
        }}
        className={cx(
          "grid size-8 place-items-center rounded-full text-granito-600 transition-colors duration-[160ms] hover:bg-hueso-200 hover:text-rey-950 active:bg-hueso-300",
          abierto && "bg-hueso-200 text-rey-950",
        )}
      >
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="currentColor">
          <circle cx="3" cy="8" r="1.4" />
          <circle cx="8" cy="8" r="1.4" />
          <circle cx="13" cy="8" r="1.4" />
        </svg>
      </button>
      {abierto && (
        <div
          id={id}
          role="menu"
          aria-label={etiqueta}
          className={cx(
            "absolute top-full z-50 mt-1.5 min-w-52 animate-aparecer rounded-[10px] border border-hueso-300 bg-hueso-50 p-1 shadow-lamina-alta",
            alinear === "fin" ? "right-0 origin-top-right" : "left-0 origin-top-left",
          )}
        >
          {orden.map((o, k) => (
            <div key={o.etiqueta}>
              {o.destructiva && k === normales.length && k > 0 && <div role="separator" className="my-1 h-px bg-hueso-300" />}
              <button
                ref={(n) => {
                  items.current[k] = n;
                }}
                type="button"
                role="menuitem"
                tabIndex={-1}
                disabled={o.deshabilitada}
                onClick={() => {
                  o.alElegir();
                  cerrar();
                }}
                className={cx(
                  "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[0.8125rem] outline-none",
                  "text-rey-950 hover:bg-rey-50 focus-visible:bg-rey-50 focus-visible:outline-none disabled:opacity-45",
                  o.destructiva && "font-medium",
                  "[&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-granito-500",
                )}
              >
                {o.icono}
                {o.etiqueta}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
