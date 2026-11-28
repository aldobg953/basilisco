"use client";
// Práctica rápida: 5 reactivos contra los errores del propio alumno, con el ritmo de una lección corta
// (barra de avance por segmentos, comprobar, hoja de respuesta abajo) y el lenguaje de /rutina:
// cada reactivo pesa 20 kg (4 discos) y cada pregunta guía quita un disco. Sin conteos ni rebotes (docs/refinamiento.md §11).
// Si se acaban las pistas, no se revela la respuesta (AGENTS.md, pedagogía): el reactivo vuelve en otra serie.
// Al terminar: la única chispa de la pantalla (las manos de La creación de Adán), la racha en palabras y la marca contra sí mismo.
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Icono, Racha } from "@/components/ui";
import {
  DISCOS,
  KG_POR_DISCO,
  MAX_PISTAS,
  METODO_TEXTO,
  getPracticas,
  guardarPractica,
  kilosDe,
  resumenPractica,
  semanaDe,
  type ItemPractica,
  type ResultadoReactivo,
} from "@/lib/composer";
import { CurvasNivel } from "@/app/papas/_piezas/Marca";
import adanIzq from "@/app/papas/_piezas/adan-izq.jpg";
import adanDer from "@/app/papas/_piezas/adan-der.jpg";
import { Barra } from "./piezas";

type Serie = { items: ItemPractica[]; origen: "modelo" | "respaldo"; aviso?: string };
type Revision = null | "bien" | "intenta" | "solucion";
type Final = {
  aciertos: number;
  total: number;
  kilos: number;
  pistas: number;
  temas: string[];
  guardado: boolean;
  rachaAntes: number;
  resumen: ReturnType<typeof resumenPractica>;
  dias: ReturnType<typeof semanaDe>;
};

const LETRAS = ["A", "B", "C", "D", "E"];
const FRASES_CARGA = ["Leyendo tus hojas…", "Buscando dónde se te cruza…", "Armando tus 5 reactivos…"];

