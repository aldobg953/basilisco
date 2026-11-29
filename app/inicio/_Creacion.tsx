"use client";
// Héroe de la portada: La creación de Adán en puntillismo azul sobre papel, a pantalla completa.
// Coreografía por scroll (sticky): Adán y el Creador (dos recortes con fondo transparente) se acercan
// hasta tocarse; salta la chispa con ondas y un remolino puntillista que gira.
// Funciona en todos los navegadores (progreso por scroll con rAF). Con "reducir movimiento" o ?unida se ve el final.
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import "./creacion.css";

const tramo = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function Destello({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <path d="M20 0 C21.6 12 28 18.4 40 20 C28 21.6 21.6 28 20 40 C18.4 28 12 21.6 0 20 C12 18.4 18.4 12 20 0Z" fill="currentColor" />
      <circle cx="20" cy="20" r="3.2" fill="#fbf8f1" />
    </svg>
  );
}

/** Remolino puntillista: tres brazos de puntos que se abren en espiral (como en la lámina de la marca). */
function Remolino() {
  const puntos = useMemo(() => {
    const out: { x: number; y: number; r: number }[] = [];
    for (let brazo = 0; brazo < 3; brazo++) {
      for (let i = 0; i < 150; i++) {
        const t = i / 150;
        const ang = brazo * ((Math.PI * 2) / 3) + t * Math.PI * 3.2;
        const rad = 18 + t * 300;
        const jitter = Math.sin(i * 12.9898 + brazo * 78.233) * 6;
        out.push({ x: Math.cos(ang) * (rad + jitter), y: Math.sin(ang) * (rad + jitter), r: 1.2 + (1 - t) * 2.4 });
      }
    }
    return out;
  }, []);
  return (
    <svg viewBox="-340 -340 680 680" className="h-full w-full" aria-hidden>
      <g className="cre-giro">
        {puntos.map((p, i) => (
          <circle key={i} cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r={p.r.toFixed(2)} />
        ))}
      </g>
    </svg>
  );
}

