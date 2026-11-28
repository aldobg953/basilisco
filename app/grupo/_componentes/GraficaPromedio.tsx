const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

const ANCHO = 640;
const ALTO = 240;
const X_IZQ = 56;
const X_DER = 616;
const Y_ARRIBA = 16;
const Y_ABAJO = 196;
const Y_ETIQUETAS_X = 220;
const GUIAS = [0, 0.25, 0.5, 0.75, 1];

function acotar(valor: number): number {
  return Math.min(1, Math.max(0, valor));
}

function porcentaje(valor: number): number {
  return Math.round(acotar(valor) * 100);
}

function coordenadaY(valor: number): number {
  return Y_ABAJO - acotar(valor) * (Y_ABAJO - Y_ARRIBA);
}

// Parseo manual de YYYY-MM-DD para no depender de la zona horaria.
function fechaCorta(fecha: string): string {
  const [, mes, dia] = fecha.split("-");
  const nombreMes = MESES[Number(mes) - 1];
  if (!nombreMes || !dia) return fecha;
  return `${Number(dia)} ${nombreMes}`;
}

export function GraficaPromedio({ puntos }: { puntos: { fecha: string; valor: number }[] }) {
  if (puntos.length === 0) {
    return <p className="text-sm text-slate-500">Aún no hay hojas revisadas para graficar.</p>;
  }

  const n = puntos.length;
  const coordenadas = puntos.map((punto, i) => ({
    ...punto,
    x: n === 1 ? (X_IZQ + X_DER) / 2 : X_IZQ + (i * (X_DER - X_IZQ)) / (n - 1),
    y: coordenadaY(punto.valor),
  }));

  const primero = porcentaje(puntos[0].valor);
  const ultimo = porcentaje(puntos[n - 1].valor);
  const descripcion = `Promedio del grupo en papel por fecha: de ${primero}% a ${ultimo}%`;

  return (
    <svg
      viewBox={`0 0 ${ANCHO} ${ALTO}`}
      width="100%"
      role="img"
      aria-label={descripcion}
      className="w-full h-auto"
    >
      <title>{descripcion}</title>

      {GUIAS.map((guia) => {
        const y = coordenadaY(guia);
        return (
          <g key={guia}>
            <line
              x1={X_IZQ}
              x2={X_DER}
              y1={y}
              y2={y}
              strokeWidth={1}
              className={guia === 0 ? "stroke-slate-400" : "stroke-slate-200"}
            />
            <text
              x={X_IZQ - 8}
              y={y}
              dy="0.35em"
              textAnchor="end"
              fontSize={11}
              className="fill-slate-500"
            >
              {`${Math.round(guia * 100)}%`}
            </text>
          </g>
        );
      })}

      {n >= 2 && (
        <polyline
          points={coordenadas.map((c) => `${c.x},${c.y}`).join(" ")}
          fill="none"
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
          className="stroke-violet-600"
        />
      )}

      {coordenadas.map((c, i) => (
        <g key={`${c.fecha}-${i}`}>
          <circle cx={c.x} cy={c.y} r={4} strokeWidth={2} className="fill-violet-600 stroke-white" />
          <text
            x={c.x}
            y={c.y - 10}
            textAnchor="middle"
            fontSize={12}
            fontWeight={600}
            className="fill-slate-700"
          >
            {`${porcentaje(c.valor)}%`}
          </text>
          <text
            x={c.x}
            y={Y_ETIQUETAS_X}
            textAnchor="middle"
            fontSize={11}
            className="fill-slate-500"
          >
            {fechaCorta(c.fecha)}
          </text>
        </g>
      ))}
    </svg>
  );
}
