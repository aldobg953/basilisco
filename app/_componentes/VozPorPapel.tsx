"use client";
// Voz × Papel estilo ElevenLabs: el color vive en mosaicos de imagen (grabado en duotono),
// los datos viven en filas limpias sobre blanco. Nada de cajas con borde de color.
// Imágenes: public/cuadrantes/*.jpg — Friedrich, Durero y Rafael (dominio público / CC0); créditos en public/cuadrantes/CREDITOS.md.
import Link from "next/link";
import { useState } from "react";
import { Icono } from "@/components/ui/Icono";
import { Insignia } from "@/components/ui/Insignia";
import { CUADRANTES } from "@/components/ui/cuadrantes";
import type { Metricas } from "@/lib/almacen";
import { ALUMNOS } from "@/lib/grupo";
import type { Alumno, Cuadrante } from "@/lib/tipos";

const ORDEN: Cuadrante[] = ["rezago-oculto", "parece-que-entiende", "callado-bien", "domina"];
const ICONO: Record<Cuadrante, string> = {
  domina: "flag",
  "callado-bien": "edit_note",
  "parece-que-entiende": "record_voice_over",
  "rezago-oculto": "visibility",
};

export function VozPorPapel({
  metricas,
  grupo = ALUMNOS,
  base = "/alumno",
  sinPapel = "sin hojas",
}: {
  metricas: Metricas[];
  grupo?: Alumno[];
  base?: string;
  sinPapel?: string;
}) {
  const [filtro, setFiltro] = useState<Cuadrante | null>(null);
  const alumno = (id: string) => grupo.find((a) => a.id === id);
  const filas = [...metricas]
    .filter((m) => !filtro || m.cuadrante === filtro)
    .sort((a, b) => ORDEN.indexOf(a.cuadrante) - ORDEN.indexOf(b.cuadrante));

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {ORDEN.map((c) => {
          const info = CUADRANTES[c];
          const n = metricas.filter((m) => m.cuadrante === c).length;
          const activo = filtro === c;
          return (
            <button
              key={c}
              type="button"
              onClick={() => setFiltro(activo ? null : c)}
              aria-pressed={activo}
              className={`group relative aspect-[4/3] overflow-hidden rounded-2xl text-left transition-[opacity,transform] duration-200 ${
                filtro && !activo ? "opacity-45" : ""
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/cuadrantes/${c}.jpg`}
                alt=""
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
              <span className="absolute top-3 right-3 text-[1.75rem] leading-none font-light tracking-[-0.03em] text-white tabular-nums">
                {n}
              </span>
              <span className="absolute inset-x-3 bottom-3 text-white">
                <span className="flex items-center gap-1.5 text-[0.9375rem] font-medium">
                  <Icono nombre={ICONO[c]} tamano={20} />
                  {info.etiqueta}
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-white/80">{info.coach}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex items-center justify-between text-sm text-granito-500">
        <span>{filtro ? CUADRANTES[filtro].etiqueta : "Todo el grupo"}</span>
        {filtro && (
          <button type="button" onClick={() => setFiltro(null)} className="text-rey-950 hover:underline">
            Ver todos
          </button>
        )}
      </div>

      <table className="mt-2 w-full text-[0.9375rem]">
        <thead>
          <tr className="border-b border-hueso-300 text-left text-[0.8125rem] text-granito-500">
            <th className="py-2.5 font-normal">Alumno</th>
            <th className="py-2.5 font-normal">Estilo</th>
            <th className="py-2.5 text-right font-normal">Voz</th>
            <th className="py-2.5 text-right font-normal">Papel</th>
            <th className="w-8" />
          </tr>
        </thead>
        <tbody>
          {filas.map((m) => {
            const a = alumno(m.alumnoId);
            return (
              <tr key={m.alumnoId} className="group border-b border-hueso-300 transition-colors hover:bg-hueso-50">
                <td className="py-3">
                  <Link href={`${base}/${m.alumnoId}`} className="font-medium text-rey-950">
                    {a?.nombre ?? m.alumnoId}
                  </Link>
                  <span className="block text-[0.8125rem] text-granito-500">{a?.intereses.join(", ")}</span>
                </td>
                <td className="py-3">
                  <Insignia cuadrante={m.cuadrante}>{CUADRANTES[m.cuadrante].corto}</Insignia>
                </td>
                <td className="py-3 text-right tabular-nums text-granito-600">{m.intervenciones}</td>
                <td className="py-3 text-right tabular-nums text-granito-600">
                  {m.desempenoPapel === null ? sinPapel : `${Math.round(m.desempenoPapel * 100)}%`}
                </td>
                <td className="py-3 text-right">
                  <Link href={`${base}/${m.alumnoId}`} aria-label={`Abrir ficha de ${a?.nombre ?? m.alumnoId}`}>
                    <Icono nombre="chevron_right" className="text-granito-400 transition-colors group-hover:text-rey-950" />
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
