// Índice para el demo: las 5 familias del grupo.
import type { Metadata } from "next";
import Link from "next/link";
import { ALUMNOS, ESCUELA, GRUPO } from "@/lib/grupo";
import { CrestaSierra, Logo } from "./_piezas/Marca";
import "./movimiento.css";
import { Icono } from "@/components/ui";

export const metadata: Metadata = { title: "Familias · Sinapsis" };

const INICIAL_COLOR = ["#2340c8", "#0b6b5c", "#1c33a3", "#3c4555", "#172661"];

export default function Familias() {
  return (
    <div className="vista-alumno mv-escena">
      <div className="mv-telefono">
        <header className="mv-trama-clara relative bg-[#2340c8] px-5 pb-12 pt-5 text-[#fbf8f1]">
          <div className="flex items-center justify-between">
            <Link href="/" className="mv-enlace rounded-full text-[22px]" aria-label="Sinapsis, ir al panel de la maestra">
              <Logo claro />
            </Link>
            <span className="rounded-full border border-[#fbf8f1]/40 px-3 py-1 text-xs font-semibold">{GRUPO}</span>
          </div>
          <h1 className="mv-titular mt-8 text-[38px]">Familias del {GRUPO}</h1>
          <p className="mt-2 text-[14px] text-[#dde3fb]">{ESCUELA}</p>
          <CrestaSierra className="absolute inset-x-0 -bottom-px h-10" />
        </header>
        <main className="px-4 pb-10">
          <p className="mt-2 px-1 text-[14px] text-[#4d586b]">
            Cada familia recibe su propio enlace por WhatsApp. Para el demo, aquí están las cinco.
          </p>
          <ul className="mt-4 grid gap-2">
            {ALUMNOS.map((a, i) => (
              <li key={a.id}>
                <Link href={`/papas/${a.id}`} className="mv-tarjeta mv-enlace flex items-center gap-4 p-4 transition-colors hover:bg-white">
                  <span
                    className="grid size-11 shrink-0 place-items-center rounded-full text-[17px] font-semibold text-[#fbf8f1]"
                    style={{ background: INICIAL_COLOR[i % INICIAL_COLOR.length] }}
                    aria-hidden
                  >
                    {a.nombre[0]}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[17px] font-medium">Familia de {a.nombre}</span>
                    <span className="block truncate text-[13px] text-[#4d586b]">Le gusta: {a.intereses.join(" y ")}</span>
                  </span>
                  <Icono nombre="chevron_right" className="text-[#2340c8]" tamano={22} />
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/rutina" className="mv-enlace mt-6 inline-block rounded px-1 text-[14px] text-[#2340c8] hover:underline">
            Ver la visión universitaria: Tu rutina de hoy
          </Link>
        </main>
      </div>
    </div>
  );
}
