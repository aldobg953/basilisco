// Tarjeta de una métrica del alumno: valor actual, cambio contra su punto de partida y promedio del grupo.
type Props = {
  titulo: string;
  valor: string;
  cambioPts: number | null; // puntos porcentuales contra el punto de partida
  detalleCambio?: string;
  grupo: string;
};

export default function TarjetaEstadistica({ titulo, valor, cambioPts, detalleCambio, grupo }: Props) {
  const flecha = cambioPts === null ? "" : cambioPts > 0 ? "↑" : cambioPts < 0 ? "↓" : "→";
  const color = cambioPts === null || cambioPts === 0 ? "text-slate-500" : cambioPts > 0 ? "text-emerald-700" : "text-rose-700";
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{titulo}</p>
      <p className="mt-1 text-2xl font-bold">{valor}</p>
      {cambioPts !== null && (
        <p className={`mt-1 text-sm font-medium ${color}`}>
          {flecha} {cambioPts > 0 ? "+" : ""}
          {cambioPts} pts{detalleCambio ? ` ${detalleCambio}` : ""}
        </p>
      )}
      <p className="mt-2 text-xs text-slate-500">{grupo}</p>
    </div>
  );
}
