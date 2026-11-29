"use client";
// Tarjeta de la rutina de hoy: los tramos se llenan cuando entra en pantalla. Datos de ejemplo.
import { useEffect, useRef, useState, type ReactNode } from "react";

export function Rutina({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visto, setVisto] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Sin IntersectionObserver (navegadores muy viejos) se marca como visto en el siguiente cuadro.
    if (!("IntersectionObserver" in window)) {
      const id = requestAnimationFrame(() => setVisto(true));
      return () => cancelAnimationFrame(id);
    }
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisto(true);
          obs.disconnect();
        }
      },
      { threshold: 0.45 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={ref} data-visto={visto ? "" : undefined} className="ini-rutina">
      {children}
    </div>
  );
}
