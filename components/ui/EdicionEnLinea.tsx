"use client";

import { Icono } from "./Icono";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { cx } from "./cx";

export type CampoEditable = { nombre: string; etiqueta: string; valor: string; multilinea?: boolean };

/**
 * Fila que se abre para editar en su lugar, con Cancelar / Listo (tab-row-edit.mp4).
 * Para que la maestra corrija el diagnóstico antes de firmar. El lápiz aparece al pasar el cursor
 * (y siempre con teclado o en pantallas táctiles). Esc cancela; Ctrl/⌘+Enter guarda.
 */
export function EdicionEnLinea({
  titulo,
  campos,
  alGuardar,
  className,
}: {
  titulo: string;
  campos: CampoEditable[];
  alGuardar: (valores: Record<string, string>) => void;
  className?: string;
}) {
  const [editando, setEditando] = useState(false);
  const [guardado, setGuardado] = useState(false);
  const id = useId();
  const primero = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const lapiz = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (editando) primero.current?.select();
  }, [editando]);

  useEffect(() => {
    if (!guardado) return;
    const t = setTimeout(() => setGuardado(false), 2200);
    return () => clearTimeout(t);
  }, [guardado]);

  function cancelar() {
    setEditando(false);
    requestAnimationFrame(() => lapiz.current?.focus());
  }

  function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    alGuardar(Object.fromEntries(campos.map((c) => [c.nombre, String(datos.get(c.nombre) ?? "")])));
    setEditando(false);
    setGuardado(true);
    requestAnimationFrame(() => lapiz.current?.focus());
  }

  if (!editando) {
    return (
      <div className={cx("group relative flex items-start gap-4 rounded-md px-3 py-2.5 transition-colors hover:bg-hueso-100", className)}>
        <dl className="grid min-w-0 flex-1 grid-cols-[8rem_1fr] gap-x-4 gap-y-1 text-chico">
          {campos.map((c) => (
            <div key={c.nombre} className="contents">
              <dt className="text-granito-600">{c.etiqueta}</dt>
              <dd className="min-w-0 text-rey-950">{c.valor}</dd>
            </div>
          ))}
        </dl>
        <span aria-live="polite" className="absolute top-2.5 right-12 text-xs font-medium text-lago-700">
          {guardado && <>Guardado <Icono nombre="check" /></>}
        </span>
        <button
          ref={lapiz}
          type="button"
          onClick={() => setEditando(true)}
          aria-label={`Editar ${titulo}`}
          className="grid size-8 shrink-0 place-items-center rounded-full text-granito-500 opacity-100 transition-opacity hover:bg-hueso-200 hover:text-rey-950 focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100 [@media(hover:none)]:opacity-100"
        >
          <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
            <path d="M10.5 2.5 13.5 5.5 5.5 13.5H2.5V10.5Z" />
            <path d="m9 4 3 3" />
          </svg>
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={guardar}
      onKeyDown={(e) => {
        if (e.key === "Escape") cancelar();
        if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) e.currentTarget.requestSubmit();
      }}
      aria-label={`Editando ${titulo}`}
      className={cx("animate-aparecer rounded-md bg-hueso-50 px-3 py-3 shadow-lamina ring-1 ring-rey-200", className)}
    >
      <div className="grid grid-cols-[8rem_1fr] items-center gap-x-4 gap-y-2">
        {campos.map((c, k) => {
          const comun = {
            id: `${id}-${c.nombre}`,
            name: c.nombre,
            defaultValue: c.valor,
            ref: k === 0 ? primero : undefined,
            className:
              "w-full rounded-md border border-hueso-300 bg-white px-3 py-1.5 text-chico text-rey-950 shadow-[inset_0_1px_1px_rgb(14_23_64/0.04)] outline-none transition-[border-color,box-shadow] focus:border-rey-500 focus:shadow-[0_0_0_3px_var(--color-rey-100)] focus-visible:outline-none",
          };
          return (
            <div key={c.nombre} className="contents">
              <label htmlFor={comun.id} className="text-chico text-granito-600">
                {c.etiqueta}
              </label>
              {c.multilinea ? <textarea rows={2} {...comun} /> : <input type="text" {...comun} />}
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-end gap-2">
        <span className="mr-auto hidden text-xs text-granito-500 sm:inline">Esc para cancelar · Ctrl + Enter para guardar</span>
        <button type="button" onClick={cancelar} className="inline-flex h-8 items-center gap-1 rounded-full px-3 text-[0.8125rem] font-medium text-granito-700 hover:bg-hueso-200">
          <Icono nombre="close" /> Cancelar
        </button>
        <button type="submit" className="inline-flex h-8 items-center gap-1 rounded-full bg-rey-600 px-3.5 text-[0.8125rem] font-medium text-hueso-50 shadow-boton hover:bg-rey-700">
          <Icono nombre="check" /> Listo
        </button>
      </div>
    </form>
  );
}
