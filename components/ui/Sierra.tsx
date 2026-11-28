import { useId, type CSSProperties } from "react";
import { cx } from "./cx";

/*
 * Sierra Tarahumara (Barrancas del Cobre) en SVG generado: mesetas escalonadas, cañones en V,
 * una cumbre dominante y curvas de nivel que siguen la cresta y se aplanan hacia el valle.
 * Determinista (misma semilla = mismo dibujo): no hay desajuste entre servidor y navegador.
 */

const W = 1200;
const H = 320;
const PASO = 8;

function cresta(semilla: number, cumbreX: number, amplitud = 1): number[] {
  const s = semilla * 1.7;
  const ys: number[] = [];
  for (let x = 0; x <= W; x += PASO) {
    let h =
      0.32 * Math.sin(x * 0.0042 + s) +
      0.2 * Math.sin(x * 0.0113 + 2.1 * s) +
      0.09 * Math.sin(x * 0.027 + 3.3 * s) +
      0.035 * Math.sin(x * 0.071 + s) +
      0.07 * (1 - Math.abs(Math.sin(x * 0.019 + 1.7 * s))) +
      0.03 * (1 - Math.abs(Math.sin(x * 0.053 + 0.6 * s)));
    // Mesetas: empuja la altura hacia escalones (las barrancas son de capas).
    const escalon = Math.round(h * 5) / 5;
    h = h + 0.5 * (escalon - h);
    // Cumbre dominante (la meta de la misión).
    h += 0.62 * Math.exp(-(((x - cumbreX * W) / (0.085 * W)) ** 2));
    // Cañón en V antes de la cumbre.
    h -= 0.28 * Math.exp(-(((x - (cumbreX - 0.2) * W) / (0.03 * W)) ** 2));
    ys.push(H * 0.6 - h * H * 0.42 * amplitud);
  }
  return ys;
}

const trazo = (ys: number[]) => ys.map((y, i) => `${i ? "L" : "M"}${i * PASO} ${y.toFixed(1)}`).join(" ");
const cerrado = (ys: number[]) => `${trazo(ys)} L${W} ${H} L0 ${H} Z`;

export type SierraProps = {
  /** `papel`: tinta azul sobre hueso. `noche`: para el bloque azul de misión. */
  tono?: "papel" | "noche";
  /** Número de curvas de nivel dentro de la montaña. */
  curvas?: number;
  /** Las curvas se dibujan como trazo de tinta al entrar (se apaga con reduced-motion). */
  animada?: boolean;
  /** Posición horizontal de la cumbre, 0–1. */
  cumbre?: number;
  /** Muestra la ruta de subida punteada. `progreso` (0–1) pinta el tramo ya recorrido. */
  ruta?: boolean;
  progreso?: number;
  /** Chispa en la cumbre. Recuerda: una sola chispa animada por pantalla. */
  chispa?: boolean | "animada";
  semilla?: number;
  /** Si la sierra comunica algo (p. ej. progreso), descríbelo; si no, es decorativa. */
  titulo?: string;
  className?: string;
};

