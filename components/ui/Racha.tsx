import { cx } from "./cx";
import { Chispa } from "./Chispa";

export type DiaRacha = {
  /** "L", "M", "Mi", "J", "V". */
  dia: string;
  /** Número del día del mes. */
  fecha: number;
  estado: "hecho" | "hoy" | "pendiente" | "fallo";
};

/**
 * Tira de días de la Rutina con racha (calendar-app.jpg › Planned + "10 🔥").
 * En Sinapsis la racha se cuenta en chispas ✦, no en fuego. Un día fallido no se pinta en rojo:
 * se queda en papel con un guion, sin culpa.
 */
export function Racha({ dias, racha, titulo = "Rutina de la semana", className }: { dias: DiaRacha[]; racha: number; titulo?: string; className?: string }) {
  const hechos = dias.filter((d) => d.estado === "hecho").length;
  return (
    <section aria-label={titulo} className={cx("w-full", className)}>
      <div className="mb-3 flex items-center justify-between">
        <h4 className="text-[0.9375rem] font-semibold tracking-[-0.015em] text-rey-950">{titulo}</h4>
        <p className="tabular inline-flex items-center gap-1 text-[0.9375rem] font-semibold text-rey-950" aria-label={`Racha de ${racha} días`}>
          {racha}
          <Chispa tamano={14} />
        </p>
      </div>
      <ol className="grid grid-cols-5 gap-2" aria-label={`${hechos} de ${dias.length} días hechos`}>
        {dias.map((d) => {
          const etiqueta = { hecho: "hecho", hoy: "hoy", pendiente: "pendiente", fallo: "sin hacer" }[d.estado];
          return (
            <li
              key={d.fecha}
              aria-label={`${d.dia} ${d.fecha}: ${etiqueta}`}
              aria-current={d.estado === "hoy" ? "date" : undefined}
              className={cx(
                "mx-auto flex w-full max-w-14 flex-col items-center gap-1.5 rounded-full py-2 ring-1 ring-inset",
                d.estado === "hoy" ? "bg-rey-50 ring-rey-200" : "bg-hueso-50 ring-hueso-300",
              )}
            >
              <span className="tabular text-xs text-granito-600">{d.fecha}</span>
              <span
                aria-hidden="true"
                className={cx(
                  "grid size-8 place-items-center rounded-full text-xs font-semibold",
                  d.estado === "hecho" && "bg-lago-400 text-rey-950",
                  d.estado === "hoy" && "bg-rey-600 text-hueso-50 shadow-[0_0_0_3px_var(--color-rey-100)]",
                  d.estado === "pendiente" && "bg-hueso-200 text-granito-600",
                  d.estado === "fallo" && "border border-dashed border-granito-400 text-granito-500",
                )}
              >
                {d.estado === "hecho" ? (
                  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m3.5 8.5 3 3 6-7" />
                  </svg>
                ) : d.estado === "fallo" ? (
                  "–"
                ) : (
                  d.dia
                )}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
