"use client";
// Barra con los 5 alumnos en orden alfabético. Sin puntajes ni cuadrante. En móvil se despliega con un botón.
import Link from "next/link";
import { useState } from "react";
import { Icono } from "@/components/ui";
import { ALUMNOS } from "@/lib/grupo";

export default function BarraAlumnos({ actualId }: { actualId: string }) {
  const [abierto, setAbierto] = useState(false);
  const lista = [...ALUMNOS].sort((a, b) => a.nombre.localeCompare(b.nombre, "es-MX"));

  return (
    <nav aria-label="Alumnos del grupo" className="md:sticky md:top-6 md:w-52 md:shrink-0 md:self-start">
      <button
        type="button"
        onClick={() => setAbierto((o) => !o)}
        aria-expanded={abierto}
        className="flex w-full items-center justify-between rounded-full bg-hueso-50 px-4 py-2 text-left text-sm text-granito-600 md:hidden"
      >
        {abierto ? "Ocultar alumnos" : "Ver alumnos del grupo"}
        <Icono nombre={abierto ? "expand_less" : "expand_more"} />
      </button>
      <p className="mb-2 hidden px-3 text-[0.8125rem] text-granito-500 md:block">Alumnos</p>
      <ul className={`${abierto ? "mt-2 block" : "hidden"} space-y-0.5 md:mt-0 md:block`}>
        {lista.map((a) => {
          const actual = a.id === actualId;
          return (
            <li key={a.id}>
              <Link
                href={`/alumno/${a.id}`}
                aria-current={actual ? "page" : undefined}
                className={`flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition-colors duration-150 ${
                  actual ? "bg-hueso-200 font-medium text-rey-950" : "text-granito-600 hover:bg-hueso-50 hover:text-rey-950"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/misiones/${a.id}.jpg`} alt="" className="size-6 shrink-0 rounded-full object-cover" />
                {a.nombre}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
