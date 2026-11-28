import Link from "next/link";
import { Icono } from "@/components/ui";
import { CurvasNivel, Logo } from "@/app/papas/_piezas/Marca";
import "@/app/papas/movimiento.css";

export default function NoEncontrado() {
  return (
    <div className="vista-alumno mv-escena">
      <div className="mv-telefono px-6 py-8">
        <Logo className="text-[22px]" />
        <CurvasNivel className="mt-6 h-16" />
        <div className="mt-6 text-center">
          <Icono nombre="explore" tamano={36} className="text-[#2340c8]" />
          <h1 className="mv-titular mt-3 text-[34px]">No encontramos ese espacio</h1>
          <p className="mt-3 text-[16px] leading-relaxed text-[#4d586b]">
            Puede que el enlace venga cortado. Pídale a la maestra el enlace de nuevo o elija aquí al niño o la niña.
          </p>
        </div>
        <Link href="/composer/primaria" className="mv-boton mt-8 w-full">
          Elegir quién va a entrenar
        </Link>
      </div>
    </div>
  );
}
