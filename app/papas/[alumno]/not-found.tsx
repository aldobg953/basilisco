import Link from "next/link";
import { ALUMNOS } from "@/lib/grupo";
import { CurvasNivel, Logo } from "../_piezas/Marca";
import "../movimiento.css";
import { Icono } from "@/components/ui";

export default function NoEncontrado() {
  return (
    <div className="vista-alumno mv-escena">
      <div className="mv-telefono px-6 py-8">
        <Logo className="text-[22px]" />
        <CurvasNivel className="mt-6 h-16" />
        <div className="mt-6 text-center">
          <Icono nombre="explore" tamano={36} className="text-[#2340c8]" />
          <p className="mv-etiqueta mt-4">Sendero equivocado</p>
          <h1 className="mv-titular mt-3 text-[36px]">No encontramos a ese alumno</h1>
          <p className="mt-3 text-[16px] leading-relaxed text-[#4d586b]">
            Puede que el enlace venga cortado. Pídale a la maestra el enlace de nuevo o elija aquí a su hijo o hija.
          </p>
        </div>
        <ul className="mt-8 grid gap-2">
          {ALUMNOS.map((a) => (
            <li key={a.id}>
              <Link href={`/papas/${a.id}`} className="mv-tarjeta mv-enlace flex items-center justify-between px-4 py-3 text-[16px] hover:bg-white">
                Familia de {a.nombre} <Icono nombre="chevron_right" className="text-[#2340c8]" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
