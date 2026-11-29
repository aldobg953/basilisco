"use client";
// Registro de componentes del composer universitario: UNA tabla de tipo → componente.
// Los mismos componentes se pintan dentro de la conversación (los pide el modelo con herramientas) y en cada menú.
import { useEffect, useState, type ReactNode } from "react";
import { Icono } from "@/components/ui";
import type {
  Recurso,
  Respuesta,
  Resultado,
} from "@/app/composer/_motor/protocolo";
import type { PintarComponente } from "@/app/composer/_motor/Conversacion";
import { fechaCorta, useMontado } from "@/app/composer/_motor/piezas";
import {
  CLASE_TEXTO,
  type Extras,
  type Marca,
  type VistaTarea,
} from "../_lib/datos";
import { Ejercicio, type PropsEjercicioCliente } from "./Ejercicio";

export type Acciones = {
  preguntar: (r: Recurso) => void;
  responder: (r: Respuesta) => void;
  ocupado: boolean;
  /** true cuando el componente se pinta dentro de la conversación: ahí el botón sobra. */
  enChat?: boolean;
};

export function BotonPreguntar({
  recurso,
  acciones,
  texto = "Preguntar a Sinapsis",
  oscuro = false,
}: {
  recurso: Recurso;
  acciones: Acciones;
  texto?: string;
  /** Para encabezados sobre fondo oscuro (la tarjeta de Materia). */
  oscuro?: boolean;
}) {
  if (acciones.enChat) return null;
  return (
    <button
      type="button"
      onClick={() => acciones.preguntar(recurso)}
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[13px] font-medium ${
        oscuro
          ? "text-[#ffffff] hover:bg-[#ffffff]/15"
          : "text-[#2340c8] hover:bg-[#eef1fd]"
      }`}
    >
      <Icono nombre="chat" tamano={15} />
      {texto}
    </button>
  );
}

export function Tarjeta({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-[10px] border border-[#e6e6e9] bg-[#ffffff] ${className}`}
    >
      {children}
    </section>
  );
}

