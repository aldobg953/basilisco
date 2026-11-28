// Métrica del alumno dentro de una FranjaMetricas: valor actual, cambio contra su punto de partida y promedio del grupo.
// Mismo aspecto que <Metrica> (etiqueta en oración, número ligero tabular, delta en chip) con una línea extra de contexto.
import { cx } from "@/components/ui";

type Props = {
  titulo: string;
  valor: string;
  cambioPts: number | null; // puntos porcentuales contra el punto de partida
  detalleCambio?: string;
  grupo: string;
};

export default function TarjetaEstadistica({ titulo, valor, cambioPts, detalleCambio, grupo }: Props) {
  const flecha = cambioPts === null ? "" : cambioPts > 0 ? "↑" : cambioPts < 0 ? "↓" : "→";
  const chip =
    cambioPts === null || cambioPts === 0
      ? "bg-hueso-200 text-granito-600"
      : cambioPts > 0
        ? "bg-lago-50 text-lago-700"
        : "bg-ambar-50 text-ambar-800";
  return (
    <div className="flex min-w-0 flex-col gap-2 bg-hueso-50 px-5 py-5">
      <dt className="text-[0.8125rem] font-medium text-granito-600">{titulo}</dt>
      <dd className="flex flex-col gap-2">
        <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="tabular text-[2.25rem] leading-none font-light tracking-[-0.035em] text-rey-950 tabular-nums">
            {valor}
          </span>
          {cambioPts !== null && (
            <span className={cx("inline-flex h-5 items-center gap-0.5 rounded-full px-1.5 text-xs font-semibold tabular-nums", chip)}>
              <span aria-hidden="true">{flecha}</span>
              {cambioPts > 0 ? "+" : cambioPts < 0 ? "−" : ""}
              {Math.abs(cambioPts)} pts
            </span>
          )}
          {cambioPts !== null && detalleCambio && <span className="text-xs text-granito-500 tabular-nums">{detalleCambio}</span>}
        </span>
        <span className="text-xs leading-snug text-granito-500 tabular-nums">{grupo}</span>
      </dd>
    </div>
  );
}
