import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "./cx";

export type VarianteBoton = "primario" | "secundario" | "fantasma";
export type TamanoBoton = "chico" | "normal";

const base =
  "inline-flex select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-boton font-medium tracking-[-0.01em] " +
  "transition-[background-color,box-shadow,color,transform] duration-[160ms] ease-chispa " +
  "active:translate-y-px disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45 " +
  "[&_svg]:size-4 [&_svg]:shrink-0";

const variantes: Record<VarianteBoton, string> = {
  // Tinta sólida con brillo interior de 1 px (Clerk): se ve "impreso", no plano.
  primario: "bg-rey-600 text-hueso-50 shadow-boton hover:bg-rey-700 active:bg-rey-800",
  // Papel con borde de 1 px y sombra de una línea (Polaris).
  secundario:
    "bg-hueso-50 text-rey-950 ring-1 ring-inset ring-hueso-300 shadow-boton-claro hover:bg-white hover:ring-hueso-400 active:bg-hueso-100",
  // Sin caja hasta el hover: para acciones terciarias y enlaces de tarjeta.
  fantasma: "text-rey-600 hover:bg-rey-50 active:bg-rey-100",
};

const tamanos: Record<TamanoBoton, string> = {
  chico: "h-8 px-3 text-[0.8125rem]",
  normal: "h-10 px-4 text-chico",
};

type Comunes = {
  variante?: VarianteBoton;
  tamano?: TamanoBoton;
  /** Ícono antes del texto (SVG de 16 px, trazo 1.5). */
  icono?: ReactNode;
  /** Ícono después del texto, p. ej. una flecha → para "ir a". */
  iconoFinal?: ReactNode;
  /** Muestra un indicador y bloquea el botón. Usa un texto en gerundio: "Leyendo hojas…". */
  cargando?: boolean;
};

type ComoBoton = Comunes & ComponentProps<"button"> & { href?: undefined };
type ComoEnlace = Comunes & Omit<ComponentProps<typeof Link>, "className"> & { className?: string; href: string };

export type BotonProps = ComoBoton | ComoEnlace;

export function clasesBoton({ variante = "primario", tamano = "normal" }: Pick<Comunes, "variante" | "tamano"> = {}) {
  return cx(base, variantes[variante], tamanos[tamano]);
}

function Girador() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="animate-spin motion-reduce:animate-none">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity=".25" strokeWidth="2" />
      <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Botón de Sinapsis. Con `href` se vuelve un `<Link>` con el mismo aspecto. */
export function Boton(props: BotonProps) {
  const { variante, tamano, icono, iconoFinal, cargando, className, children, ...resto } = props;
  const clases = cx(clasesBoton({ variante, tamano }), className);
  const contenido = (
    <>
      {cargando ? <Girador /> : icono}
      {children}
      {!cargando && iconoFinal}
    </>
  );

  if (typeof resto.href === "string") {
    return (
      <Link {...(resto as Omit<ComoEnlace, keyof Comunes>)} className={clases}>
        {contenido}
      </Link>
    );
  }
  const { disabled, type, ...nativo } = resto as Omit<ComoBoton, keyof Comunes>;
  return (
    <button
      {...nativo}
      type={type ?? "button"}
      disabled={disabled || cargando}
      aria-busy={cargando || undefined}
      className={clases}
    >
      {contenido}
    </button>
  );
}
