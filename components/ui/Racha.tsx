import { cx } from "./cx";

export type DiaRacha = {
  /** "L", "M", "Mi", "J", "V". */
  dia: string;
  /** Número del día del mes. */
  fecha: number;
  estado: "hecho" | "hoy" | "pendiente" | "fallo";
};

/**
 * Tira de días de la Rutina (calendar-app.jpg › Planned).
 * Sin palomitas en círculos ni fuego: el día hecho se llena de verde lago, hoy va en tinta,
 * lo que falta queda en papel y el día que no se hizo se achura (eco del rezago), sin rojo ni culpa.
 * La racha se dice con palabras: "3 días seguidos".
 */
export function Racha({ dias, racha, titulo = "Rutina de la semana", className }: { dias: DiaRacha[]; racha: number; titulo?: string; className?: string }) {
  const hechos = dias.filter((d) => d.estado === "hecho").length;
  return (
    <section aria-label={titulo} className={cx("w-full", className)}>
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h4 className="text-[0.9375rem] font-semibold tracking-[-0.015em] text-rey-950">{titulo}</h4>
        <p className="text-[0.8125rem] text-granito-600">
          <span className="tabular font-semibold text-rey-950">{racha}</span> {racha === 1 ? "día seguido" : "días seguidos"}
        </p>
      </div>
      <ol className="grid grid-cols-5 gap-1.5" aria-label={`${hechos} de ${dias.length} días hechos`}>
        {dias.map((d) => {
          const etiqueta = { hecho: "hecho", hoy: "hoy", pendiente: "pendiente", fallo: "sin hacer" }[d.estado];
          return (
            <li
              key={d.fecha}
              aria-label={`${d.dia} ${d.fecha}: ${etiqueta}`}
              aria-current={d.estado === "hoy" ? "date" : undefined}
              className={cx(
                "relative flex h-16 flex-col items-center justify-between overflow-hidden rounded-[6px] pt-2 pb-2",
                d.estado === "hecho" && "bg-lago-400 text-rey-950",
                d.estado === "hoy" && "bg-rey-600 text-hueso-50",
                d.estado === "pendiente" && "bg-hueso-200 text-granito-600",
                d.estado === "fallo" && "bg-hueso-100 text-granito-700",
              )}
            >
              {d.estado === "fallo" && <span aria-hidden="true" className="achurado absolute inset-0 text-hueso-300" />}
              <span className="relative text-[0.6875rem] font-medium">{d.dia}</span>
              <span className="tabular relative text-lg leading-none font-light tracking-[-0.02em]">{d.fecha}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
