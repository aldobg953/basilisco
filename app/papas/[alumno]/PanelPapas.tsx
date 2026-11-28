"use client";
// Panel de la familia (celular): qué vieron hoy, dónde necesita ayuda, la misión en casa con su foto
// y la montaña de progreso. Lee lib/almacen (sesiones y hojas), app/_lib/vista (diagnóstico)
// y app/_lib/misiones (misión cumplida). Todo funciona sin llaves de API con los datos de demo.
//
// Parámetros de depuración: ?estado=cargando|vacio|error|vista|enviando|error-envio|celebracion|cumplida
// y ?fin=1 (congela las animaciones en su estado final, para capturas).
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { alCambiar, getRevisiones, getSesiones } from "@/lib/almacen";
import { GRUPO, MAESTRA } from "@/lib/grupo";
import type { Alumno, Analisis, RevisionPapel, SesionClase } from "@/lib/tipos";
import { alCambiarVista, getAnalisis } from "@/app/_lib/vista";
import { erroresDe } from "@/app/_lib/progreso";
import { borrarMision, getMisionCumplida, marcarCumplida, reducirFoto, type MisionCumplida } from "@/app/_lib/misiones";
import { calcularSubida, campamentoDe, copyFamilia, errorEnPalabrasDePapa, fechaLarga } from "@/app/_lib/papas";
import { CrestaSierra, Logo } from "../_piezas/Marca";
import { Montana } from "./Montana";
import { Celebracion } from "./Celebracion";
import { fotoDeEjemplo } from "./fotoEjemplo";
import { Icono } from "@/components/ui";

type Datos = { sesiones: SesionClase[]; revisiones: RevisionPapel[]; analisis: Analisis; cumplida: MisionCumplida | null };
type Carga = { tipo: "cargando" } | { tipo: "error" } | { tipo: "listo"; datos: Datos };
type Paso = "listo" | "vista" | "enviando" | "error";

const FRASES_ENVIO = ["Subiendo la foto…", "Revisando que se lea…", "Guardándola en su expediente…", "Avisándole a la maestra…"];
const MIN_ENVIO = 2800;
const espera = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
const fechaCorta = (iso: string) => {
  const d = new Date(iso);
  return `${["dom", "lun", "mar", "mié", "jue", "vie", "sáb"][d.getDay()]} ${d.getDate()} de ${["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"][d.getMonth()]}`;
};
const reduce = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function PanelPapas({ alumno }: { alumno: Alumno }) {
  const [carga, setCarga] = useState<Carga>({ tipo: "cargando" });
  const [debug, setDebug] = useState<{ estado: string | null; fin: boolean }>({ estado: null, fin: false });
  const [reintentos, setReintentos] = useState(0);

  const cargar = useCallback(
    (estado: string | null) => {
      if (estado === "cargando") return setCarga({ tipo: "cargando" });
      if (estado === "error") return setCarga({ tipo: "error" });
      try {
        const vacio = estado === "vacio";
        const analisis = getAnalisis();
        const titulo = analisis.reportes.find((r) => r.alumnoId === alumno.id)?.mision.titulo;
        setCarga({
          tipo: "listo",
          datos: {
            sesiones: vacio ? [] : getSesiones(),
            revisiones: vacio ? [] : getRevisiones(),
            analisis: vacio ? { ...analisis, reportes: [] } : analisis,
            cumplida: getMisionCumplida(alumno.id, titulo),
          },
        });
      } catch {
        setCarga({ tipo: "error" });
      }
    },
    [alumno.id],
  );

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const estado = q.get("estado");
    const inicio = () => {
      setDebug({ estado, fin: q.has("fin") });
      cargar(estado);
    };
    // Un cuadro de esqueleto para que la entrada de tarjetas se note (y no parpadee).
    const t = setTimeout(inicio, 0);
    const recargar = () => cargar(estado);
    const quitar1 = alCambiar(recargar);
    const quitar2 = alCambiarVista(recargar);
    return () => {
      clearTimeout(t);
      quitar1();
      quitar2();
    };
  }, [cargar, reintentos]);

  const hoy = fechaLarga(new Date());

  return (
    <div className={`vista-alumno mv-escena ${debug.fin ? "mv-congelado" : ""}`}>
      <div className="mv-telefono">
        <header className="mv-trama-clara relative bg-[#2340c8] px-5 pb-12 pt-5 text-[#ffffff]">
          <div className="flex items-center justify-between">
            <Link href="/papas" className="mv-enlace rounded-full text-[22px]" aria-label="Sinapsis, ver todas las familias">
              <Logo claro />
            </Link>
            <span className="rounded-full border border-[#ffffff]/40 px-3 py-1 text-xs font-semibold">{GRUPO}</span>
          </div>
          <p className="mt-7 text-[13px] text-[#bcc7f5]">{hoy}</p>
          <h1 className="mv-titular mt-1 text-[38px]">
            Hola, familia de <span className="whitespace-nowrap">{alumno.nombre}</span>
          </h1>
          <p className="mt-2 text-[14px] text-[#dde3fb]">Lo que vio la escuela esta semana, en palabras sencillas.</p>
          <CrestaSierra className="absolute inset-x-0 -bottom-px h-10" />
        </header>

        <main className="px-4 pb-10" aria-live="polite" aria-busy={carga.tipo === "cargando"}>
          {carga.tipo === "cargando" && <Esqueleto />}
          {carga.tipo === "error" && (
            <ErrorCarga
              onReintentar={() => {
                if (debug.estado === "error") setDebug((d) => ({ ...d, estado: null }));
                window.history.replaceState(null, "", window.location.pathname);
                setReintentos((n) => n + 1);
              }}
            />
          )}
          {carga.tipo === "listo" && <Contenido alumno={alumno} datos={carga.datos} estadoDebug={debug.estado} />}
        </main>

        <footer className="border-t border-[#e2e2e6] px-5 py-5 text-[12px] leading-relaxed text-[#4d586b]">
          {MAESTRA} revisa todo antes de que llegue a usted. La SI de Sinapsis sugiere; la maestra decide. Datos ficticios del demo.
        </footer>
      </div>
    </div>
  );
}

