"use client";
// Módulo micrófono: grabar → /api/clase → guardar sesión con agregarSesion().
// Graba a 16 kbps: Gemini baja el audio a 16 kbps de todos modos y así una clase larga cabe en la petición
// (docs/investigacion/04 §4). El audio vive solo en memoria y se descarta al terminar.
import { Boton, Cargando, FranjaMetricas, Icono, Insignia, Metrica, Skeleton, SkeletonTexto, type TonoInsignia } from "@/components/ui";
import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import "./clase.css";
import { agregarSesion } from "@/lib/almacen";
import { ALUMNOS, nombreDe } from "@/lib/grupo";
import type { SesionClase } from "@/lib/tipos";

type Resultado = Omit<SesionClase, "id" | "fecha">;

// Calidad de cada participación: tonos sobrios de la marca (azul, gris, ámbar), sin rosa.
const CALIDAD: Record<string, { tono: TonoInsignia; icono: string; texto: string }> = {
  correcta: { tono: "rey", icono: "check", texto: "Correcta" },
  parcial: { tono: "neutro", icono: "contrast", texto: "Parcial" },
  incorrecta: { tono: "rezago", icono: "close", texto: "Incorrecta" },
};

// Frases de coach mientras graba: recuerdan la buena práctica sin interrumpir la clase.
const FRASES = [
  "Escuchando. Tú da la clase, yo tomo nota.",
  "Di el nombre antes de preguntar: “A ver, Mateo…”.",
  "No hace falta hablarle al celular.",
  "Las dudas del grupo también cuentan: deja que salgan.",
];

// Alturas fijas de la onda (pseudoaleatorias, como en el demo de marca).
const BARRAS = Array.from({ length: 36 }, (_, i) => 0.3 + ((i * 37) % 62) / 100);
// Plan B para el escenario: si no hay red o no hay llave de Gemini, el maestro carga esta clase de ejemplo
// (datos ficticios, mismo grupo de lib/grupo.ts). Mateo y Valentina participan bien, como en el guion del demo.
const CLASE_EJEMPLO: Resultado = {
  temas: ["Comparar fracciones: medios, cuartos y octavos"],
  dudasGrupo: [{ tema: "Fracciones", texto: "¿Por qué 3/8 es más chico que 3/4 si el 8 es más grande?" }],
  participaciones: [
    { alumnoId: "mateo", intervenciones: 3, calidad: "correcta", evidencia: "Un cuarto es más grande que un octavo porque los pedazos son más grandes." },
    { alumnoId: "valentina", intervenciones: 2, calidad: "correcta", evidencia: "Dos cuartos es lo mismo que un medio, como media luna." },
    { alumnoId: "camila", intervenciones: 1, calidad: "incorrecta", evidencia: "Tres octavos es más grande porque ocho es más." },
  ],
  resumen:
    "Se compararon fracciones con el mismo numerador. Mateo y Valentina explicaron bien por qué un denominador mayor da partes más chicas; Camila todavía cree que el número más grande gana.",
  transcripcion:
    "Maestra: Mateo, ¿qué es más grande, un cuarto o un octavo?\nMateo: Un cuarto es más grande que un octavo porque los pedazos son más grandes.\nMaestra: Valentina, ¿dos cuartos es igual a qué?\nValentina: Dos cuartos es lo mismo que un medio, como media luna.\nMaestra: Camila, ¿qué es más grande, tres octavos o tres cuartos?\nCamila: Tres octavos es más grande porque ocho es más.\nAlumno sin identificar: ¡No, es al revés!",
};

// Traduce errores técnicos a algo que el maestro (o quien hace el demo) pueda resolver.
const mensajeError = (m: string) =>
  /credential|api key|API_KEY|apiKey/i.test(m)
    ? "Falta configurar la llave de Gemini (GEMINI_API_KEY en .env.local). Mientras, usa la clase de ejemplo."
    : /413|too large|payload/i.test(m)
      ? "El audio es demasiado grande. Graba un clip más corto (1 a 3 minutos)."
      : m;

