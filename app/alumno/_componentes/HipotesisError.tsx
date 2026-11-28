"use client";
// Hipótesis de error del modelo: el maestro confirma, descarta o marca "no sé". Se guarda con confirmar().
import { confirmar, type Confirmacion } from "@/app/_lib/vista";
import type { Nivel } from "@/app/_componentes/nivel";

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
    <article className="rounded-lg border border-amber-200 bg-amber-50 p-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="font-semibold">Hipótesis de error: {tipo}</h4>
        <span className="text-xs text-slate-500">
          {veces} {veces === 1 ? "vez" : "veces"} en papel
        </span>
      </div>
      {ejemplos.length > 0 && (
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
          {ejemplos.map((e, i) => (
            <li key={i}>{e}</li>
          ))}
        </ul>
      )}
      <div role="group" aria-label={`Confirmar hipótesis: ${tipo}`} className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-slate-600">¿Lo confirmas?</span>
        {OPCIONES.map((o) => (
          <button
            key={o.v}
            type="button"
            aria-pressed={valor === o.v}
            onClick={() => confirmar(alumnoId, tipo, o.v)}
            className={`rounded-lg border px-3 py-1 text-sm ${
              valor === o.v ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-700 hover:bg-white/60"
            }`}
          >
            {o.texto}
          </button>
        ))}
      </div>
      {valor && <p className="mt-2 text-xs text-slate-500">{TEXTO_ESTADO[valor]}.</p>}
    </article>
  );
}
