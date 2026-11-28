"use client";

import { useId } from "react";

export type PuntoSerie = { fecha: string; alumno: number | null; grupo: number | null };

type Props = { serie: PuntoSerie[]; nombre: string };

type PuntoNormalizado = {
  t: number;
  etiqueta: string;
  alumno: number | null;
  grupo: number | null;
};

type PuntoPlano = { x: number; y: number | null };

const ANCHO = 640;
const ALTO = 280;
const X0 = 48;
const X1 = ANCHO - 16;
const Y_SUP = 16; // 100 %
const Y_INF = ALTO - 44; // 0 %
const VALORES_EJE_Y = [0, 25, 50, 75, 100] as const;
const MAX_ETIQUETAS_X = 7;

const COLOR_ALUMNO = "#7c3aed"; // violeta 600
const COLOR_GRUPO = "#b45309"; // ámbar 700
const COLOR_TEXTO = "#475569"; // slate 600
const COLOR_GUIA = "#e2e8f0"; // slate 200
const COLOR_EJE = "#94a3b8"; // slate 400

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"] as const;
const REGEX_FECHA = /^(\d{4})-(\d{2})-(\d{2})/;

function valorValido(v: number | null): number | null {
  if (v === null || !Number.isFinite(v)) return null;
  return Math.min(100, Math.max(0, v));
}

function etiquetaDesdeFecha(fecha: string, t: number): string {
  const coincide = REGEX_FECHA.exec(fecha);
  if (coincide) {
    const dia = Number(coincide[3]);
    const mes = Number(coincide[2]) - 1;
    return `${dia} ${MESES[mes] ?? ""}`.trim();
  }
  // Fecha ISO completa con hora: se toma el día local del navegador.
  const d = new Date(t);
  return `${d.getDate()} ${MESES[d.getMonth()] ?? ""}`;
}

function normalizar(serie: PuntoSerie[]): PuntoNormalizado[] {
  const puntos: PuntoNormalizado[] = [];
  for (const p of serie) {
    const t = Date.parse(p.fecha);
    if (Number.isNaN(t)) continue;
    puntos.push({
      t,
      etiqueta: etiquetaDesdeFecha(p.fecha, t),
      alumno: valorValido(p.alumno),
      grupo: valorValido(p.grupo),
    });
  }
  return puntos.sort((a, b) => a.t - b.t);
}

function yDe(valor: number): number {
  return Y_INF - (valor / 100) * (Y_INF - Y_SUP);
}

function xDe(indice: number, total: number): number {
  if (total === 1) return (X0 + X1) / 2;
  return X0 + (indice * (X1 - X0)) / (total - 1);
}

