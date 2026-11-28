"use client";
// Rutina de primaria: un ejercicio por pantalla (Duolingo ABC), hecho en papel. El celular solo marca el ritmo.
// Cada ejercicio empieza con la barra cargada (2 discos); cada pista quita uno. Las pistas van de la pregunta general
// a la pista concreta del banco y nunca traen la respuesta. Si hay comprobación y no sale, "Casi" sin rojo; a la segunda,
// se queda "para clase". Cierra con "¿cómo lo resolviste?" y con la misión en papel.
// Todo es local (banco estático): funciona sin red. ?fin=1 congela las animaciones (capturas).
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icono, Racha } from "@/components/ui";
import { getRevisiones } from "@/lib/almacen";
import type { Alumno } from "@/lib/tipos";
import { getAnalisis } from "@/app/_lib/vista";
import { errorEnPalabrasDePapa } from "@/app/_lib/papas";
import { CurvasNivel } from "@/app/papas/_piezas/Marca";
import adanIzq from "@/app/papas/_piezas/adan-izq.jpg";
import adanDer from "@/app/papas/_piezas/adan-der.jpg";
import {
  armarRutina,
  diaLocal,
  diasConRutina,
  DISCOS,
  getRutinas,
  guardarRutina,
  rachaActual,
  resumen,
  tiraDeDias,
  type RegistroEjercicio,
  type Resultado,
  type Rutina,
} from "../_lib/rutina";
import { Barra, Segmentos } from "./Barra";

type Fase = "haciendo" | "comprobando" | "casi" | "bien" | "para-clase";
type Paso = { tipo: "intro" } | { tipo: "ejercicio"; i: number } | { tipo: "como" } | { tipo: "fin"; guardado: boolean };

const COMO = ["Dibujé", "Doblé o partí papel", "Conté las partes", "Le pregunté a alguien de mi casa", "Todavía no sé"];

/** Lo que revisa el niño en su hoja después de un ejercicio de dibujo (sin comprobación en el celular). */
const REVISA: Record<string, string> = {
  Representación: "Antes de seguir, revisa tu dibujo: ¿todas tus partes son del mismo tamaño?",
  Comparación: "Antes de seguir, revisa: ¿dibujaste los dos enteros del mismo tamaño?",
  Lectura: "Antes de seguir, léelo en voz alta como lo escribiste.",
};
const REVISA_CALENTAMIENTO = "Antes de seguir, revisa: ¿tus dos mitades son del mismo tamaño?";

