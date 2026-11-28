"use client";
// El centro del composer: la conversación con Sinapsis y el campo donde escribe el alumno.
// Vacío: titular + sugerencias de su propio expediente (patrón Intercom / Snapchat). Después de cada respuesta,
// atajos de seguimiento (TikTok Tako). Lo que el alumno abrió en un panel viaja como chip de contexto (Perplexity).
// Streaming de /api/composer; sin llave, aviso claro y la práctica sigue a la mano.
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type FormEvent, type KeyboardEvent } from "react";
import { Icono } from "@/components/ui";
import {
  borrarChat,
  claveChat,
  guardarChat,
  leerCrudo,
  parsearLista,
  sugerenciasDe,
  suscribirComposer,
  type Expediente,
  type MensajeChat,
} from "@/lib/composer";
import { Texto } from "./piezas";

const SEGUIMIENTO = ["Dame otra pista", "Explícamelo con otro ejemplo", "Te paso mi intento, revísalo"];

export function Chat({
  e,
  contexto,
  onQuitarContexto,
  onPracticar,
  enfocar,
}: {
  e: Expediente;
  contexto: string | null;
  onQuitarContexto: () => void;
  onPracticar: () => void;
  /** Cambia cuando un panel pide enfocar el campo (p. ej. después de "Preguntar"). */
  enfocar: number;
}) {
  const alumnoId = e.alumno.id;
  const crudo = useSyncExternalStore(suscribirComposer, () => leerCrudo(claveChat(alumnoId)), () => null);
  const guardados = useMemo(() => parsearLista<MensajeChat>(crudo), [crudo]);
  const [locales, setLocales] = useState<MensajeChat[] | null>(null);
  const mensajes = locales ?? guardados;
  const [texto, setTexto] = useState("");
  const [enCurso, setEnCurso] = useState<string | null>(null);
  const corte = useRef<AbortController | null>(null);
  const campo = useRef<HTMLTextAreaElement>(null);
  const fondo = useRef<HTMLDivElement>(null);
  const sugerencias = useMemo(() => sugerenciasDe(e), [e]);

  useEffect(() => () => corte.current?.abort(), []);
  useEffect(() => {
    if (enfocar) campo.current?.focus();
  }, [enfocar]);
  useEffect(() => {
    fondo.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [mensajes.length, enCurso]);

  function fijar(lista: MensajeChat[]) {
    setLocales(lista);
    guardarChat(alumnoId, lista);
  }

  async function enviar(contenido: string) {
    const limpio = contenido.trim();
    if (!limpio || enCurso !== null) return;
    const ahora = new Date().toISOString();
    const historial = [...mensajes, { rol: "alumno" as const, texto: limpio, fecha: ahora }];
    fijar(historial);
    setTexto("");
    setEnCurso("");
    const ctl = new AbortController();
    corte.current = ctl;
    let acumulado = "";
    try {
      const res = await fetch("/api/composer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          alumnoId,
          contexto,
          mensajes: historial.filter((m) => !m.aviso).map(({ rol, texto }) => ({ rol, texto })),
        }),
        signal: ctl.signal,
      });
      if (!res.ok || !res.body) {
        const j = (await res.json().catch(() => null)) as { error?: string } | null;
        fijar([...historial, { rol: "sinapsis", texto: j?.error ?? "No pude contestarte ahorita. Inténtalo en un momento.", fecha: new Date().toISOString(), aviso: true }]);
        return;
      }
      const lector = res.body.getReader();
      const decodificador = new TextDecoder();
      for (;;) {
        const { done, value } = await lector.read();
        if (done) break;
        acumulado += decodificador.decode(value, { stream: true });
        setEnCurso(acumulado);
      }
      fijar([...historial, { rol: "sinapsis", texto: acumulado.trim() || "Me quedé en blanco. ¿Me lo repites?", fecha: new Date().toISOString() }]);
    } catch {
      const detenido = ctl.signal.aborted;
      fijar([
        ...historial,
        acumulado.trim()
          ? { rol: "sinapsis", texto: `${acumulado.trim()}${detenido ? "\n\n(Lo detuviste aquí.)" : ""}`, fecha: new Date().toISOString() }
          : {
              rol: "sinapsis",
              texto: detenido ? "Listo, lo dejé ahí." : "Se cayó la conexión. Tu mensaje sigue aquí; mándalo otra vez cuando quieras.",
              fecha: new Date().toISOString(),
              aviso: true,
            },
      ]);
    } finally {
      corte.current = null;
      setEnCurso(null);
      onQuitarContexto();
    }
  }

  function alEnviar(ev: FormEvent) {
    ev.preventDefault();
    void enviar(texto);
  }

  function teclado(ev: KeyboardEvent<HTMLTextAreaElement>) {
    if (ev.key === "Enter" && !ev.shiftKey && !ev.nativeEvent.isComposing) {
      ev.preventDefault();
      void enviar(texto);
    }
  }

  const vacio = mensajes.length === 0 && enCurso === null;
  const ultimo = mensajes.at(-1);
  const sinLlave = ultimo?.aviso && ultimo.texto.includes("llave");

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-5 sm:px-7" aria-live="polite" aria-busy={enCurso !== null}>
        {vacio ? (
          <div className="mx-auto flex min-h-full max-w-[560px] flex-col justify-center py-6">
            <h2 className="mv-titular text-[36px] text-[#2340c8] sm:text-[44px]">¿En qué le entramos hoy, {e.alumno.nombre}?</h2>
            <p className="mt-3 text-[16px] leading-relaxed text-[#4d586b]">
              Pregúntame de {e.materia.corto}. Si es tarea, no te doy la respuesta: te hago la pregunta que te destraba.
            </p>
            <ul className="mt-6 grid gap-2">
              {sugerencias.map((s) => (
                <li key={s.titulo}>
                  <button
                    type="button"
                    onClick={() => void enviar(s.texto)}
                    className="mv-enlace flex w-full items-start gap-3 rounded-[4px] bg-[#ffffff] px-4 py-3 text-left shadow-[0_0_0_1px_rgb(14_23_64/0.07)] transition-colors hover:bg-[#f4f4f6]"
                  >
                    <Icono nombre={s.icono} tamano={20} className="mt-0.5 text-[#2340c8]" />
                    <span>
                      <span className="block text-[15px] font-medium">{s.titulo}</span>
                      <span className="block text-[13px] text-[#4d586b]">{s.detalle}</span>
                    </span>
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={onPracticar}
                  className="mv-enlace flex w-full items-start gap-3 rounded-[4px] bg-[#ffffff] px-4 py-3 text-left shadow-[0_0_0_1px_rgb(14_23_64/0.07)] transition-colors hover:bg-[#f4f4f6]"
                >
                  <Icono nombre="fitness_center" tamano={20} className="mt-0.5 text-[#2340c8]" />
                  <span>
                    <span className="block text-[15px] font-medium">Práctica rápida de 5</span>
                    <span className="block text-[13px] text-[#4d586b]">Cinco reactivos cortos con tus propios errores</span>
                  </span>
                </button>
              </li>
            </ul>
          </div>
        ) : (
          <ol className="mx-auto grid max-w-[640px] gap-6 pb-4">
            {mensajes.map((m, k) => (
              <Mensaje key={`${m.fecha}-${k}`} m={m} />
            ))}
            {enCurso !== null && (
              <li>
                <p className="text-[13px] font-medium text-[#4d586b]">Sinapsis</p>
                {enCurso === "" ? (
                  <div className="mt-2 grid max-w-[420px] gap-2" role="status">
                    <span className="sr-only">Sinapsis está pensando</span>
                    <div className="mv-esqueleto h-3" />
                    <div className="mv-esqueleto h-3 w-3/5" />
                  </div>
                ) : (
                  <div className="mt-1.5 text-[16px] leading-relaxed">
                    <Texto texto={enCurso} />
                  </div>
                )}
              </li>
            )}
            {enCurso === null && ultimo?.rol === "sinapsis" && !ultimo.aviso && (
              <li className="flex flex-wrap gap-2" aria-label="Atajos para seguir">
                {SEGUIMIENTO.map((s) =>
                  s.startsWith("Te paso") ? (
                    <button
                      key={s}
                      type="button"
                      className="mv-enlace h-8 rounded-full bg-[#ffffff] px-3.5 text-[13px] font-medium shadow-[0_0_0_1px_#e2e2e6] hover:bg-[#f4f4f6]"
                      onClick={() => {
                        setTexto("Mi intento: ");
                        campo.current?.focus();
                      }}
                    >
                      {s}
                    </button>
                  ) : (
                    <button
                      key={s}
                      type="button"
                      className="mv-enlace h-8 rounded-full bg-[#ffffff] px-3.5 text-[13px] font-medium shadow-[0_0_0_1px_#e2e2e6] hover:bg-[#f4f4f6]"
                      onClick={() => void enviar(s)}
                    >
                      {s}
                    </button>
                  ),
                )}
              </li>
            )}
            {sinLlave && (
              <li>
                <button type="button" className="mv-boton mv-boton--claro" onClick={onPracticar}>
                  Hacer la práctica rápida
                </button>
              </li>
            )}
          </ol>
        )}
        <div ref={fondo} />
      </div>

      {/* El composer: el campo donde escribe el alumno */}
      <form onSubmit={alEnviar} className="shrink-0 border-t border-[#ececef] bg-[#ffffff] px-4 pt-3 pb-3 sm:px-6">
        <div className="mx-auto max-w-[640px]">
          <div className="rounded-[20px] bg-[#ffffff] p-2 shadow-[0_0_0_1px_#e2e2e6,0_1px_2px_0_rgb(14_23_64/0.05)] focus-within:shadow-[0_0_0_2px_#2340c8]">
            {contexto && (
              <div className="flex px-2 pt-1">
                <span className="mv-chip max-w-full">
                  <span className="truncate">Sobre {contexto.charAt(0).toLowerCase() + contexto.slice(1)}</span>
                  <button type="button" onClick={onQuitarContexto} className="-mr-1 grid size-5 place-items-center rounded-full hover:bg-[#dde3fb]">
                    <Icono nombre="close" tamano={14} etiqueta="Quitar el contexto" />
                  </button>
                </span>
              </div>
            )}
            <label htmlFor="composer-campo" className="sr-only">
              Escríbele a Sinapsis
            </label>
            <textarea
              id="composer-campo"
              ref={campo}
              value={texto}
              onChange={(ev) => setTexto(ev.target.value)}
              onKeyDown={teclado}
              rows={1}
              maxLength={4000}
              placeholder={contexto ? "¿Qué parte se te atora?" : `Pregúntame de ${e.materia.corto}…`}
              className="field-sizing-content block max-h-48 min-h-11 w-full resize-none bg-transparent px-2 py-2.5 text-[16px] leading-snug outline-none placeholder:text-[#8792a4]"
            />
            <div className="flex items-center justify-between gap-2 pl-1">
              <button
                type="button"
                onClick={onPracticar}
                className="mv-enlace inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-[#3c4555] shadow-[0_0_0_1px_#e2e2e6] hover:bg-[#f4f4f6]"
              >
                <Icono nombre="fitness_center" tamano={17} />
                Práctica rápida
              </button>
              {enCurso !== null ? (
                <button
                  type="button"
                  onClick={() => corte.current?.abort()}
                  className="grid size-10 place-items-center rounded-full bg-[#0e1740] text-[#ffffff] hover:bg-[#172661]"
                >
                  <Icono nombre="stop" relleno etiqueta="Detener la respuesta" />
                </button>
              ) : (
                <button type="submit" disabled={!texto.trim()} className="boton-plastico grid size-10 place-items-center disabled:opacity-45">
                  <Icono nombre="arrow_upward" etiqueta="Enviar" />
                </button>
              )}
            </div>
          </div>
          <div className="mt-2 flex items-center justify-between gap-3 px-1">
            <p className="text-[12px] leading-snug text-[#4d586b]">Te guío con preguntas. Tus calificaciones las pone tu profe, no Sinapsis.</p>
            {mensajes.length > 0 && enCurso === null && (
              <button
                type="button"
                className="mv-enlace shrink-0 rounded-full px-2 py-1 text-[12px] font-medium text-[#4d586b] hover:bg-[#f4f4f6]"
                onClick={() => {
                  borrarChat(alumnoId);
                  setLocales([]);
                }}
              >
                Empezar de cero
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}

function Mensaje({ m }: { m: MensajeChat }) {
  if (m.rol === "alumno") {
    return (
      <li className="flex justify-end">
        <p className="max-w-[85%] rounded-[18px] rounded-br-[6px] bg-[#eef1fd] px-4 py-2.5 text-[16px] leading-relaxed whitespace-pre-wrap">{m.texto}</p>
      </li>
    );
  }
  if (m.aviso) {
    return (
      <li className="rounded-[4px] bg-[#f4f4f6] px-4 py-3 text-[14px] leading-relaxed text-[#3c4555]">
        <span className="flex items-start gap-2">
          <Icono nombre="info" tamano={18} className="mt-0.5 text-[#4d586b]" />
          {m.texto}
        </span>
      </li>
    );
  }
  return (
    <li>
      <p className="text-[13px] font-medium text-[#4d586b]">Sinapsis</p>
      <div className="mt-1.5 text-[16px] leading-relaxed">
        <Texto texto={m.texto} />
      </div>
    </li>
  );
}
