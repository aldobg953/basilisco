"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Cuenta de 0 al valor cuando el número entra en pantalla (charts-kpi-animations.mp4).
 * Solo para KPIs agregados del grupo, una vez. Nunca para datos de un alumno.
 * Con `prefers-reduced-motion`, o sin JS, muestra el valor final desde el principio.
 * Lectores de pantalla siempre reciben el valor final.
 */
export function NumeroAnimado({ valor, duracion = 900, decimales = 0 }: { valor: number; duracion?: number; decimales?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [mostrado, setMostrado] = useState(valor);
  const formato = new Intl.NumberFormat("es-MX", { minimumFractionDigits: decimales, maximumFractionDigits: decimales });

  useEffect(() => {
    const nodo = ref.current;
    if (!nodo || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let marco = 0;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        obs.disconnect();
        const inicio = performance.now();
        const paso = (t: number) => {
          const p = Math.min(1, (t - inicio) / duracion);
          const suave = 1 - (1 - p) ** 3; // ease-out
          setMostrado(valor * suave);
          if (p < 1) marco = requestAnimationFrame(paso);
        };
        setMostrado(0);
        marco = requestAnimationFrame(paso);
      },
      { threshold: 0.6 },
    );
    obs.observe(nodo);
    return () => {
      obs.disconnect();
      cancelAnimationFrame(marco);
    };
  }, [valor, duracion]);

  return (
    <span ref={ref} className="tabular">
      <span aria-hidden="true">{formato.format(mostrado)}</span>
      <span className="sr-only">{formato.format(valor)}</span>
    </span>
  );
}
