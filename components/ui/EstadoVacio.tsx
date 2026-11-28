import type { ReactNode } from "react";
import { cx } from "./cx";
import { Trama } from "./Trama";

/** Viñeta de la cumbre: cresta a tinta, sendero punteado y banderín con la chispa. 120 × 72. */
function Cumbre() {
  return (
    <svg viewBox="0 0 120 72" width="120" height="72" aria-hidden="true" className="overflow-visible">
      <path d="M4 66 L28 40 L38 48 L58 18 L70 30 L80 24 L116 66 Z" className="fill-hueso-50 stroke-rey-600" strokeWidth="1.25" strokeLinejoin="round" />
      <path d="M22 66 L36 54 L50 58 L58 44" className="stroke-rey-300" fill="none" strokeWidth="1" />
      <path d="M70 66 L76 50 L90 52 L96 60" className="stroke-rey-300" fill="none" strokeWidth="1" />
      <path d="M40 66 Q46 56 52 50 T58 22" className="stroke-lago-700" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeDasharray="0.1 5" />
      <path d="M58 18 V4" className="stroke-rey-950" strokeWidth="1.25" />
      <path d="M58.6 4 H70 L66.5 7.5 L70 11 H58.6 Z" className="fill-lago-400 stroke-rey-950" strokeWidth="1" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Estado vacío con voz de coach: qué pasa, por qué está bien, y el siguiente paso.
 * `compacto` para dentro de una tarjeta ("Aún no hay hojas de esta clase").
 */
export function EstadoVacio({
  titulo,
  descripcion,
  accion,
  accionSecundaria,
  ilustracion,
  compacto,
  className,
}: {
  titulo: ReactNode;
  descripcion?: ReactNode;
  accion?: ReactNode;
  accionSecundaria?: ReactNode;
  /** Por defecto, la cumbre. Pasa `null` para quitarla. */
  ilustracion?: ReactNode | null;
  compacto?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cx(
        "relative isolate flex flex-col items-center overflow-hidden text-center",
        compacto ? "gap-2 px-6 py-8" : "gap-4 rounded-tarjeta border border-dashed border-hueso-400 bg-hueso-50/60 px-6 py-12",
        className,
      )}
    >
      {!compacto && <Trama desvanecer="radial" opacidad={0.14} className="-z-10" />}
      {!compacto && ilustracion !== null && (ilustracion ?? <Cumbre />)}
      <div className="max-w-[44ch]">
        <p className={cx("text-rey-950", compacto ? "text-chico font-medium" : "text-xl font-normal tracking-[-0.02em]")}>{titulo}</p>
        {descripcion && <p className={cx("mt-1.5 text-granito-600", compacto ? "text-[0.8125rem]" : "text-chico")}>{descripcion}</p>}
      </div>
      {(accion || accionSecundaria) && (
        <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
          {accion}
          {accionSecundaria}
        </div>
      )}
    </div>
  );
}