// Posiciones en la lámina (2600x1210), en % del ancho y del alto
const CONTACTO = { x: 37.9, y: 45 };
const FONDO = "#f4ecdc";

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
    // Progreso con inercia: el valor mostrado persigue al del scroll, así el movimiento se siente suave.
    let raf = 0;
    let actual = 0;
    const objetivo = () => {
      const r = el.getBoundingClientRect();
      const recorrido = r.height - window.innerHeight;
      return recorrido > 0 ? Math.min(1, Math.max(0, -r.top / recorrido)) : 1;
    };
    const medir = () => {
      const meta = objetivo();
      actual += (meta - actual) * 0.09;
      if (Math.abs(meta - actual) < 0.0005) actual = meta;
      setP(actual);
      raf = actual === meta ? 0 : requestAnimationFrame(medir);
    };
    const pedir = () => {
      if (!raf) raf = requestAnimationFrame(medir);
    };
    actual = objetivo();
    setP(actual);
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    return () => {
      window.removeEventListener("scroll", pedir);
      window.removeEventListener("resize", pedir);
      cancelAnimationFrame(raf);
    };
  }, []);

  const junta = tramo(0, 0.6, p); // las figuras se acercan hasta tocarse
  const chispa = tramo(0.56, 0.72, p); // destello, ondas y remolino
  const lejos = 1 - junta;
  const camara = 1 + junta * 0.14 - tramo(0.75, 1, p) * 0.08; // se acerca al contacto y luego respira

  const figura = (src: string, estilo: CSSProperties) => (
    <div className="absolute inset-0 will-change-transform" style={estilo}>
      <Image src={src} alt="" fill priority unoptimized className="object-cover [image-rendering:pixelated]" />
    </div>
  );

  return (
    <section ref={ref} className="cre relative h-[300vh]" aria-label="Prende la chispa en cada alumno" style={{ background: FONDO }}>
      <div className="sticky top-0 h-screen overflow-hidden">
        {/* Escenario: el fresco cubre toda la pantalla; Adán y el Creador son dos recortes sobre el papel */}
        <div
          className="absolute top-1/2 left-1/2 aspect-[2600/1210]"
          style={{
            width: "max(100vw, calc(100vh * 2.149))",
            transform: `translate(-${CONTACTO.x + (50 - CONTACTO.x) * 0.55}%, calc(-50% + 13vh)) scale(${camara})`,
            transformOrigin: `${CONTACTO.x}% ${CONTACTO.y}%`,
          }}
        >
          {figura("/inicio/creacion-adan.png", {
            transform: `translate(${-lejos * 9}%, ${lejos * 3}%) rotate(${-lejos * 4}deg)`,
            transformOrigin: "12% 75%",
          })}
          {figura("/inicio/creacion-dios.png", {
            transform: `translate(${lejos * 9}%, ${-lejos * 4}%) rotate(${lejos * 3}deg)`,
            transformOrigin: "80% 45%",
          })}

          {/* Remolino puntillista alrededor del contacto */}
          <div
            className="pointer-events-none absolute aspect-square w-[34%] text-rey-700"
            style={{
              left: `${CONTACTO.x}%`,
              top: `${CONTACTO.y}%`,
              transform: `translate(-50%,-50%) scaleY(0.55) scale(${0.2 + chispa * 0.8}) rotate(${p * 200}deg)`,
              opacity: chispa * 0.8,
            }}
          >
            <Remolino />
          </div>
          {/* Chispa con ondas */}
          <div
            className="pointer-events-none absolute size-[2.4%]"
            style={{ left: `${CONTACTO.x}%`, top: `${CONTACTO.y}%`, transform: `translate(-50%,-50%) scale(${chispa})`, opacity: chispa }}
          >
            <span className="cre-onda" />
            <span className="cre-onda cre-onda-2" />
            <Destello className="cre-latido relative h-full w-full text-lago-400" />
          </div>
        </div>

        {/* Grano de imprenta sobre todo */}
        <span aria-hidden className="cre-grano pointer-events-none absolute inset-0" />

        {/* Texto: arriba, sobre el yeso */}
        <div className="relative mx-auto max-w-6xl px-6 pt-[12vh] md:px-10">
          <h1 className="text-[2.75rem] leading-[0.98] font-medium tracking-[-0.05em] text-rey-700 sm:text-[3.75rem] lg:text-[4.25rem]">
            Prende la{" "}
            <span className="relative whitespace-nowrap">
              chispa
              <Destello className="cre-latido absolute -top-[0.08em] -right-[0.34em] size-[0.32em] text-lago-500" />
            </span>
            <br />
            en cada alumno.
          </h1>
          <p className="mt-4 max-w-[30rem] text-[1.0625rem] leading-relaxed text-rey-900/80 sm:text-[1.1875rem]">
            Graba tu clase y tómale foto a las hojas. Sinapsis te dice quién necesita un empujón.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/panel" className="boton-plastico inline-flex h-11 items-center rounded-full px-5 text-[0.9375rem] font-medium">
              Entrar al panel
            </Link>
            <Link href="/demo" className="inline-flex h-11 items-center rounded-full bg-[#fbf8f1] px-5 text-[0.9375rem] font-medium text-rey-700 ring-1 ring-rey-600/30 transition-colors hover:bg-white">
              Ver el demo
            </Link>
          </div>
        </div>
        <p className="absolute right-6 bottom-5 text-[0.6875rem] text-rey-900/60 md:right-10">Miguel Ángel, La creación de Adán, c. 1512</p>
      </div>
    </section>
  );
}

/** Cierre: fondo azul con grano y la Sierra Tarahumara en puntillismo; el pie de página vive sobre la misma imagen. */
export function CierreSierra({ pie }: { pie?: ReactNode }) {
  return (
    <section id="cierre" className="relative overflow-hidden bg-rey-600 text-[#f4ecdc]">
      <div className="absolute inset-x-0 top-[10%] bottom-0">
        <Image src="/inicio/sierra-punto.jpg" alt="" fill sizes="100vw" quality={80} className="object-cover object-top" />
        <span className="absolute inset-0 bg-gradient-to-b from-rey-600 via-rey-600/10 to-rey-700/60" />
      </div>
      <span aria-hidden className="cre-grano cre-grano-azul pointer-events-none absolute inset-0" />
      <div className="relative mx-auto flex max-w-6xl flex-col items-center px-6 pt-28 pb-[22rem] text-center md:px-10">
        <Destello className="size-6 text-[#f4ecdc]" />
        <h2 className="mt-6 max-w-[16ch] text-[2.75rem] leading-[1.02] font-medium tracking-[-0.045em] sm:text-[4.25rem]">
          Cada alumno, un tramo más cerca de la cumbre.
        </h2>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/panel" className="inline-flex h-12 items-center rounded-full bg-[#f4ecdc] px-6 text-[1rem] font-medium text-rey-700 transition-colors hover:bg-white">
            Entrar al panel
          </Link>
          <Link href="/demo" className="inline-flex h-12 items-center rounded-full px-6 text-[1rem] font-medium text-[#f4ecdc] ring-1 ring-[#f4ecdc]/50 transition-colors hover:bg-white/10">
            Ver el demo
          </Link>
        </div>
      </div>
      {pie}
      <p className="absolute right-6 bottom-16 text-[0.6875rem] text-[#f4ecdc]/70 md:right-10">Barrancas del Cobre, Sierra Tarahumara</p>
    </section>
  );
}
