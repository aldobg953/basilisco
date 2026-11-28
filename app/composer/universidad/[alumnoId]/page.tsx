// Composer de un alumno universitario. El servidor valida que exista en el grupo; el resto vive en el cliente.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { alumnoComposer } from "@/lib/composer";
import { GRUPO_UNI } from "@/lib/grupo";
import { Composer } from "../_componentes/Composer";
import "@/app/papas/movimiento.css";

export function generateStaticParams() {
  return GRUPO_UNI.alumnos.map((a) => ({ alumnoId: a.id }));
}

export async function generateMetadata({ params }: PageProps<"/composer/universidad/[alumnoId]">): Promise<Metadata> {
  const { alumnoId } = await params;
  const a = alumnoComposer(alumnoId);
  return { title: a ? `${a.nombre} en ${GRUPO_UNI.materia} · Sinapsis` : "Composer · Sinapsis" };
}

export default async function ComposerAlumno({ params }: PageProps<"/composer/universidad/[alumnoId]">) {
  const { alumnoId } = await params;
  if (!alumnoComposer(alumnoId)) notFound();
  return <Composer alumnoId={alumnoId} />;
}
