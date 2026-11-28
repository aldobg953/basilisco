"use client";
// "Hoy": lo primero que ve la maestra. Tres cosas que hacer, con quién y un solo botón cada una.
// Reemplaza en el panel a "Para mañana": la misma información, menos texto y con jerarquía.
import Image from "next/image";
import Link from "next/link";
import { Icono } from "@/components/ui/Icono";
import type { Metricas } from "@/lib/almacen";
import { ALUMNOS } from "@/lib/grupo";
import type { Alumno, SesionClase } from "@/lib/tipos";
import { Avatares } from "./Avatar";

const tarjeta =
  "flex flex-col rounded-2xl bg-white p-5 ring-1 ring-black/[0.06] shadow-[0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_-16px_rgb(0_0_0/0.10)]";

function lista(nombres: string[]) {
  if (nombres.length <= 1) return nombres.join("");
  return `${nombres.slice(0, -1).join(", ")} y ${nombres.at(-1)}`;
}

export function Hoy({
  dudas,
  metricas,
  grupo = ALUMNOS,
  base = "/alumno",
}: {
  dudas: SesionClase["dudasGrupo"];
  metricas: Metricas[];
  grupo?: Alumno[];
  base?: string;
}) {
  const alumno = (id: string) => ({ id, nombre: grupo.find((a) => a.id === id)?.nombre ?? id });
  const mirar = metricas
    .filter((m) => m.cuadrante === "rezago-oculto" || m.cuadrante === "parece-que-entiende")
    .sort((a, b) => (a.cuadrante === b.cuadrante ? 0 : a.cuadrante === "rezago-oculto" ? -1 : 1))
    .map((m) => alumno(m.alumnoId));
  const retar = metricas.filter((m) => m.cuadrante === "domina").map((m) => alumno(m.alumnoId));
  const animar = metricas.filter((m) => m.cuadrante === "callado-bien").map((m) => alumno(m.alumnoId));
  const duda = dudas[0];

  return (
    <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr_1fr]">
      {/* 1 · Lo urgente: la tarjeta con más peso visual */}
      <div className="relative flex min-h-64 flex-col justify-end overflow-hidden rounded-2xl p-6 text-white">
        <Image src="/cuadrantes/rezago-oculto.jpg" alt="" fill sizes="(min-width: 1024px) 40vw, 100vw" quality={85} fetchPriority="high" loading="eager" className="absolute inset-0 h-full w-full object-cover" />
        <span className="absolute inset-0 bg-[linear-gradient(to_top,rgb(20_10_4/0.92)_0%,rgb(20_10_4/0.65)_45%,rgb(20_10_4/0.15)_100%)]" />
        <div className="relative">
          <p className="flex items-center gap-1.5 text-[0.8125rem] text-white/80">
            <Icono nombre="visibility" tamano={16} /> Mira a
          </p>
          {mirar.length ? (
            <>
              <div className="mt-3">
                <Avatares alumnos={mirar} tamano={36} />
              </div>
              <p className="mt-3 text-[1.5rem] leading-tight font-medium tracking-[-0.02em]">{lista(mirar.map((a) => a.nombre))}</p>
              <p className="mt-1 text-chico text-white/80">Que te expliquen cómo lo resolvieron.</p>
              <Link
                href={`${base}/${mirar[0].id}`}
                className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-4 text-chico font-medium text-rey-950 transition-colors hover:bg-white/90"
              >
                Ver a {mirar[0].nombre} <Icono nombre="arrow_forward" tamano={16} />
              </Link>
            </>
          ) : (
            <p className="mt-2 text-[1.25rem] font-medium">Nadie con alerta esta semana.</p>
          )}
        </div>
      </div>

      {/* 2 · Qué explicar */}
      <div className={tarjeta}>
        <p className="flex items-center gap-1.5 text-[0.8125rem] text-granito-500">
          <Icono nombre="co_present" tamano={16} /> Explica mañana
        </p>
        {duda ? (
          <>
            <p className="mt-4 text-[1.25rem] leading-snug font-medium tracking-[-0.015em] text-rey-950">“{duda.texto}”</p>
            <p className="mt-2 text-chico text-granito-500">{duda.tema}</p>
          </>
        ) : (
          <p className="mt-4 text-chico text-granito-500">Sin dudas registradas.</p>
        )}
        <a href="#planeacion" className="mt-auto inline-flex items-center gap-1 pt-5 text-chico font-medium text-rey-600 hover:underline">
          Ver la planeación <Icono nombre="arrow_forward" tamano={16} />
        </a>
      </div>

      {/* 3 · A quién retar y a quién darle la palabra */}
      <div className={tarjeta}>
        <p className="flex items-center gap-1.5 text-[0.8125rem] text-granito-500">
          <Icono nombre="flag" tamano={16} /> Reta y anima
        </p>
        <div className="mt-4 space-y-4">
          {retar.length > 0 && (
            <div className="flex items-center gap-3">
              <Avatares alumnos={retar} tamano={32} />
              <div className="min-w-0">
                <p className="font-medium text-rey-950">{lista(retar.map((a) => a.nombre))}</p>
                <p className="text-[0.8125rem] text-granito-500">Un nivel más</p>
              </div>
            </div>
          )}
          {animar.length > 0 && (
            <div className="flex items-center gap-3">
              <Avatares alumnos={animar} tamano={32} />
              <div className="min-w-0">
                <p className="font-medium text-rey-950">{lista(animar.map((a) => a.nombre))}</p>
                <p className="text-[0.8125rem] text-granito-500">Dale la palabra</p>
              </div>
            </div>
          )}
          {!retar.length && !animar.length && <p className="text-chico text-granito-500">Nadie por ahora.</p>}
        </div>
      </div>
    </div>
  );
}
