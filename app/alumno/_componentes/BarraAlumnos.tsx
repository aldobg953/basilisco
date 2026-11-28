"use client";
// Barra con los 5 alumnos en orden alfabético. Sin puntajes ni cuadrante. En móvil se despliega con un botón.
import Link from "next/link";
import { useState } from "react";
import { ALUMNOS } from "@/lib/grupo";

export default function BarraAlumnos({ actualId }: { actualId: string }) {
  const [abierto, setAbierto] = useState(false);
  const lista = [...ALUMNOS].sort((a, b) => a.nombre.localeCompare(b.nombre, "es-MX"));

  return (
    <nav aria-label="Alumnos del grupo" className="md:w-44 md:shrink-0">
      <button
        type="button"
        onClick={() => setAbierto((o) => !o)}
        aria-expanded={abierto}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-left text-sm text-slate-600 md:hidden"
      >
        {abierto ? "Ocultar alumnos" : "Ver alumnos del grupo"}
      </button>
      <ul className={`${abierto ? "mt-2 block" : "hidden"} space-y-1 md:mt-0 md:block`}>
        {lista.map((a) => {
          const actual = a.id === actualId;
          return (
            <li key={a.id}>
              <Link
                href={`/alumno/${a.id}`}
                aria-current={actual ? "page" : undefined}
                className={`block rounded-lg px-3 py-2 text-sm ${
                  actual ? "bg-slate-900 font-semibold text-white" : "text-slate-700 hover:bg-white"
                }`}
              >
                {a.nombre}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
