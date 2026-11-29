"use client";
// Motor del composer · la conversación a página completa. Texto y componentes se intercalan en el orden en que llegan.
// Los componentes se pintan con UN registro que pasa cada nivel; un tipo desconocido no se pinta.
import { useEffect, useRef, type ReactNode } from "react";
import { Icono } from "@/components/ui";
import { FichaRecurso } from "./CajaComposer";
import { Texto } from "./piezas";
import type { Conversacion as Conv, Resultado, Turno } from "./protocolo";

export type PintarComponente = (
  componente: string,
  props: Record<string, unknown>,
  bloqueId: string,
  veredicto: Resultado | undefined,
) => ReactNode;

const VEREDICTO: Record<Resultado, string> = {
  bien: "Bien",
  casi: "Casi",
  sin_dato: "Guardada",
};

function TurnoAlumno({
  t,
  veredicto,
  iconoDe,
}: {
  t: Turno;
  veredicto?: Resultado;
  iconoDe: (tipo: string) => string | undefined;
}) {
  const texto = t.bloques.find((b) => b.tipo === "texto");
  return (
    <div className="cp-entra flex flex-col items-end gap-1.5">
      {t.adjuntos?.length ? (
        <div className="flex flex-wrap justify-end gap-1.5">
          {t.adjuntos.map((a) => (
            <FichaRecurso
              key={`${a.tipo}-${a.id}`}
              r={a}
              icono={iconoDe(a.tipo)}
            />
          ))}
        </div>
      ) : null}
      {t.respuesta && (
        <div className="w-full max-w-[420px] rounded-2xl border border-[#e6e6e9] bg-[#ffffff] px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-[12px] text-[#4d586b]">
              {t.respuesta.etiqueta}
            </p>
            {veredicto && (
              <span
                className={`mv-chip ${veredicto === "bien" ? "mv-chip--ok" : "mv-chip--neutro"}`}
              >
                {VEREDICTO[veredicto]}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[15px] font-medium">
            {t.respuesta.resumen}
          </p>
          <p className="mt-1 text-[12px] text-[#4d586b]">
            {t.respuesta.confianza !== null
              ? `Confianza ${t.respuesta.confianza} de 100`
              : "Sin confianza marcada"}
            {t.respuesta.pistasUsadas
              ? ` · ${t.respuesta.pistasUsadas} ${t.respuesta.pistasUsadas === 1 ? "pista" : "pistas"}`
              : ""}
          </p>
          {t.respuesta.causa.trim() && (
            <p className="mt-1.5 border-t border-[#e6e6e9] pt-1.5 text-[13px] text-[#3c4555]">
              “{t.respuesta.causa.trim()}”
            </p>
          )}
        </div>
      )}
      {texto?.tipo === "texto" && (
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-[#2340c8] px-4 py-2.5 text-[15px] leading-relaxed whitespace-pre-wrap text-[#ffffff]">
          {texto.texto}
        </div>
      )}
    </div>
  );
}

function Escribiendo() {
  return (
    <span
      className="cp-puntos inline-flex items-center gap-1 py-2"
      aria-label="Sinapsis está escribiendo"
    >
      <span />
      <span />
      <span />
    </span>
  );
}

export function Conversacion({
  conversacion,
  enCurso,
  pintar,
  iconoDe,
}: {
  conversacion: Conv;
  enCurso: boolean;
  pintar: PintarComponente;
  iconoDe: (tipo: string) => string | undefined;
}) {
  const fin = useRef<HTMLDivElement>(null);
  const ultimo = conversacion.turnos[conversacion.turnos.length - 1];
  const largo = ultimo?.bloques.length ?? 0;
  const textoFinal = ultimo?.bloques[largo - 1];
  const marca = `${conversacion.turnos.length}-${largo}-${textoFinal?.tipo === "texto" ? Math.floor(textoFinal.texto.length / 80) : 0}`;

  useEffect(() => {
    fin.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [marca]);

  return (
    <div className="mx-auto grid w-full max-w-[760px] gap-6 px-4 pt-6 pb-4 sm:px-6">
      {conversacion.turnos.map((t, i) =>
        t.rol === "alumno" ? (
          <TurnoAlumno
            key={t.id}
            t={t}
            veredicto={
              t.respuesta
                ? conversacion.veredictos[t.respuesta.bloqueId]
                : undefined
            }
            iconoDe={iconoDe}
          />
        ) : (
          <div
            key={t.id}
            className="grid gap-3"
            aria-live={
              i === conversacion.turnos.length - 1 ? "polite" : undefined
            }
          >
            {t.bloques.map((b, k) =>
              b.tipo === "texto" ? (
                <div
                  key={k}
                  className={`cp-entra text-[15px] leading-relaxed ${t.aviso ? "text-[#4d586b]" : ""}`}
                >
                  {t.aviso && (
                    <Icono
                      nombre="info"
                      tamano={16}
                      className="mr-1 align-[-3px]"
                    />
                  )}
                  <Texto texto={b.texto} />
                </div>
              ) : (
                <div key={b.id} className="cp-entra">
                  {pintar(
                    b.componente,
                    b.props,
                    b.id,
                    conversacion.veredictos[b.id],
                  )}
                </div>
              ),
            )}
            {enCurso && i === conversacion.turnos.length - 1 && <Escribiendo />}
          </div>
        ),
      )}
      <div ref={fin} className="h-px" />
    </div>
  );
}
