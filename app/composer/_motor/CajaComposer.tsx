"use client";
// Motor del composer · la caja de escribir armada con PromptInput: texto, fichas de contexto adjuntas y el "+" que abre
// el selector de recursos (como el de Shopify para Productos/Pedidos/Clientes). Enter envía; Shift+Enter hace salto de línea.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icono } from "@/components/ui";
import {
  PromptInput,
  PromptInputBody,
  PromptInputButton,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
} from "./PromptInput";
import type { Recurso } from "./protocolo";

export type GrupoRecursos = { tipo: string; etiqueta: string; icono: string; items: Recurso[] };

export function FichaRecurso({ r, icono, onQuitar }: { r: Recurso; icono?: string; onQuitar?: () => void }) {
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#e6e6e9] bg-[#ffffff] py-1 pr-1.5 pl-2.5 text-[13px] text-[#0e1740]">
      {icono && <Icono nombre={icono} tamano={15} className="text-[#2340c8]" />}
      <span className="truncate">{r.titulo}</span>
      {onQuitar && (
        <button type="button" onClick={onQuitar} className="grid size-5 place-items-center rounded-full text-[#4d586b] hover:bg-[#f4f4f6]" aria-label={`Quitar ${r.titulo}`}>
          <Icono nombre="close" tamano={14} />
        </button>
      )}
    </span>
  );
}

export function CajaComposer({
  adjuntos,
  onAdjuntos,
  onEnviar,
  onDetener,
  enCurso,
  grupos,
  placeholder = "Pregúntale a Sinapsis…",
  enfocar = 0,
  bandeja,
}: {
  adjuntos: Recurso[];
  onAdjuntos: (r: Recurso[]) => void;
  onEnviar: (texto: string, adjuntos: Recurso[]) => void;
  onDetener: () => void;
  enCurso: boolean;
  grupos: GrupoRecursos[];
  placeholder?: string;
  enfocar?: number;
  /** Fila de fichas bajo la caja (la portada): la caja va dentro de un marco de dos capas. */
  bandeja?: ReactNode;
}) {
  const [texto, setTexto] = useState("");
  const [selector, setSelector] = useState(false);
  const [grupo, setGrupo] = useState(0);
  const caja = useRef<HTMLDivElement>(null);
  const iconoDe = (tipo: string) => grupos.find((g) => g.tipo === tipo)?.icono;

  useEffect(() => {
    if (!selector) return;
    const fuera = (e: MouseEvent) => !caja.current?.contains(e.target as Node) && setSelector(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setSelector(false);
    window.addEventListener("mousedown", fuera);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("mousedown", fuera);
      window.removeEventListener("keydown", esc);
    };
  }, [selector]);

  const enviar = () => {
    if (enCurso || (!texto.trim() && !adjuntos.length)) return;
    onEnviar(texto, adjuntos);
    setTexto("");
  };

  const g = grupos[grupo];
  return (
    <div ref={caja} className="relative">
      {selector && g && (
        <div className="cp-entra absolute bottom-full left-0 z-30 mb-2 w-full max-w-[420px] overflow-hidden rounded-[10px] border border-[#e6e6e9] bg-[#ffffff] shadow-[0_1px_2px_rgb(0_0_0/0.06),0_8px_24px_-12px_rgb(0_0_0/0.12)]">
          <div className="flex gap-1 overflow-x-auto border-b border-[#e6e6e9] p-1.5" role="tablist" aria-label="Recursos">
            {grupos.map((x, i) => (
              <button
                key={x.tipo}
                type="button"
                role="tab"
                aria-selected={i === grupo}
                onClick={() => setGrupo(i)}
                className={`flex shrink-0 items-center gap-1.5 rounded-[6px] px-2.5 py-1.5 text-[13px] ${i === grupo ? "bg-[#f4f4f6] font-medium text-[#0e1740]" : "text-[#4d586b] hover:bg-[#f7f7f8]"}`}
              >
                <Icono nombre={x.icono} tamano={16} />
                {x.etiqueta}
              </button>
            ))}
          </div>
          <ul className="max-h-[240px] overflow-y-auto p-1.5" role="tabpanel">
            {g.items.length === 0 && <li className="px-2.5 py-2 text-[13px] text-[#4d586b]">Sin dato</li>}
            {g.items.map((r) => {
              const puesto = adjuntos.some((a) => a.tipo === r.tipo && a.id === r.id);
              return (
                <li key={`${r.tipo}-${r.id}`}>
                  <button
                    type="button"
                    onClick={() => {
                      onAdjuntos(puesto ? adjuntos.filter((a) => !(a.tipo === r.tipo && a.id === r.id)) : [...adjuntos, r].slice(-3));
                      setSelector(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-[6px] px-2.5 py-2 text-left text-[14px] hover:bg-[#f7f7f8]"
                  >
                    <Icono nombre={g.icono} tamano={16} className="text-[#4d586b]" />
                    <span className="min-w-0 flex-1 truncate">{r.titulo}</span>
                    {puesto && <Icono nombre="check" tamano={16} className="text-[#2340c8]" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <PromptInput onSubmit={enviar} variante={bandeja ? "portada" : "normal"} bandeja={bandeja}>
        <PromptInputBody>
          {adjuntos.length > 0 && (
            <div className="flex flex-wrap gap-1.5 px-1 pt-0.5 pb-1.5">
              {adjuntos.map((a) => (
                <FichaRecurso key={`${a.tipo}-${a.id}`} r={a} icono={iconoDe(a.tipo)} onQuitar={() => onAdjuntos(adjuntos.filter((x) => x !== a))} />
              ))}
            </div>
          )}
          <PromptInputTextarea enfocar={enfocar} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder={placeholder} aria-label="Mensaje para Sinapsis" />
          <PromptInputFooter>
            <PromptInputTools>
              <PromptInputButton onClick={() => setSelector((s) => !s)} aria-expanded={selector} aria-label="Adjuntar algo de la app" className="text-[20px] leading-none">
                <span aria-hidden className="-mt-px">
                  +
                </span>
              </PromptInputButton>
            </PromptInputTools>
            <PromptInputSubmit enCurso={enCurso} onDetener={onDetener} disabled={!texto.trim() && !adjuntos.length} />
          </PromptInputFooter>
        </PromptInputBody>
      </PromptInput>
    </div>
  );
}
