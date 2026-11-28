"use client";
// "Tu rutina de hoy": series de problemas como en el gym. Cada problema vale 20 kg (4 discos);
// cada pista es una pregunta guía y quita un disco. Al terminar una serie la racha sube y la fuerza crece.
// Sin conteos ni rebotes (docs/refinamiento.md §11): la racha se dice con palabras en <Racha>.
// Depuración: ?estado=descanso (vacío) · ?estado=pistas · ?estado=serie (serie 1 terminada) · ?estado=error (falla al guardar y reintenta sola) · ?fin=1 (sin animaciones).
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ALUMNO,
  FUERZA_INICIAL,
  HECHOS_INICIALES,
  HOY,
  KG_POR_PISTA,
  KG_SEMANA,
  MATERIA,
  PESO_INICIAL,
  RACHA_INICIAL,
  SEMANA,
  SERIES,
  TEMA_DE_HOY,
  TEMA_DE_MANANA,
} from "./datos";
import { CurvasNivel, Logo } from "../papas/_piezas/Marca";
import { Icono, Racha, type DiaRacha } from "@/components/ui";

type Aviso = { id: number; texto: string; tono: "ok" | "error" };
const DISCOS = PESO_INICIAL / KG_POR_PISTA;

export function Rutina() {
  const [debug, setDebug] = useState<{ estado: string | null; fin: boolean }>({ estado: null, fin: false });
  const [hechos, setHechos] = useState<number[][]>(HECHOS_INICIALES);
  const [pistas, setPistas] = useState(0);
  const [racha, setRacha] = useState(RACHA_INICIAL);
  const [fuerza, setFuerza] = useState(FUERZA_INICIAL);
  const [delta, setDelta] = useState(0);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [guardando, setGuardando] = useState(false);
  const fallaUnaVez = useRef(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const t = setTimeout(() => {
      const estado = q.get("estado");
      setDebug({ estado, fin: q.has("fin") });
      if (estado === "pistas") setPistas(2);
      if (estado === "serie") {
        setHechos([[20, 15, 20, 20], [20], []]);
        setRacha(RACHA_INICIAL + 1);
        setDelta(23);
        setFuerza((f) => f.map((t) => (t.tema === TEMA_DE_HOY ? { ...t, valor: t.valor + 23 } : t)));
        setAviso({ id: 1, texto: `Serie 1 registrada. Racha: ${RACHA_INICIAL + 1} días seguidos.`, tono: "ok" });
      }
      fallaUnaVez.current = q.get("estado") === "error";
    }, 0);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 3200);
    return () => clearTimeout(t);
  }, [aviso]);

  const serieActiva = hechos.findIndex((h, i) => h.length < SERIES[i].problemas.length);
  const terminada = serieActiva === -1;
  const problema = terminada ? null : SERIES[serieActiva].problemas[hechos[serieActiva].length];
  const peso = PESO_INICIAL - pistas * KG_POR_PISTA;
  const kgHoy = hechos.flat().reduce((a, b) => a + b, 0);
  const seriesHechas = hechos.filter((h, i) => h.length === SERIES[i].problemas.length).length;
  const hoyHecho = seriesHechas > 0;
  // Tira de racha: los últimos 5 días (hecho = lleno, hoy = tinta). Al terminar la primera serie, hoy queda hecho.
  const dias: DiaRacha[] = SEMANA.slice(HOY - 3, HOY + 2).map((d, k) => {
    const i = HOY - 3 + k;
    const estado: DiaRacha["estado"] = d.hecho || (i === HOY && hoyHecho) ? "hecho" : i === HOY ? "hoy" : "pendiente";
    return { dia: d.dia, fecha: d.fecha, estado };
  });
  const avisar = (texto: string, tono: Aviso["tono"] = "ok") => setAviso({ id: Date.now(), texto, tono });

  const pedirPista = () => {
    if (pistas >= 3) return;
    setPistas((n) => n + 1);
  };

  const registrar = () => {
    if (terminada || guardando) return;
    // Simulación de error de guardado: avisa sin culpa y reintenta sola.
    if (fallaUnaVez.current) {
      fallaUnaVez.current = false;
      setGuardando(true);
      avisar("No guardé tu serie. Tu avance sigue aquí; reintento solo.", "error");
      setTimeout(() => {
        setGuardando(false);
        registrar();
      }, 1600);
      return;
    }
    const kg = peso;
    const s = serieActiva;
    const nuevos = hechos.map((h, i) => (i === s ? [...h, kg] : h));
    const cierraSerie = nuevos[s].length === SERIES[s].problemas.length;
    const sube = Math.round(kg / 4) + (cierraSerie ? 4 : 0);
    setHechos(nuevos);
    setPistas(0);
    setFuerza((f) => f.map((t) => (t.tema === TEMA_DE_HOY ? { ...t, valor: Math.min(100, t.valor + sube) } : t)));
    setDelta((d) => d + sube);
    if (cierraSerie) {
      if (!hoyHecho) {
        setRacha((r) => r + 1);
        avisar(`Serie ${s + 1} registrada. Racha: ${racha + 1} días seguidos.`);
      } else {
        avisar(s === SERIES.length - 1 ? `Rutina registrada. Mañana toca ${TEMA_DE_MANANA}.` : `Serie ${s + 1} registrada. ${TEMA_DE_HOY} sube ${sube} puntos.`);
      }
    } else {
      avisar(kg === PESO_INICIAL ? `${kg} kg registrados, sin pistas.` : `${kg} kg registrados. El siguiente, con una pista menos.`);
    }
  };

  const descanso = debug.estado === "descanso";

  return (
    <div className={`vista-alumno min-h-screen bg-[#f7f7f8] ${debug.fin ? "mv-congelado" : ""}`}>
      <div className="mx-auto max-w-[1200px] px-6 pb-14 pt-6 lg:px-10">
        {/* Barra superior */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="mv-enlace rounded-full text-[22px]" aria-label="Sinapsis, ir al inicio">
              <Logo />
            </Link>
            <span className="mv-chip mv-chip--neutro">Visión universitaria</span>
          </div>
          <span className="text-[13px] text-[#4d586b]">
            {ALUMNO}, {MATERIA} · datos de ejemplo
          </span>
        </div>

        {/* Encabezado: racha y semana */}
        <header className="mt-10 flex flex-wrap items-end justify-between gap-8">
          <div>
            <h1 className="mv-titular text-[64px] text-[#2340c8]">Tu rutina de hoy</h1>
            <p className="mt-3 max-w-[46ch] text-[17px] text-[#4d586b]">
              {descanso
                ? "Hoy no toca rutina."
                : "Sábado 28 de noviembre, día de derivadas: 3 series de 4 problemas. La SI no te da la respuesta; te hace la pregunta que te destraba."}
            </p>
          </div>
          <div className="mv-tarjeta w-full max-w-[380px] px-5 py-4">
            <Racha racha={racha} titulo="Tu racha" dias={dias} />
          </div>
        </header>

        {descanso ? (
          <section className="mv-tarjeta mt-10 overflow-hidden border border-dashed border-[#e2e2e6] p-12 pb-0 text-center">
            <h2 className="mv-titular text-[36px]">Hoy es día de descanso.</h2>
            <p className="mt-3 text-[17px] text-[#4d586b]">El músculo también crece así. Tu racha no se rompe en días de descanso.</p>
            <CurvasNivel className="mt-10 h-20" />
          </section>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Series */}
            <section className="lg:col-span-4" aria-labelledby="t-series">
              <div className="flex items-baseline justify-between">
                <h2 id="t-series" className="mv-etiqueta">Series del día</h2>
                <span className="text-[13px] tabular-nums text-[#4d586b]">
                  {seriesHechas} de {SERIES.length} listas
                </span>
              </div>
              <ol className="mt-3 grid gap-3">
                {SERIES.map((s, i) => {
                  const n = hechos[i].length;
                  const total = s.problemas.length;
                  const lista = n === total;
                  const activa = i === serieActiva;
                  const bloqueada = !lista && !activa;
                  return (
                    <li
                      key={s.tema}
                      className={`mv-tarjeta p-4 transition-shadow ${activa ? "!shadow-[0_0_0_1.5px_#2340c8]" : ""} ${bloqueada ? "opacity-60" : ""}`}
                      aria-current={activa ? "step" : undefined}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-[12px] text-[#4d586b]">Serie {i + 1}</p>
                          <p className="mt-0.5 text-[17px] font-medium tracking-[-0.01em]">{s.tema}</p>
                        </div>
                        {lista ? (
                          <span className="mv-chip mv-chip--ok"><Icono nombre="check" /> {total}/{total}</span>
                        ) : activa ? (
                          <span className="mv-chip">En curso</span>
                        ) : (
                          <span className="mv-chip mv-chip--neutro">
                            <Candado /> Se abre al terminar
                          </span>
                        )}
                      </div>
                      <div className="mt-3 flex gap-1.5" aria-label={`${n} de ${total} problemas`}>
                        {s.problemas.map((_, k) => {
                          const kg = hechos[i][k];
                          return (
                            <span key={k} className="flex-1">
                              <span
                                className={`block h-2 rounded-full transition-colors duration-200 ${
                                  kg !== undefined ? (kg === PESO_INICIAL ? "bg-[#2340c8]" : "bg-[#8e9fec]") : activa && k === n ? "mv-achurado bg-[#eef1fd] text-[#8e9fec]" : "bg-[#ececef]"
                                } ${kg !== undefined && activa && k === n - 1 ? "mv-pulso" : ""}`}
                              />
                              <span className="mt-1 block text-[11px] tabular-nums text-[#4d586b]">{kg !== undefined ? `${kg} kg` : " "}</span>
                            </span>
                          );
                        })}
                      </div>
                    </li>
                  );
                })}
              </ol>
              <p className="mt-4 flex gap-2 text-[13px] leading-relaxed text-[#4d586b]">
                <span className="inline-block size-2.5 translate-y-1.5 rounded-full bg-[#2340c8]" aria-hidden /> Sin pistas
                <span className="ml-3 inline-block size-2.5 translate-y-1.5 rounded-full bg-[#8e9fec]" aria-hidden /> Con pistas
              </p>
            </section>

            {/* Problema activo */}
            <section className="lg:col-span-5" aria-labelledby="t-problema">
              <h2 id="t-problema" className="mv-etiqueta">Problema activo</h2>
              <div className="relative mt-3 overflow-hidden rounded-[4px] bg-[#172661] p-6 pb-16 text-[#ffffff] shadow-[0_1px_2px_rgb(0_0_0/0.06),0_8px_24px_-12px_rgb(0_0_0/0.12)]">
                {problema ? (
                  <>
                    <div className="flex items-center justify-between text-[13px] text-[#bcc7f5]">
                      <span>
                        Serie {serieActiva + 1}, problema {hechos[serieActiva].length + 1} de {SERIES[serieActiva].problemas.length}
                      </span>
                      <span>{SERIES[serieActiva].tema}</span>
                    </div>
                    <p key={problema.enunciado} className="mv-linea mt-6 font-serif text-[34px] leading-tight tracking-[-0.01em]">
                      {problema.enunciado}
                    </p>

                    <div className="mt-7 flex items-end justify-between rounded-[4px] border border-[#ffffff]/12 bg-[#ffffff]/[0.05] px-4 py-4">
                      <div>
                        <p className="text-[13px] font-medium text-[#bcc7f5]">Peso del problema</p>
                        <p className="mt-1 text-[44px] font-light leading-none tracking-[-0.05em] tabular-nums" aria-live="polite">
                          {peso}
                          <span className="ml-1 text-[18px] text-[#bcc7f5]">kg</span>
                        </p>
                      </div>
                      <Barra discos={DISCOS - pistas} />
                    </div>

                    <div className="mt-5 grid gap-2" aria-live="polite">
                      {problema.pistas.slice(0, pistas).map((p, i) => (
                        <div key={i} className="mv-entra rounded-[4px] bg-[#ffffff] p-3.5 text-[15px] leading-relaxed text-[#0e1740]">
                          <b className="text-[#2340c8]">Pregunta guía {i + 1}.</b> {p}
                        </div>
                      ))}
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        className="mv-boton w-full !bg-transparent !shadow-[0_0_0_1px_rgb(251_248_241/0.35)] hover:!bg-[#ffffff]/10"
                        onClick={pedirPista}
                        disabled={pistas >= 3 || guardando}
                      >
                        {pistas >= 3 ? "Ya tienes las 3 pistas" : `Pedir pista (−${KG_POR_PISTA} kg)`}
                      </button>
                      <button type="button" className="mv-boton mv-boton--lago w-full" onClick={registrar} disabled={guardando}>
                        {guardando ? "Reintentando…" : "Lo resolví"}
                      </button>
                    </div>
                    <p className="mt-4 text-[12px] text-[#8e9fec]">Tú marcas cuándo lo resolviste, como en el gym. Tu profe revisa la hoja, no la pantalla.</p>
                  </>
                ) : (
                  <div className="py-6 text-center">
                    <p className="mv-titular text-[38px]">Rutina completa</p>
                    <p className="mt-3 text-[16px] text-[#dde3fb]">
                      {kgHoy} kg levantados hoy en {SERIES.length * 4} problemas. Mañana: {TEMA_DE_MANANA}.
                    </p>
                  </div>
                )}
                <CurvasNivel color="#8e9fec" className="pointer-events-none absolute inset-x-0 bottom-0 h-14 opacity-60" />
              </div>
            </section>

            {/* Fuerza + coach */}
            <aside className="grid content-start gap-5 lg:col-span-3">
              <section className="mv-tarjeta p-5" aria-labelledby="t-fuerza">
                <h2 id="t-fuerza" className="mv-etiqueta">Fuerza por tema</h2>
                <ul className="mt-4 grid gap-3.5">
                  {fuerza.map((t, i) => {
                    const hoy = t.tema === TEMA_DE_HOY;
                    return (
                      <li key={t.tema}>
                        <div className="flex items-baseline justify-between text-[14px]">
                          <span className={hoy ? "font-medium" : "text-[#3c4555]"}>{t.tema}</span>
                          <span className="tabular-nums font-semibold">
                            {hoy && delta > 0 && <span className="mr-1.5 text-[12px] font-semibold text-[#0b6b5c]">+{delta}</span>}
                            {t.valor}
                          </span>
                        </div>
                        <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[#ececef] text-[#e2e2e6]">
                          <div className="mv-achurado h-full w-full">
                            <div
                              className={`mv-fill h-full rounded-full ${hoy ? "bg-[#2340c8]" : "bg-[#4d586b]"}`}
                              style={{ "--p": t.valor / 100, "--i": i } as React.CSSProperties}
                            />
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-4 text-[12px] leading-relaxed text-[#4d586b]">Sube con cada problema resuelto; sube más si lo resuelves sin pistas.</p>
              </section>

              <section className="mv-tarjeta p-5" aria-labelledby="t-coach">
                <div className="flex items-center justify-between">
                  <h2 id="t-coach" className="mv-etiqueta">Lo que ve tu profe</h2>
                  <span className="mv-chip mv-chip--neutro">Semana</span>
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-4">
                  <div>
                    <dt className="text-[12px] text-[#4d586b]">Constancia</dt>
                    <dd className="mt-1 text-[30px] font-light leading-none tracking-[-0.04em] tabular-nums">
                      {SEMANA.filter((d, i) => d.hecho || (i === HOY && hoyHecho)).length}
                      <span className="text-[15px] text-[#4d586b]">/7 días</span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-[#4d586b]">Esfuerzo</dt>
                    <dd className="mt-1 text-[30px] font-light leading-none tracking-[-0.04em] tabular-nums">
                      {KG_SEMANA.reduce((a, b) => a + b, 0) + kgHoy}
                      <span className="text-[15px] text-[#4d586b]"> kg</span>
                    </dd>
                  </div>
                </dl>
                <div className="mt-4 flex h-14 items-end gap-1.5" aria-hidden>
                  {KG_SEMANA.map((kg, i) => {
                    const v = i === HOY ? kgHoy : kg;
                    return (
                      <div key={i} className="flex flex-1 flex-col items-center gap-1">
                        <div className={`w-full rounded-[2px] transition-[height] duration-500 ${i === HOY ? "bg-[#25bda2]" : "bg-[#aeb7c5]"}`} style={{ height: `${Math.max(3, (v / 120) * 44)}px` }} />
                        <span className="text-[10px] text-[#4d586b]">{SEMANA[i].dia}</span>
                      </div>
                    );
                  })}
                </div>
                <p className="mt-3 text-[12px] leading-relaxed text-[#4d586b]">Tu profe ve constancia y esfuerzo. No ve rankings ni te compara con nadie.</p>
              </section>
            </aside>
          </div>
        )}
      </div>

      {/* Aviso tipo toast */}
      <div className="pointer-events-none fixed inset-x-0 bottom-6 flex justify-center px-4" role="status" aria-live="polite">
        {aviso && (
          <p
            key={aviso.id}
            className={`mv-linea rounded-full px-5 py-3 text-[15px] font-medium shadow-[0_1px_2px_rgb(0_0_0/0.06),0_8px_24px_-12px_rgb(0_0_0/0.12)] ${
              aviso.tono === "error" ? "bg-[#fdf0dc] text-[#6e3905] ring-1 ring-[#e0952b]" : "bg-[#0e1740] text-[#ffffff]"
            }`}
          >
            {aviso.texto}
          </p>
        )}
      </div>
    </div>
  );
}

/** Barra olímpica con discos a los lados; al pedir pista sale volando el de afuera. */
function Barra({ discos }: { discos: number }) {
  const [saliendo, setSaliendo] = useState<number | null>(null);
  const previo = useRef(discos);
  useEffect(() => {
    if (discos < previo.current) {
      const quitado = discos; // índice del disco que sale (0-based, de adentro hacia afuera)
      const t0 = setTimeout(() => setSaliendo(quitado), 0);
      const t = setTimeout(() => setSaliendo(null), 400);
      previo.current = discos;
      return () => {
        clearTimeout(t0);
        clearTimeout(t);
      };
    }
    previo.current = discos;
  }, [discos]);

  // Discos 0..3 alternan lado: 0 izq-adentro, 1 der-adentro, 2 izq-afuera, 3 der-afuera.
  const disco = (k: number) => {
    const visible = k < discos || k === saliendo;
    if (!visible) return <span key={k} className="block h-9 w-2.5 opacity-0" />;
    return <span key={k} className={`block w-2.5 rounded-[2px] bg-[#ffffff] ${k >= 2 ? "h-8" : "h-10"} ${k === saliendo ? "mv-disco-fuera" : ""}`} />;
  };
  return (
    <div className="flex items-center" role="img" aria-label={`${discos} de ${DISCOS} discos en la barra`}>
      <span className="h-1.5 w-4 rounded-l bg-[#8e9fec]" />
      <span className="flex items-center gap-0.5">
        {disco(2)}
        {disco(0)}
      </span>
      <span className="h-1.5 w-14 bg-[#8e9fec]" />
      <span className="flex items-center gap-0.5">
        {disco(1)}
        {disco(3)}
      </span>
      <span className="h-1.5 w-4 rounded-r bg-[#8e9fec]" />
    </div>
  );
}

function Candado() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}
