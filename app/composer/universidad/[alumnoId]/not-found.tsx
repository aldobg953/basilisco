import Link from "next/link";
import { EstadoVacio } from "@/components/ui";

export default function AlumnoNoEncontrado() {
  return (
    <div className="mx-auto max-w-[560px] py-16">
      <EstadoVacio
        titulo="No encuentro a ese alumno en el grupo."
        descripcion="Puede que el enlace venga cortado. Elige tu nombre en la lista y entras directo."
        accion={
          <Link href="/composer/universidad" className="mv-boton boton-plastico inline-flex h-10 items-center rounded-full px-5 text-[15px] font-semibold">
            Elegir mi nombre
          </Link>
        }
      />
    </div>
  );
}
