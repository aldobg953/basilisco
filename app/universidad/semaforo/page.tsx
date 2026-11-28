// Semáforo de carreras para la institución. Datos fijos de app/universidad/_lib/semaforo.ts (copiados de docs/).
// Estado con punto pequeño + glifo + texto, en filas limpias; sin cajas de color. No es un ranking: orden fijo por color y alfabético.
import Link from "next/link";
import { Icono } from "@/components/ui";
import { FILAS_SEMAFORO } from "../_lib/semaforo";
import { Semaforo } from "./Semaforo";

export default function SemaforoCarreras() {
  const fuentes = [...new Set(FILAS_SEMAFORO.map((f) => f.fuente))];

  return (
    <div className="space-y-12">
      <Link href="/universidad" className="inline-flex items-center gap-1 text-sm text-granito-600 hover:text-rey-950">
        <Icono nombre="arrow_back" tamano={18} />
        Universidad
      </Link>

      <header className="relative -mt-6 overflow-hidden rounded-2xl bg-hueso-200">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/universidad/semaforo.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
        <span className="absolute inset-0 bg-[linear-gradient(to_top,rgb(6_10_30/0.88)_0%,rgb(6_10_30/0.55)_45%,rgb(6_10_30/0.1)_100%)]" />
        <div className="relative flex min-h-64 flex-col justify-end gap-2 p-6 text-white sm:p-8">
          <p className="text-sm text-white/80">Chihuahua</p>
          <h1 className="text-[2.5rem] leading-[1.05] font-light tracking-[-0.035em] sm:text-[3rem]">Semáforo de carreras</h1>
          <p className="mt-2 text-[0.6875rem] text-white/60">Valle de México, José María Velasco, 1888</p>
        </div>
      </header>

      <Semaforo />

      <p className="text-xs text-granito-500">Fuente: {fuentes.join("; ")}. Matrícula ANUIES 2025-26.</p>
    </div>
  );
}
