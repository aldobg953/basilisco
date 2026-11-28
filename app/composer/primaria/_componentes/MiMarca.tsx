// "Mi marca": su hoja más reciente contra su mejor marca anterior (M1 de app/_lib/progreso.ts) y sus errores que se van (M2).
// Solo contra sí mismo: sin calificaciones, sin ranking, sin nombres de otros niños, sin promedio del grupo.
// Regla de marca: los datos de un solo alumno no animan números; la barra se llena una vez.
import Link from "next/link";
import { Icono } from "@/components/ui";
import type { RevisionPapel, SesionClase } from "@/lib/tipos";
import { erroresQueSeVan, lineaDeTiempo, miMarca, SIN_COMPARAR, type EtiquetaMarca, type EstadoError } from "@/app/_lib/progreso";
import { errorEnPalabrasDePapa } from "@/app/_lib/papas";

const TITULO: Record<EtiquetaMarca, string> = {
  "nueva mejor marca": "Nueva mejor marca. Le ganaste a tu propia marca.",
  "a la par": "Vas a la par de tu mejor marca. Firme.",
  "semana pesada": "Semana pesada. Tu mejor marca sigue ahí y la vas a alcanzar.",
};

const ERROR: Record<EstadoError, { texto: string; chip: string; icono: string }> = {
  superado: { texto: "Ya lo dejaste atrás", chip: "mv-chip mv-chip--ok", icono: "check" },
  persistente: { texto: "Sigues entrenando", chip: "mv-chip", icono: "fitness_center" },
  nuevo: { texto: "Reto nuevo", chip: "mv-chip mv-chip--neutro", icono: "flag" },
};

const deDiez = (v: number) => Math.round(v * 10);

function Fila({ etiqueta, valor, tinta, i }: { etiqueta: string; valor: number; tinta: boolean; i: number }) {
  return (
    <div>
      <div className="flex items-baseline justify-between text-[14px]">
        <span className={tinta ? "font-medium" : "text-[#3c4555]"}>{etiqueta}</span>
        <span className="font-semibold tabular-nums">
          {deDiez(valor)} <span className="font-normal text-[#4d586b]">de 10</span>
        </span>
      </div>
      <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-[#ebdfc6] text-[#dccca9]">
        <div className="mv-achurado h-full w-full">
          <div className={`mv-fill h-full rounded-full ${tinta ? "bg-[#2340c8]" : "bg-[#8e9fec]"}`} style={{ "--p": valor, "--i": i } as React.CSSProperties} />
        </div>
      </div>
    </div>
  );
}

export function MiMarca({
  alumnoId,
  sesiones,
  revisiones,
  rutinasHechas,
  mejorRacha,
}: {
  alumnoId: string;
  sesiones: SesionClase[];
  revisiones: RevisionPapel[];
  rutinasHechas: number;
  mejorRacha: number;
}) {
  const marca = miMarca(lineaDeTiempo(alumnoId, sesiones, revisiones));
  const errores = erroresQueSeVan(alumnoId, revisiones) ?? [];
  const orden: EstadoError[] = ["superado", "persistente", "nuevo"];
  const lista = [...errores].sort((a, b) => orden.indexOf(a.estado) - orden.indexOf(b.estado));

  return (
    <section className="mv-tarjeta p-5" aria-labelledby="t-marca">
      <h2 id="t-marca" className="mv-etiqueta">
        Mi marca
      </h2>
      {marca ? (
        <>
          <p className="mt-3 text-[20px] font-light leading-snug tracking-[-0.02em]">{TITULO[marca.etiqueta]}</p>
          <div className="mt-4 grid gap-3">
            <Fila etiqueta="Tu mejor marca anterior" valor={marca.marcaPrevia} tinta={false} i={0} />
            <Fila etiqueta="Tu hoja más reciente" valor={marca.actual} tinta i={1} />
          </div>
          {deDiez(marca.desdeInicio) > 0 && (
            <p className="mt-3 text-[14px] text-[#0b6b5c]">
              Desde tu primera hoja de fracciones subiste <span className="font-semibold tabular-nums">{deDiez(marca.desdeInicio)}</span>.
            </p>
          )}
        </>
      ) : (
        <div className="mt-3">
          <p className="text-[18px] font-light leading-snug tracking-[-0.02em]">{SIN_COMPARAR}.</p>
          <p className="mt-1.5 text-[14px] text-[#4d586b]">Cuando tu maestra revise tu siguiente hoja, aquí ves si le ganaste a tu propia marca.</p>
          <Link href={`/composer/primaria/${alumnoId}/rutina`} className="mv-enlace mt-3 inline-block rounded text-[14px] font-semibold text-[#2340c8] hover:underline">
            Mientras, haz tu rutina
          </Link>
        </div>
      )}

      {lista.length > 0 && (
        <ul className="mt-5 grid gap-2 border-t border-dashed border-[#dccca9] pt-4" aria-label="Lo que estás entrenando">
          {lista.map((e) => (
            <li key={e.tipo} className="flex flex-wrap items-center gap-2 text-[15px]">
              <span className={ERROR[e.estado].chip}>
                <Icono nombre={ERROR[e.estado].icono} /> {ERROR[e.estado].texto}
              </span>
              <span>{errorEnPalabrasDePapa(e.tipo)}</span>
            </li>
          ))}
        </ul>
      )}

      <dl className="mt-5 grid grid-cols-2 gap-2 border-t border-[#dccca9] pt-4 text-center">
        <div>
          <dt className="text-[12px] text-[#4d586b]">Rutinas hechas</dt>
          <dd className="text-[24px] font-light tabular-nums tracking-[-0.03em]">{rutinasHechas}</dd>
        </div>
        <div>
          <dt className="text-[12px] text-[#4d586b]">Tu mejor racha</dt>
          <dd className="text-[24px] font-light tabular-nums tracking-[-0.03em]">
            {mejorRacha} <span className="text-[14px] text-[#4d586b]">{mejorRacha === 1 ? "día" : "días"}</span>
          </dd>
        </div>
      </dl>
    </section>
  );
}
