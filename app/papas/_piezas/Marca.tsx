// Piezas de marca locales (las vistas del alumno no dependen de components/ui, que sigue en construcción).

export function Logo({ className = "", claro = false }: { className?: string; claro?: boolean }) {
  return (
    <span className={`tracking-[-0.03em] ${claro ? "text-[#fbf8f1]" : "text-[#2340c8]"} ${className}`} aria-label="Sinapsis">
      <span className="font-extrabold" aria-hidden>
        SI
      </span>
      <span className="font-light" aria-hidden>
        napsis
      </span>
    </span>
  );
}

/** La chispa de la marca: estrella de 4 puntas verde lago. Decorativa salvo que lleve título. */
export function Chispa({ tamano = 16, className = "", titulo }: { tamano?: number; className?: string; titulo?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={tamano}
      height={tamano}
      role={titulo ? "img" : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
      className={`inline-block shrink-0 text-[#25bda2] ${className}`}
    >
      <path fill="currentColor" d="M12 0c.6 5.6 3.4 8.6 12 12-8.6 3.4-11.4 6.4-12 12-.6-5.6-3.4-8.6-12-12 8.6-3.4 11.4-6.4 12-12Z" />
    </svg>
  );
}

/** Curvas de nivel de la sierra: líneas de grabado, sin relleno. */
export function CurvasNivel({ className = "", color = "#2340c8" }: { className?: string; color?: string }) {
  const cresta = "M0 70 L40 58 L70 64 L110 40 L140 50 L176 30 L210 44 L250 18 L282 34 L318 26 L360 46 L400 38";
  return (
    <svg viewBox="0 0 400 110" preserveAspectRatio="none" aria-hidden className={`block w-full ${className}`}>
      <g fill="none" stroke={color} strokeWidth="1" vectorEffect="non-scaling-stroke">
        {[0, 12, 25, 39, 54].map((dy, i) => (
          <path key={dy} d={cresta} transform={`translate(${i % 2 ? 6 : 0} ${dy})`} strokeOpacity={0.55 - i * 0.08} />
        ))}
      </g>
    </svg>
  );
}

/** Cresta de sierra decorativa para el pie de un bloque azul. */
export function CrestaSierra({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 48" preserveAspectRatio="none" aria-hidden className={`block w-full ${className}`}>
      <path
        d="M0 48 L0 34 L28 26 L52 31 L84 14 L108 22 L134 10 L160 20 L196 4 L222 16 L248 12 L280 26 L312 8 L340 22 L372 18 L400 30 L400 48 Z"
        fill="#f4ecdc"
      />
      <path
        d="M0 34 L28 26 L52 31 L84 14 L108 22 L134 10 L160 20 L196 4 L222 16 L248 12 L280 26 L312 8 L340 22 L372 18 L400 30"
        fill="none"
        stroke="#25bda2"
        strokeWidth="1.2"
        strokeDasharray="1 4"
        strokeLinecap="round"
      />
    </svg>
  );
}
