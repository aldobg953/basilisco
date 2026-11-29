import { cx } from "./cx";

/**
 * Marca de Sinapsis: una neurona de rayos recortados con la chispa calada en el núcleo.
 * "grande" lleva nueve rayos; "chico" (favicon, 24 px o menos) lleva seis más gruesos y una chispa mayor.
 * La chispa es un hueco real (evenodd), así que funciona sobre cualquier fondo.
 */
const TRAZOS = {
  grande: {
    cuerpo: "M69.8 52.8 L63.5 63.1 L53.6 70.7 L41.5 67.4 L32.0 59.6 L29.2 47.1 L36.3 36.8 L46.5 30.1 L58.5 32.6 L68.2 40.3Z M50 43 Q51.82 48.18 57 50 Q51.82 51.82 50 57 Q48.18 51.82 43 50 Q48.18 48.18 50 43Z",
    rayos: [
      "M55.0 37.9 L38.6 4.5 L32.9 8.0 L38.8 43.1Z",
      "M61.0 44.1 L67.7 19.1 L62.7 15.6 L47.4 37.8Z",
      "M62.3 54.6 L95.9 36.7 L92.4 31.1 L56.5 38.6Z",
      "M56.5 60.7 L83.7 66.9 L86.8 61.6 L62.1 46.8Z",
      "M46.3 62.6 L67.2 96.6 L72.7 92.9 L61.8 55.7Z",
      "M39.3 56.5 L33.3 83.4 L38.3 87.0 L53.2 62.1Z",
      "M37.1 47.6 L8.1 70.4 L12.2 75.6 L45.6 62.4Z",
      "M44.7 38.7 L20.1 30.7 L16.3 35.5 L37.6 51.9Z",
      "M42.1 40.6 L20.5 39.3 L19.6 44.7 L38.5 54.2Z",
    ],
  },
  chico: {
    cuerpo: "M73.8 53.3 L66.2 65.7 L54.4 74.8 L39.8 70.9 L28.4 61.5 L25.1 46.5 L33.6 34.2 L45.8 26.1 L60.2 29.1 L71.8 38.4Z M50 40.50 Q52.47 47.53 59.50 50 Q52.47 52.47 50 59.50 Q47.53 52.47 40.50 50 Q47.53 47.53 50 40.50Z",
    rayos: [
      "M56.1 36.5 L39.9 2.6 L31.1 8.0 L37.1 42.6Z",
      "M64.5 51.5 L84.7 31.2 L80.8 22.9 L53.6 35.9Z",
      "M55.7 63.7 L90.5 74.4 L92.8 64.5 L64.2 45.6Z",
      "M41.0 61.8 L49.2 98.1 L59.0 95.5 L60.9 60.1Z",
      "M35.5 49.8 L17.2 71.7 L21.5 79.8 L47.7 64.3Z",
      "M40.9 38.2 L6.8 37.3 L6.5 47.4 L37.4 57.9Z",
    ],
  },
} as const;

type Variante = keyof typeof TRAZOS;

/** Solo el símbolo. Toma el color de `currentColor`; por defecto mide 1em (pasa tu propio size-* en className). */
export function Simbolo({
  variante = "grande",
  className = "size-[1em]",
  titulo,
}: {
  variante?: Variante;
  className?: string;
  titulo?: string;
}) {
  const t = TRAZOS[variante];
  return (
    <svg
      viewBox="0 0 100 100"
      fill="currentColor"
      className={cx("shrink-0", className)}
      role={titulo ? "img" : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
    >
      <path fillRule="evenodd" d={t.cuerpo} />
      {t.rayos.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/** Logotipo: símbolo + "sinapsis" en minúsculas y bold. El tamaño sale del font-size de `className`. */
export function Logo({ className = "", claro = false }: { className?: string; claro?: boolean }) {
  return (
    <span
      role="img"
      aria-label="Sinapsis"
      className={cx(
        "inline-flex items-center gap-[0.22em] leading-none font-bold tracking-[-0.035em]",
        claro ? "text-white" : "text-rey-950",
        className,
      )}
    >
      <Simbolo className={cx("size-[1.3em]", claro ? "text-white" : "text-rey-600")} />
      <span aria-hidden>sinapsis</span>
    </span>
  );
}
