"use client";
// La barra del gimnasio en versión primaria: dos discos, uno por pista. Al pedir pista, el de afuera sale volando
// (mismo gesto que la Rutina universitaria de /rutina, clase .mv-disco-fuera de app/papas/movimiento.css).
// Con movimiento reducido el disco solo desaparece.
import { useEffect, useRef, useState } from "react";
import { DISCOS } from "../_lib/rutina";

export function Barra({ discos, tono = "noche" }: { discos: number; tono?: "noche" | "papel" }) {
  const [saliendo, setSaliendo] = useState<number | null>(null);
  const previo = useRef(discos);
  useEffect(() => {
    if (discos < previo.current) {
      const quitado = discos;
      previo.current = discos;
      const t0 = setTimeout(() => setSaliendo(quitado), 0);
      const t1 = setTimeout(() => setSaliendo(null), 400);
      return () => {
        clearTimeout(t0);
        clearTimeout(t1);
      };
    }
    previo.current = discos;
  }, [discos]);

  const eje = tono === "noche" ? "bg-[#8e9fec]" : "bg-[#aeb7c5]";
  const placa = tono === "noche" ? "bg-[#fbf8f1]" : "bg-[#2340c8]";
  // Disco 0 a la izquierda, disco 1 a la derecha: se quita primero el de la derecha.
  const disco = (k: number) => {
    const visible = k < discos || k === saliendo;
    return <span key={k} className={`block h-11 w-3 rounded-[2px] ${placa} ${visible ? "" : "opacity-0"} ${k === saliendo ? "mv-disco-fuera" : ""}`} />;
  };
  const texto = discos === DISCOS ? "Barra completa" : discos === 0 ? "Sin discos" : `Queda ${discos} disco`;
  return (
    <div className="flex items-center" role="img" aria-label={`${texto}: ${discos} de ${DISCOS} discos`}>
      <span className={`h-1.5 w-4 rounded-l ${eje}`} />
      {disco(0)}
      <span className={`h-1.5 w-16 ${eje}`} />
      {disco(1)}
      <span className={`h-1.5 w-4 rounded-r ${eje}`} />
    </div>
  );
}

/** Barra de avance en segmentos, uno por ejercicio: sin pistas en tinta, con pistas en azul claro, el actual achurado. */
export function Segmentos({ total, actual, hechos }: { total: number; actual: number; hechos: ("sola" | "con-pistas" | "para-clase")[] }) {
  return (
    <ol className="flex flex-1 gap-1.5" aria-label={`Ejercicio ${Math.min(actual + 1, total)} de ${total}`}>
      {Array.from({ length: total }, (_, k) => {
        const r = hechos[k];
        const clase = r
          ? r === "sola"
            ? "bg-[#2340c8]"
            : r === "con-pistas"
              ? "bg-[#8e9fec]"
              : "bg-[#dccca9]"
          : k === actual
            ? "mv-achurado bg-[#eef1fd] text-[#8e9fec]"
            : "bg-[#ebdfc6]";
        return <li key={k} className={`h-2 flex-1 rounded-full transition-colors duration-200 ${clase}`} />;
      })}
    </ol>
  );
}