const reloj = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export default function Clase() {
  const [grabando, setGrabando] = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [error, setError] = useState<string | null>(null);
  const grabadora = useRef<MediaRecorder | null>(null);
  const trozos = useRef<Blob[]>([]);
  const [segundos, setSegundos] = useState(0);
  // La frase de coach cambia cada 6 s, derivada del cronómetro.
  const frase = Math.floor(segundos / 6) % FRASES.length;

  // Solo para capturas de revisión: /clase?vista=grabando|procesando|resultado. No toca el micrófono.
  useEffect(() => {
    const vista = new URLSearchParams(window.location.search).get("vista");
    const t = setTimeout(() => {
      if (vista === "grabando") setGrabando(true);
      if (vista === "procesando") setProcesando(true);
      if (vista === "resultado") setResultado(CLASE_EJEMPLO);
    }, 0);
    return () => clearTimeout(t);
  }, []);


  useEffect(() => {
    if (!grabando) return;
    const t = setInterval(() => setSegundos((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, [grabando]);

  async function iniciar() {
    setError(null);
    setResultado(null);
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setError("No hay permiso para usar el micrófono. Actívalo en el navegador y vuelve a intentar.");
      return;
    }
    const rec = new MediaRecorder(stream, { audioBitsPerSecond: 16000 });
    trozos.current = [];
    rec.ondataavailable = (e) => trozos.current.push(e.data);
    rec.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      await enviar(new Blob(trozos.current, { type: rec.mimeType || "audio/webm" }));
    };
    rec.start();
    grabadora.current = rec;
    setSegundos(0);
    setGrabando(true);
  }

  function detener() {
    grabadora.current?.stop();
    setGrabando(false);
  }

  async function enviar(audio: Blob) {
    setProcesando(true);
    try {
      const form = new FormData();
      form.append("audio", new File([audio], "clase.webm", { type: audio.type.split(";")[0] }));
      const r = await fetch("/api/clase", { method: "POST", body: form });
      const json = await r.json();
      if (!r.ok) throw new Error(json.error ?? `Error ${r.status}`);
      setResultado(json);
      agregarSesion(json);
    } catch (e) {
      setError(mensajeError(e instanceof Error ? e.message : String(e)));
    } finally {
      setProcesando(false);
    }
  }

  function usarEjemplo() {
    setError(null);
    setResultado(CLASE_EJEMPLO);
    agregarSesion(CLASE_EJEMPLO);
  }

  return (
    <div className="space-y-12">
      <header className="max-w-2xl">
        <h1 className="text-h2 font-light text-rey-950 md:text-[3.25rem] md:leading-[1.02] md:tracking-[-0.04em]">Escuchar la clase</h1>
        <p className="mt-3 text-cuerpo text-granito-600">
          Da una clase corta como siempre. Al terminar, aquí aparece lo que se vio, quién participó y qué dudas quedaron.
        </p>
      </header>

      {procesando ? (
        <Procesando />
      ) : (
        !resultado && (
          <section className="space-y-4">
            <div className="flex min-h-[26rem] flex-col items-center justify-center overflow-hidden rounded-[1.5rem] bg-hueso-50 px-6 py-16 text-center">
              {grabando ? (
                <>
                  <div aria-hidden="true" className="clase-mic clase-vivo boton-plastico mt-4">
                    <Icono nombre="mic" tamano={44} />
                  </div>
                  <p role="timer" aria-label="Tiempo de grabación" className="mt-10 text-[3.5rem] leading-none font-light tracking-[-0.04em] text-rey-950 tabular-nums">
                    {reloj(segundos)}
                  </p>
                  <div aria-hidden="true" className="clase-onda mt-6">
                    {BARRAS.map((h, i) => (
                      <i key={i} style={{ "--i": i, "--h": h.toFixed(2) } as CSSProperties} />
                    ))}
                  </div>
                  <p aria-live="polite" className="mt-6 min-h-12 max-w-sm text-cuerpo text-granito-600">
                    <span key={frase} className="clase-frase block">
                      {FRASES[frase]}
                    </span>
                  </p>
                  {segundos >= 180 && (
                    <p className="mt-1 max-w-sm text-[0.8125rem] text-granito-500">
                      Para el demo conviene un clip corto (1 a 3 minutos). Puedes terminar cuando quieras.
                    </p>
                  )}
                  <Boton onClick={detener} icono={<Icono nombre="stop" relleno />} className="mt-8 h-11 px-6">
                    Terminar la clase
                  </Boton>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={iniciar}
                    aria-label="Empezar la clase"
                    className="clase-mic boton-plastico focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rey-600"
                  >
                    <Icono nombre="mic" tamano={44} />
                  </button>
                  <p className="mt-8 text-h3 font-normal text-rey-950">Toca para empezar la clase</p>
                  <p className="mt-2 text-chico text-granito-500">Basta con 1 a 3 minutos. Dilo como lo dirías al grupo.</p>
                  <Boton variante="fantasma" tamano="chico" onClick={usarEjemplo} className="mt-8">
                    Usar una clase de ejemplo (sin micrófono)
                  </Boton>
                </>
              )}
            </div>
            <p className="flex items-start gap-2 text-[0.8125rem] text-granito-500">
              <Icono nombre="lock" tamano={16} className="mt-px" />
              El audio no se guarda. Sin huella de voz; los turnos se atribuyen por el nombre que dice la maestra.
            </p>
          </section>
        )
      )}

      {error && (
        <p role="alert" className="flex items-start gap-2.5 rounded-tarjeta bg-hueso-50 px-4 py-3 text-chico text-rey-950">
          <Icono nombre="error" tamano={18} className="mt-px text-ambar-700" />
          {error}
        </p>
      )}

      {resultado && !procesando && <ResultadoClase resultado={resultado} onOtra={iniciar} />}
    </div>
  );
}

function Procesando() {
  return (
    <Cargando texto="Leyendo la clase" className="space-y-10">
      <p className="flex items-center gap-2 text-cuerpo text-granito-600">
        <Icono nombre="progress_activity" className="animate-spin motion-reduce:animate-none" />
        Leyendo la clase. Tarda unos segundos.
      </p>
      <div className="max-w-3xl space-y-3">
        <Skeleton className="h-7 w-full" />
        <Skeleton className="h-7 w-11/12" />
        <Skeleton className="h-7 w-2/3" />
      </div>
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-tarjeta border border-hueso-300 bg-hueso-300 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="space-y-3 bg-hueso-50 px-5 py-4">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-8 w-16" />
          </div>
        ))}
      </div>
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="divide-y divide-hueso-300">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-2.5 py-4">
              <Skeleton className="h-4 w-32" />
              <SkeletonTexto lineas={2} />
            </div>
          ))}
        </div>
        <div className="rounded-tarjeta bg-hueso-50 p-6">
          <SkeletonTexto lineas={7} />
        </div>
      </div>
    </Cargando>
  );
}

