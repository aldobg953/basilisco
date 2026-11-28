"use client";
// "Mi misión": la tarea de la semana como tarjeta (GoHenry), en el bloque noche de la marca, con la obra de su interés
// en grabado azul. Pasos cortos, la pista escondida para que primero lo intente y la evidencia siempre en papel.
// Lo de la persona adulta va plegado y es el mismo contenido de la carta de /fichas.
import Link from "next/link";
import { Icono } from "@/components/ui";
import type { Alumno, Analisis } from "@/lib/tipos";
import type { MisionCumplida } from "@/app/_lib/misiones";
import { FAMILIA_NO, FAMILIA_SI, MINUTOS_MISION } from "@/app/_lib/practica";
import { CurvasNivel } from "@/app/papas/_piezas/Marca";
import { OBRA_MISION, partirMision } from "../_lib/mision";

type Reporte = Analisis["reportes"][number];

export function TarjetaMision({ alumno, reporte, cumplida }: { alumno: Alumno; reporte: Reporte | null; cumplida: MisionCumplida | null }) {
  if (!reporte) {
    return (
      <section id="mision" className="mv-tarjeta scroll-mt-4 border border-dashed border-[#dccca9] p-5" aria-labelledby="t-mision">
        <h2 id="t-mision" className="mv-etiqueta">
          Tu misión de la semana
        </h2>
        <p className="mt-3 text-[18px] font-light leading-snug tracking-[-0.02em]">Tu maestra todavía no arma tu misión.</p>
        <p className="mt-2 text-[15px] text-[#4d586b]">En cuanto la tenga, aparece aquí. Mientras, tu rutina de hoy te espera.</p>
        <Link href={`/composer/primaria/${alumno.id}/rutina`} className="mv-boton mv-boton--claro mt-4">
          Hacer mi rutina
        </Link>
      </section>
    );
  }

  const m = partirMision(reporte.mision.instrucciones);
  const obra = OBRA_MISION[alumno.id];
  const minutos = m.minutos ?? MINUTOS_MISION;

  return (
    <section
      id="mision"
      className="relative scroll-mt-4 overflow-hidden rounded-[4px] bg-[#172661] text-[#fbf8f1] shadow-[0_16px_32px_-12px_rgb(14_23_64/0.45)]"
      aria-labelledby="t-mision"
    >
      {obra && (
        <figure className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element -- obra local ya teñida en tres tonos de la marca */}
          <img src={obra.img} alt="" className="block aspect-[16/9] w-full object-cover" />
          <figcaption className="absolute right-2 bottom-2 rounded-full bg-[#0e1740]/75 px-2.5 py-1 text-[11px] text-[#dde3fb]">
            {obra.obra}, {obra.autor}
          </figcaption>
        </figure>
      )}

      <div className="relative p-5 pb-16">
        <div className="flex items-center justify-between gap-3">
          <h2 id="t-mision" className="mv-etiqueta !text-[#92e0cf]">
            Tu misión de la semana
          </h2>
          {cumplida ? (
            <span className="mv-chip mv-chip--ok">
              <Icono nombre="check" /> Entregada
            </span>
          ) : (
            <span className="mv-chip !bg-[#fbf8f1]/10 !text-[#fbf8f1]">
              <Icono nombre="schedule" /> Unos {minutos} minutos
            </span>
          )}
        </div>
        <h3 className="mt-3 text-[26px] font-light leading-tight tracking-[-0.03em]">{reporte.mision.titulo}</h3>
        {m.oficio && (
          <p className="mt-2 text-[15px] leading-snug text-[#bcc7f5]">
            <span className="text-[#fbf8f1]">Con quién: </span>
            {m.oficio}
          </p>
        )}

        <ol className="mt-5 grid gap-3">
          {m.pasos.map((p, i) => (
            <li key={p} className="flex gap-3 text-[16px] leading-relaxed text-[#eef1fd]">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#fbf8f1]/10 text-[13px] font-semibold tabular-nums text-[#fbf8f1]">{i + 1}</span>
              <span className="pt-0.5">{p}</span>
            </li>
          ))}
        </ol>

        {m.pista && (
          <details className="group mt-4 rounded-[4px] bg-[#fbf8f1]/[0.06] ring-1 ring-[#fbf8f1]/15">
            <summary className="mv-enlace flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 rounded-[4px] px-4 text-[15px] font-semibold text-[#92e0cf] [&::-webkit-details-marker]:hidden">
              ¿Te atoraste? Ver la pista
              <Icono nombre="expand_more" className="transition-transform group-open:rotate-180" />
            </summary>
            <p className="px-4 pb-4 text-[15px] leading-relaxed text-[#eef1fd]">{m.pista}</p>
          </details>
        )}
        {m.planB && (
          <p className="mt-3 text-[14px] leading-relaxed text-[#bcc7f5]">
            <span className="font-semibold text-[#fbf8f1]">Si no se puede: </span>
            {m.planB}
          </p>
        )}

        <div className="mt-5 rounded-[4px] bg-[#fbf8f1] p-4 text-[#0e1740]">
          <p className="flex items-center gap-1.5 text-[13px] font-semibold text-[#2340c8]">
            <Icono nombre="edit_note" /> En tu hoja
          </p>
          <p className="mt-1 text-[16px] leading-snug">{reporte.mision.evidencia}</p>
          <p className="mt-2 text-[13px] text-[#4d586b]">Lo que cuenta es tu hoja. Nada de fotos tuyas.</p>
        </div>

        {cumplida && <p className="mt-4 text-[15px] text-[#92e0cf]">Tu familia ya le mandó la foto de tu hoja a la maestra.</p>}

        <details className="group mt-4 rounded-[4px] bg-[#fbf8f1]/[0.06] ring-1 ring-[#fbf8f1]/15">
          <summary className="mv-enlace flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 rounded-[4px] px-4 text-[15px] font-semibold text-[#fbf8f1] [&::-webkit-details-marker]:hidden">
            Para la persona adulta
            <Icono nombre="expand_more" className="transition-transform group-open:rotate-180" />
          </summary>
          <div className="space-y-4 px-4 pb-4 text-[15px] leading-relaxed text-[#dde3fb]">
            <p>Acompañe unos {MINUTOS_MISION} minutos. Usted no califica: pregunta y escucha.</p>
            <div>
              <p className="font-semibold text-[#fbf8f1]">Lo que sí pueden hacer</p>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {FAMILIA_SI.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-semibold text-[#fbf8f1]">Lo que no hace falta (ni conviene) hacer</p>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {FAMILIA_NO.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
            <div className="grid gap-2 pt-1">
              <button type="button" className="mv-boton mv-boton--claro w-full" onClick={() => window.print()}>
                <Icono nombre="print" /> Imprimir la carta
              </button>
              {!cumplida && (
                <Link
                  href={`/papas/${alumno.id}`}
                  className="mv-boton w-full !bg-transparent !shadow-[0_0_0_1px_rgb(251_248_241/0.35)] hover:!bg-[#fbf8f1]/10"
                >
                  <Icono nombre="photo_camera" /> Mandar la foto de la hoja
                </Link>
              )}
            </div>
          </div>
        </details>
      </div>
      <CurvasNivel color="#8e9fec" className="pointer-events-none absolute inset-x-0 bottom-0 h-14 opacity-60" />
    </section>
  );
}
