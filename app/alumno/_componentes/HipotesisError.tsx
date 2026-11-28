"use client";
// Hipótesis de error del modelo: el maestro confirma, descarta o marca "no sé". Se guarda con confirmar().
import { confirmar, type Confirmacion } from "@/app/_lib/vista";
import type { Nivel } from "@/app/_componentes/nivel";
import { cx } from "@/components/ui";

type Props = {
  alumnoId: string;
  tipo: string;
  veces: number;
  ejemplos: string[];
  valor: Confirmacion | undefined;
  nivel?: Nivel;
};

const OPCIONES: { v: Confirmacion; texto: string }[] = [
  { v: "si", texto: "Sí" },
  { v: "no", texto: "No" },
  { v: "no-se", texto: "No sé" },
];

export default function HipotesisError({ alumnoId, tipo, veces, ejemplos, valor, nivel = "primaria" }: Props) {
  const quien = nivel === "universidad" ? "profesor" : "maestro";
  const TEXTO_ESTADO: Record<Confirmacion, string> = {
    si: `Confirmada por el ${quien}`,
    no: `Descartada por el ${quien}`,
    "no-se": `El ${quien} no lo sabe todavía`,
  };
  return (
    <article className="rounded-tarjeta bg-hueso-50 p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="text-[0.9375rem] font-semibold tracking-[-0.015em] text-rey-950">
          <span className="font-normal text-granito-500">Hipótesis de error: </span>
          {tipo}
        </h4>
        <span className="text-xs text-granito-500 tabular-nums">
          {veces} {veces === 1 ? "vez" : "veces"} en papel
        </span>
      </div>
      {ejemplos.length > 0 && (
        <ul className="mt-3 space-y-1.5 border-l border-hueso-300 pl-4 text-sm text-granito-700">
          {ejemplos.map((e, i) => (
            <li key={i}>{e}</li>
          ))}
        </ul>
      )}
      <div role="group" aria-label={`Confirmar hipótesis: ${tipo}`} className="mt-4 flex flex-wrap items-center gap-2 text-sm">
        <span className="mr-1 text-granito-600">¿Lo confirmas?</span>
        {OPCIONES.map((o) => (
          <button
            key={o.v}
            type="button"
            aria-pressed={valor === o.v}
            onClick={() => confirmar(alumnoId, tipo, o.v)}
            className={cx(
              "h-8 rounded-full px-3.5 text-[0.8125rem] font-medium transition-colors duration-150",
              valor === o.v ? "bg-rey-950 text-white" : "bg-white text-granito-700 ring-1 ring-inset ring-hueso-300 hover:bg-hueso-200",
            )}
          >
            {o.texto}
          </button>
        ))}
      </div>
      {valor && <p className="mt-2 text-xs text-granito-500">{TEXTO_ESTADO[valor]}.</p>}
    </article>
  );
}
