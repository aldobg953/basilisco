"use client";
// "¡Misión cumplida!": dos manos que se acercan con una chispa entre ellas (guiño a La creación de Adán),
// la insignia hace pop y el check se dibuja. Con movimiento reducido aparece completa.
import { useEffect, useRef } from "react";

import Image from "next/image";
import adanIzq from "../_piezas/adan-izq.jpg";
import adanDer from "../_piezas/adan-der.jpg";

export function Celebracion({
  nombre,
  titulo,
  campamento,
  onVerMontana,
}: {
  nombre: string;
  titulo: string;
  campamento: number;
  onVerMontana: () => void;
}) {
  const boton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const t = setTimeout(() => boton.current?.focus({ preventScroll: true }), 950);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onVerMontana();
    window.addEventListener("keydown", esc);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", esc);
    };
  }, [onVerMontana]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="celebra-titulo"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#172661]/[0.985] px-6 text-[#ffffff]"
    >
      <div className="mv-hoja w-full max-w-[360px] text-center">
        <figure className="overflow-hidden rounded-[4px] bg-[#ffffff] p-1.5 shadow-[0_20px_40px_-16px_rgb(0_0_0/0.6)]">
          <div className="mv-celebra mv-trama bg-[#ffffff]">
            {/* La creación de Adán (Miguel Ángel, c. 1512, dominio público) en tinta azul: las manos se acercan. */}
            <Image src={adanIzq} alt="" className="mv-mano mv-mano--i" priority sizes="320px" />
            <Image src={adanDer} alt="" className="mv-mano mv-mano--d" priority sizes="320px" />
            {Array.from({ length: 10 }, (_, i) => (
              <span key={i} className="mv-chispa" style={{ "--a": `${i * 36}deg` } as React.CSSProperties} />
            ))}
            <div className="mv-insignia">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#0e1740" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path className="mv-check" pathLength={1} d="M5 12.5 10 17 19 7" />
              </svg>
            </div>
          </div>
          <figcaption className="px-1.5 pb-0.5 pt-2 text-left text-[11px] text-[#4d586b]">La creación de Adán, Miguel Ángel (c. 1512)</figcaption>
        </figure>
        <h2 id="celebra-titulo" className="mv-titular mv-despues mt-8 text-[40px]" style={{ "--t": "720ms" } as React.CSSProperties}>
          ¡Misión cumplida!
        </h2>
        <p className="mv-despues mt-3 text-[16px] leading-relaxed text-[#dde3fb]" style={{ "--t": "780ms" } as React.CSSProperties}>
          {nombre} terminó “{titulo}”. Tramo registrado: ya va en {campamento >= 4 ? "la cumbre" : campamento === 0 ? "la salida" : `el campamento ${campamento} de 3`}. La maestra ve la foto mañana temprano.
        </p>
        <button
          ref={boton}
          type="button"
          onClick={onVerMontana}
          className="mv-boton mv-boton--lago mv-despues mt-7 w-full"
          style={{ "--t": "940ms" } as React.CSSProperties}
        >
          Ver la montaña de {nombre}
        </button>
      </div>
    </div>
  );
}
