"use client";
// Módulo micrófono (dueño: Walter). Versión mínima funcional: grabar → /api/clase → guardar sesión.
// Walter: mejora la UI (onda de audio, contador, transcripción bonita), pero conserva agregarSesion().
import { useRef, useState } from "react";
import { agregarSesion } from "@/lib/almacen";
import { nombreDe } from "@/lib/grupo";
import type { SesionClase } from "@/lib/tipos";

type Resultado = Omit<SesionClase, "id" | "fecha">;

export default function Clase() {
  const [grabando, setGrabando] = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [error, setError] = useState<string | null>(null);
  const grabadora = useRef<MediaRecorder | null>(null);
  const trozos = useRef<Blob[]>([]);

  async function iniciar() {
    setError(null);
    setResultado(null);
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const rec = new MediaRecorder(stream);
    trozos.current = [];
    rec.ondataavailable = (e) => trozos.current.push(e.data);
    rec.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      await enviar(new Blob(trozos.current, { type: rec.mimeType || "audio/webm" }));
    };
    rec.start();
    grabadora.current = rec;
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
      if (!r.ok) throw new Error(json.error);
      setResultado(json);
      agregarSesion(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setProcesando(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">🎙 Escuchar la clase</h1>
        <p className="text-sm text-slate-500">
          El audio se procesa y se descarta. Sin huella de voz: los turnos se atribuyen por el nombre que dice el maestro.
        </p>
      </div>

      <button
        onClick={grabando ? detener : iniciar}
        disabled={procesando}
        className={`rounded-full px-8 py-4 text-lg font-semibold text-white disabled:opacity-50 ${grabando ? "animate-pulse bg-rose-600" : "bg-violet-600 hover:bg-violet-700"}`}
      >
        {procesando ? "Analizando la clase…" : grabando ? "■ Terminar clase" : "● Empezar clase"}
      </button>

      {error && <p className="rounded-lg bg-rose-100 p-3 text-sm text-rose-800">{error}</p>}

      {resultado && (
        <div className="grid gap-4 md:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="font-semibold">Resumen</h2>
            <p className="mt-1 text-sm">{resultado.resumen}</p>
            <h2 className="mt-4 font-semibold">Participaciones</h2>
            <ul className="mt-1 space-y-1 text-sm">
              {resultado.participaciones.map((p, i) => (
                <li key={i}>
                  <b>{nombreDe(p.alumnoId)}</b> · {p.calidad} · “{p.evidencia}”
                </li>
              ))}
            </ul>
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