export function RutinaFlujo({ alumno }: { alumno: Alumno }) {
  const [rutina, setRutina] = useState<Rutina | null>(null);
  const [mision, setMision] = useState<string | null>(null);
  const [paso, setPaso] = useState<Paso>({ tipo: "intro" });
  const [registros, setRegistros] = useState<RegistroEjercicio[]>([]);
  const [congelado, setCongelado] = useState(false);
  const titulo = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      let revisiones: ReturnType<typeof getRevisiones> = [];
      try {
        revisiones = getRevisiones();
      } catch {
        revisiones = [];
      }
      try {
        setMision(getAnalisis().reportes.find((r) => r.alumnoId === alumno.id)?.mision.titulo ?? null);
      } catch {
        setMision(null);
      }
      setRutina(armarRutina(alumno.id, revisiones, getRutinas(alumno.id).length));
      setCongelado(new URLSearchParams(window.location.search).has("fin"));
    }, 0);
    return () => clearTimeout(t);
  }, [alumno.id]);

  // Al cambiar de pantalla, el foco va al título: el lector de pantalla anuncia dónde está.
  useEffect(() => {
    titulo.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [paso]);

  const inicio = `/composer/primaria/${alumno.id}`;
  const total = rutina?.ejercicios.length ?? 0;

  const terminarEjercicio = (r: RegistroEjercicio) => {
    const nuevos = [...registros, r];
    setRegistros(nuevos);
    if (paso.tipo === "ejercicio" && paso.i + 1 < total) setPaso({ tipo: "ejercicio", i: paso.i + 1 });
    else setPaso({ tipo: "como" });
  };

  const cerrar = (como: string | null) => {
    const ahora = new Date();
    const guardado = guardarRutina(alumno.id, { fecha: ahora.toISOString(), dia: diaLocal(ahora), ejercicios: registros, comoLoResolvi: como });
    setPaso({ tipo: "fin", guardado });
  };

  return (
    <div className={`vista-alumno mv-escena ${congelado ? "mv-congelado" : ""}`}>
      <div className="mv-telefono flex flex-col">
        {/* Barra superior: salir y avance */}
        <div className="flex items-center gap-3 px-4 pt-5 pb-2">
          <Link href={inicio} className="mv-enlace grid size-11 shrink-0 place-items-center rounded-full text-[#4d586b] hover:bg-[#ebdfc6]" aria-label="Salir de la rutina">
            <Icono nombre="close" tamano={26} />
          </Link>
          {rutina && paso.tipo !== "intro" && paso.tipo !== "fin" ? (
            <Segmentos total={total} actual={paso.tipo === "ejercicio" ? paso.i : total} hechos={registros.map((r) => r.resultado)} />
          ) : (
            <span className="flex-1" />
          )}
        </div>

        <main className="flex flex-1 flex-col px-4 pb-8">
          {!rutina && (
            <div className="mt-6 space-y-3" aria-label="Armando tu rutina">
              <div className="mv-esqueleto h-10 w-3/4" />
              <div className="mv-esqueleto h-5 w-full" />
              <div className="mv-esqueleto h-48 w-full" />
            </div>
          )}

          {rutina && paso.tipo === "intro" && (
            <Intro rutina={rutina} nombre={alumno.nombre} titulo={titulo} onEmpezar={() => setPaso({ tipo: "ejercicio", i: 0 })} />
          )}

          {rutina && paso.tipo === "ejercicio" && (
            <Ejercicio
              key={paso.i}
              rutina={rutina}
              i={paso.i}
              titulo={titulo}
              ultimo={paso.i + 1 === total}
              onTerminar={terminarEjercicio}
            />
          )}

          {paso.tipo === "como" && <ComoLoResolviste titulo={titulo} onElegir={cerrar} />}

          {paso.tipo === "fin" && (
            <Fin alumnoId={alumno.id} nombre={alumno.nombre} registros={registros} mision={mision} guardado={paso.guardado} titulo={titulo} inicio={inicio} />
          )}
        </main>
      </div>
    </div>
  );
}

type RefTitulo = React.RefObject<HTMLHeadingElement | null>;

function Intro({ rutina, nombre, titulo, onEmpezar }: { rutina: Rutina; nombre: string; titulo: RefTitulo; onEmpezar: () => void }) {
  const entrena = rutina.tipos.map(errorEnPalabrasDePapa);
  return (
    <div className="mv-entra flex flex-1 flex-col">
      <h1 ref={titulo} tabIndex={-1} className="mv-titular mt-4 text-[38px] outline-none">
        Tu rutina de hoy, {nombre}
      </h1>
      <p className="mt-3 text-[17px] leading-relaxed text-[#3c4555]">
        {rutina.ejercicios.length} ejercicios. Ten a la mano tu hoja y un lápiz: todo se hace en papel.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {rutina.modo === "errores" ? (
          entrena.map((t) => (
            <span key={t} className="mv-chip">
              Entrenas: {t}
            </span>
          ))
        ) : (
          <span className="mv-chip mv-chip--ok">Repaso de lo que ya dejaste atrás</span>
        )}
      </div>

      <div className="relative mt-6 overflow-hidden rounded-[4px] bg-[#172661] p-5 pb-14 text-[#fbf8f1]">
        <div className="flex items-center justify-between gap-4">
          <p className="text-[15px] leading-relaxed text-[#dde3fb]">
            Cada ejercicio empieza con la barra cargada. Si pides una pista, se quita un disco. Pedir pista también es entrenar.
          </p>
          <Barra discos={DISCOS} />
        </div>
        <CurvasNivel color="#8e9fec" className="pointer-events-none absolute inset-x-0 bottom-0 h-12 opacity-60" />
      </div>

      <div className="mt-auto pt-8">
        <button type="button" className="mv-boton w-full" onClick={onEmpezar}>
          Empezar
        </button>
      </div>
    </div>
  );
}

