// Semáforo de carreras para la institución. Datos fijos de app/universidad/_lib/semaforo.ts (copiados de docs/).
// Estado con punto pequeño + glifo + texto, en filas limpias; sin cajas de color. No es un ranking: orden fijo por color y alfabético.
import Link from "next/link";
import { Icono } from "@/components/ui";
import { FILAS_SEMAFORO, ORDEN_COLOR, ROTULO_COLOR, type ColorSemaforo, type FilaSemaforo } from "../_lib/semaforo";

const ESTADO: Record<ColorSemaforo, { etiqueta: string; punto: string; glifo: string }> = {
  verde: { etiqueta: "Verde", punto: "bg-lago-500", glifo: "north_east" },
  amarillo: { etiqueta: "Amarillo", punto: "bg-ambar-400", glifo: "east" },
  rojo: { etiqueta: "Rojo", punto: "bg-rose-500", glifo: "south_east" },
  gris: { etiqueta: "Gris", punto: "bg-granito-300", glifo: "remove" },
};

const numero = (n: number) => new Intl.NumberFormat("es-MX").format(n);

function Estado({ color }: { color: ColorSemaforo }) {
  const e = ESTADO[color];
  return (
    <span className="inline-flex items-center gap-2 text-[0.8125rem] text-granito-700">
      <span aria-hidden="true" className={`inline-block size-2 shrink-0 rounded-full ${e.punto}`} />
      <Icono nombre={e.glifo} tamano={16} className="text-granito-500" />
      {e.etiqueta}
    </span>
  );
}

function Fila({ f }: { f: FilaSemaforo }) {
  const conDatos = f.indice !== undefined;
  return (
    <li className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[minmax(0,1fr)_6rem_6rem_6rem_9rem] sm:items-baseline">
      <div className="min-w-0">
        <p className="text-[0.9375rem] font-medium text-rey-950">{f.campo}</p>
        {!conDatos && <p className="mt-0.5 text-[0.8125rem] text-granito-600">{f.porque}</p>}
      </div>
      <Estado color={f.color} />
      <p className="tabular text-sm text-granito-700 sm:text-right">
        {conDatos ? <span title="Índice de brecha (estimación nuestra)">{f.indice!.toFixed(3)}</span> : "—"}
      </p>
      <p className="tabular text-sm text-granito-700 sm:text-right">{f.matricula ? numero(f.matricula) : "—"}</p>
      <p className="text-sm text-granito-600 sm:text-right">{f.confianza ? `Confianza ${f.confianza}` : ""}</p>
    </li>
  );
}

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
          <p className="text-sm text-white/80">Vista de la institución, Chihuahua</p>
          <h1 className="text-[2.5rem] leading-[1.05] font-light tracking-[-0.035em] sm:text-[3rem]">Semáforo de carreras</h1>
          <p className="max-w-[62ch] text-sm text-white/85">
            Prototipo de metodología, no dato oficial. Es una guía para conversar, no una prescripción ni un ranking.
          </p>
          <p className="mt-2 text-[0.6875rem] text-white/60">Valle de México, José María Velasco, 1888</p>
        </div>
      </header>

      <section className="space-y-4">
        <p className="max-w-[72ch] text-[0.9375rem] text-granito-600">
          Solo se pintan campos de Chihuahua con confianza alta o media que no dependen del supuesto de stock; el resto va en gris,
          sin señal clara. El orden es fijo: por color y luego alfabético por campo.
        </p>
        <ul className="flex flex-wrap gap-x-8 gap-y-3 border-y border-hueso-300 py-4">
          {ORDEN_COLOR.map((c) => (
            <li key={c} className="flex items-center gap-3">
              <Estado color={c} />
              <span className="text-[0.8125rem] text-granito-600">{ROTULO_COLOR[c]}</span>
            </li>
          ))}
        </ul>
      </section>

      {ORDEN_COLOR.map((c) => {
        const filas = FILAS_SEMAFORO.filter((f) => f.color === c).sort((a, b) => a.campo.localeCompare(b.campo, "es"));
        if (filas.length === 0) return null;
        return (
          <section key={c} className="space-y-2">
            <h2 className="flex flex-wrap items-baseline gap-x-3 text-[1.375rem] font-light tracking-[-0.02em] text-rey-950">
              {ESTADO[c].etiqueta}
              <span className="text-sm font-normal tracking-normal text-granito-600">{ROTULO_COLOR[c]}</span>
            </h2>
            <div className="hidden grid-cols-[minmax(0,1fr)_6rem_6rem_6rem_9rem] gap-x-6 border-b border-hueso-300 pb-2 text-xs text-granito-500 sm:grid">
              <span>Campo</span>
              <span>Señal</span>
              <span className="text-right">Índice de brecha</span>
              <span className="text-right">Matrícula</span>
              <span className="text-right">Fiabilidad</span>
            </div>
            <ul className="divide-y divide-hueso-300 border-b border-hueso-300">
              {filas.map((f) => (
                <Fila key={f.campo} f={f} />
              ))}
            </ul>
          </section>
        );
      })}

      <p className="text-xs text-granito-500">Fuente: {fuentes.join("; ")}. Matrícula ANUIES 2025-26.</p>
    </div>
  );
}
