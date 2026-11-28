// Semáforo de carreras para la institución. Datos fijos de app/universidad/_lib/semaforo.ts (copiados de docs/).
import Link from "next/link";
import { CLASE_PUNTO, FILAS_SEMAFORO, ORDEN_COLOR, ROTULO_COLOR, type ColorSemaforo } from "../_lib/semaforo";

const ETIQUETA: Record<ColorSemaforo, string> = {
  verde: "Verde",
  amarillo: "Amarillo",
  rojo: "Rojo",
  gris: "Gris",
};

export default function SemaforoCarreras() {
  return (
    <div className="space-y-8">
      <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm font-medium text-amber-800">
        Prototipo de metodología, no dato oficial.
      </p>

      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">Universidad · Chihuahua · Pilar 2</p>
          <h1 className="text-3xl font-bold">Semáforo de carreras (vista de la institución)</h1>
        </div>
        <Link href="/universidad" className="text-sm font-medium text-violet-700 hover:underline">
          ← Volver a Universidad
        </Link>
      </section>

      <p className="rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-600">
        Solo se pintan filas de Chihuahua con confianza alta o media que no dependen del supuesto de stock; el resto va en gris: sin
        señal clara. Es una guía para conversar, no una prescripción, y no es un ranking: el orden es fijo (por color y luego alfabético
        por campo).
      </p>

      <section className="flex flex-wrap gap-4 rounded-xl border border-slate-200 bg-white p-4 text-sm">
        {ORDEN_COLOR.map((c) => (
          <div key={c} className="flex items-center gap-2">
            <span className={`inline-block h-3 w-3 rounded-full ${CLASE_PUNTO[c]}`} aria-hidden="true" />
            <span>
              <b>{ETIQUETA[c]}:</b> {ROTULO_COLOR[c]}
            </span>
          </div>
        ))}
      </section>

      {ORDEN_COLOR.map((c) => {
        const filas = FILAS_SEMAFORO.filter((f) => f.color === c).sort((a, b) => a.campo.localeCompare(b.campo, "es"));
        return (
          <section key={c} className="space-y-3">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <span className={`inline-block h-3 w-3 rounded-full ${CLASE_PUNTO[c]}`} aria-hidden="true" />
              {ETIQUETA[c]} · {ROTULO_COLOR[c]}
            </h2>
            <ul className="grid gap-3 md:grid-cols-2">
              {filas.map((f) => (
                <li key={f.campo} className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
                  <p className="font-semibold">{f.campo}</p>
                  <p className="mt-1 text-slate-600">{f.porque}</p>
                  <p className="mt-2 text-xs text-slate-500">Fuente: {f.fuente}</p>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
