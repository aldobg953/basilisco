// Vista de la familia de un alumno: /papas/mateo, /papas/sofia…
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ALUMNOS } from "@/lib/grupo";
import { PanelPapas } from "./PanelPapas";
import "../movimiento.css";

type Props = { params: Promise<{ alumno: string }> };

export function generateStaticParams() {
  return ALUMNOS.map((a) => ({ alumno: a.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { alumno } = await params;
  const a = ALUMNOS.find((x) => x.id === alumno);
  return { title: a ? `Familia de ${a.nombre} · Sinapsis` : "Sinapsis" };
}

async function Vista({ params }: { params: Promise<{ alumno: string }> }) {
  const { alumno } = await params;
  const a = ALUMNOS.find((x) => x.id === alumno);
  if (!a) notFound();
  return <PanelPapas alumno={a} />;
}

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<div className="vista-alumno mv-escena mv-trama" />}>
      <Vista params={params} />
    </Suspense>
  );
}