// Construye el atributo "d" de un path. Un null corta la línea; no se conectan puntos vacíos.
function construirRuta(puntos: PuntoPlano[]): string {
  const partes: string[] = [];
  let anteriorValido = false;
  for (const p of puntos) {
    if (p.y === null) {
      anteriorValido = false;
      continue;
    }
    partes.push(`${anteriorValido ? "L" : "M"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
    anteriorValido = true;
  }
  return partes.join(" ");
}

export default function GraficaProgreso({ serie, nombre }: Props) {
  const idTitulo = useId();
  const puntos = normalizar(serie);
  const validos = puntos.filter((p) => p.alumno !== null || p.grupo !== null);

  if (validos.length < 1) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500">
        Aún no hay hojas suficientes para dibujar el progreso.
      </p>
    );
  }

  const total = puntos.length;
  const posiciones = puntos.map((p, i) => ({
    x: xDe(i, total),
    yAlumno: p.alumno === null ? null : yDe(p.alumno),
    yGrupo: p.grupo === null ? null : yDe(p.grupo),
  }));

  const rutaAlumno = construirRuta(posiciones.map((p) => ({ x: p.x, y: p.yAlumno })));
  const rutaGrupo = construirRuta(posiciones.map((p) => ({ x: p.x, y: p.yGrupo })));
  const paso = Math.max(1, Math.ceil(total / MAX_ETIQUETAS_X));

  const ultimoAlumno = [...puntos].reverse().find((p) => p.alumno !== null)?.alumno ?? null;
  const ultimoGrupo = [...puntos].reverse().find((p) => p.grupo !== null)?.grupo ?? null;
  const resumen =
    `Gráfica de progreso de ${nombre} en ${total} ${total === 1 ? "fecha" : "fechas"}. ` +
    (ultimoAlumno !== null ? `Último resultado del alumno: ${Math.round(ultimoAlumno)} por ciento. ` : "") +
    (ultimoGrupo !== null ? `Promedio del grupo en la última fecha con datos: ${Math.round(ultimoGrupo)} por ciento.` : "");

  return (
    <figure className="space-y-3">
      <svg
        viewBox={`0 0 ${ANCHO} ${ALTO}`}
        width="100%"
        className="block h-auto w-full"
        role="img"
        aria-label={resumen}
        aria-labelledby={idTitulo}
      >
        <title id={idTitulo}>{`Progreso de ${nombre} frente al promedio del grupo`}</title>

        {VALORES_EJE_Y.map((v) => (
          <g key={`y-${v}`}>
            <line x1={X0} x2={X1} y1={yDe(v)} y2={yDe(v)} stroke={COLOR_GUIA} strokeWidth={1} />
            <text x={X0 - 8} y={yDe(v) + 4} textAnchor="end" fontSize={12} fill={COLOR_TEXTO}>
              {`${v}%`}
            </text>
          </g>
        ))}

        <line x1={X0} x2={X1} y1={Y_INF} y2={Y_INF} stroke={COLOR_EJE} strokeWidth={1} />

        {puntos.map((p, i) =>
          i % paso === 0 ? (
            <text
              key={`x-${i}`}
              x={posiciones[i].x}
              y={Y_INF + 20}
              textAnchor="middle"
              fontSize={12}
              fill={COLOR_TEXTO}
            >
              {p.etiqueta}
            </text>
          ) : null,
        )}

        {rutaGrupo && (
          <path
            d={rutaGrupo}
            fill="none"
            stroke={COLOR_GRUPO}
            strokeWidth={3}
            strokeDasharray="8 6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {rutaAlumno && (
          <path
            d={rutaAlumno}
            fill="none"
            stroke={COLOR_ALUMNO}
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {puntos.map((p, i) =>
          p.grupo !== null && posiciones[i].yGrupo !== null ? (
            <circle
              key={`g-${i}`}
              cx={posiciones[i].x}
              cy={posiciones[i].yGrupo ?? 0}
              r={3.5}
              fill="#ffffff"
              stroke={COLOR_GRUPO}
              strokeWidth={2}
            >
              <title>{`Promedio del grupo: ${Math.round(p.grupo)}% el ${p.etiqueta}`}</title>
            </circle>
          ) : null,
        )}

        {puntos.map((p, i) =>
          p.alumno !== null && posiciones[i].yAlumno !== null ? (
            <circle
              key={`a-${i}`}
              cx={posiciones[i].x}
              cy={posiciones[i].yAlumno ?? 0}
              r={6}
              fill={COLOR_ALUMNO}
              stroke="#ffffff"
              strokeWidth={2}
            >
              <title>{`${nombre}: ${Math.round(p.alumno)}% el ${p.etiqueta}`}</title>
            </circle>
          ) : null,
        )}
      </svg>

      <figcaption className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
        <span className="inline-flex items-center gap-2">
          <svg width="28" height="8" viewBox="0 0 28 8" aria-hidden="true">
            <line x1="0" y1="4" x2="28" y2="4" stroke={COLOR_ALUMNO} strokeWidth={4} strokeLinecap="round" />
          </svg>
          {nombre}
        </span>
        <span className="inline-flex items-center gap-2">
          <svg width="28" height="8" viewBox="0 0 28 8" aria-hidden="true">
            <line
              x1="0"
              y1="4"
              x2="28"
              y2="4"
              stroke={COLOR_GRUPO}
              strokeWidth={3}
              strokeDasharray="8 6"
              strokeLinecap="round"
            />
          </svg>
          Promedio del grupo
        </span>
      </figcaption>
    </figure>
  );
}
