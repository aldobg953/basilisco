"use client";
// Voz × Papel estilo ElevenLabs: el color vive en mosaicos de imagen (grabado en duotono),
// los datos viven en filas limpias sobre blanco. Nada de cajas con borde de color.
// Imágenes: public/cuadrantes/*.jpg — Friedrich, Durero y Rafael (dominio público / CC0); créditos en public/cuadrantes/CREDITOS.md.
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Icono } from "@/components/ui/Icono";
import { Insignia } from "@/components/ui/Insignia";
import { Avatares } from "./Avatar";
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
  const [tabla, setTabla] = useState(false);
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
              <Image
                src={`/cuadrantes/${c}.jpg`}
                alt=""
                fill
                sizes="(min-width: 1024px) 25vw, 50vw"
                quality={85}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
              <span className="absolute inset-0 bg-[linear-gradient(to_top,rgb(6_10_30/0.88)_0%,rgb(6_10_30/0.62)_38%,rgb(6_10_30/0.12)_68%,transparent_100%)]" />
              <span className="absolute top-3 right-3 grid min-w-8 place-items-center rounded-full bg-black/45 px-2.5 py-1 text-[0.9375rem] leading-none font-medium text-white tabular-nums backdrop-blur-sm">
                {n}
              </span>
              <span className="absolute inset-x-3 bottom-3 text-white [text-shadow:0_1px_2px_rgb(0_0_0/0.55)]">
                {n > 0 && (
                  <span className="mb-2.5 block">
                    <Avatares
                      alumnos={metricas.filter((m) => m.cuadrante === c).map((m) => ({ id: m.alumnoId, nombre: alumno(m.alumnoId)?.nombre ?? m.alumnoId }))}
                      tamano={30}
                    />
                  </span>
                )}
                <span className="flex items-center gap-1.5 text-[0.9375rem] font-medium">
                  <Icono nombre={ICONO[c]} tamano={20} />
                  {info.etiqueta}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-between text-sm text-granito-500">
        <span>{filtro ? CUADRANTES[filtro].coach : ""}</span>
        <button
          type="button"
          onClick={() => (filtro ? setFiltro(null) : setTabla((v) => !v))}
          className="inline-flex shrink-0 items-center gap-1 text-rey-950 hover:underline"
        >
          {filtro ? "Ver todos" : tabla ? "Ocultar lista" : "Ver lista completa"}
          {!filtro && <Icono nombre={tabla ? "expand_less" : "expand_more"} tamano={18} />}
        </button>
      </div>

      {(tabla || filtro) && <table className="mt-2 w-full text-[0.9375rem]">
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
      </table>}
    </div>
  );
}
