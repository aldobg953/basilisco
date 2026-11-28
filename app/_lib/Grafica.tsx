export type Punto = { fecha: string; valor: number }; // valor 0..1
export type Serie = { nombre: string; color?: string; puntos: Punto[] };

const COLORES = ["#2340c8", "#8792a4", "#0f7f6d", "#e0952b"]; // azul Sinapsis, granito, lago, ámbar
const COLOR_TEXTO = "#8792a4"; // granito 400
const COLOR_VALOR = "#4d586b"; // granito 600
const COLOR_GUIA = "#efeff1"; // hueso 200
const COLOR_EJE = "#e6e6e9"; // hueso 300
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const MAX_ETIQUETAS_X = 7;
const GUIAS = [0, 0.25, 0.5, 0.75, 1];

const acotar = (v: number) => Math.min(1, Math.max(0, v));
const pct = (v: number) => `${Math.round(acotar(v) * 100)}%`;
const diaDe = (fecha: string) => fecha.slice(0, 10); // YYYY-MM-DD, sin depender de la zona horaria

// Parseo manual de YYYY-MM-DD para no depender de la zona horaria del navegador.
function etiqueta(fecha: string): string {
  const [, mes, dia] = diaDe(fecha).split("-");
  const nombreMes = MESES[Number(mes) - 1];
  return nombreMes && dia ? `${Number(dia)} ${nombreMes}` : fecha;
}

export default function Grafica({
  titulo,
  series,
  ancho = 640,
  alto = 240,
}: {
  titulo: string;
  series: Serie[];
  ancho?: number;
  alto?: number;
}) {
  const total = series.reduce((n, s) => n + s.puntos.length, 0);
  if (total === 0) {
    return (
      <p className="rounded-tarjeta bg-hueso-50 px-5 py-8 text-center text-sm text-granito-500">Sin datos aún</p>
    );
  }

  const x0 = 56;
  const x1 = ancho - 24;
  const yArriba = 16;
  const yAbajo = alto - 44;
  const yDe = (v: number) => yAbajo - acotar(v) * (yAbajo - yArriba);

  const fechas = [...new Set(series.flatMap((s) => s.puntos.map((p) => diaDe(p.fecha))))].sort();
  const n = fechas.length;
  const xDe = (f: string) => {
    const i = fechas.indexOf(diaDe(f));
    return n <= 1 ? (x0 + x1) / 2 : x0 + (i * (x1 - x0)) / (n - 1);
  };
  const paso = Math.max(1, Math.ceil(n / MAX_ETIQUETAS_X));

  return (
    <figure className="space-y-3">
      <svg viewBox={`0 0 ${ancho} ${alto}`} width="100%" className="block h-auto w-full" role="img" aria-label={titulo}>
        {GUIAS.map((g) => (
          <g key={g}>
            <line x1={x0} x2={x1} y1={yDe(g)} y2={yDe(g)} stroke={g === 0 ? COLOR_EJE : COLOR_GUIA} strokeWidth={1} />
            <text x={x0 - 10} y={yDe(g)} dy="0.35em" textAnchor="end" fontSize={11} fill={COLOR_TEXTO} style={{ fontVariantNumeric: "tabular-nums" }}>
              {`${Math.round(g * 100)}%`}
            </text>
          </g>
        ))}

        {fechas.map((f, i) =>
          i % paso === 0 ? (
            <text key={f} x={xDe(f)} y={yAbajo + 22} textAnchor="middle" fontSize={11} fill={COLOR_TEXTO}>
              {etiqueta(f)}
            </text>
          ) : null,
        )}

        {series.map((s, k) => {
          const color = s.color ?? COLORES[k % COLORES.length];
          const puntos = [...s.puntos].sort((a, b) => diaDe(a.fecha).localeCompare(diaDe(b.fecha)));
          const dash = k % 2 === 1 ? "8 6" : undefined;
          return (
            <g key={`${s.nombre}-${k}`}>
              {series.length === 1 && puntos.length >= 2 && (
                <polygon
                  points={[
                    `${xDe(puntos[0].fecha)},${yAbajo}`,
                    ...puntos.map((p) => `${xDe(p.fecha)},${yDe(p.valor)}`),
                    `${xDe(puntos[puntos.length - 1].fecha)},${yAbajo}`,
                  ].join(" ")}
                  fill={color}
                  fillOpacity={0.06}
                />
              )}
              {puntos.length >= 2 && (
                <polyline
                  points={puntos.map((p) => `${xDe(p.fecha)},${yDe(p.valor)}`).join(" ")}
                  fill="none"
                  stroke={color}
                  strokeWidth={k === 0 ? 2.5 : 2}
                  strokeDasharray={dash}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
              {puntos.map((p, i) => (
                <g key={i}>
                  <circle
                    cx={xDe(p.fecha)}
                    cy={yDe(p.valor)}
                    r={k === 0 ? 4 : 3}
                    fill={k === 0 ? color : "#ffffff"}
                    stroke={k === 0 ? "#ffffff" : color}
                    strokeWidth={2}
                  >
                    <title>{`${s.nombre}: ${pct(p.valor)} el ${etiqueta(p.fecha)}`}</title>
                  </circle>
                  {series.length === 1 && (
                    <text
                      x={xDe(p.fecha)}
                      y={yDe(p.valor) - 12}
                      textAnchor="middle"
                      fontSize={11}
                      fontWeight={500}
                      fill={COLOR_VALOR}
                      style={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {pct(p.valor)}
                    </text>
                  )}
                </g>
              ))}
            </g>
          );
        })}
      </svg>

      {series.length > 1 && (
        <figcaption className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-granito-600">
          {series.map((s, k) => {
            const color = s.color ?? COLORES[k % COLORES.length];
            return (
              <span key={`${s.nombre}-${k}`} className="inline-flex items-center gap-2">
                <svg width="28" height="8" viewBox="0 0 28 8" aria-hidden="true">
                  <line
                    x1="0"
                    y1="4"
                    x2="28"
                    y2="4"
                    stroke={color}
                    strokeWidth={k === 0 ? 2.5 : 2}
                    strokeDasharray={k % 2 === 1 ? "8 6" : undefined}
                    strokeLinecap="round"
                  />
                </svg>
                {s.nombre}
                {s.puntos.length === 0 ? " (sin datos aún)" : ""}
              </span>
            );
          })}
        </figcaption>
      )}
    </figure>
  );
}
