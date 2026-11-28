import { cx } from "./cx";

/**
 * Barra de progreso con el tramo pendiente achurado (credit-card-app.jpg › Card Limits).
 * Lo hecho es lleno (lago oscuro o rey); lo que falta se ve como trama diagonal, no como gris vacío.
 * La barra se "llena" al entrar (1.6 s, se apaga con reduced-motion).
 */
export function Progreso({
  valor,
  max = 1,
  etiqueta,
  detalle,
  tono = "lago",
  marcador = true,
  className,
}: {
  valor: number;
  max?: number;
  /** Nombre accesible y texto a la izquierda: "Tramo de la misión". */
  etiqueta: string;
  /** Texto a la derecha, tabular: "3 de 4". */
  detalle?: string;
  /** `rezago` usa ámbar: SOLO para "Rezago oculto". */
  tono?: "lago" | "rey" | "rezago";
  /** Punto en el frente de avance, como el control del ejemplo. */
  marcador?: boolean;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(1, valor / max)) * 100;
  const colores = {
    lago: { lleno: "bg-lago-600", punto: "bg-lago-400", trama: "text-lago-300", pista: "bg-lago-50 ring-lago-200" },
    rey: { lleno: "bg-rey-600", punto: "bg-rey-600", trama: "text-rey-200", pista: "bg-rey-50 ring-rey-100" },
    rezago: { lleno: "bg-ambar-700", punto: "bg-ambar-700", trama: "text-ambar-400/60", pista: "bg-ambar-50 ring-ambar-100" },
  }[tono];
  return (
    <div className={cx("w-full", className)}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3 text-[0.8125rem]">
        <span className="font-medium text-rey-950">{etiqueta}</span>
        {detalle && <span className="tabular text-granito-600">{detalle}</span>}
      </div>
      <div
        role="progressbar"
        aria-label={etiqueta}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={valor}
        aria-valuetext={detalle}
        className={cx("relative h-2.5 rounded-full p-px ring-1 ring-inset", colores.pista)}
      >
        <span aria-hidden="true" className={cx("achurado absolute inset-px rounded-full opacity-70", colores.trama)} />
        <span
          aria-hidden="true"
          className={cx("relative block h-full origin-left animate-llenado rounded-full", colores.lleno)}
          style={{ width: `${pct}%` }}
        >
          {marcador && pct > 0 && pct < 100 && (
            <span className={cx(colores.punto, "absolute top-1/2 right-0 size-3.5 translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-hueso-50 shadow-[0_1px_3px_rgb(14_23_64/0.3)]")} />
          )}
        </span>
      </div>
    </div>
  );
}
