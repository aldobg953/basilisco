// Composer universitario de un alumno: el marco (menús + conversaciones) vive aquí para que la conversación
// siga viva al pasar entre Inicio, Materias, Tareas, Calificaciones y Práctica.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GRUPO_UNI } from "@/lib/grupo";
import { Proveedor } from "../_componentes/Proveedor";

const alumnoDe = (id: string) => GRUPO_UNI.alumnos.find((a) => a.id === id);

export function generateStaticParams() {
  return GRUPO_UNI.alumnos.map((a) => ({ alumnoId: a.id }));
}

export async function generateMetadata({ params }: LayoutProps<"/composer/universidad/[alumnoId]">): Promise<Metadata> {
  const { alumnoId } = await params;
  const a = alumnoDe(alumnoId);
  return { title: a ? `${a.nombre} · Sinapsis` : "Sinapsis" };
}

export default async function LayoutComposer({ params, children }: LayoutProps<"/composer/universidad/[alumnoId]">) {
  const { alumnoId } = await params;
  const a = alumnoDe(alumnoId);
  if (!a) notFound();
  return (
    <Proveedor alumnoId={a.id} nombre={a.nombre} carrera={a.carrera}>
      {children}
    </Proveedor>
  );
}
