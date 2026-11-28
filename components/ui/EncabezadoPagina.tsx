import type { ReactNode } from "react";

/**
 * Encabezado único de todas las pantallas. Mismo tamaño, mismo lugar, mismas acciones a la derecha.
 * `contexto`: una línea gris arriba (grupo, materia). `titulo`: 1–4 palabras. `acciones`: botones a la derecha.
 * El "volver" lo da la barra superior (migas), no cada página.
 */
export function EncabezadoPagina({
  contexto,
  titulo,
  descripcion,
  acciones,
}: {
  contexto?: ReactNode;
  titulo: ReactNode;
  descripcion?: ReactNode;
  acciones?: ReactNode;
}) {
  return (
    <header className="mb-10 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 print:hidden">
      <div className="min-w-0">
        {contexto && <p className="text-chico text-granito-500">{contexto}</p>}
        <h1 className="mt-1 text-[2rem] leading-tight font-medium tracking-[-0.03em] text-rey-950">{titulo}</h1>
        {descripcion && <p className="mt-1.5 text-chico text-granito-500">{descripcion}</p>}
      </div>
      {acciones && <div className="flex flex-wrap items-center gap-2">{acciones}</div>}
    </header>
  );
}