export function Practica({ alumnoId, nombre, onCerrar }: { alumnoId: string; nombre: string; onCerrar: () => void }) {
  const [serie, setSerie] = useState<Serie | null>(null);
  const [falla, setFalla] = useState(false);
  const [intento, setIntento] = useState(0);
  const [frase, setFrase] = useState(0);
  const [i, setI] = useState(0);
  const [eleccion, setEleccion] = useState<number | null>(null);
  const [pistas, setPistas] = useState(0);
  const [revision, setRevision] = useState<Revision>(null);
  const [descartadas, setDescartadas] = useState<number[]>([]);
  const [resultados, setResultados] = useState<ResultadoReactivo[]>([]);
  const [sacude, setSacude] = useState(0);
  const [final, setFinal] = useState<Final | null>(null);
  const cerrar = useRef<HTMLButtonElement>(null);
  const continuarRef = useRef<HTMLButtonElement>(null);

  // Pide la serie. Sin llave, el servidor manda la de respaldo; si la red falla, se ofrece reintentar.
  useEffect(() => {
    const ctl = new AbortController();
    fetch("/api/composer/practica", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ alumnoId }),
      signal: ctl.signal,
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((s: Serie) => {
        if (!Array.isArray(s.items) || s.items.length === 0) throw new Error("serie vacía");
        setSerie(s);
      })
      .catch(() => {
        if (!ctl.signal.aborted) setFalla(true);
      });
    return () => ctl.abort();
  }, [alumnoId, intento]);

  useEffect(() => {
    if (serie || falla) return;
    const t = setInterval(() => setFrase((n) => (n + 1) % FRASES_CARGA.length), 1600);
    return () => clearInterval(t);
  }, [serie, falla]);

  // Esc cierra; el foco arranca en "Salir" para que el teclado no se quede detrás del diálogo.
  useEffect(() => {
    cerrar.current?.focus({ preventScroll: true });
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onCerrar();
    window.addEventListener("keydown", esc);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", esc);
      document.body.style.overflow = overflow;
    };
  }, [onCerrar]);

  useEffect(() => {
    if (revision) continuarRef.current?.focus({ preventScroll: true });
  }, [revision]);

  const item = serie?.items[i];
  const total = serie?.items.length ?? 5;
  const peso = (DISCOS - pistas) * KG_POR_DISCO;

  function pedirPista() {
    if (revision || pistas >= MAX_PISTAS) return;
    setPistas((p) => p + 1);
  }

  function comprobar() {
    if (!item || eleccion === null || revision) return;
    if (eleccion === item.correcta) return setRevision("bien");
    setDescartadas((d) => [...d, eleccion]);
    setSacude((n) => n + 1);
    if (pistas < MAX_PISTAS) {
      setPistas((p) => p + 1);
      setRevision("intenta");
    } else {
      setRevision("solucion");
    }
  }

  function reintentar() {
    setRevision(null);
    setEleccion(null);
  }

  function continuar() {
    if (!item || !serie) return;
    const nuevos = [...resultados, { errorTipo: item.errorTipo, metodo: item.metodo, correcto: revision === "bien", pistas }];
    setResultados(nuevos);
    setRevision(null);
    setEleccion(null);
    setPistas(0);
    setDescartadas([]);
    if (i + 1 < serie.items.length) return setI(i + 1);

    const rachaAntes = resumenPractica(getPracticas(alumnoId)).racha;
    const guardado = guardarPractica(alumnoId, {
      id: crypto.randomUUID(),
      fecha: new Date().toISOString(),
      origen: serie.origen,
      reactivos: nuevos,
    });
    const series = getPracticas(alumnoId);
    setFinal({
      aciertos: nuevos.filter((r) => r.correcto).length,
      total: nuevos.length,
      kilos: nuevos.reduce((n, r) => n + kilosDe(r), 0),
      pistas: nuevos.reduce((n, r) => n + r.pistas, 0),
      temas: [...new Set(nuevos.map((r) => r.errorTipo))],
      guardado,
      rachaAntes,
      resumen: resumenPractica(series),
      dias: semanaDe(series),
    });
  }

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="practica-titulo" className="vista-alumno fixed inset-0 z-50 overflow-y-auto bg-[#f7f7f8]">
      <div className="mx-auto flex min-h-full max-w-[680px] flex-col px-5 pt-4 pb-40 sm:px-6">
        {/* Barra superior: salir + avance por segmentos (uno por reactivo) */}
        <div className="flex items-center gap-3">
          <button
            ref={cerrar}
            type="button"
            onClick={onCerrar}
            className="mv-enlace grid size-10 shrink-0 place-items-center rounded-full text-[#4d586b] hover:bg-[#ececef] hover:text-[#0e1740]"
          >
            <Icono nombre="close" etiqueta={final ? "Cerrar" : "Salir de la práctica; esta serie no se guarda"} />
          </button>
          <ol className="flex flex-1 gap-1.5" aria-label={`Reactivo ${Math.min(i + 1, total)} de ${total}`}>
            {Array.from({ length: total }, (_, k) => {
              const r = resultados[k];
              const actual = !final && k === i;
              return (
                <li
                  key={k}
                  className={`h-2 flex-1 rounded-full transition-colors duration-200 ${
                    r ? (r.correcto ? (r.pistas === 0 ? "bg-[#2340c8]" : "bg-[#8e9fec]") : "mv-achurado bg-[#ececef] text-[#c8c8ce]") : actual ? "mv-achurado bg-[#eef1fd] text-[#8e9fec]" : "bg-[#e2e2e6]"
                  }`}
                />
              );
            })}
          </ol>
          <span className="w-12 text-right text-[13px] tabular-nums text-[#4d586b]">
            {Math.min(i + (final ? 0 : 1), total)} de {total}
          </span>
        </div>

        {final ? (
          <Fin final={final} nombre={nombre} onCerrar={onCerrar} />
        ) : falla ? (
          <div className="mv-tarjeta mt-16 p-8 text-center">
            <h2 id="practica-titulo" className="mv-titular text-[32px] text-[#2340c8]">
              No pude traer tu serie.
            </h2>
            <p className="mt-3 text-[15px] text-[#4d586b]">Tu avance de antes sigue guardado. Revisa la conexión y lo intento otra vez.</p>
            <button
              type="button"
              className="mv-boton mt-6"
              onClick={() => {
                setFalla(false);
                setIntento((n) => n + 1);
              }}
            >
              Intentar otra vez
            </button>
          </div>
        ) : !serie || !item ? (
          <div className="mt-10" role="status" aria-busy="true">
            <h2 id="practica-titulo" className="sr-only">
              Armando tu práctica
            </h2>
            <p key={frase} className="mv-linea text-[15px] text-[#4d586b]">
              {FRASES_CARGA[frase]} <span className="text-[#aeb7c5]">Puede tardar unos segundos.</span>
            </p>
            <div className="mv-esqueleto mt-4 h-[260px] !rounded-[4px]" />
            <div className="mt-4 grid gap-2">
              {[0, 1, 2, 3].map((k) => (
                <div key={k} className="mv-esqueleto h-14 !rounded-[4px]" />
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="mv-chip mv-chip--neutro">{METODO_TEXTO[item.metodo]}</span>
              <span className="text-[13px] text-[#4d586b]">Ataca: {item.errorTipo}</span>
              {serie.aviso && i === 0 && <span className="w-full text-[12px] text-[#4d586b]">{serie.aviso}</span>}
            </div>

            {/* Problema: tarjeta noche de /rutina con el peso y la barra */}
            <section
              key={`${i}-${sacude}`}
              className={`relative mt-3 overflow-hidden rounded-[4px] bg-[#172661] p-5 pb-14 text-[#ffffff] shadow-[0_16px_32px_-12px_rgb(14_23_64/0.45)] sm:p-6 sm:pb-16 ${sacude && revision !== "bien" ? "mv-sacude" : ""}`}
              aria-labelledby="practica-titulo"
            >
              <h2 id="practica-titulo" className="font-serif text-[24px] leading-snug tracking-[-0.01em] sm:text-[30px]">
                {item.enunciado}
              </h2>
              {item.pasos.length > 0 && (
                <ol className="mt-4 grid gap-1.5 font-serif text-[18px] leading-snug text-[#dde3fb] sm:text-[20px]">
                  {item.pasos.map((p, k) => (
                    <li key={k} className={k === item.pasos.length - 1 ? "text-[#ffffff]" : ""}>
                      {p.split("___").map((parte, n, arr) => (
                        <span key={n}>
                          {parte}
                          {n < arr.length - 1 && (
                            <span className="mx-1 inline-block min-w-12 border-b-2 border-dashed border-[#25bda2] text-center text-[#25bda2]" aria-label="espacio por completar">
                              {revision === "bien" ? item.opciones[item.correcta] : " "}
                            </span>
                          )}
                        </span>
                      ))}
                    </li>
                  ))}
                </ol>
              )}

              <div className="mt-6 flex items-end justify-between gap-4 rounded-[4px] border border-[#ffffff]/12 bg-[#ffffff]/[0.05] px-4 py-3.5">
                <div>
                  <p className="text-[13px] font-medium text-[#bcc7f5]">Peso del reactivo</p>
                  <p className="mt-1 text-[38px] leading-none font-light tracking-[-0.05em] tabular-nums" aria-live="polite">
                    {peso}
                    <span className="ml-1 text-[16px] text-[#bcc7f5]">kg</span>
                  </p>
                </div>
                <Barra discos={DISCOS - pistas} />
              </div>

              {pistas > 0 && (
                <div className="mt-4 grid gap-2" aria-live="polite">
                  {item.pistas.slice(0, pistas).map((p, k) => (
                    <div key={k} className="mv-entra rounded-[4px] bg-[#ffffff] p-3.5 text-[15px] leading-relaxed text-[#0e1740]">
                      <b className="text-[#2340c8]">Pregunta guía {k + 1}.</b> {p}
                    </div>
                  ))}
                </div>
              )}
              <CurvasNivel color="#8e9fec" className="pointer-events-none absolute inset-x-0 bottom-0 h-12 opacity-60" />
            </section>

            {/* Opciones */}
            <fieldset className="mt-4" disabled={revision === "bien" || revision === "solucion"}>
              <legend className="sr-only">Elige una opción</legend>
              <div className="grid gap-2">
                {item.opciones.map((o, k) => {
                  const elegida = eleccion === k;
                  const descartada = descartadas.includes(k);
                  const correcta = revision === "bien" && k === item.correcta;
                  return (
                    <label
                      key={k}
                      className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-[4px] bg-[#ffffff] px-4 py-3 text-[16px] transition-shadow duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#2340c8] ${
                        correcta
                          ? "bg-[#c6efe6] shadow-[0_0_0_2px_#189c86]"
                          : elegida && !revision
                            ? "shadow-[0_0_0_2px_#2340c8]"
                            : descartada
                              ? "text-[#4d586b] shadow-[0_0_0_1px_#c8c8ce] [background-image:none] outline-dashed outline-1 outline-[#aeb7c5]"
                              : "shadow-[0_0_0_1px_rgb(14_23_64/0.08),0_1px_2px_0_rgb(14_23_64/0.05)] hover:shadow-[0_0_0_1px_#8e9fec]"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`opcion-${i}`}
                        className="sr-only"
                        checked={elegida}
                        onChange={() => {
                          setEleccion(k);
                          if (revision === "intenta") setRevision(null);
                        }}
                      />
                      <span
                        aria-hidden
                        className={`grid size-7 shrink-0 place-items-center rounded-full text-[13px] font-semibold ${
                          correcta ? "bg-[#0b6b5c] text-[#ffffff]" : elegida && !revision ? "bg-[#2340c8] text-[#ffffff]" : "bg-[#ececef] text-[#4d586b]"
                        }`}
                      >
                        {LETRAS[k]}
                      </span>
                      <span className={`font-serif ${descartada && !correcta ? "line-through decoration-[#aeb7c5]" : ""}`}>{o}</span>
                      {descartada && !correcta && <span className="ml-auto text-[12px] text-[#4d586b]">No es esta</span>}
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* Acciones: un primario por vista */}
            {!revision && (
              <div className="mt-5 grid grid-cols-2 gap-2">
                <button type="button" className="mv-boton mv-boton--claro w-full" onClick={pedirPista} disabled={pistas >= MAX_PISTAS}>
                  {pistas >= MAX_PISTAS ? "Ya tienes las 3 pistas" : `Pedir pista (−${KG_POR_DISCO} kg)`}
                </button>
                <button type="button" className="mv-boton w-full" onClick={comprobar} disabled={eleccion === null}>
                  Comprobar
                </button>
              </div>
            )}
            <p className="mt-4 text-[12px] leading-relaxed text-[#4d586b]">
              Las pistas son preguntas, no respuestas. Esta práctica es tuya: no cuenta para tu calificación ni la ve nadie más que tú.
            </p>
          </>
        )}
      </div>

      {/* Hoja de respuesta: sube desde abajo (sin rebote) */}
      {item && revision && !final && (
        <div className="fixed inset-x-0 bottom-0 z-10" role="status" aria-live="polite">
          <div
            className={`mv-hoja mx-auto max-w-[680px] rounded-t-[16px] px-5 pt-5 pb-6 shadow-[0_-12px_30px_-14px_rgb(14_23_64/0.35)] sm:px-6 ${
              revision === "bien" ? "bg-[#c6efe6] text-[#08443c]" : "bg-[#ffffff] text-[#0e1740]"
            }`}
          >
            {revision === "bien" ? (
              <>
                <p className="text-[18px] font-semibold tracking-[-0.01em]">
                  Eso es. {peso} kg levantados{pistas === 0 ? ", sin pistas." : "."}
                </p>
                <p className="mt-1.5 text-[15px] leading-relaxed">{item.explicacion}</p>
              </>
            ) : revision === "intenta" ? (
              <>
                <p className="text-[18px] font-semibold tracking-[-0.01em]">Todavía no, pero vas cerca.</p>
                <p className="mt-1.5 text-[15px] leading-relaxed text-[#3c4555]">
                  Te dejé la pregunta guía {pistas} arriba; quitó un disco. Léela y elige otra vez.
                </p>
              </>
            ) : (
              <>
                <p className="text-[18px] font-semibold tracking-[-0.01em]">Este todavía no sale, y está bien.</p>
                <p className="mt-1.5 text-[15px] leading-relaxed text-[#3c4555]">
                  No te doy la respuesta: lo guardo para tu siguiente serie. Si quieres destrabarlo antes, platícalo con Sinapsis en el chat.
                </p>
              </>
            )}
            <button
              ref={continuarRef}
              type="button"
              className={`mv-boton mt-4 w-full ${revision === "bien" ? "mv-boton--lago" : ""}`}
              onClick={revision === "intenta" ? reintentar : continuar}
            >
              {revision === "intenta" ? "Elegir otra vez" : i + 1 < total ? "Siguiente reactivo" : "Terminar la serie"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Fin({ final, nombre, onCerrar }: { final: Final; nombre: string; onCerrar: () => void }) {
  const { resumen } = final;
  const subio = resumen.racha > final.rachaAntes;
  const marca =
    resumen.mejorPrevia === null
      ? `Primera serie: estos ${final.kilos} kg son tu marca.`
      : final.kilos > resumen.mejorPrevia
        ? `Nueva mejor marca. Antes tu mejor serie fue de ${resumen.mejorPrevia} kg.`
        : `Tu mejor serie sigue en ${resumen.mejorPrevia} kg. Hoy sumaste constancia, que también cuenta.`;
  return (
    <div className="mt-8 text-center">
      <figure className="mx-auto max-w-[360px] overflow-hidden rounded-[4px] bg-[#ffffff] p-1.5 shadow-[0_20px_40px_-16px_rgb(14_23_64/0.35)]">
        <div className="mv-celebra mv-trama bg-[#ffffff]">
          {/* La creación de Adán (Miguel Ángel, c. 1512, dominio público) en tinta azul: la única chispa de la pantalla. */}
          <Image src={adanIzq} alt="" className="mv-mano mv-mano--i" priority sizes="320px" />
          <Image src={adanDer} alt="" className="mv-mano mv-mano--d" priority sizes="320px" />
          {Array.from({ length: 10 }, (_, k) => (
            <span key={k} className="mv-chispa" style={{ "--a": `${k * 36}deg` } as React.CSSProperties} />
          ))}
          <div className="mv-insignia">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#0e1740" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path className="mv-check" pathLength={1} d="M5 12.5 10 17 19 7" />
            </svg>
          </div>
        </div>
        <figcaption className="px-1.5 pt-2 pb-0.5 text-left text-[11px] text-[#4d586b]">La creación de Adán, Miguel Ángel (c. 1512)</figcaption>
      </figure>

      <h2 id="practica-titulo" className="mv-titular mv-despues mt-8 text-[40px] text-[#2340c8]" style={{ "--t": "720ms" } as React.CSSProperties}>
        Serie completa, {nombre}
      </h2>
      <p className="mv-despues mx-auto mt-3 max-w-[44ch] text-[16px] leading-relaxed text-[#4d586b]" style={{ "--t": "780ms" } as React.CSSProperties}>
        {final.aciertos} de {final.total} y {final.kilos} kg levantados{final.pistas === 0 ? ", sin una sola pista" : ` con ${final.pistas} ${final.pistas === 1 ? "pista" : "pistas"}`}. {marca}
      </p>

      <div className={`mv-tarjeta mv-despues mx-auto mt-6 max-w-[420px] px-5 py-4 text-left ${subio ? "mv-bump" : ""}`} style={{ "--t": "840ms" } as React.CSSProperties}>
        <Racha racha={resumen.racha} titulo="Tu racha de práctica" dias={final.dias} />
        <p className="mt-3 text-[13px] leading-relaxed text-[#4d586b]">
          Hoy entrenaste {final.temas.join(", ").toLowerCase()}.{" "}
          {resumen.racha >= 1 ? `Si vuelves mañana, llegas a ${resumen.racha + 1} ${resumen.racha + 1 === 1 ? "día" : "días"} seguidos.` : ""}
        </p>
      </div>
      {!final.guardado && (
        <p className="mx-auto mt-3 max-w-[44ch] text-[13px] text-[#4d586b]">Este navegador no me dejó guardar la serie. Tu resultado de hoy se ve aquí, pero no se queda.</p>
      )}

      <div className="mv-despues mx-auto mt-7 grid max-w-[420px] gap-2" style={{ "--t": "940ms" } as React.CSSProperties}>
        <button type="button" className="mv-boton w-full" onClick={onCerrar}>
          Volver con Sinapsis
        </button>
      </div>
    </div>
  );
}
