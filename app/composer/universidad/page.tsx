// Entrada al composer universitario: el alumno elige quién es (inicio de sesión simulado, datos ficticios).
// Orden fijo del grupo, sin métricas: aquí nadie se compara con nadie.
import type { Metadata } from "next";
import Link from "next/link";
import { Icono } from "@/components/ui";
import { GRUPO_UNI } from "@/lib/grupo";
import { CurvasNivel } from "@/app/papas/_piezas/Marca";
import { nombreCorto } from "@/lib/composer";
import "@/app/papas/movimiento.css";

export const metadata: Metadata = { title: "Entra a tu composer · Sinapsis" };

export default function EntradaComposerUniversidad() {
  return (
    <div className="vista-alumno -mx-6 -my-8 overflow-x-clip min-h-[calc(100dvh-3rem)] bg-[#f7f7f8] px-6 pt-6 pb-14 md:-mx-10 md:min-h-screen md:px-10">
      <div className="mx-auto max-w-[1100px]">
        <span className="mv-chip mv-chip--neutro">Datos de ejemplo</span>

        <header className="relative mt-4 overflow-hidden rounded-[4px] bg-[#172661] px-6 pt-10 pb-24 text-[#ffffff] sm:px-10">
          <div className="mv-trama-clara pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_70%_80%_at_85%_10%,#000_10%,transparent_70%)]" aria-hidden />
          <h1 className="mv-titular relative max-w-[16ch] text-[44px] sm:text-[60px]">¿Quién entra hoy a {nombreCorto(GRUPO_UNI.materia)}?</h1>
          <p className="relative mt-4 max-w-[52ch] text-[17px] leading-relaxed text-[#dde3fb]">
            Elige tu nombre. Adentro platicas con Sinapsis, ves tu materia, tus tareas y tus calificaciones, y haces una práctica rápida con tus propios errores.
          </p>
          <CurvasNivel color="#8e9fec" className="pointer-events-none absolute inset-x-0 bottom-0 h-20 opacity-60" />
        </header>

        <section className="mt-8" aria-labelledby="t-grupo">
          <h2 id="t-grupo" className="mv-etiqueta">
            Grupo {GRUPO_UNI.grupo}, {GRUPO_UNI.institucion}
          </h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {GRUPO_UNI.alumnos.map((a) => (
              <li key={a.id}>
                <Link
                  href={`/composer/universidad/${a.id}`}
                  className="mv-tarjeta mv-enlace group flex h-full items-center gap-3 p-4 transition-shadow hover:shadow-[0_0_0_2px_#2340c8]"
                >
                  <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-[#eef1fd] text-[15px] font-semibold text-[#2340c8]">
                    {a.nombre.charAt(0)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[16px] font-medium tracking-[-0.01em]">{a.nombre}</span>
                    <span className="block truncate text-[13px] text-[#4d586b]">{a.carrera.replace("Ingeniería", "Ing.")}</span>
                  </span>
                  <Icono nombre="chevron_right" className="text-[#aeb7c5] transition-colors group-hover:text-[#2340c8]" />
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-5 max-w-[70ch] text-[13px] leading-relaxed text-[#4d586b]">
            Es un inicio de sesión simulado: no hay contraseña y los alumnos son ficticios. Lo que practiques se guarda solo en este navegador. Tus
            calificaciones las pone tu profe; Sinapsis no califica ni te compara con nadie.
          </p>
        </section>
      </div>
    </div>
  );
}
