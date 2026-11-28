import type { ReactNode } from "react";
import { cx } from "./cx";
import { NumeroAnimado } from "./NumeroAnimado";

export type Delta = {
  /** Texto ya formateado: "+2", "12 %", "−1". */
  valor: string;
  direccion: "sube" | "baja" | "igual";
  /** Si bajar es bueno (p. ej. "alumnos sin hablar"), pon `positivo: true` con `direccion: "baja"`. */
  positivo?: boolean;
  /** Contexto corto: "vs. la clase pasada". */
  contra?: string;
};

const flechas = { sube: "↑", baja: "↓", igual: "→" };

function Sparkline({ serie, descripcion }: { serie: number[]; descripcion: string }) {
  const w = 72;
  const h = 28;
  const min = Math.min(...serie);
  const max = Math.max(...serie);
  const rango = max - min || 1;
  const puntos = serie.map((v, i) => [
    (i / Math.max(serie.length - 1, 1)) * (w - 4) + 2,
    h - 3 - ((v - min) / rango) * (h - 6),
  ]);
  const linea = puntos.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const area = `${linea} L${(w - 2).toFixed(1)} ${h} L2 ${h} Z`;
  const [ux, uy] = puntos[puntos.length - 1];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} role="img" aria-label={descripcion} className="shrink-0 overflow-visible">
      <path d={area} className="fill-rey-600/[0.07]" />
      <path d={linea} fill="none" className="stroke-rey-600" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={ux} cy={uy} r="3" className="fill-lago-400 stroke-rey-600" strokeWidth="1" />
    </svg>
  );
}

/**
 * KPI estilo Shopify: etiqueta arriba, número grande tabular, delta en chip y sparkline opcional.
 * Los números NO se animan (regla de marca).
 */
export function Metrica({
  etiqueta,
  valor,
  de,
  unidad,
  delta,
  serie,
  ayuda,
  sola,
  contar,
  className,
}: {
  etiqueta: ReactNode;
  valor: number | string;
  /** Denominador: "4 de 5" se lee mejor que "80 %" en un grupo de 5. */
  de?: number;
  unidad?: string;
  delta?: Delta;
  serie?: number[];
  /** Explicación de cómo se calcula; se muestra como subrayado punteado con `title`. */
  ayuda?: string;
  /** Fuera de `FranjaMetricas` pon `sola` para que sea su propia lista `<dl>` (HTML válido). */
  sola?: boolean;
  /** Cuenta de 0 al valor al entrar. Solo KPIs agregados del grupo; nunca datos de un alumno. */
  contar?: boolean;
  className?: string;
}) {
  const Envoltura = sola ? "dl" : "div";
  const texto = typeof valor === "number" ? new Intl.NumberFormat("es-MX").format(valor) : valor;
  const bueno = delta ? (delta.positivo ?? delta.direccion === "sube") : false;
  return (
    <Envoltura className={cx("flex min-w-0 flex-col gap-2 bg-hueso-50 px-5 py-4", className)}>
      <dt className="truncate text-[0.8125rem] font-medium text-granito-600">
        {ayuda ? (
          <span title={ayuda} className="cursor-help underline decoration-hueso-400 decoration-dotted underline-offset-[3px]">
            {etiqueta}
          </span>
        ) : (
          etiqueta
        )}
      </dt>
      <dd className="flex items-end justify-between gap-3">
        <span className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="tabular text-[2rem] leading-none font-light tracking-[-0.035em] text-rey-950">
            {contar && typeof valor === "number" ? <NumeroAnimado valor={valor} /> : texto}
            {de !== undefined && <span className="text-xl text-granito-500"> / {de}</span>}
            {unidad && <span className="ml-0.5 text-base font-normal tracking-normal text-granito-600">{unidad}</span>}
          </span>
          {delta && (
            <span
              className={cx(
                "tabular inline-flex h-5 items-center gap-0.5 rounded-full px-1.5 text-xs font-semibold",
                delta.direccion === "igual"
                  ? "bg-hueso-200 text-granito-600"
                  : bueno
                    ? "bg-lago-50 text-lago-700"
                    : "bg-hueso-200 text-granito-700",
              )}
            >
              <span aria-hidden="true">{flechas[delta.direccion]}</span>
              <span className="sr-only">{delta.direccion === "sube" ? "Subió" : delta.direccion === "baja" ? "Bajó" : "Sin cambio"}</span>
              {delta.valor}
            </span>
          )}
          {delta?.contra && <span className="w-full text-xs text-granito-500">{delta.contra}</span>}
        </span>
        {serie && serie.length > 1 && (
          <Sparkline serie={serie} descripcion={`Tendencia: de ${serie[0]} a ${serie[serie.length - 1]}`} />
        )}
      </dd>
    </Envoltura>
  );
}

/**
 * Franja de KPIs en una sola lámina, separados por líneas de 1 px (Shopify › Pedidos).
 * Truco: el fondo de la rejilla es la línea y `gap-px` la deja ver.
 */
export function FranjaMetricas({ children, className, titulo }: { children: ReactNode; className?: string; titulo?: string }) {
  return (
    <dl
      aria-label={titulo}
      className={cx(
        "grid grid-cols-2 gap-px overflow-hidden rounded-tarjeta border border-hueso-300 bg-hueso-300 shadow-lamina lg:grid-cols-4",
        className,
      )}
    >
      {children}
    </dl>
  );
}
