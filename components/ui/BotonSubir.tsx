"use client";

import { Icono } from "./Icono";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { cx } from "./cx";

/**
 * Botón que se transforma en campo con rebote (notify-me-bouncy.mp4).
 * Para "Subir foto de la misión": la píldora crece, aparece el selector de foto y una nota corta.
 * Esc o "Cancelar" la regresa. Al enviar, confirma con voz de coach.
 */
export function BotonSubir({
  texto = "Subir foto de la misión",
  placeholder = "¿Qué hizo? (opcional)",
  alEnviar,
  className,
}: {
  texto?: string;
  placeholder?: string;
  alEnviar?: (datos: { foto: File | null; nota: string }) => void | Promise<void>;
  className?: string;
}) {
  const [estado, setEstado] = useState<"cerrado" | "abierto" | "enviando" | "listo">("cerrado");
  const [foto, setFoto] = useState<File | null>(null);
  const nota = useRef<HTMLInputElement>(null);
  const archivo = useRef<HTMLInputElement>(null);
  const disparador = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (estado === "abierto") nota.current?.focus();
  }, [estado]);

  function cerrar() {
    setEstado("cerrado");
    setFoto(null);
    requestAnimationFrame(() => disparador.current?.focus());
  }

  async function enviar(e: FormEvent) {
    e.preventDefault();
    if (!foto) {
      archivo.current?.click();
      return;
    }
    setEstado("enviando");
    await alEnviar?.({ foto, nota: nota.current?.value ?? "" });
    setEstado("listo");
  }

  const abierto = estado === "abierto" || estado === "enviando";

  return (
    <div className={cx("inline-block", className)} aria-live="polite">
      {estado === "listo" ? (
        <p className="inline-flex h-11 animate-aparecer items-center gap-2 rounded-full bg-lago-50 px-4 text-chico font-medium text-lago-700 ring-1 ring-lago-200 ring-inset">
          <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m3.5 8.5 3 3 6-7" />
          </svg>
          ¡Tramo registrado! Un paso más cerca de la cumbre.
        </p>
      ) : (
        <form
          onSubmit={enviar}
          onKeyDown={(e) => e.key === "Escape" && abierto && cerrar()}
          className={cx(
            "flex h-11 items-center overflow-hidden rounded-full transition-[width,background-color,box-shadow] duration-[420ms] ease-rebote",
            abierto ? "w-[min(26rem,100%)] bg-hueso-50 p-1 shadow-boton-claro ring-1 ring-hueso-300 ring-inset" : "w-auto bg-rey-600 shadow-boton",
          )}
        >
          {!abierto ? (
            <button
              ref={disparador}
              type="button"
              onClick={() => setEstado("abierto")}
              className="inline-flex h-full items-center gap-2 px-5 text-chico font-medium whitespace-nowrap text-hueso-50"
            >
              <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <rect x="1.75" y="3.75" width="12.5" height="9.5" rx="2" />
                <circle cx="8" cy="8.5" r="2.25" />
                <path d="M5.5 3.75 6.5 2h3l1 1.75" />
              </svg>
              {texto}
            </button>
          ) : (
            <>
              <label
                htmlFor={`${id}-foto`}
                className={cx(
                  "inline-flex h-9 max-w-36 shrink-0 cursor-pointer items-center gap-1.5 truncate rounded-full px-3 text-[0.8125rem] font-medium transition-colors",
                  foto ? "bg-lago-100 text-lago-800" : "bg-rey-50 text-rey-700 hover:bg-rey-100",
                )}
              >
                <Icono nombre={foto ? "check" : "add"} />
                <span className="truncate">{foto ? foto.name : "Elegir foto"}</span>
              </label>
              <input
                ref={archivo}
                id={`${id}-foto`}
                type="file"
                accept="image/*"
                capture="environment"
                className="sr-only"
                onChange={(e) => setFoto(e.target.files?.[0] ?? null)}
              />
              <input
                ref={nota}
                type="text"
                aria-label="Nota de la misión"
                placeholder={placeholder}
                className="h-9 min-w-0 flex-1 bg-transparent px-3 text-chico text-rey-950 outline-none placeholder:text-granito-500 focus-visible:outline-none"
              />
              <button
                type="submit"
                disabled={estado === "enviando"}
                className="h-9 shrink-0 rounded-full bg-rey-600 px-4 text-[0.8125rem] font-medium text-hueso-50 shadow-boton hover:bg-rey-700 disabled:opacity-60"
              >
                {estado === "enviando" ? "Subiendo…" : "Enviar"}
              </button>
              <button type="button" onClick={cerrar} aria-label="Cancelar" className="ml-0.5 grid size-9 shrink-0 place-items-center rounded-full text-granito-600 hover:bg-hueso-200">
                <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
                  <path d="m4 4 8 8M12 4l-8 8" />
                </svg>
              </button>
            </>
          )}
        </form>
      )}
    </div>
  );
}