function Ejercicio({
  rutina,
  i,
  titulo,
  ultimo,
  onTerminar,
}: {
  rutina: Rutina;
  i: number;
  titulo: RefTitulo;
  ultimo: boolean;
  onTerminar: (r: RegistroEjercicio) => void;
}) {
  const e = rutina.ejercicios[i];
  const [pistas, setPistas] = useState(0);
  const [fase, setFase] = useState<Fase>("haciendo");
  const [descartadas, setDescartadas] = useState<number[]>([]);
  const hoja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (fase === "casi" || fase === "bien" || fase === "para-clase") hoja.current?.focus();
  }, [fase]);

  const resultado: Resultado = fase === "para-clase" ? "para-clase" : pistas === 0 ? "sola" : "con-pistas";
  const terminar = () => onTerminar({ id: e.id, tipo: e.tipo, pistas, resultado });

  const yaLoHice = () => setFase(e.comprueba ? "comprobando" : "bien");
  const pedirPista = () => {
    setPistas((n) => Math.min(DISCOS, n + 1));
    setFase("haciendo");
  };
  const elegir = (k: number) => {
    if (!e.comprueba) return;
    if (k === e.comprueba.correcta) return setFase("bien");
    const nuevas = [...descartadas, k];
    setDescartadas(nuevas);
    // Al segundo intento que no sale, se queda para clase: nunca se deja una sola opción a la vista (eso sería dar la respuesta).
    setFase(nuevas.length >= 2 ? "para-clase" : "casi");
  };

  const etiqueta = e.tipo ? `Ejercicio ${i} de ${rutina.ejercicios.length - 1}` : "Calentamiento";
  const revisa = e.tipo ? (REVISA[e.tipo] ?? REVISA_CALENTAMIENTO) : REVISA_CALENTAMIENTO;

  return (
    <div className="mv-entra flex flex-1 flex-col">
      <div className="relative mt-2 overflow-hidden rounded-[4px] bg-[#172661] p-5 pb-16 text-[#fbf8f1] shadow-[0_16px_32px_-12px_rgb(14_23_64/0.45)]">
        <p className="text-[13px] text-[#bcc7f5]">
          <span className="block font-semibold text-[#fbf8f1]">{etiqueta}</span>
          {e.tipo && <span className="block">Entrenas: {errorEnPalabrasDePapa(e.tipo)}</span>}
        </p>
        <h1 ref={titulo} tabIndex={-1} className="mt-4 text-[26px] font-light leading-snug tracking-[-0.02em] outline-none">
          {e.enunciado}
        </h1>
        <p className="mt-3 flex items-center gap-1.5 text-[14px] text-[#92e0cf]">
          <Icono nombre="edit" /> Hazlo en tu hoja.
        </p>

        <div className="mt-5 flex items-center justify-between rounded-[4px] border border-[#fbf8f1]/12 bg-[#fbf8f1]/[0.05] px-4 py-3">
          <p className="text-[13px] font-medium text-[#bcc7f5]" aria-live="polite">
            {pistas === 0 ? "Barra completa" : pistas === 1 ? "Con 1 pista" : "Con 2 pistas"}
          </p>
          <Barra discos={DISCOS - pistas} />
        </div>

        <div className="mt-4 grid gap-2" aria-live="polite">
          {e.pistas.slice(0, pistas).map((p, k) => (
            <div key={k} className="mv-entra rounded-[4px] bg-[#fbf8f1] p-3.5 text-[15px] leading-relaxed text-[#0e1740]">
              <b className="text-[#2340c8]">Pista {k + 1}.</b> {p}
            </div>
          ))}
        </div>
        <CurvasNivel color="#8e9fec" className="pointer-events-none absolute inset-x-0 bottom-0 h-12 opacity-60" />
      </div>

      {fase === "haciendo" && (
        <div className="mt-auto grid gap-2 pt-6">
          <button type="button" className="mv-boton w-full" onClick={yaLoHice}>
            Ya lo hice en mi hoja
          </button>
          {pistas < DISCOS ? (
            <button type="button" className="mv-boton mv-boton--claro w-full" onClick={pedirPista}>
              Me atoré: quiero una pista
            </button>
          ) : (
            <button type="button" className="mv-enlace mx-auto mt-1 min-h-12 rounded px-3 text-[15px] font-semibold text-[#2340c8] hover:underline" onClick={() => setFase("para-clase")}>
              Lo dejo para platicarlo en clase
            </button>
          )}
        </div>
      )}

      {fase === "comprobando" && e.comprueba && (
        <div className="mv-entra mt-6">
          <p className="text-[19px] font-medium tracking-[-0.01em]">{e.comprueba.pregunta}</p>
          <p className="mt-1 text-[14px] text-[#4d586b]">Toca lo que escribiste en tu hoja.</p>
          <div className="mt-4 grid gap-2">
            {e.comprueba.opciones.map((o, k) => {
              const fuera = descartadas.includes(k);
              return (
                <button
                  key={o}
                  type="button"
                  disabled={fuera}
                  onClick={() => elegir(k)}
                  className={`mv-enlace min-h-14 w-full rounded-full px-5 text-left text-[18px] tabular-nums transition-colors ${
                    fuera
                      ? "border border-dashed border-[#aeb7c5] text-[#667186]"
                      : "bg-[#fbf8f1] font-medium shadow-[0_0_0_1px_#dccca9,0_1px_2px_0_rgb(14_23_64/0.06)] hover:bg-white active:bg-[#ebdfc6]"
                  }`}
                >
                  {o}
                  {fuera && <span className="sr-only"> (ya lo probaste)</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {(fase === "casi" || fase === "bien" || fase === "para-clase") && (
        <div className="mt-auto pt-6">
        <div ref={hoja} tabIndex={-1} role="status" className="mv-hoja rounded-[4px] bg-[#fbf8f1] p-5 shadow-[0_0_0_1px_#dccca9,0_-12px_28px_-16px_rgb(14_23_64/0.35)] outline-none">
          {fase === "casi" && (
            <>
              <p className="text-[22px] font-light tracking-[-0.02em]">Casi. Mira tu dibujo otra vez.</p>
              <p className="mt-1.5 text-[15px] text-[#3c4555]">Equivocarse aquí no cuenta en contra: así se entrena.</p>
              <div className="mt-4 grid gap-2">
                {pistas < DISCOS && (
                  <button type="button" className="mv-boton w-full" onClick={pedirPista}>
                    Ver una pista
                  </button>
                )}
                <button type="button" className={`mv-boton w-full ${pistas < DISCOS ? "mv-boton--claro" : ""}`} onClick={() => setFase("comprobando")}>
                  Intentar otra vez
                </button>
              </div>
            </>
          )}
          {fase === "bien" && (
            <>
              <p className="flex items-center gap-2 text-[22px] font-light tracking-[-0.02em]">
                <Icono nombre="check_circle" relleno className="text-[#0b6b5c]" /> {e.comprueba ? "Eso es." : "Listo."}
              </p>
              <p className="mt-1.5 text-[15px] text-[#3c4555]">
                {e.comprueba
                  ? pistas === 0
                    ? "Lo comprobaste en tu hoja, con la barra completa."
                    : `Lo comprobaste en tu hoja, con ${pistas === 1 ? "1 pista" : "2 pistas"}.`
                  : revisa}
              </p>
              <button type="button" className="mv-boton mv-boton--lago mt-4 w-full" onClick={terminar}>
                {ultimo ? "Terminar" : "Siguiente"}
              </button>
            </>
          )}
          {fase === "para-clase" && (
            <>
              <p className="text-[22px] font-light tracking-[-0.02em]">Este lo platicas en clase.</p>
              <p className="mt-1.5 text-[15px] text-[#3c4555]">Tu maestra lo ve contigo. El intento cuenta: ya sabes dónde se te atora.</p>
              <button type="button" className="mv-boton mt-4 w-full" onClick={terminar}>
                {ultimo ? "Terminar" : "Siguiente"}
              </button>
            </>
          )}
        </div>
        </div>
      )}
    </div>
  );
}

function ComoLoResolviste({ titulo, onElegir }: { titulo: RefTitulo; onElegir: (como: string | null) => void }) {
  return (
    <div className="mv-entra flex flex-1 flex-col">
      <h1 ref={titulo} tabIndex={-1} className="mv-titular mt-4 text-[36px] outline-none">
        ¿Cómo lo resolviste?
      </h1>
      <p className="mt-3 text-[16px] text-[#3c4555]">Toca lo que más hiciste. No hay respuesta mala.</p>
      <div className="mt-6 grid gap-2">
        {COMO.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => onElegir(c)}
            className="mv-enlace min-h-14 w-full rounded-full bg-[#fbf8f1] px-5 text-left text-[17px] font-medium shadow-[0_0_0_1px_#dccca9,0_1px_2px_0_rgb(14_23_64/0.06)] hover:bg-white active:bg-[#ebdfc6]"
          >
            {c}
          </button>
        ))}
      </div>
      <button type="button" className="mv-enlace mx-auto mt-4 min-h-12 rounded px-3 text-[14px] text-[#4d586b] underline decoration-dotted underline-offset-4" onClick={() => onElegir(null)}>
        Saltar esta pregunta
      </button>
    </div>
  );
}

function Fin({
  alumnoId,
  nombre,
  registros,
  mision,
  guardado,
  titulo,
  inicio,
}: {
  alumnoId: string;
  nombre: string;
  registros: RegistroEjercicio[];
  mision: string | null;
  guardado: boolean;
  titulo: RefTitulo;
  inicio: string;
}) {
  const [hoy] = useState(() => new Date());
  const rutinas = getRutinas(alumnoId);
  // Si no se pudo guardar, la racha de hoy se muestra igual: el esfuerzo pasó aunque el celular no lo recuerde.
  const dias = diasConRutina(rutinas);
  if (!guardado) dias.add(diaLocal(hoy));
  const r = resumen(registros);
  const partes = [
    r.sola && `${r.sola} con la barra completa`,
    r.conPistas && `${r.conPistas} con pista`,
    r.paraClase && `${r.paraClase} para platicar en clase`,
  ].filter(Boolean) as string[];
  const frase = partes.length > 1 ? `${partes.slice(0, -1).join(", ")} y ${partes[partes.length - 1]}` : partes[0];

  return (
    <div className="flex flex-1 flex-col">
      {/* El momento de logro: las manos de La creación de Adán se acercan y salta la única chispa de la pantalla. */}
      <figure className="mv-hoja mt-2 overflow-hidden rounded-[4px] bg-[#fbf8f1] p-1.5 shadow-[0_0_0_1px_#dccca9,0_12px_28px_-14px_rgb(14_23_64/0.35)]">
        <div className="mv-celebra mv-trama bg-[#fbf8f1]">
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
        <figcaption className="px-1.5 pt-2 pb-0.5 text-[11px] text-[#4d586b]">La creación de Adán, Miguel Ángel (c. 1512)</figcaption>
      </figure>

      <h1 ref={titulo} tabIndex={-1} className="mv-titular mv-despues mt-6 text-[38px] outline-none" style={{ "--t": "720ms" } as React.CSSProperties}>
        Rutina lista, {nombre}.
      </h1>
      <p className="mv-despues mt-2 text-[16px] leading-relaxed text-[#3c4555]" style={{ "--t": "780ms" } as React.CSSProperties}>
        {frase ? `${frase.charAt(0).toUpperCase()}${frase.slice(1)}.` : "Entrenaste hoy."}
        {!guardado && " No pude guardarla en este celular, pero tu hoja sí cuenta."}
      </p>

      <div className="mv-tarjeta mv-despues mt-5 p-4" style={{ "--t": "860ms" } as React.CSSProperties}>
        <Racha titulo="Tu racha" racha={rachaActual(dias, hoy)} dias={tiraDeDias(dias, hoy)} />
      </div>

      <div className="mv-despues mt-3 rounded-[4px] bg-[#172661] p-5 text-[#fbf8f1]" style={{ "--t": "940ms" } as React.CSSProperties}>
        <p className="mv-etiqueta !text-[#92e0cf]">Ahora, a tu hoja</p>
        <p className="mt-2 text-[17px] leading-snug">
          {mision ? `Tu misión de la semana te espera: ${mision}.` : "Guarda tu hoja en la mochila y llévala a clase."}
        </p>
        <Link href={`${inicio}#mision`} className="mv-boton mv-boton--lago mt-4 w-full">
          {mision ? "Ir a mi misión" : "Volver al inicio"}
        </Link>
      </div>
    </div>
  );
}
