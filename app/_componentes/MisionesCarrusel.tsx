"use client";
// Carrusel de misiones por interés, estilo ElevenLabs: un mosaico de imagen por alumno con su misión encima.
// Obras mexicanas y de dominio público, en tres tonos de la marca. Créditos: public/misiones/CREDITOS.md.
import Image from "next/image";
import { Icono } from "@/components/ui/Icono";
import { ALUMNOS } from "@/lib/grupo";
import type { Analisis } from "@/lib/tipos";

const OBRA: Record<string, { img: string; obra: string }> = {
  sofia: { img: "/misiones/sofia.jpg", obra: "Iguanodon · B. W. Hawkins, 1854" },
  mateo: { img: "/misiones/mateo.jpg", obra: "Juego de pelota · Códice Magliabechiano" },
  valentina: { img: "/misiones/valentina.jpg", obra: "El cometa de 1882 · José María Velasco" },
  diego: { img: "/misiones/diego.jpg", obra: "Madre e hija · Códice Mendoza" },
  camila: { img: "/misiones/camila.jpg", obra: "Colibríes del Valle de México · J. M. Velasco" },
};

export function MisionesCarrusel({
  reportes,
  seleccion,
  onSeleccionar,
}: {
  reportes: Analisis["reportes"];
  seleccion?: string;
  onSeleccionar?: (alumnoId: string) => void;
}) {
  return (
    <div className="-mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-2 [scrollbar-width:none]">
      {reportes.map((r) => {
        const alumno = ALUMNOS.find((a) => a.id === r.alumnoId);
        const obra = OBRA[r.alumnoId];
        return (
          <button
            type="button"
            key={r.alumnoId}
            onClick={() => onSeleccionar?.(r.alumnoId)}
            aria-pressed={seleccion === r.alumnoId}
            className={`group relative aspect-[4/5] w-52 shrink-0 snap-start overflow-hidden rounded-2xl bg-hueso-200 text-left outline-offset-2 transition-opacity ${
              seleccion && seleccion !== r.alumnoId ? "opacity-60 hover:opacity-90" : ""
            } ${seleccion === r.alumnoId ? "outline-2 outline-rey-600 outline" : ""}`}
          >
            {obra && (
              <Image
                src={obra.img}
                alt=""
                fill
                sizes="224px"
                quality={85}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
            )}
            <span className="absolute inset-0 bg-[linear-gradient(to_top,rgb(6_10_30/0.9)_0%,rgb(6_10_30/0.65)_40%,rgb(6_10_30/0.1)_72%,transparent_100%)]" />
            <span className="absolute top-3 left-3 rounded-full bg-white/85 px-2.5 py-1 text-xs text-rey-950 backdrop-blur">
              {alumno?.intereses[0]}
            </span>
            <span className="absolute inset-x-3 bottom-3 text-white [text-shadow:0_1px_2px_rgb(0_0_0/0.55)]">
              <span className="block text-[0.8125rem] text-white/90">{alumno?.nombre}</span>
              <span className="mt-0.5 flex items-start gap-1.5 text-[0.9375rem] leading-snug font-medium">
                <Icono nombre="flag" tamano={18} className="mt-0.5" />
                {r.mision.titulo}
              </span>
              {obra && <span className="mt-1.5 block text-[0.6875rem] text-white/80">{obra.obra}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
