// Entrada del composer de primaria: la familia elige al niño o la niña (Duolingo ABC "¿Quién aprende?").
// En la vida real cada familia recibe su propio enlace de la maestra; en el demo, aquí están los cinco.
// Sin candado ni PIN: el enlace de la maestra es la llave (docs/diseno/composer-mobbin-primaria.md).
import type { Metadata } from "next";
import Link from "next/link";
import { ALUMNOS, ESCUELA, GRUPO } from "@/lib/grupo";
import { CrestaSierra, Logo } from "@/app/papas/_piezas/Marca";
import "@/app/papas/movimiento.css";

export const metadata: Metadata = { title: "¿Quién va a entrenar? · Sinapsis" };

const INICIAL_COLOR = ["#2340c8", "#0b6b5c", "#1c33a3", "#3c4555", "#172661"];

export default function ElegirAlumno() {
  return (
    <div className="vista-alumno mv-escena">
      <div className="mv-telefono">
        <header className="mv-trama-clara relative bg-[#2340c8] px-5 pt-5 pb-12 text-[#fbf8f1]">
          <div className="flex items-center justify-between">
            <Logo claro className="text-[22px]" />
            <span className="rounded-full border border-[#fbf8f1]/40 px-3 py-1 text-xs font-semibold">{GRUPO}</span>
          </div>
          <h1 className="mv-titular mt-8 text-[38px]">¿Quién va a entrenar hoy?</h1>
          <p className="mt-2 text-[14px] text-[#dde3fb]">{ESCUELA}</p>
          <CrestaSierra className="absolute inset-x-0 -bottom-px h-10" />
        </header>
        <main className="px-4 pb-10">
          <p className="mt-2 px-1 text-[14px] leading-relaxed text-[#4d586b]">
            Para la persona adulta: en la vida real, la maestra le manda a cada familia su propio enlace. En el demo, elija aquí al niño o la niña.
          </p>
          <ul className="mt-5 grid grid-cols-2 gap-3">
            {ALUMNOS.map((a, i) => (
              <li key={a.id} className={i === ALUMNOS.length - 1 && ALUMNOS.length % 2 === 1 ? "col-span-2" : ""}>
                <Link
                  href={`/composer/primaria/${a.id}`}
                  className="mv-tarjeta mv-enlace flex min-h-[148px] flex-col items-center justify-center gap-3 p-4 text-center transition-colors hover:bg-white"
                >
                  <span
                    className="grid size-[72px] place-items-center rounded-full text-[30px] font-light text-[#fbf8f1] ring-4 ring-[#fbf8f1] shadow-[0_0_0_5px_#dccca9]"
                    style={{ background: INICIAL_COLOR[i % INICIAL_COLOR.length] }}
                    aria-hidden
                  >
                    {a.nombre[0]}
                  </span>
                  <span className="text-[18px] font-medium">{a.nombre}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-6 px-1 text-[13px] leading-relaxed text-[#4d586b]">Unos minutos en el celular y de vuelta al papel.</p>
        </main>
      </div>
    </div>
  );
}
