"use client";
// Semáforo con estructura: resumen por color arriba (filtra), tabla en tarjeta con barra de brecha y medidor de fiabilidad.
import { useState } from "react";
import { Icono } from "@/components/ui";
import { FILAS_SEMAFORO, ORDEN_COLOR, ROTULO_COLOR, type ColorSemaforo, type FilaSemaforo } from "../_lib/semaforo";

const ESTADO: Record<ColorSemaforo, { etiqueta: string; punto: string; barra: string; glifo: string; texto: string }> = {
  verde: { etiqueta: "Verde", punto: "bg-lago-500", barra: "bg-lago-500", glifo: "north_east", texto: "text-lago-700" },
  amarillo: { etiqueta: "Amarillo", punto: "bg-ambar-400", barra: "bg-ambar-400", glifo: "east", texto: "text-ambar-700" },
  rojo: { etiqueta: "Rojo", punto: "bg-rose-500", barra: "bg-rose-500", glifo: "south_east", texto: "text-rose-700" },
  gris: { etiqueta: "Gris", punto: "bg-granito-300", barra: "bg-granito-300", glifo: "remove", texto: "text-granito-600" },
};

const numero = (n: number) => new Intl.NumberFormat("es-MX").format(n);
const MAX = Math.max(...FILAS_SEMAFORO.map((f) => Math.abs(f.indice ?? 0)), 1);

function Brecha({ f }: { f: FilaSemaforo }) {
  if (f.indice === undefined) return <span className="text-granito-400">—</span>;
  const ancho = (Math.abs(f.indice) / MAX) * 50;
  const positivo = f.indice >= 0;
  return (
    <div className="flex items-center gap-3">
      <div className="relative h-1.5 flex-1 rounded-full bg-hueso-200" aria-hidden="true">
        <span className="absolute top-[-3px] left-1/2 h-3 w-px bg-granito-300" />
        <span
          className={`absolute top-0 h-full rounded-full ${ESTADO[f.color].barra}`}
          style={positivo ? { left: "50%", width: `${ancho}%` } : { right: "50%", width: `${ancho}%` }}
        />
      </div>
      <span className="w-12 text-right text-sm tabular-nums text-granito-700">{f.indice.toFixed(2)}</span>
    </div>
  );
}

function Fiabilidad({ nivel }: { nivel?: FilaSemaforo["confianza"] }) {
  const n = nivel === "alta" ? 3 : nivel === "media" ? 2 : nivel === "baja" ? 1 : 0;
  return (
    <span className="inline-flex items-center gap-2 text-[0.8125rem] text-granito-600" title={nivel ? `Confianza ${nivel}` : undefined}>
      <span className="flex gap-0.5" aria-hidden="true">
        {[1, 2, 3].map((i) => (
          <span key={i} className={`h-3 w-1 rounded-full ${i <= n ? "bg-rey-600" : "bg-hueso-300"}`} />
        ))}
      </span>
      {nivel ?? "—"}
    </span>
  );
}

export function Semaforo() {
  const [filtro, setFiltro] = useState<ColorSemaforo | null>(null);
  const filas = FILAS_SEMAFORO.filter((f) => !filtro || f.color === filtro).sort(
    (a, b) => ORDEN_COLOR.indexOf(a.color) - ORDEN_COLOR.indexOf(b.color) || (b.indice ?? -9) - (a.indice ?? -9),
  );

  return (
    <div className="space-y-8">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {ORDEN_COLOR.map((c) => {
          const delColor = FILAS_SEMAFORO.filter((f) => f.color === c);
          const activo = filtro === c;
          return (
            <button
              key={c}
              type="button"
              aria-pressed={activo}
              onClick={() => setFiltro(activo ? null : c)}
              className={`group relative flex flex-col overflow-hidden rounded-2xl bg-white p-5 text-left ring-1 transition-[box-shadow,opacity] ${
                activo ? "ring-rey-600 ring-2" : "ring-black/[0.06] hover:shadow-[0_8px_24px_-16px_rgb(0_0_0/0.18)]"
              } ${filtro && !activo ? "opacity-55" : ""}`}
            >
              <span className={`absolute inset-x-0 top-0 h-1 ${ESTADO[c].barra}`} />
              <span className="flex items-center justify-between">
                <span className={`flex items-center gap-1.5 text-chico font-medium ${ESTADO[c].texto}`}>
                  <Icono nombre={ESTADO[c].glifo} tamano={18} />
                  {ESTADO[c].etiqueta}
                </span>
                <span className="text-[2rem] leading-none font-medium tracking-[-0.03em] text-rey-950 tabular-nums">
                  {delColor.length}
                </span>
              </span>
              <span className="mt-1 text-[0.8125rem] text-granito-500">{ROTULO_COLOR[c]}</span>
              <span className="mt-4 space-y-1 border-t border-hueso-300 pt-3">
                {delColor.slice(0, 3).map((f) => (
                  <span key={f.campo} className="block truncate text-[0.8125rem] text-rey-950">
                    {f.campo}
                  </span>
                ))}
                {delColor.length > 3 && <span className="block text-[0.8125rem] text-granito-500">y {delColor.length - 3} más</span>}
              </span>
            </button>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-black/[0.06] shadow-[0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-24px_rgb(0_0_0/0.16)]">
        <div className="flex items-center justify-between border-b border-hueso-300 px-5 py-3.5">
          <p className="text-[0.9375rem] font-medium text-rey-950">{filtro ? ESTADO[filtro].etiqueta : "Todos los campos"}</p>
          {filtro && (
            <button type="button" onClick={() => setFiltro(null)} className="text-chico text-rey-600 hover:underline">
              Ver todos
            </button>
          )}
        </div>
        <div className="hidden grid-cols-[minmax(0,1.4fr)_7rem_minmax(0,1fr)_6rem_8rem] gap-x-6 border-b border-hueso-300 bg-hueso-50 px-5 py-2.5 text-xs text-granito-500 md:grid">
          <span>Campo</span>
          <span>Señal</span>
          <span>Brecha</span>
          <span className="text-right">Matrícula</span>
          <span>Fiabilidad</span>
        </div>
        <ul className="divide-y divide-hueso-300">
          {filas.map((f) => (
            <li
              key={f.campo}
              className="grid gap-x-6 gap-y-2 px-5 py-4 transition-colors hover:bg-hueso-50 md:grid-cols-[minmax(0,1.4fr)_7rem_minmax(0,1fr)_6rem_8rem] md:items-center"
            >
              <p className="text-[0.9375rem] font-medium text-rey-950">{f.campo}</p>
              <span className="inline-flex items-center gap-2 text-[0.8125rem] text-granito-700">
                <span className={`size-2 rounded-full ${ESTADO[f.color].punto}`} />
                {ESTADO[f.color].etiqueta}
              </span>
              <Brecha f={f} />
              <p className="text-sm tabular-nums text-granito-700 md:text-right">{f.matricula ? numero(f.matricula) : "—"}</p>
              <Fiabilidad nivel={f.confianza} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
