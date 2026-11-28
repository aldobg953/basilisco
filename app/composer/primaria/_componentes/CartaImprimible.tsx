// Carta para la familia, solo para imprimir desde "Mi misión". Mismo contenido que la "Hoja para la familia" de /fichas
// (textos compartidos en app/_lib/practica.ts), pero de un solo alumno. En pantalla no se ve.
import type { Alumno, Analisis } from "@/lib/tipos";
import { ESCUELA, GRUPO, MAESTRA } from "@/lib/grupo";
import { FAMILIA_NO, FAMILIA_SI, introCarta, MINUTOS_MISION } from "@/app/_lib/practica";

function Lista({ titulo, items }: { titulo: string; items: string[] }) {
  return (
    <div className="space-y-2">
      <p className="font-semibold">{titulo}</p>
      <ul className="list-disc space-y-1 pl-6">
        {items.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  );
}

export function CartaImprimible({ alumno, reporte, fecha }: { alumno: Alumno; reporte: Analisis["reportes"][number] | null; fecha: string }) {
  return (
    <section className="hidden flex-col gap-4 p-2 text-black print:flex" aria-hidden="true">
      <header className="flex items-baseline justify-between border-b-2 border-black pb-2">
        <div>
          <p className="text-xs">
            {ESCUELA}, grupo {GRUPO}
          </p>
          <h1 className="text-2xl font-bold">Carta para la familia de {alumno.nombre}</h1>
        </div>
        <p className="text-right text-xs">{fecha}</p>
      </header>
      <p>Estimada familia:</p>
      <p>{introCarta(alumno)}</p>
      <div className="space-y-2">
        <h2 className="font-semibold">La misión de {alumno.nombre}</h2>
        {reporte ? (
          <>
            <p className="font-semibold">{reporte.mision.titulo}</p>
            <p>{reporte.mision.instrucciones}</p>
            <p>Evidencia en papel: {reporte.mision.evidencia}</p>
          </>
        ) : (
          <p>La maestra les avisará la misión de esta semana.</p>
        )}
        <p>Toma unos {MINUTOS_MISION} minutos.</p>
      </div>
      <Lista titulo="Lo que sí pueden hacer" items={FAMILIA_SI} />
      <Lista titulo="Lo que no hace falta (ni conviene) hacer" items={FAMILIA_NO} />
      <p>{alumno.nombre} trae la hoja a clase.</p>
      <div className="mt-6 space-y-3">
        <p>{MAESTRA}</p>
        <p>Firma: ____________________</p>
      </div>
    </section>
  );
}
