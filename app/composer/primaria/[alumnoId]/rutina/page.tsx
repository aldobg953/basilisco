// Rutina de hoy del niño: /composer/primaria/mateo/rutina. Un ejercicio por pantalla, hecho en papel.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ALUMNOS } from "@/lib/grupo";
import { RutinaFlujo } from "../../_componentes/RutinaFlujo";
import "@/app/papas/movimiento.css";

type Props = { params: Promise<{ alumnoId: string }> };

export function generateStaticParams() {
  return ALUMNOS.map((a) => ({ alumnoId: a.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { alumnoId } = await params;
  const a = ALUMNOS.find((x) => x.id === alumnoId);
  return { title: a ? `Rutina de ${a.nombre} · Sinapsis` : "Sinapsis" };
}

async function Vista({ params }: Props) {
  const { alumnoId } = await params;
  const a = ALUMNOS.find((x) => x.id === alumnoId);
  if (!a) notFound();
  return <RutinaFlujo alumno={a} />;
}

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<div className="vista-alumno mv-escena" />}>
      <Vista params={params} />
    </Suspense>
  );
}
