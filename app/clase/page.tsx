"use client";
// Módulo micrófono: grabar → /api/clase → guardar sesión con agregarSesion().
// Graba a 16 kbps: Gemini baja el audio a 16 kbps de todos modos y así una clase larga cabe en la petición
// (docs/investigacion/04 §4). El audio vive solo en memoria y se descarta al terminar.
import { Icono } from "@/components/ui/Icono";
import { useEffect, useRef, useState } from "react";
import { agregarSesion } from "@/lib/almacen";
import { ALUMNOS, nombreDe } from "@/lib/grupo";
import type { SesionClase } from "@/lib/tipos";

type Resultado = Omit<SesionClase, "id" | "fecha">;

const CALIDAD: Record<string, string> = {
  correcta: "bg-emerald-100 text-emerald-800",
  parcial: "bg-amber-100 text-amber-800",
  incorrecta: "bg-rose-100 text-rose-800",
};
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

const reloj = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default function Clase() {
  const [grabando, setGrabando] = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [error, setError] = useState<string | null>(null);
  const grabadora = useRef<MediaRecorder | null>(null);
  const trozos = useRef<Blob[]>([]);
  const [segundos, setSegundos] = useState(0);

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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold"><Icono nombre="mic" /> Escuchar la clase</h1>
        <p className="text-sm text-slate-500">
          El audio se procesa en memoria y se descarta. Sin huella de voz: un turno es de un alumno solo si dices su nombre
          (“A ver, Mateo…”).
        </p>
      </div>

      <button
        onClick={grabando ? detener : iniciar}
        disabled={procesando}
        className={`rounded-full px-8 py-4 text-lg font-semibold text-white disabled:opacity-50 ${grabando ? "animate-pulse bg-rose-600" : "bg-violet-600 hover:bg-violet-700"}`}
      >
        {procesando ? "Analizando la clase…" : grabando ? `■ Terminar clase · ${reloj(segundos)}` : "● Empezar clase"}
      </button>
      {grabando && segundos >= 180 && (
        <p className="text-sm text-amber-700">Para el demo conviene un clip corto (1 a 3 minutos). Puedes terminar cuando quieras.</p>
      )}

      <button
        onClick={() => {
          setError(null);
          setResultado(CLASE_EJEMPLO);
          agregarSesion(CLASE_EJEMPLO);
        }}
        disabled={grabando || procesando}
        className="ml-3 text-sm text-slate-500 underline hover:text-slate-800 disabled:opacity-50"
      >
        Usar una clase de ejemplo (sin micrófono)
      </button>

      {error && <p className="rounded-lg bg-rose-100 p-3 text-sm text-rose-800">{error}</p>}

      {resultado && (
        <div className="grid gap-4 md:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="font-semibold">Resumen</h2>
            <p className="mt-1 text-sm">{resultado.resumen}</p>
            <h2 className="mt-4 font-semibold">Participaciones</h2>
            <ul className="mt-1 space-y-2 text-sm">
              {resultado.participaciones.map((p, i) => (
                <li key={i}>
                  <b>{nombreDe(p.alumnoId)}</b>{" "}
                  <span className={`rounded px-1.5 py-0.5 text-xs ${CALIDAD[p.calidad] ?? "bg-slate-100"}`}>{p.calidad}</span>{" "}
                  <span className="text-xs text-slate-500">× {p.intervenciones}</span>
                  <br />
                  <span className="text-slate-600">“{p.evidencia}”</span>
                </li>
              ))}
            </ul>
            <Cobertura resultado={resultado} />
            <h2 className="mt-4 font-semibold">Dudas del grupo</h2>
            <ul className="mt-1 list-disc pl-5 text-sm">
              {resultado.dudasGrupo.map((d, i) => (
                <li key={i}>{d.texto}</li>
              ))}
            </ul>
          </section>
          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="font-semibold">Transcripción</h2>
            <pre className="mt-1 whitespace-pre-wrap font-sans text-sm text-slate-700">{resultado.transcripcion}</pre>
          </section>
        </div>
      )}
    </div>
  );
}

// Cuántos alumnos tuvieron la palabra y cuántos turnos quedaron sin nombre. Es retroalimentación para el maestro,
// no un juicio: decir el nombre también es una buena práctica (preguntas dirigidas).
function Cobertura({ resultado }: { resultado: Resultado }) {
  const conVoz = new Set(resultado.participaciones.map((p) => p.alumnoId).filter((id) => ALUMNOS.some((a) => a.id === id)));
  const sinNombre = (resultado.transcripcion.match(/Alumno sin identificar:/g) ?? []).length;
  const faltan = ALUMNOS.filter((a) => !conVoz.has(a.id)).map((a) => a.nombre);
  return (
    <p className="mt-3 rounded-lg bg-slate-50 p-2 text-xs text-slate-600">
      Le diste la palabra a {conVoz.size} de {ALUMNOS.length} alumnos
      {faltan.length > 0 && ` (faltó: ${faltan.join(", ")})`}.
      {sinNombre > 0 && ` ${sinNombre} turno(s) quedaron sin nombre: di el nombre antes de preguntar.`}
    </p>
  );
}
