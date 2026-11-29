"use client";
// PromptInput: la caja de escribir con la misma anatomía y nombres que el PromptInput de los kits de Vercel y shadcn:
// PromptInput › PromptInputBody › PromptInputTextarea + PromptInputFooter › PromptInputTools / PromptInputButton / PromptInputSubmit.
// Hecha aquí sin dependencias: la de esos kits importa tipos de un paquete npm prohibido por la regla #1 y pide shadcn/Radix.
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type ButtonHTMLAttributes,
  type FormEvent,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react";
import { Icono } from "@/components/ui";

type Variante = "normal" | "portada";
const VarianteCtx = createContext<Variante>("normal");

export function PromptInput({
  onSubmit,
  variante = "normal",
  bandeja,
  children,
}: {
  onSubmit: () => void;
  variante?: Variante;
  bandeja?: ReactNode;
  children: ReactNode;
}) {
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };
  return (
    <VarianteCtx.Provider value={variante}>
      <form
        onSubmit={enviar}
        className={
          variante === "portada"
            ? "rounded-[22px] bg-[#ffffff]/75 p-1.5 shadow-[0_1px_2px_rgb(0_0_0/0.08)] ring-1 ring-[#ffffff]/70 backdrop-blur-md"
            : ""
        }
      >
        {children}
        {bandeja && (
          <div className="flex flex-wrap items-center gap-1.5 px-1.5 pt-2 pb-1">
            {bandeja}
          </div>
        )}
      </form>
    </VarianteCtx.Provider>
  );
}

/** Misma caja que el Compositor del maestro ("caja de pedidos" de Aldo): campo redondeado, anillo fino y enfoque suave. */
export function PromptInputBody({ children }: { children: ReactNode }) {
  const v = useContext(VarianteCtx);
  return (
    <div
      className={`bg-[#ffffff] p-2 ring-1 ring-black/[0.08] shadow-[0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_-16px_rgb(0_0_0/0.12)] transition-shadow focus-within:ring-black/[0.14] focus-within:shadow-[0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-16px_rgb(0_0_0/0.18)] ${
        v === "portada" ? "rounded-[17px] px-3 pt-3" : "rounded-2xl pl-3"
      }`}
    >
      {children}
    </div>
  );
}

export function PromptInputTextarea({
  enfocar = 0,
  value,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & {
  enfocar?: number;
  value: string;
}) {
  const v = useContext(VarianteCtx);
  const area = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (enfocar > 0) area.current?.focus();
  }, [enfocar]);
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [value]);
  return (
    <textarea
      ref={area}
      rows={1}
      value={value}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
          e.preventDefault();
          e.currentTarget.form?.requestSubmit();
        }
      }}
      className={`block max-h-40 w-full resize-none bg-transparent px-2 py-1.5 leading-relaxed text-[#0e1740] outline-none placeholder:text-[#8a93a3] ${
        v === "portada" ? "min-h-[64px] text-[17px]" : "text-[16px]"
      }`}
      {...props}
    />
  );
}

export const PromptInputFooter = ({ children }: { children: ReactNode }) => (
  <div className="flex items-center justify-between gap-2 pt-1">{children}</div>
);
export const PromptInputTools = ({ children }: { children: ReactNode }) => (
  <div className="flex items-center gap-1">{children}</div>
);

export function PromptInputButton({
  children,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`grid size-8 place-items-center rounded-full border border-[#e6e6e9] text-[#3c4555] hover:bg-[#f4f4f6] ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

/** Enviar, o Detener mientras Sinapsis escribe. */
export function PromptInputSubmit({
  enCurso,
  onDetener,
  disabled,
}: {
  enCurso: boolean;
  onDetener: () => void;
  disabled: boolean;
}) {
  const v = useContext(VarianteCtx);
  const tam = v === "portada" ? "size-11" : "size-10";
  return enCurso ? (
    <button
      type="button"
      onClick={onDetener}
      aria-label="Detener"
      className={`grid ${tam} place-items-center rounded-full bg-[#0e1740] text-[#ffffff]`}
    >
      <Icono nombre="stop" relleno tamano={16} />
    </button>
  ) : (
    <button
      type="submit"
      disabled={disabled}
      aria-label="Enviar"
      className={`boton-plastico grid ${tam} place-items-center rounded-full disabled:opacity-35`}
    >
      <Icono nombre="send" tamano={18} />
    </button>
  );
}