// Divide la transcripción en turnos "Quién: qué dijo" para alinearlos en dos columnas.
function turnos(transcripcion: string) {
  return transcripcion
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const m = l.match(/^([^:]{1,40}):\s*(.*)$/);
      return m ? { quien: m[1], texto: m[2] } : { quien: "", texto: l };
    });
}

function ResultadoClase({ resultado, onOtra }: { resultado: Resultado; onOtra: () => void }) {
  return (
    <div className="space-y-14">
      <section className="max-w-3xl">
        {resultado.temas.length > 0 && <p className="text-chico text-granito-500">{resultado.temas.join(", ")}</p>}
        <p className="mt-3 text-[1.625rem] leading-[1.35] font-light tracking-[-0.02em] text-rey-950 md:text-[1.875rem]">
          {resultado.resumen}
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Boton href="/" variante="secundario" tamano="chico">
            Ver en el panel
          </Boton>
          <Boton variante="fantasma" tamano="chico" icono={<Icono nombre="mic" />} onClick={onOtra}>
            Grabar otra clase
          </Boton>
        </div>
      </section>

      <Cobertura resultado={resultado} />

      <div className="grid gap-12 lg:grid-cols-[1fr_1fr]">
        <div className="space-y-12">
          <section>
            <h2 className="text-h3 font-normal text-rey-950">Participaciones</h2>
            <ul className="mt-3 divide-y divide-hueso-300 border-y border-hueso-300">
              {resultado.participaciones.map((p, i) => {
                const c = CALIDAD[p.calidad];
                return (
                  <li key={i} className="py-4">
                    <div className="flex items-center gap-3">
                      <span className="font-medium text-rey-950">{nombreDe(p.alumnoId)}</span>
                      {c ? (
                        <Insignia tono={c.tono} icono={<Icono nombre={c.icono} tamano={14} />}>
                          {c.texto}
                        </Insignia>
                      ) : (
                        <Insignia>{p.calidad}</Insignia>
                      )}
                      <span className="ml-auto text-[0.8125rem] text-granito-500 tabular-nums">
                        {p.intervenciones} {p.intervenciones === 1 ? "turno" : "turnos"}
                      </span>
                    </div>
                    <p className="mt-1.5 text-chico text-granito-600">“{p.evidencia}”</p>
                  </li>
                );
              })}
            </ul>
          </section>

          <section>
            <h2 className="text-h3 font-normal text-rey-950">Dudas del grupo</h2>
            {resultado.dudasGrupo.length > 0 ? (
              <ul className="mt-3 divide-y divide-hueso-300 border-y border-hueso-300">
                {resultado.dudasGrupo.map((d, i) => (
                  <li key={i} className="flex items-start gap-3 py-3.5 text-chico text-rey-950">
                    <Icono nombre="help" tamano={18} className="mt-px text-granito-400" />
                    <span>
                      {d.texto}
                      {d.tema && <span className="mt-0.5 block text-[0.8125rem] text-granito-500">{d.tema}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-chico text-granito-500">No quedaron dudas dichas en voz alta.</p>
            )}
          </section>
        </div>

        <section>
          <h2 className="text-h3 font-normal text-rey-950">Transcripción</h2>
          <div className="mt-3 rounded-tarjeta bg-hueso-50 p-6">
            <dl className="grid grid-cols-[max-content_1fr] gap-x-5 gap-y-3 text-chico">
              {turnos(resultado.transcripcion).map((t, i) => (
                <div key={i} className="contents">
                  <dt className={t.quien === "Maestra" || t.quien === "Maestro" ? "font-semibold text-rey-950" : "text-granito-500"}>
                    {t.quien && `${t.quien}:`}
                  </dt>
                  <dd className="text-granito-700">{t.texto}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </div>
    </div>
  );
}

// Cuántos alumnos tuvieron la palabra y cuántos turnos quedaron sin nombre. Es retroalimentación para el maestro,
// no un juicio: decir el nombre también es una buena práctica (preguntas dirigidas).
function Cobertura({ resultado }: { resultado: Resultado }) {
  const conVoz = new Set(resultado.participaciones.map((p) => p.alumnoId).filter((id) => ALUMNOS.some((a) => a.id === id)));
  const sinNombre = (resultado.transcripcion.match(/Alumno sin identificar:/g) ?? []).length;
  const faltan = ALUMNOS.filter((a) => !conVoz.has(a.id)).map((a) => a.nombre);
  const turnosAlumnos = resultado.participaciones.reduce((n, p) => n + p.intervenciones, 0);
  return (
    <section>
      <FranjaMetricas titulo="Cobertura de la palabra">
        <Metrica etiqueta="Alumnos con la palabra" valor={conVoz.size} de={ALUMNOS.length} ayuda="Alumnos del grupo a quienes se nombró y respondieron en la grabación." />
        <Metrica etiqueta="Turnos de alumnos" valor={turnosAlumnos} ayuda="Suma de intervenciones atribuidas por nombre." />
        <Metrica etiqueta="Turnos sin nombre" valor={sinNombre} ayuda="Líneas marcadas como “Alumno sin identificar” en la transcripción." />
        <Metrica etiqueta="Dudas del grupo" valor={resultado.dudasGrupo.length} ayuda="Preguntas o confusiones que el grupo dijo en voz alta." />
      </FranjaMetricas>
      {(faltan.length > 0 || sinNombre > 0) && (
        <p className="mt-3 text-chico text-granito-600">
          {faltan.length > 0 && `Faltó darle la palabra a ${faltan.join(", ")}.`}
          {sinNombre > 0 && ` ${sinNombre === 1 ? "Un turno quedó" : `${sinNombre} turnos quedaron`} sin nombre: di el nombre antes de preguntar.`}
        </p>
      )}
    </section>
  );
}
