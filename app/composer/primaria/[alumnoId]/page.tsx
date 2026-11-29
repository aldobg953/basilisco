// Práctica guiada de un niño: el guion corre en el navegador, sin modelo ni red.
import { notFound } from "next/navigation";
import { ALUMNOS, GRUPO } from "@/lib/grupo";
import { REVISIONES_DEMO } from "@/lib/demo";
import { Guia } from "../_componentes/Guia";

const alumnoDe = (id: string) => ALUMNOS.find((a) => a.id === id);

export function generateStaticParams() {
  return ALUMNOS.map((a) => ({ alumnoId: a.id }));
}

// Ruta bloqueante: el niño se valida con params antes de pintar la práctica.
export const instant = false;

export default async function PracticaPrimaria({ params }: PageProps<"/composer/primaria/[alumnoId]">) {
  const { alumnoId } = await params;
  const a = alumnoDe(alumnoId);
  if (!a) notFound();

  // Tipo de error de la última hoja (datos ficticios del demo); el guion lo valida contra el banco.
  const ultima = REVISIONES_DEMO.filter((r) => r.alumnoId === a.id)
    .sort((x, y) => y.fecha.localeCompare(x.fecha))[0];
  const tipo = ultima?.errores[0]?.tipo ?? "Comparación";
  const grado = Number(GRUPO.match(/^\d+/)?.[0] ?? 3);

  return (
    <Guia
      alumno={{ id: a.id, nombre: a.nombre, intereses: a.intereses }}
      tipo={tipo}
      grado={grado}
    />
  );
}
