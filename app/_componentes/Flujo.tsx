"use client";
// El ciclo de la semana como una sola franja: cinco pasos, su estado y la siguiente acción.
// La maestra ve de un vistazo dónde va y qué sigue; el paso siguiente es el único con botón azul.
import Link from "next/link";
import { Icono } from "@/components/ui/Icono";
import { Simbolo } from "@/components/ui/Logo";

export type Paso = {
  id: string;
  titulo: string;
  icono: string;
  dato: string;
  detalle?: string;
  hecho: boolean;
  accion: string;
  href?: string;
  onClick?: () => void;
};

export function Flujo({ pasos, activo }: { pasos: Paso[]; activo?: string }) {
  const siguiente = pasos.find((p) => !p.hecho)?.id ?? pasos.at(-1)?.id;
  return (
    <ol className="grid overflow-hidden rounded-2xl bg-white ring-1 ring-black/[0.06] shadow-[0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-20px_rgb(0_0_0/0.14)] sm:grid-cols-2 lg:grid-cols-5">
      {pasos.map((p, i) => {
        const esSiguiente = p.id === siguiente;
        const esActivo = p.id === activo;
        const clasesBoton = esSiguiente
          ? "boton-plastico h-9 px-4"
          : "h-9 px-3.5 bg-white text-rey-950 ring-1 ring-inset ring-hueso-300 hover:bg-hueso-50";
        const contenidoBoton = (
          <>
            {p.accion}
            <Icono nombre="arrow_forward" tamano={16} />
          </>
        );
        return (
          <li
            key={p.id}
            className={`relative flex flex-col gap-3 border-hueso-300 p-5 not-last:border-b lg:not-last:border-r lg:not-last:border-b-0 ${
              esActivo ? "bg-hueso-50" : ""
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`grid size-8 shrink-0 place-items-center rounded-full text-[0.8125rem] font-semibold tabular-nums ${
                  p.hecho
                    ? "bg-rey-600 text-white"
                    : esSiguiente
                      ? "bg-white text-rey-600 ring-2 ring-rey-600"
                      : "bg-hueso-200 text-granito-500"
                }`}
              >
                {p.hecho ? <Icono nombre="check" tamano={18} /> : i + 1}
              </span>
              <span className="flex items-center gap-1.5 text-[0.9375rem] font-medium text-rey-950">
                <Icono nombre={p.icono} tamano={18} className="text-granito-400" />
                {p.titulo}
              </span>
            </div>
            <div className="min-h-12">
              <p className="text-[1.375rem] leading-tight font-medium tracking-[-0.02em] text-rey-950 tabular-nums">{p.dato}</p>
              {p.detalle && <p className="mt-0.5 text-[0.8125rem] text-granito-500">{p.detalle}</p>}
            </div>
            <div className="mt-auto">
              {p.href ? (
                <Link
                  href={p.href}
                  className={`inline-flex items-center gap-1.5 rounded-full text-chico font-medium transition-colors ${clasesBoton}`}
                >
                  {contenidoBoton}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={p.onClick}
                  className={`inline-flex items-center gap-1.5 rounded-full text-chico font-medium transition-colors ${clasesBoton}`}
                >
                  {contenidoBoton}
                </button>
              )}
            </div>
            {esSiguiente && (
              <span className="absolute top-3 right-3 rounded-full bg-rey-50 px-2 py-0.5 text-[0.6875rem] font-medium text-rey-700">
                Sigue
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** Vista previa de cómo le llega la misión a la familia (WhatsApp), al lado de la tarjeta editable. */
export function VistaFamilia({
  nombre,
  titulo,
  instrucciones,
  minutos,
  maestra,
  href,
}: {
  nombre: string;
  titulo: string;
  instrucciones: string;
  minutos: number;
  maestra: string;
  href: string;
}) {
  return (
    <div className="rounded-[2rem] bg-[#e9e4dc] p-3 ring-1 ring-black/[0.06]">
      <div className="flex items-center gap-2 rounded-t-[1.5rem] bg-white/70 px-4 py-2.5">
        <span className="grid size-8 place-items-center rounded-full bg-rey-600 text-white"><Simbolo className="size-5" /></span>
        <div className="leading-tight">
          <p className="text-chico font-medium text-rey-950">{maestra}</p>
          <p className="text-[0.6875rem] text-granito-500">Familia de {nombre}</p>
        </div>
      </div>
      <div className="space-y-2 px-2 py-4">
        <div className="max-w-[92%] rounded-2xl rounded-tl-md bg-white px-3.5 py-2.5 text-[0.875rem] leading-snug text-rey-950 shadow-[0_1px_1px_rgb(0_0_0/0.06)]">
          <p>
            Hola. Esta semana {nombre} tiene una misión en casa de unos {minutos} minutos:
          </p>
          <p className="mt-1.5 font-medium">{titulo}</p>
          <p className="mt-1 line-clamp-3 text-granito-600">{instrucciones}</p>
          <Link href={href} className="mt-2 flex items-center gap-1 text-[0.8125rem] font-medium text-rey-600">
            <Icono nombre="open_in_new" tamano={15} /> Ver la misión
          </Link>
        </div>
        <p className="pl-1 text-[0.6875rem] text-granito-500">Así le llega a la familia</p>
      </div>
    </div>
  );
}