export function Sierra({
  tono = "papel",
  curvas = 7,
  animada = true,
  cumbre = 0.7,
  ruta = false,
  progreso = 0,
  chispa = false,
  semilla = 3,
  titulo,
  className,
}: SierraProps) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const frente = cresta(semilla, cumbre);
  const lejos = cresta(semilla + 2.4, cumbre - 0.38, 0.8).map((y) => y - H * 0.12);

  const iCumbre = frente.reduce((m, y, i) => (y < frente[m] ? i : m), 0);
  const cx_ = iCumbre * PASO;
  const cy_ = frente[iCumbre];

  // Curvas de nivel: interpolan entre la cresta y el valle con espaciado que se abre hacia abajo.
  const niveles = Array.from({ length: curvas }, (_, k) => {
    const t = ((k + 1) / (curvas + 1)) ** 0.85;
    return frente.map((y, i) => y + (H - y) * t + Math.sin(i * 0.09 + k * 1.3) * 2.2 * t);
  });

  // Ruta: salta de curva en curva acercándose a la cumbre (zigzag de sendero).
  const pasosRuta = [...niveles].reverse().map((ys, k, arr) => {
    const avance = (k + 1) / (arr.length + 1);
    const lado = k % 2 === 0 ? -1 : 1;
    const x = Math.round((0.16 * W + (cx_ - 0.16 * W) * avance + lado * 46 * (1 - avance)) / PASO) * PASO;
    return [x, ys[x / PASO]] as const;
  });
  const rutaD = [`M${pasosRuta[0][0]} ${H}`, ...pasosRuta.map(([x, y]) => `L${x} ${y.toFixed(1)}`), `L${cx_} ${cy_.toFixed(1)}`].join(" ");

  const p =
    tono === "papel"
      ? {
          lejos: "fill-rey-100/60 stroke-rey-300",
          puntos: "rgb(35 64 200)",
          frente: "fill-rey-600",
          borde: "stroke-rey-700",
          curva: "stroke-hueso-50/35",
        }
      : {
          lejos: "fill-transparent stroke-rey-700",
          puntos: "rgb(142 159 236)",
          frente: "fill-rey-800",
          borde: "stroke-rey-400",
          curva: "stroke-rey-400/55",
        };

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMax slice"
      role={titulo ? "img" : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
      className={cx("block h-auto w-full", className)}
    >
      <defs>
        <pattern id={`p${id}`} width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="2.5" cy="2.5" r="0.9" fill={p.puntos} />
        </pattern>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id={`m${id}`}>
          <rect width={W} height={H} fill={`url(#g${id})`} />
        </mask>
      </defs>

      {/* Cordillera lejana: contorno fino + puntillismo que se desvanece hacia el valle. */}
      <path d={cerrado(lejos)} className={cx(p.lejos)} strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <path d={cerrado(lejos)} fill={`url(#p${id})`} mask={`url(#m${id})`} opacity={tono === "papel" ? 0.35 : 0.45} />

      {/* Cordillera principal. */}
      <path d={cerrado(frente)} className={p.frente} />
      <path d={trazo(frente)} fill="none" className={p.borde} strokeWidth="1.25" vectorEffect="non-scaling-stroke" />

      {/* Curvas de nivel. */}
      <g fill="none" strokeWidth="1" className={p.curva}>
        {niveles.map((ys, k) => (
          <path
            key={k}
            d={trazo(ys)}
            pathLength={1}
            vectorEffect="non-scaling-stroke"
            strokeDasharray={animada ? 1 : undefined}
            style={{ "--largo": 1, "--i": k } as CSSProperties}
            className={cx(
              animada && "animate-trazo [animation-delay:calc(var(--i)*140ms)] motion-reduce:[animation-delay:0s]",
            )}
          />
        ))}
      </g>

      {ruta && (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={rutaD} className="stroke-hueso-50/70" strokeWidth="2.5" strokeDasharray="0.1 9" vectorEffect="non-scaling-stroke" />
          {progreso > 0 && (
            <path
              d={rutaD}
              pathLength={1}
              className="stroke-lago-400"
              strokeWidth="3"
              strokeDasharray={`${Math.min(progreso, 1)} 1`}
              vectorEffect="non-scaling-stroke"
            />
          )}
        </g>
      )}

      {chispa && (
        <g transform={`translate(${cx_ - 14} ${cy_ - 44})`}>
          <g className={cx("origin-center [transform-box:fill-box]", chispa === "animada" && "animate-chispa")}>
            <path
              className="fill-lago-400"
              transform="scale(1.1667)"
              d="M12 0c.6 5.6 3.4 8.6 12 12-8.6 3.4-11.4 6.4-12 12-.6-5.6-3.4-8.6-12-12 8.6-3.4 11.4-6.4 12-12Z"
            />
          </g>
        </g>
      )}
    </svg>
  );
}