function Contenido({ alumno, datos, estadoDebug }: { alumno: Alumno; datos: Datos; estadoDebug: string | null }) {
  const { sesiones, revisiones, analisis } = datos;
  const reporte = analisis.reportes.find((r) => r.alumnoId === alumno.id) ?? null;
  const copy = copyFamilia(alumno.id, analisis);
  const cumplidaDebug = estadoDebug === "cumplida" || estadoDebug === "celebracion";
  const [fotoDebug, setFotoDebug] = useState<string | null>(null);
  const cumplida = datos.cumplida ?? (cumplidaDebug && reporte && fotoDebug ? { alumnoId: alumno.id, titulo: reporte.mision.titulo, fecha: new Date().toISOString(), foto: fotoDebug } : null);

  // Celebración: se abre al cumplir; al cerrarla, la montaña sube.
  const [celebrando, setCelebrando] = useState(estadoDebug === "celebracion");
  const [subidaVisible, setSubidaVisible] = useState(!!datos.cumplida || cumplidaDebug);
  const montanaRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!cumplidaDebug || !reporte) return;
    fotoDeEjemplo(reporte.mision.titulo, alumno.nombre)
      .then((b) => reducirFoto(b))
      .then(setFotoDebug)
      .catch(() => {});
  }, [cumplidaDebug, reporte, alumno.nombre]);

  const sub = calcularSubida(alumno.id, sesiones, revisiones, subidaVisible && !!cumplida);
  const ultimaSesion = [...sesiones].sort((a, b) => b.fecha.localeCompare(a.fecha))[0];
  const hablaUltima = ultimaSesion?.participaciones.find((p) => p.alumnoId === alumno.id);
  const errores = erroresDe(alumno.id, revisiones).slice(0, 2);
  const sinDatos = sub.linea.every((p) => p.papel === null && p.intervenciones === 0);

  const verMontana = useCallback(() => {
    setCelebrando(false);
    const el = montanaRef.current;
    el?.scrollIntoView({ behavior: reduce() ? "auto" : "smooth", block: "center" });
    setTimeout(() => setSubidaVisible(true), reduce() ? 0 : 600);
  }, []);

  return (
    <div className="-mt-3 space-y-3">
      {/* Hoy en la escuela */}
      {sinDatos || !copy ? (
        <section className="mv-tarjeta p-5" aria-labelledby="t-hoy">
          <h2 id="t-hoy" className="mv-etiqueta">Hoy en la escuela</h2>
          <p className="mt-3 text-[20px] font-light leading-snug tracking-[-0.02em]">Hoy no hubo clase grabada. Mañana le cuento.</p>
          <p className="mt-2 text-[14px] text-[#4d586b]">Cuando la maestra grabe la clase o revise hojas de {alumno.nombre}, aquí aparece en palabras sencillas.</p>
        </section>
      ) : (
        <>
          <section className="mv-tarjeta p-5" aria-labelledby="t-hoy">
            <div className="flex items-baseline justify-between gap-3">
              <h2 id="t-hoy" className="mv-etiqueta whitespace-nowrap">Hoy en la escuela</h2>
              {ultimaSesion && <span className="whitespace-nowrap text-[12px] text-[#4d586b]">Clase del {fechaCorta(ultimaSesion.fecha)}</span>}
            </div>
            <p className="mt-3 text-[17px] leading-relaxed">{copy.hoy}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {hablaUltima && (
                <span className="mv-chip">
                  Participó {hablaUltima.intervenciones} {hablaUltima.intervenciones === 1 ? "vez" : "veces"}
                </span>
              )}
              {sub.aciertosHoy !== null && <span className="mv-chip mv-chip--neutro">Hoja: {sub.aciertosHoy} de 10</span>}
              {sub.aciertosInicio !== null && sub.aciertosHoy !== null && sub.aciertosHoy > sub.aciertosInicio && (
                <span className="mv-chip mv-chip--ok">
                  +{sub.aciertosHoy - sub.aciertosInicio} desde la semana pasada
                </span>
              )}
            </div>
          </section>

          <section className="mv-tarjeta p-5" aria-labelledby="t-ayuda">
            <h2 id="t-ayuda" className="mv-etiqueta">Dónde necesita ayuda</h2>
            <p className="mt-3 text-[17px] leading-relaxed">{copy.ayuda}</p>
            {errores.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2" aria-label="Lo que está practicando">
                {errores.map((e) => (
                  <li key={e.tipo} className="mv-chip mv-chip--neutro">
                    Practicando: {errorEnPalabrasDePapa(e.tipo)}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-4 flex gap-3 border-t border-dashed border-[#e2e2e6] pt-4">
              <Icono nombre="restaurant" tamano={20} className="mt-0.5 text-[#2340c8]" />
              <p className="text-[15px] leading-relaxed text-[#3c4555]">
                <b className="font-semibold text-[#0e1740]">En la cena: </b>
                {copy.tip}
              </p>
            </div>
          </section>
        </>
      )}

      {/* Misión en casa */}
      <Mision
        alumno={alumno}
        reporte={reporte}
        cumplida={cumplida}
        estadoDebug={estadoDebug}
        onCumplida={() => setCelebrando(true)}
      />

      {/* Montaña */}
      <section ref={montanaRef} className="mv-tarjeta overflow-hidden p-5" aria-labelledby="t-montana">
        <div className="flex items-baseline justify-between">
          <h2 id="t-montana" className="mv-etiqueta">La montaña de {alumno.nombre}</h2>
          <span className="text-[12px] text-[#4d586b]">2 semanas</span>
        </div>
        <p className="mt-2 text-[15px] leading-relaxed text-[#3c4555]">
          Cada hoja revisada, cada vez que habla en clase y cada misión en casa lo acercan a la cumbre. Se mide contra su propio punto de partida.
        </p>
        <div className="mt-4">
          <Montana progreso={sub.total} nombre={alumno.nombre} />
        </div>
        <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-[#e2e2e6] pt-4 text-center">
          <div>
            <dt className="text-[11px] text-[#4d586b]">Hojas revisadas</dt>
            <dd className="text-[22px] font-light tabular-nums tracking-[-0.03em]">{sub.hojas}</dd>
          </div>
          <div>
            <dt className="text-[11px] text-[#4d586b]">Veces que habló</dt>
            <dd className="text-[22px] font-light tabular-nums tracking-[-0.03em]">{sub.vecesQueHablo}</dd>
          </div>
          <div>
            <dt className="text-[11px] text-[#4d586b]">Misión en casa</dt>
            <dd className="text-[22px] font-light tracking-[-0.03em]">{cumplida ? <Icono nombre="check_circle" relleno className="text-[#0b6b5c]" etiqueta="Cumplida" /> : <span aria-label="Pendiente">—</span>}</dd>
          </div>
        </dl>
        <p className="sr-only" aria-live="polite">
          {subidaVisible && cumplida ? `La misión sumó ${Math.round(sub.bonoMision * 100)}% a la subida de ${alumno.nombre}.` : ""}
        </p>
      </section>

      {celebrando && reporte && (
        <Celebracion
          nombre={alumno.nombre}
          titulo={reporte.mision.titulo}
          campamento={campamentoDe(Math.min(1, sub.base + sub.bonoMision))}
          onVerMontana={verMontana}
        />
      )}
    </div>
  );
}

function Mision({
  alumno,
  reporte,
  cumplida,
  estadoDebug,
  onCumplida,
}: {
  alumno: Alumno;
  reporte: Analisis["reportes"][number] | null;
  cumplida: MisionCumplida | null;
  estadoDebug: string | null;
  onCumplida: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const tarjeta = useRef<HTMLElement>(null);
  const [paso, setPaso] = useState<Paso>("listo");
  const [foto, setFoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [frase, setFrase] = useState(0);
  const [barra, setBarra] = useState(false);
  const [aviso, setAviso] = useState("");
  const [sacude, setSacude] = useState(0);
  const [completas, setCompletas] = useState(false);

  // Estados de depuración del flujo (con foto de ejemplo).
  useEffect(() => {
    if (!reporte || !["vista", "enviando", "error-envio"].includes(estadoDebug ?? "")) return;
    let url = "";
    fotoDeEjemplo(reporte.mision.titulo, alumno.nombre).then((blob) => {
      url = URL.createObjectURL(blob);
      setFoto({ blob, url });
      setPaso(estadoDebug === "vista" ? "vista" : estadoDebug === "enviando" ? "enviando" : "error");
      if (estadoDebug === "enviando") {
        setBarra(true);
        setFrase(1);
      }
    });
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [estadoDebug, reporte, alumno.nombre]);

  if (!reporte) {
    return (
      <section className="mv-tarjeta mv-entra border border-dashed border-[#e2e2e6] p-5" style={{ "--i": 2 } as React.CSSProperties} aria-labelledby="t-mision">
        <h2 id="t-mision" className="mv-etiqueta">Misión en casa</h2>
        <p className="mt-3 text-[17px] leading-relaxed">La maestra todavía no arma la misión de esta semana. Le avisamos por aquí en cuanto esté.</p>
      </section>
    );
  }
  const m = reporte.mision;

  const elegir = (blob: Blob) => {
    if (foto) URL.revokeObjectURL(foto.url);
    setFoto({ blob, url: URL.createObjectURL(blob) });
    setPaso("vista");
    setAviso("Foto lista. Revise que se lea bien antes de enviarla.");
  };

  const alElegirArchivo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (f) elegir(f);
  };

  const usarEjemplo = async () => {
    elegir(await fotoDeEjemplo(m.titulo, alumno.nombre));
  };

  const enviar = async () => {
    if (!foto) return;
    setPaso("enviando");
    setAviso("Enviando la foto a la maestra.");
    setBarra(false);
    setFrase(0);
    requestAnimationFrame(() => requestAnimationFrame(() => setBarra(true)));
    const timers = FRASES_ENVIO.map((_, i) => setTimeout(() => setFrase(i), i * 700));
    try {
      const [dataUrl] = await Promise.all([reducirFoto(foto.blob), espera(reduce() ? 600 : MIN_ENVIO)]);
      if (estadoDebug === "error-envio") throw new Error("simulado");
      marcarCumplida({ alumnoId: alumno.id, titulo: m.titulo, foto: dataUrl });
      setPaso("listo");
      setAviso(`¡Misión cumplida! La foto de ${alumno.nombre} ya está con la maestra.`);
      onCumplida();
    } catch {
      timers.forEach(clearTimeout);
      setPaso("error");
      setSacude((n) => n + 1);
      setAviso("No se envió la foto. La foto sigue aquí; puede reintentar.");
    }
  };

  const repetirDemo = () => {
    borrarMision(alumno.id);
    setFoto(null);
    setPaso("listo");
    setAviso("Misión reiniciada para el demo.");
    window.history.replaceState(null, "", window.location.pathname);
  };

  const hecha = !!cumplida && paso === "listo";

  return (
    <section
      ref={tarjeta}
      key={sacude}
      className={`mv-entra relative overflow-hidden rounded-[4px] bg-[#172661] p-5 text-[#ffffff] shadow-[0_1px_2px_rgb(0_0_0/0.06),0_8px_24px_-12px_rgb(0_0_0/0.12)] ${sacude ? "mv-sacude" : ""}`}
      style={{ "--i": 2 } as React.CSSProperties}
      aria-labelledby="t-mision"
    >
      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          <h2 id="t-mision" className="mv-etiqueta !text-[#92e0cf]">Misión en casa</h2>
          {hecha ? (
            <span className="mv-chip mv-chip--ok mv-pulso"><Icono nombre="check" /> Cumplida</span>
          ) : (
            <span className="mv-chip !bg-[#ffffff]/10 !text-[#ffffff]"><Icono nombre="schedule" /> ~15 min</span>
          )}
        </div>
        <h3 className="mt-3 text-[26px] font-light leading-tight tracking-[-0.03em]">{m.titulo}</h3>

        {paso === "listo" && !hecha && (
          <>
            <p id="instrucciones" className={`mt-3 text-[16px] leading-relaxed text-[#dde3fb] ${completas ? "" : "line-clamp-5"}`}>
              {m.instrucciones}
            </p>
            {m.instrucciones.length > 220 && (
              <button
                type="button"
                className="mv-enlace mt-1 inline-flex items-center gap-1 rounded text-[14px] font-semibold text-[#92e0cf] hover:text-[#ffffff]"
                aria-expanded={completas}
                aria-controls="instrucciones"
                onClick={() => setCompletas((v) => !v)}
              >
                {completas ? "Ver menos" : "Leer todo"} <Icono nombre={completas ? "expand_less" : "expand_more"} />
              </button>
            )}
            <div className="mt-4 rounded-[4px] border border-[#ffffff]/15 bg-[#ffffff]/[0.06] p-3">
              <p className="flex items-center gap-1.5 text-[13px] font-semibold text-[#bcc7f5]"><Icono nombre="photo_camera" /> Qué foto mandar</p>
              <p className="mt-1 text-[15px] leading-snug">{m.evidencia}</p>
            </div>
            <p className="mt-3 text-[13px] text-[#bcc7f5]">Usted no califica: solo acompaña y toma la foto.</p>
            <button type="button" className="mv-boton mv-boton--lago mt-5 w-full" onClick={() => input.current?.click()}>
              <IconoCamara /> Subir foto de la misión
            </button>
            <button type="button" className="mv-enlace mx-auto mt-3 block rounded text-[13px] text-[#bcc7f5] underline decoration-dotted underline-offset-4 hover:text-[#ffffff]" onClick={usarEjemplo}>
              ¿Sin foto a la mano? Usar una de ejemplo
            </button>
          </>
        )}

        {(paso === "vista" || paso === "enviando" || paso === "error") && foto && (
          <div className="mt-4">
            <p className="text-[15px] text-[#dde3fb]">
              {paso === "vista" && "¿Se lee bien? Si se ven los dibujos, ya la hicimos."}
              {paso === "enviando" && <span key={frase} className="mv-linea inline-block font-semibold text-[#ffffff]">{FRASES_ENVIO[frase]}</span>}
              {paso === "error" && <b className="text-[#ffffff]">Se cayó la señal</b>}
            </p>
            <figure className={`relative mt-3 overflow-hidden rounded-[4px] bg-[#0e1740] ${paso === "enviando" ? "mv-scan is-scanning" : ""}`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- foto local (blob), no pasa por next/image */}
              <img src={foto.url} alt={`Foto de la misión “${m.titulo}”`} className={`block max-h-[340px] w-full object-contain transition-opacity ${paso === "error" ? "opacity-50" : ""}`} />
              {paso === "vista" && <div className="mv-esquinas" aria-hidden />}
            </figure>
            {paso === "enviando" && (
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#ffffff]/15" role="progressbar" aria-label="Enviando foto" aria-valuemin={0} aria-valuemax={100} aria-valuenow={barra ? 90 : 5}>
                <div className="mv-subida h-full rounded-full bg-[#25bda2]" style={{ transform: `scaleX(${barra ? 1 : 0.02})` }} />
              </div>
            )}
            {paso === "vista" && (
              <div className="mt-4 grid gap-2">
                <button type="button" className="mv-boton mv-boton--lago w-full" onClick={enviar}>
                  Enviar a la maestra
                </button>
                <button type="button" className="mv-boton w-full !bg-transparent !shadow-[0_0_0_1px_rgb(251_248_241/0.35)]" onClick={() => input.current?.click()}>
                  Tomar otra
                </button>
              </div>
            )}
            {paso === "error" && (
              <>
                <p className="mt-3 text-[15px] leading-relaxed text-[#dde3fb]">
                  Tranqui, la foto sigue aquí. Pasa seguido con el internet. Dale otra vez y listo.
                </p>
                <div className="mt-4 grid gap-2">
                  <button type="button" className="mv-boton mv-boton--lago w-full" onClick={enviar}>
                    Reintentar
                  </button>
                  <button type="button" className="mv-boton w-full !bg-transparent !shadow-[0_0_0_1px_rgb(251_248_241/0.35)]" onClick={() => input.current?.click()}>
                    Tomar otra
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {hecha && cumplida && (
          <div className="mt-4 flex gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element -- miniatura local (data URL) */}
            <img src={cumplida.foto} alt={`Evidencia enviada de “${m.titulo}”`} className="h-28 w-24 shrink-0 rounded-[4px] object-cover ring-1 ring-[#ffffff]/20" />
            <div className="min-w-0">
              <p className="text-[16px] leading-snug">Foto enviada a la maestra.</p>
              <p className="mt-1 text-[13px] text-[#bcc7f5]">
                {fechaLarga(new Date(cumplida.fecha))}, {new Date(cumplida.fecha).toLocaleTimeString("es-MX", { hour: "numeric", minute: "2-digit" })}
                <br />
                La maestra la ve mañana temprano.
              </p>
              <p className="mt-3 text-[13px] text-[#92e0cf]">Mañana llega otra misión.</p>
              <button type="button" onClick={repetirDemo} className="mv-enlace mt-2 rounded text-[12px] text-[#8e9fec] underline decoration-dotted underline-offset-4 hover:text-[#ffffff]">
                Repetir la misión (demo)
              </button>
            </div>
          </div>
        )}

        <input ref={input} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} aria-hidden onChange={alElegirArchivo} />
        <p className="sr-only" role="status" aria-live="polite">
          {aviso}
        </p>
      </div>
    </section>
  );
}

function IconoCamara() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
      <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
      <circle cx="12" cy="13" r="3.5" />
    </svg>
  );
}

function Esqueleto() {
  return (
    <div className="-mt-3 space-y-3" aria-label="Cargando lo de hoy">
      {[150, 170, 260, 280].map((h, i) => (
        <div key={i} className="mv-tarjeta p-5" style={{ height: h }}>
          <div className="mv-esqueleto h-3 w-32" />
          <div className="mv-esqueleto mt-4 h-4 w-full" />
          <div className="mv-esqueleto mt-2 h-4 w-4/5" />
          <div className="mv-esqueleto mt-2 h-4 w-3/5" />
        </div>
      ))}
    </div>
  );
}

function ErrorCarga({ onReintentar }: { onReintentar: () => void }) {
  return (
    <section className="mv-tarjeta mv-entra -mt-3 bg-[#e6e9ef] p-6 text-center" role="alert">
            <p className="mt-3 text-[20px] font-light leading-snug tracking-[-0.02em]">No pude traer lo de hoy.</p>
      <p className="mt-2 text-[14px] text-[#4d586b]">No es nada que usted hizo. Revise su internet y vuelva a intentar.</p>
      <button type="button" className="mv-boton mt-5" onClick={onReintentar}>
        Reintentar
      </button>
    </section>
  );
}