function Encabezado({
  icono,
  titulo,
  extra,
}: {
  icono: string;
  titulo: string;
  extra?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-[#e6e6e9] px-4 py-3">
      <h3 className="flex items-center gap-2 text-[15px] font-semibold tracking-[-0.01em]">
        <Icono nombre={icono} tamano={18} className="text-[#2340c8]" />
        {titulo}
      </h3>
      {extra}
    </div>
  );
}

const SinDato = () => (
  <p className="px-4 py-4 text-[14px] text-[#4d586b]">Sin dato</p>
);

// ───────────────────────── Tareas ─────────────────────────

const ICONO_CLASE: Record<VistaTarea["clase"], string> = {
  hoja: "description",
  mision: "flag",
  defensa: "record_voice_over",
};
const LUGAR: Record<VistaTarea["lugar"], string> = {
  aula: "En el aula",
  casa: "En casa",
  otro: "Fuera del aula",
};

export function Tareas({
  tareas,
  acciones,
}: {
  tareas: VistaTarea[];
  acciones: Acciones;
}) {
  const pendientes = tareas.filter((t) => !t.devuelta).length;
  return (
    <Tarjeta>
      <Encabezado
        icono="description"
        titulo="Tareas"
        extra={
          <span className="text-[13px] tabular-nums text-[#4d586b]">
            {pendientes} {pendientes === 1 ? "pendiente" : "pendientes"}
          </span>
        }
      />
      {tareas.length === 0 ? (
        <p className="px-4 py-4 text-[14px] text-[#4d586b]">
          Hoy no hay rutina.
        </p>
      ) : (
        <ul>
          {tareas.map((t) => (
            <li
              key={t.aplicacionId}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#efeff1] px-4 py-3 first:border-t-0"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-[8px] bg-[#f4f4f6] text-[#2340c8]">
                <Icono nombre={ICONO_CLASE[t.clase]} tamano={18} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-medium">{t.titulo}</p>
                <p className="text-[13px] text-[#4d586b]">
                  {CLASE_TEXTO[t.clase]} · {LUGAR[t.lugar]}
                  {t.problemas
                    ? ` · ${t.problemas} ${t.problemas === 1 ? "problema" : "problemas"}`
                    : ""}
                </p>
              </div>
              <span
                className={`mv-chip ${t.devuelta ? "mv-chip--ok" : "mv-chip--neutro"}`}
              >
                {t.devuelta
                  ? "Entregada"
                  : t.clase === "defensa"
                    ? "Por agendar"
                    : "Pendiente"}
              </span>
              <div className="w-full pl-12 sm:w-auto sm:pl-0">
                <BotonPreguntar
                  recurso={{
                    tipo: "tarea",
                    id: t.aplicacionId,
                    titulo: t.titulo,
                  }}
                  acciones={acciones}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Tarjeta>
  );
}

// ───────────────────────── Calificaciones ─────────────────────────

export function Calificaciones({
  hojas,
  materia,
  acciones,
}: {
  hojas: Extras["hojas"];
  materia: string | null;
  acciones: Acciones;
}) {
  return (
    <Tarjeta>
      <Encabezado
        icono="check_circle"
        titulo={materia ? `Calificaciones · ${materia}` : "Calificaciones"}
        extra={
          <BotonPreguntar
            recurso={{
              tipo: "calificaciones",
              id: "calificaciones",
              titulo: "Calificaciones",
            }}
            acciones={acciones}
          />
        }
      />
      {hojas.length === 0 ? (
        <SinDato />
      ) : (
        <ul>
          {[...hojas].reverse().map((h) => (
            <li
              key={`${h.fecha}-${h.tema}`}
              className="grid grid-cols-[1fr_auto] items-center gap-x-3 border-t border-[#efeff1] px-4 py-3 first:border-t-0"
            >
              <div className="min-w-0">
                <p className="truncate text-[15px]">{h.tema}</p>
                <p className="text-[12px] tabular-nums text-[#4d586b]">
                  Hoja del {fechaCorta(h.fecha)}
                </p>
              </div>
              <p className="text-[15px] font-medium tabular-nums">
                {h.aciertos}{" "}
                <span className="font-normal text-[#4d586b]">de {h.total}</span>
              </p>
              <div className="col-span-2 mt-2 h-1.5 overflow-hidden rounded-full bg-[#efeff1]">
                <div
                  className="h-full rounded-full bg-[#2340c8]"
                  style={{
                    width: `${h.total ? (h.aciertos / h.total) * 100 : 0}%`,
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Tarjeta>
  );
}

// ───────────────────────── Materia ─────────────────────────

export function Materia({
  materia,
  acciones,
}: {
  materia: Extras["materia"] | null;
  acciones: Acciones;
}) {
  if (!materia)
    return (
      <Tarjeta>
        <Encabezado icono="school" titulo="Materia" />
        <SinDato />
      </Tarjeta>
    );
  return (
    <Tarjeta className="overflow-hidden">
      <div className="relative overflow-hidden px-4 pt-5 pb-4 text-[#ffffff]">
        <div aria-hidden className="cp-fondo-foto absolute inset-0" />
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(180deg,rgb(23_38_97/0.55),rgb(23_38_97/0.85))]"
        />
        <div className="relative flex items-end justify-between gap-3">
          <div>
            <p className="text-[13px] text-[#dde3fb]">
              Grupo {materia.grupo} · {materia.profesor.replace(/\s*\(ficticio\)/i, "")}
            </p>
            <h3 className="mt-1 text-[24px] font-medium tracking-[-0.02em]">
              {materia.nombre}
            </h3>
            <p className="mt-1 text-[14px] text-[#dde3fb]">
              Ahora: {materia.temaActual}
            </p>
          </div>
          <BotonPreguntar
            recurso={{
              tipo: "materia",
              id: materia.corto,
              titulo: materia.nombre,
            }}
            acciones={acciones}
            oscuro
          />
        </div>
      </div>
      {[...materia.unidades].reverse().map((u) => (
        <div key={u.nombre} className="border-t border-[#efeff1] px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-[14px] font-semibold">{u.nombre}</h4>
            <span className="text-[12px] tabular-nums text-[#4d586b]">
              {u.clases.length} clases
            </span>
          </div>
          <ul className="mt-1.5 grid gap-0.5">
            {[...u.clases]
              .reverse()
              .flatMap((c) => c.temas.map((t) => ({ t, f: c.fecha })))
              .map(({ t, f }) => (
                <li
                  key={`${f}-${t}`}
                  className="-mx-2 flex items-center justify-between gap-2 rounded-[6px] px-2 py-1 hover:bg-[#f7f7f8]"
                >
                  <span className="min-w-0 text-[14px]">
                    {t}{" "}
                    <span className="text-[12px] text-[#8a93a3] tabular-nums">
                      · {fechaCorta(f)}
                    </span>
                  </span>
                  <BotonPreguntar
                    recurso={{ tipo: "materia", id: t, titulo: t }}
                    acciones={acciones}
                  />
                </li>
              ))}
          </ul>
        </div>
      ))}
    </Tarjeta>
  );
}

// ───────────────────────── Avance ─────────────────────────

const ESTADO_ERROR: Record<
  Marca["erroresQueSeVan"][number]["estado"],
  { texto: string; chip: string }
> = {
  en_entrenamiento: { texto: "En entrenamiento", chip: "mv-chip--neutro" },
  nuevo: { texto: "Nuevo", chip: "mv-chip--neutro" },
  ya_no_aparece: { texto: "Ya no aparece", chip: "mv-chip--ok" },
};

export function Avance({
  marca,
  acciones,
}: {
  marca: Marca | null;
  acciones: Acciones;
}) {
  const puntos = marca?.puntos ?? [];
  return (
    <Tarjeta>
      <Encabezado
        icono="fitness_center"
        titulo="Tu avance"
        extra={
          marca ? (
            <BotonPreguntar
              recurso={{ tipo: "avance", id: "avance", titulo: "Tu avance" }}
              acciones={acciones}
            />
          ) : undefined
        }
      />
      {!marca ? (
        <SinDato />
      ) : (
        <div className="grid gap-4 px-4 py-4">
          {puntos.length > 0 && (
            <div>
              <div
                className="flex h-24 items-end gap-2"
                role="img"
                aria-label="Aciertos por hoja"
              >
                {puntos.map((p) => {
                  const v = p.total ? p.aciertos / p.total : 0;
                  return (
                    <div
                      key={p.fecha}
                      className="flex flex-1 flex-col items-center gap-1"
                    >
                      <span className="text-[11px] tabular-nums text-[#4d586b]">
                        {p.aciertos}/{p.total}
                      </span>
                      <div
                        className="w-full max-w-[44px] rounded-[4px] bg-[#2340c8]"
                        style={{
                          height: `${Math.max(6, v * 64)}px`,
                          opacity: 0.45 + v * 0.55,
                        }}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="mt-1 flex gap-2">
                {puntos.map((p) => (
                  <span
                    key={p.fecha}
                    className="flex-1 text-center text-[11px] tabular-nums text-[#8a93a3]"
                  >
                    {fechaCorta(p.fecha)}
                  </span>
                ))}
              </div>
            </div>
          )}
          <ul className="grid gap-1.5">
            {marca.erroresQueSeVan.length === 0 && (
              <li className="text-[14px] text-[#4d586b]">Sin dato</li>
            )}
            {marca.erroresQueSeVan.map((e) => (
              <li
                key={e.categoria}
                className="flex items-center justify-between gap-2"
              >
                <span className="text-[14px]">{e.categoria}</span>
                <span className="flex items-center gap-1">
                  <span className={`mv-chip ${ESTADO_ERROR[e.estado].chip}`}>
                    {ESTADO_ERROR[e.estado].texto}
                  </span>
                  {e.estado !== "ya_no_aparece" && (
                    <button
                      type="button"
                      aria-label={`Practicar ${e.categoria}`}
                      onClick={() =>
                        acciones.preguntar({
                          tipo: "ejercicio",
                          id: e.categoria,
                          titulo: `Practicar: ${e.categoria}`,
                        })
                      }
                      className="grid size-7 place-items-center rounded-full text-[#2340c8] hover:bg-[#eef1fd]"
                    >
                      <Icono nombre="fitness_center" tamano={16} />
                    </button>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Tarjeta>
  );
}

// ───────────────────────── Pasos (lista para palomear) ─────────────────────────

const clavePasos = (id: string) => `sinapsis:composer-uni:pasos:${id}`;

export function Pasos({
  titulo,
  aplicacionId,
  pasos,
  acciones,
}: {
  titulo: string;
  aplicacionId: string;
  pasos: string[];
  acciones: Acciones;
}) {
  const montado = useMontado();
  const [hechos, setHechos] = useState<number[]>([]);
  useEffect(() => {
    if (!montado) return;
    const t = setTimeout(() => {
      try {
        const v = JSON.parse(
          localStorage.getItem(clavePasos(aplicacionId)) ?? "[]",
        );
        if (Array.isArray(v)) setHechos(v.filter((x) => typeof x === "number"));
      } catch {
        // sin almacenamiento
      }
    }, 0);
    return () => clearTimeout(t);
  }, [montado, aplicacionId]);
  const alternar = (i: number) =>
    setHechos((h) => {
      const n = h.includes(i) ? h.filter((x) => x !== i) : [...h, i];
      try {
        localStorage.setItem(clavePasos(aplicacionId), JSON.stringify(n));
      } catch {
        // sin almacenamiento
      }
      return n;
    });
  const listos = hechos.filter((i) => i < pasos.length).length;
  return (
    <Tarjeta>
      <div className="flex items-center gap-3 border-b border-[#e6e6e9] px-4 py-3">
        <span className="relative grid size-7 place-items-center" aria-hidden>
          <svg viewBox="0 0 28 28" className="size-7 -rotate-90">
            <circle
              cx="14"
              cy="14"
              r="11"
              fill="none"
              stroke="#efeff1"
              strokeWidth="3"
            />
            <circle
              cx="14"
              cy="14"
              r="11"
              fill="none"
              stroke="#2340c8"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={`${(listos / Math.max(1, pasos.length)) * 69.1} 69.1`}
            />
          </svg>
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[12px] tabular-nums text-[#4d586b]">
            {listos} de {pasos.length} {pasos.length === 1 ? "paso" : "pasos"}
          </p>
          <h3 className="truncate text-[15px] font-semibold tracking-[-0.01em]">
            {titulo}
          </h3>
        </div>
        <BotonPreguntar
          recurso={{ tipo: "tarea", id: aplicacionId, titulo }}
          acciones={acciones}
        />
      </div>
      <ul className="p-1.5">
        {pasos.map((p, i) => {
          const hecho = hechos.includes(i);
          return (
            <li key={i}>
              <button
                type="button"
                onClick={() => alternar(i)}
                aria-pressed={hecho}
                className="flex w-full items-start gap-3 rounded-[8px] px-2.5 py-2 text-left hover:bg-[#f7f7f8]"
              >
                <span
                  className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border ${hecho ? "border-[#2340c8] bg-[#2340c8] text-[#ffffff]" : "border-dashed border-[#aeb7c5]"}`}
                >
                  {hecho && <Icono nombre="check" tamano={14} />}
                </span>
                <span
                  className={`text-[14px] leading-snug ${hecho ? "text-[#8a93a3] line-through" : ""}`}
                >
                  {p}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </Tarjeta>
  );
}

// ───────────────────────── Registro ─────────────────────────

const lista = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
const texto = (v: unknown, d = "") => (typeof v === "string" ? v : d);

export function crearPintar(base: Acciones): PintarComponente {
  // Dentro de la conversación no se ofrece "Preguntar": la ficha ya está en el chat.
  const acciones: Acciones = { ...base, enChat: true };
  return function PintarUni(
    componente: string,
    props: Record<string, unknown>,
    bloqueId: string,
    veredicto: Resultado | undefined,
  ) {
    switch (componente) {
      case "tareas":
        return (
          <Tareas
            tareas={lista<VistaTarea>(props.tareas)}
            acciones={acciones}
          />
        );
      case "calificaciones":
        return (
          <Calificaciones
            hojas={lista<Extras["hojas"][number]>(props.hojas)}
            materia={typeof props.materia === "string" ? props.materia : null}
            acciones={acciones}
          />
        );
      case "materia":
        return (
          <Materia
            materia={(props.materia as Extras["materia"]) ?? null}
            acciones={acciones}
          />
        );
      case "avance":
        return (
          <Avance marca={(props.marca as Marca) ?? null} acciones={acciones} />
        );
      case "pasos":
        return (
          <Pasos
            titulo={texto(props.titulo, "Pasos")}
            aplicacionId={texto(props.aplicacionId, bloqueId)}
            pasos={lista<string>(props.pasos)}
            acciones={acciones}
          />
        );
      case "ejercicio":
        return (
          <Ejercicio
            bloqueId={bloqueId}
            referencia={
              (props.ref as PropsEjercicioCliente["referencia"]) ?? {}
            }
            etiqueta={texto(props.etiqueta)}
            titulo={texto(props.titulo)}
            enunciado={props.enunciado as PropsEjercicioCliente["enunciado"]}
            pistas={lista<string>(props.pistas)}
            veredicto={veredicto}
            acciones={acciones}
          />
        );
      default:
        return null;
    }
  };
}
