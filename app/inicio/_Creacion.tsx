"use client";
// Héroe de la portada: La creación de Adán en trama azul, partida en dos. Al hacer scroll las dos mitades
// se acercan hasta que los dedos se tocan y salta la chispa. Sticky + progreso por scroll (funciona en todos
// los navegadores; con "reducir movimiento" se muestra ya unida).
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const CORTE = 37.7; // % del ancho donde se separan las dos mitades (entre los dedos)
const DEDOS_Y = 44; // % del alto donde están los dedos

const suave = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function HeroeCreacion() {
  const ref = useRef<HTMLElement>(null);
  const [p, setP] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || location.search.includes("unida")) {
      const id = requestAnimationFrame(() => setP(1));
      return () => cancelAnimationFrame(id);
    }
    let raf = 0;
    const medir = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const recorrido = r.height - window.innerHeight;
      setP(recorrido > 0 ? Math.min(1, Math.max(0, -r.top / recorrido)) : 1);
    };
    const pedir = () => {
      if (!raf) raf = requestAnimationFrame(medir);
    };
    medir();
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    return () => {
      window.removeEventListener("scroll", pedir);
      window.removeEventListener("resize", pedir);
      cancelAnimationFrame(raf);
    };
  }, []);

  const junta = suave(0, 0.8, p); // 0 = separadas, 1 = se tocan
  const separacion = (1 - junta) * 9; // % de desplazamiento de cada mitad
  const chispa = suave(0.78, 0.92, p);
  const texto2 = suave(0.82, 1, p);

  return (
    <section ref={ref} className="relative h-[230vh] bg-rey-600" aria-label="Un gimnasio para la mente">
      <div className="sticky top-0 flex h-screen flex-col overflow-hidden text-white">
        <div className="mx-auto w-full max-w-6xl px-6 pt-16 md:px-10 md:pt-20">
          <h1 className="max-w-[16ch] text-[3rem] leading-[1] font-medium tracking-[-0.045em] sm:text-[4.75rem]">
            Un gimnasio
            <br />
            para la mente.
          </h1>
          <p
            className="mt-4 h-8 text-[1.25rem] font-medium tracking-[-0.02em] text-white/90 sm:text-[1.5rem]"
            style={{ opacity: texto2, transform: `translateY(${(1 - texto2) * 10}px)` }}
          >
            Prende la chispa en cada alumno.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link href="/" className="inline-flex h-11 items-center rounded-full bg-white px-5 text-[0.9375rem] font-medium text-rey-700 transition-colors hover:bg-white/90">
              Entrar al panel
            </Link>
            <Link href="/demo" className="inline-flex h-11 items-center rounded-full px-5 text-[0.9375rem] font-medium text-white ring-1 ring-white/40 transition-colors hover:bg-white/10">
              Ver el demo
            </Link>
          </div>
        </div>

        <div className="relative mt-auto w-full">
          <div className="relative mx-auto aspect-[2400/1118]" style={{ width: "min(1400px, 112vw, calc((100svh - 28rem) * 2.147))" }}>
            <div
              className="absolute inset-0 will-change-transform"
              style={{ clipPath: `inset(0 ${100 - CORTE - 0.3}% 0 0)`, transform: `translateX(-${separacion}%)` }}
            >
              <Image src="/inicio/creacion-azul.jpg" alt="" fill priority sizes="(min-width: 1250px) 1400px, 112vw" quality={80} className="object-cover" />
            </div>
            <div
              className="absolute inset-0 will-change-transform"
              style={{ clipPath: `inset(0 0 0 ${CORTE - 0.3}%)`, transform: `translateX(${separacion}%)` }}
            >
              <Image src="/inicio/creacion-azul.jpg" alt="" fill priority sizes="(min-width: 1250px) 1400px, 112vw" quality={80} className="object-cover" />
            </div>

            {/* La chispa: un destello pequeño en el punto donde se tocan */}
            <span
              aria-hidden
              className="pointer-events-none absolute size-20"
              style={{ left: `${CORTE}%`, top: `${DEDOS_Y}%`, opacity: chispa, transform: `translate(-50%,-50%) scale(${0.4 + chispa * 0.6})` }}
            >
              <svg viewBox="0 0 100 100" className="h-full w-full">
                <path d="M50 8 C53 38 62 47 92 50 C62 53 53 62 50 92 C47 62 38 53 8 50 C38 47 47 38 50 8Z" fill="#25bda2" />
                <circle cx="50" cy="50" r="5" fill="#ffffff" />
              </svg>
            </span>

            {/* Degradado al pie para que la imagen se funda con la siguiente sección */}
            <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-rey-600 to-transparent" />
          </div>

        </div>
        <p className="absolute right-6 bottom-3 text-[0.6875rem] text-white/60 md:right-10">Miguel Ángel, La creación de Adán, c. 1511</p>
      </div>
    </section>
  );
}

/** Cierre: la Sierra Tarahumara en trama azul, con curvas de nivel y la llamada final. */
export function CierreSierra() {
  return (
    <section id="cierre" className="relative overflow-hidden bg-rey-900 text-white">
      <div className="absolute inset-0">
        <Image src="/inicio/sierra-azul.jpg" alt="" fill sizes="100vw" quality={75} className="object-cover object-bottom opacity-90" />
        <span className="absolute inset-0 bg-gradient-to-b from-rey-900 via-rey-900/55 to-transparent" />
      </div>
      <svg aria-hidden viewBox="0 0 1200 300" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-1/2 w-full opacity-40">
        {Array.from({ length: 9 }, (_, k) => (
          <path
            key={k}
            d={`M0 ${120 + k * 22} C 180 ${70 + k * 20}, 320 ${170 + k * 18}, 520 ${100 + k * 21} S 860 ${60 + k * 22}, 1200 ${130 + k * 19}`}
            fill="none"
            stroke="#dfe6ff"
            strokeWidth="1"
          />
        ))}
      </svg>
      <div className="relative mx-auto flex min-h-[38rem] max-w-6xl flex-col justify-center px-6 py-28 md:px-10">
        <p className="text-chico text-white/70">Hecho en Chihuahua</p>
        <h2 className="mt-3 max-w-[18ch] text-[2.75rem] leading-[1.02] font-medium tracking-[-0.045em] sm:text-[4.25rem]">
          Cada alumno, un tramo más cerca de la cumbre.
        </h2>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/" className="inline-flex h-12 items-center rounded-full bg-white px-6 text-[1rem] font-medium text-rey-700 transition-colors hover:bg-white/90">
            Entrar al panel
          </Link>
          <Link href="/demo" className="inline-flex h-12 items-center rounded-full px-6 text-[1rem] font-medium text-white ring-1 ring-white/40 transition-colors hover:bg-white/10">
            Ver el demo
          </Link>
        </div>
        <p className="mt-16 text-[0.6875rem] text-white/50">Barrancas del Cobre, Sierra Tarahumara</p>
      </div>
    </section>
  );
}
