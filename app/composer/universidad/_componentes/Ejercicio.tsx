"use client";
// Ejercicio interactivo dentro de la conversación. Solo conoce enunciado, pistas y una referencia opaca: la respuesta vive en el servidor.
// Orden fijo (contrato): contesta → marca su confianza (0-100) → cuenta cómo lo resolvió → "Revisar". Su respuesta se vuelve su turno.
// Como en /rutina: cada pista saca un disco de la barra.
import { useState } from "react";
import { Icono } from "@/components/ui";
import { Barra, DISCOS } from "@/app/composer/_motor/piezas";
import type { Resultado } from "@/app/composer/_motor/protocolo";
import type { Enunciado } from "../_lib/datos";
import type { Acciones } from "./registro";

export type PropsEjercicioCliente = {
  /** Referencia opaca (en el stream viaja como `ref`; aquí se renombra porque `ref` es reservado en React). */
  referencia: Record<string, unknown>;
  etiqueta: string;
  titulo: string;
  enunciado: Enunciado;
  pistas: string[];
};

const LETRAS = ["A", "B", "C", "D", "E"];

export function Ejercicio({
  bloqueId,
  referencia,
  etiqueta,
  titulo,
  enunciado,
  pistas,
  veredicto,
  acciones,
}: PropsEjercicioCliente & {
  bloqueId: string;
  veredicto: Resultado | undefined;
  acciones: Acciones;
}) {
  const e = enunciado ?? { texto: "Sin dato", formato: "abierta" as const };
  const [eleccion, setEleccion] = useState<number | null>(null);
  const [texto, setTexto] = useState("");
  const [orden, setOrden] = useState<string[]>(() =>
    (e.piezas ?? []).map((p) => p.id),
  );
  const [vistas, setVistas] = useState(0);
  const [confianza, setConfianza] = useState(50);
  const [causa, setCausa] = useState("");
  const [enviado, setEnviado] = useState(veredicto !== undefined);
  const [intento, setIntento] = useState(0);

  const libre = referencia?.tipo === "libre";
  const bloqueado = enviado && veredicto !== "casi";
  const esperando = enviado && !veredicto;
  const listo =
    e.formato === "opcion"
      ? eleccion !== null
      : e.formato === "ordenar"
        ? orden.length > 0
        : texto.trim() !== "";

  const valor =
    e.formato === "opcion"
      ? eleccion
      : e.formato === "ordenar"
        ? orden
        : texto.trim();
  const resumen =
    e.formato === "opcion" && eleccion !== null
      ? `${LETRAS[eleccion]}. ${e.opciones?.[eleccion] ?? ""}`
      : e.formato === "ordenar"
        ? orden
            .map(
              (id, i) =>
                `${i + 1}. ${e.piezas?.find((p) => p.id === id)?.texto ?? ""}`,
            )
            .join("  ")
        : texto.trim();

  const revisar = () => {
    if (!listo || acciones.ocupado) return;
    setEnviado(true);
    acciones.responder({
      bloqueId,
      ref: referencia,
      etiqueta,
      valor,
      resumen,
      confianza,
      causa,
      pistasUsadas: vistas,
    });
  };

  const otraVez = () => {
    setEnviado(false);
    setEleccion(null);
    setTexto("");
    setCausa("");
    setIntento((n) => n + 1);
  };

  const mover = (i: number, d: -1 | 1) =>
    setOrden((o) => {
      const j = i + d;
      if (j < 0 || j >= o.length) return o;
      const n = [...o];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });

  const deshabilitado = bloqueado || esperando;

  return (
    <section
      className="overflow-hidden rounded-[12px] border border-[#e6e6e9] bg-[#ffffff]"
      aria-label={`Ejercicio: ${titulo}`}
    >
      <div className="flex items-center justify-between gap-3 bg-[#172661] px-4 py-3 text-[#ffffff]">
        <div className="min-w-0">
          <p
            className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${libre ? "bg-[#25bda2] text-[#0e1740]" : "bg-[#ffffff] text-[#172661]"}`}
          >
            {libre ? "Práctica libre" : "Tarea"}
          </p>
          <p className="mt-1 truncate text-[14px] text-[#dde3fb]">
            {libre
              ? titulo
              : `${etiqueta.replace(/^Tarea · /, "")} · ${titulo}`}
          </p>
        </div>
        <Barra discos={Math.max(0, DISCOS - vistas)} />
      </div>

      <div className="grid gap-4 px-4 py-4">
        <p className="text-[17px] leading-snug font-medium tracking-[-0.01em]">
          {e.texto}
        </p>
        {e.pasos?.length ? (
          <ol className="grid gap-1 rounded-[8px] bg-[#f7f7f8] px-3 py-2.5 font-mono text-[14px]">
            {e.pasos.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ol>
        ) : null}

        {e.formato === "opcion" && (
          <div
            className="grid gap-2 sm:grid-cols-2"
            role="radiogroup"
            aria-label="Opciones"
          >
            {(e.opciones ?? []).map((o, i) => (
              <button
                key={`${intento}-${i}`}
                type="button"
                role="radio"
                aria-checked={eleccion === i}
                disabled={deshabilitado}
                onClick={() => setEleccion(i)}
                className={`flex items-center gap-2.5 rounded-[8px] border px-3 py-2.5 text-left text-[15px] transition-colors ${
                  eleccion === i
                    ? "border-[#2340c8] bg-[#eef1fd]"
                    : "border-[#e6e6e9] hover:bg-[#f7f7f8]"
                } disabled:cursor-default`}
              >
                <span
                  className={`grid size-6 shrink-0 place-items-center rounded-full text-[12px] font-semibold ${eleccion === i ? "bg-[#2340c8] text-[#ffffff]" : "bg-[#f4f4f6] text-[#4d586b]"}`}
                >
                  {LETRAS[i]}
                </span>
                {o}
              </button>
            ))}
          </div>
        )}

        {(e.formato === "numero" ||
          e.formato === "hueco" ||
          e.formato === "abierta") && (
          <label className="grid gap-1.5">
            <span className="text-[13px] text-[#4d586b]">
              {e.formato === "hueco" ? "Lo que va en ___" : "Tu respuesta"}
            </span>
            <input
              value={texto}
              disabled={deshabilitado}
              onChange={(x) => setTexto(x.target.value)}
              onKeyDown={(x) => x.key === "Enter" && revisar()}
              inputMode={e.formato === "numero" ? "decimal" : "text"}
              className="w-full max-w-[280px] rounded-[8px] border border-[#e6e6e9] px-3 py-2 text-[16px] outline-none focus:border-[#2340c8]"
            />
          </label>
        )}

        {e.formato === "ordenar" && (
          <ol className="grid gap-1.5">
            {orden.map((id, i) => (
              <li
                key={id}
                className="flex items-center gap-2 rounded-[8px] border border-[#e6e6e9] px-2.5 py-2"
              >
                <span className="w-5 text-center text-[13px] font-semibold tabular-nums text-[#4d586b]">
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1 text-[14px]">
                  {e.piezas?.find((p) => p.id === id)?.texto}
                </span>
                <button
                  type="button"
                  disabled={deshabilitado || i === 0}
                  onClick={() => mover(i, -1)}
                  aria-label="Subir"
                  className="grid size-7 place-items-center rounded-full hover:bg-[#f4f4f6] disabled:opacity-30"
                >
                  <Icono nombre="arrow_upward" tamano={16} />
                </button>
                <button
                  type="button"
                  disabled={deshabilitado || i === orden.length - 1}
                  onClick={() => mover(i, 1)}
                  aria-label="Bajar"
                  className="grid size-7 place-items-center rounded-full hover:bg-[#f4f4f6] disabled:opacity-30"
                >
                  <Icono
                    nombre="arrow_upward"
                    tamano={16}
                    className="rotate-180"
                  />
                </button>
              </li>
            ))}
          </ol>
        )}

        {vistas > 0 && (
          <ul className="grid gap-1.5">
            {pistas.slice(0, vistas).map((p, i) => (
              <li
                key={i}
                className="cp-entra flex gap-2 rounded-[8px] bg-[#f7f7f8] px-3 py-2 text-[14px] text-[#3c4555]"
              >
                <Icono
                  nombre="lightbulb"
                  tamano={16}
                  className="mt-0.5 text-[#2340c8]"
                />
                {p}
              </li>
            ))}
          </ul>
        )}

        {!bloqueado && (
          <div className="grid gap-3 border-t border-[#efeff1] pt-3">
            <label className="grid gap-1">
              <span className="flex items-center justify-between text-[13px] text-[#4d586b]">
                Qué tan seguro estás
                <span className="font-medium tabular-nums text-[#0e1740]">
                  {confianza}
                </span>
              </span>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={confianza}
                disabled={esperando}
                onChange={(x) => setConfianza(Number(x.target.value))}
                className="cp-rango w-full"
              />
            </label>
            <label className="grid gap-1">
              <span className="text-[13px] text-[#4d586b]">
                ¿Cómo lo resolviste?
              </span>
              <textarea
                rows={2}
                value={causa}
                disabled={esperando}
                onChange={(x) => setCausa(x.target.value)}
                placeholder="Primero vi que…"
                className="w-full resize-none rounded-[8px] border border-[#e6e6e9] px-3 py-2 text-[15px] outline-none placeholder:text-[#aeb7c5] focus:border-[#2340c8]"
              />
            </label>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setVistas((v) => Math.min(pistas.length, v + 1))}
            disabled={vistas >= pistas.length || deshabilitado}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#e6e6e9] px-3 py-1.5 text-[14px] text-[#3c4555] hover:bg-[#f7f7f8] disabled:opacity-40"
          >
            <Icono nombre="lightbulb" tamano={16} />
            {vistas >= pistas.length
              ? "Sin más pistas"
              : `Pista (${pistas.length - vistas})`}
          </button>
          {veredicto === "bien" ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#c6efe6] px-3 py-1.5 text-[14px] font-medium text-[#0b6b5c]">
              <Icono nombre="check_circle" tamano={16} relleno />
              Bien
            </span>
          ) : veredicto === "sin_dato" && enviado ? (
            <span className="text-[14px] text-[#4d586b]">Guardada</span>
          ) : veredicto === "casi" && enviado ? (
            <button
              type="button"
              onClick={otraVez}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0e1740] px-4 py-1.5 text-[14px] font-medium text-[#ffffff]"
            >
              <Icono nombre="refresh" tamano={16} />
              Casi · Otra vez
            </button>
          ) : (
            <button
              type="button"
              onClick={revisar}
              disabled={!listo || esperando || acciones.ocupado}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#2340c8] px-4 py-1.5 text-[14px] font-medium text-[#ffffff] disabled:bg-[#e6e6e9] disabled:text-[#8a93a3]"
            >
              {esperando ? "Revisando…" : "Revisar"}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
