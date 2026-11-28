"use client";
// Avatar del alumno: su obra (public/misiones/<id>.jpg) en círculo; si no hay obra, su inicial.
import Image from "next/image";
import { useState } from "react";

export function Avatar({ id, nombre, tamano = 28 }: { id: string; nombre: string; tamano?: number }) {
  const [falla, setFalla] = useState(false);
  return (
    <span
      className="relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-hueso-200 text-[0.75rem] font-semibold text-granito-600 ring-2 ring-white"
      style={{ width: tamano, height: tamano }}
      title={nombre}
    >
      {falla ? (
        nombre.slice(0, 1)
      ) : (
        <Image src={`/misiones/${id}.jpg`} alt="" width={tamano} height={tamano} quality={85} onError={() => setFalla(true)} className="h-full w-full object-cover" />
      )}
    </span>
  );
}

export function Avatares({ alumnos, tamano = 28 }: { alumnos: { id: string; nombre: string }[]; tamano?: number }) {
  return (
    <span className="flex -space-x-2">
      {alumnos.map((a) => (
        <Avatar key={a.id} id={a.id} nombre={a.nombre} tamano={tamano} />
      ))}
    </span>
  );
}
