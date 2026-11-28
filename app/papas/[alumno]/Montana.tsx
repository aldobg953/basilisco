"use client";
// La montaña del alumno: sierra con curvas de nivel, sendero que se dibuja y un escalador
// que avanza por el mismo trazo (getPointAtLength, funciona igual en Firefox y Chrome).
import { useEffect, useId, useRef, useState } from "react";
import { Chispa } from "../_piezas/Marca";
import { CAMPAMENTOS, campamentoDe } from "@/app/_lib/papas";

const RUTA = "M 22 160 C 64 154, 92 142, 110 128 S 146 116, 166 103 S 204 92, 214 76 S 240 52, 262 25";
const CRESTA = "M0 128 L38 112 L62 118 L96 92 L120 100 L150 74 L176 82 L214 46 L236 54 L262 22 L288 50 L306 44 L340 76";
const FRENTE = `${CRESTA} L340 172 L0 172 Z`;
const LEJOS = "M0 172 L0 92 L34 80 L60 88 L98 56 L126 70 L162 44 L194 60 L230 30 L250 40 L284 18 L312 34 L340 26 L340 172 Z";

const DURACION = 1100;
// Aproximación de cubic-bezier(.45,.05,.2,1): arranque pesado, cima suave.
const subida = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function reduceMovimiento() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function Montana({ progreso, nombre }: { progreso: number; nombre: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const ruta = useRef<SVGPathElement>(null);
  // Progreso mostrado (0..1) y posición del escalador; anima hacia `progreso`.
  const [vista, setVista] = useState({ d: 0, x: 22, y: 160 });
  const [puntos, setPuntos] = useState<{ x: number; y: number }[]>([]);
  const actual = useRef(0);

  // El escalador sube del valor anterior al nuevo (y ubica los campamentos sobre el sendero).
  useEffect(() => {
    const p = ruta.current;
    if (!p) return;
    const L = p.getTotalLength();
    const punto = (v: number) => {
      const pt = p.getPointAtLength(L * v);
      return { x: pt.x, y: pt.y };
    };
    const mover = (v: number) => {
      actual.current = v;
      setVista({ d: v, ...punto(v) });
    };
    const desde = actual.current;
    const hasta = progreso;
    let raf = 0;
    const t0 = performance.now() + (reduceMovimiento() ? -DURACION : 150);
    const paso = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - t0) / DURACION));
      mover(desde + (hasta - desde) * subida(k));
      if (k < 1) raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame((t) => {
      setPuntos(CAMPAMENTOS.map((c) => punto(c.en)));
      paso(t);
    });
    return () => cancelAnimationFrame(raf);
  }, [progreso]);

  const d = vista.d;
  const pos = vista;
  // Sin números que cuentan: el texto dice el valor final; solo el escalador se mueve.
  const camp = campamentoDe(progreso);
  const pct = Math.round(progreso * 100);
  const campVisto = campamentoDe(d);

  return (
    <div>
      <svg
        viewBox="0 0 340 172"
        className="block h-auto w-full overflow-visible"
        role="img"
        aria-label={`Montaña de ${nombre}: lleva ${Math.round(progreso * 100)}% de la subida, ${CAMPAMENTOS[campamentoDe(progreso)].nombre}.`}
      >
        <defs>
          <pattern id={`trama-${id}`} width="5" height="5" patternUnits="userSpaceOnUse">
            <circle cx="1.5" cy="1.5" r="0.8" fill="#2340c8" opacity="0.35" />
          </pattern>
          <clipPath id={`frente-${id}`}>
            <path d={FRENTE} />
          </clipPath>
        </defs>
        {/* Sierra lejana con puntillismo */}
        <path d={LEJOS} fill="#dde3fb" />
        <path d={LEJOS} fill={`url(#trama-${id})`} />
        {/* Sierra del frente con curvas de nivel */}
        <path d={FRENTE} fill="#2340c8" />
        <g clipPath={`url(#frente-${id})`} fill="none" stroke="#fbf8f1" strokeOpacity="0.22" strokeWidth="0.9">
          {[10, 22, 36, 52, 70, 90].map((dy, i) => (
            <path key={dy} d={CRESTA} transform={`translate(${i % 2 ? 4 : -3} ${dy})`} />
          ))}
        </g>
        <path d={CRESTA} fill="none" stroke="#1c33a3" strokeWidth="1.2" />
        {/* Sendero por recorrer y rastro recorrido */}
        <path ref={ruta} d={RUTA} fill="none" stroke="#fbf8f1" strokeOpacity="0.55" strokeWidth="2.2" strokeDasharray="1.5 5" strokeLinecap="round" />
        <path
          d={RUTA}
          pathLength={100}
          fill="none"
          stroke="#25bda2"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeDasharray="100 100"
          strokeDashoffset={100 - d * 100}
        />
        {/* Campamentos */}
        {puntos.slice(1, 4).map((c, i) => {
          const alcanzado = campVisto >= i + 1;
          return (
            <g key={i} transform={`translate(${c.x} ${c.y})`}>
              <path d="M-6 3 L0 -7 L6 3 Z" fill={alcanzado ? "#25bda2" : "#fbf8f1"} stroke="#0e1740" strokeWidth="1" strokeLinejoin="round" />
              <path d="M-1.4 3 L0 0 L1.4 3 Z" fill="#0e1740" />
            </g>
          );
        })}
        {/* Cumbre */}
        <g transform="translate(250 1)">
          <Chispa tamano={24} />
        </g>
        {/* Escalador */}
        <g transform={`translate(${pos.x} ${pos.y})`}>
          <circle r="11" fill="#25bda2" opacity="0.25" />
          <circle r="7.5" fill="#fbf8f1" stroke="#0e1740" strokeWidth="1.6" />
          <circle r="3" fill="#0e1740" />
        </g>
      </svg>
      <div className="mt-3 flex items-end justify-between gap-4 text-sm text-[#4d586b]">
        <span className="pb-1">
          {camp === 0 ? (
            "Saliendo del valle"
          ) : camp === 4 ? (
            <b className="text-[#0e1740]">¡En la cumbre!</b>
          ) : (
            <>
              Va en el <b className="text-[#0e1740]">campamento {camp}</b> de 3
            </>
          )}
        </span>
        <span className="text-right leading-tight">
          <b className="block tabular-nums text-[34px] font-light tracking-[-0.05em] text-[#0e1740]">{pct}%</b>
          de la subida
        </span>
      </div>
    </div>
  );
}
