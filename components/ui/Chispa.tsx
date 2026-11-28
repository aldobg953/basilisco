import { cx } from "./cx";

/**
 * La chispa de la marca: estrella de 4 puntas, relleno verde lago. No es un ícono de "inteligente": va solo en el momento de logro.
 * Regla: una sola chispa animada por pantalla, sobre el momento importante.
 */
export function Chispa({
  tamano = 16,
  animada = false,
  className,
  titulo,
}: {
  tamano?: number;
  animada?: boolean;
  className?: string;
  /** Si comunica algo (p. ej. "Logro"), pásale un título; si es decorativa, se oculta a lectores. */
  titulo?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={tamano}
      height={tamano}
      role={titulo ? "img" : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
      className={cx("inline-block shrink-0 text-lago-400", animada && "origin-center animate-chispa", className)}
    >
      <path
        fill="currentColor"
        d="M12 0c.6 5.6 3.4 8.6 12 12-8.6 3.4-11.4 6.4-12 12-.6-5.6-3.4-8.6-12-12 8.6-3.4 11.4-6.4 12-12Z"
      />
    </svg>
  );
}
