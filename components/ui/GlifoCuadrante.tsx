import { useId } from "react";
import type { Cuadrante } from "@/lib/tipos";
import { cx } from "./cx";

/*
 * Íconos de los cuatro estilos de alumno (Voz × Papel). Conservan la silueta de los glifos de marca
 * ▲ ◐ ◇ ■ (los que van en Word e impresión) y le suman el detalle del grabado:
 *
 *   ▲ Participa y domina      · cumbre con nieve tallada, curva de nivel y banderín verde: ya llegó.
 *   ◐ Callado pero bien       · mitad voz en puntillismo (poca), mitad papel sólido con renglones.
 *   ◇ Habla pero falla        · rombo con ondas de voz adentro; la mitad de abajo (el papel) punteada.
 *   ■ Rezago oculto           · cuadro de borde grueso con achurado diagonal y una mirilla: "nadie lo notaba".
 *
 * Todo en `currentColor`; los recortes usan máscara, así que funcionan sobre cualquier fondo.
 * Rejilla de 20 × 20 con trazos de 1.5: se lee a 14 px y luce a 40 px.
 */

export function GlifoCuadrante({
  cuadrante,
  tamano = 16,
  titulo,
  className,
}: {
  cuadrante: Cuadrante;
  tamano?: number;
  /** Si el ícono va sin etiqueta al lado, dale un título; si no, es decorativo. */
  titulo?: string;
  className?: string;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg
      viewBox="0 0 20 20"
      width={tamano}
      height={tamano}
      role={titulo ? "img" : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
      className={cx("inline-block shrink-0", className)}
      fill="none"
    >
      {cuadrante === "domina" && <Domina id={id} />}
      {cuadrante === "callado-bien" && <CalladoBien id={id} />}
      {cuadrante === "parece-que-entiende" && <HablaFalla />}
      {cuadrante === "rezago-oculto" && <Rezago id={id} />}
    </svg>
  );
}

/** ▲ Cumbre: montaña sólida, gorro de nieve en zigzag y una curva de nivel recortados; banderín arriba. */
function Domina({ id }: { id: string }) {
  return (
    <>
      <mask id={`d${id}`}>
        <rect width="20" height="20" fill="#fff" />
        <path d="M6.9 10.1 8.4 11.2 9.7 9.9 11.2 11.2 12.6 10.1" stroke="#000" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4.6 14.6c2.2-.9 3.6.6 5.5-.1s3.3-.6 5.3.2" stroke="#000" strokeWidth="0.9" strokeLinecap="round" />
      </mask>
      <path d="M1.5 18.5 9.6 5.1a.5.5 0 0 1 .86 0L18.5 18.5Z" fill="currentColor" mask={`url(#d${id})`} />
      {/* Banderín en la cumbre: llegó. Asta en tinta, tela verde lago. */}
      <path d="M10 4.6V.9" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M10.4 1h4.6l-1.4 1.45L15 3.9h-4.6Z" className="fill-lago-400" />
    </>
  );
}

/** ◐ Callado pero bien: aro fino; mitad izquierda en puntos (la voz casi no se oye), mitad derecha sólida con renglones (la hoja va firme). */
function CalladoBien({ id }: { id: string }) {
  const puntos: Array<[number, number]> = [
    [4.4, 10],
    [6.1, 7.2],
    [6.1, 12.8],
    [7.8, 4.9],
    [7.8, 8.5],
    [7.8, 11.5],
    [7.8, 15.1],
    [4.9, 7.9],
    [4.9, 12.1],
  ];
  return (
    <>
      <mask id={`c${id}`}>
        <rect width="20" height="20" fill="#fff" />
        <path d="M11.6 7.4h3.6M11.6 10h4.4M11.6 12.6h3.2" stroke="#000" strokeWidth="1" strokeLinecap="round" />
      </mask>
      <circle cx="10" cy="10" r="8.25" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 1.75a8.25 8.25 0 0 1 0 16.5Z" fill="currentColor" mask={`url(#c${id})`} />
      <g fill="currentColor">
        {puntos.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="0.72" />
        ))}
      </g>
    </>
  );
}

/** ◇ Habla pero falla: arriba el rombo es firme (la voz), abajo se rompe en guiones (el papel); adentro, ondas de voz. */
function HablaFalla() {
  return (
    <>
      <path d="M2 10 9.3 2.7a1 1 0 0 1 1.4 0L18 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18 10 10 18 2 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1.6 2.1" />
      <path d="M7 9v2.2M10 6.6v6.8M13 8.2v3.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </>
  );
}

/** ■ Rezago oculto: borde grueso, achurado diagonal (como en la tarjeta) y una mirilla en la esquina: hoy sí se ve. */
function Rezago({ id }: { id: string }) {
  return (
    <>
      <clipPath id={`r${id}`}>
        <rect x="3" y="3" width="14" height="14" rx="1.5" />
      </clipPath>
      <mask id={`rm${id}`}>
        <rect width="20" height="20" fill="#fff" />
        <circle cx="13.4" cy="13.4" r="3.6" fill="#000" />
      </mask>
      <g clipPath={`url(#r${id})`} mask={`url(#rm${id})`} stroke="currentColor" strokeWidth="1.1">
        <path d="M1 7 7 1M1 11 11 1M1 15 15 1M1 19 19 1M5 19 19 5M9 19 19 9M13 19 19 13" />
      </g>
      <rect x="2.6" y="2.6" width="14.8" height="14.8" rx="1.8" stroke="currentColor" strokeWidth="2" />
      <circle cx="13.4" cy="13.4" r="2.2" fill="currentColor" />
      <circle cx="13.4" cy="13.4" r="0.8" className="fill-ambar-100" />
    </>
  );
}
