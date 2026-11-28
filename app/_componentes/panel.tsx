"use client";
// Piezas del panel del maestro: cruce voz × papel, "para mañana" y misiones editables.
// Por defecto usan el grupo de primaria (lib/grupo); otra página puede pasar su grupo y su ruta base.
import Image from "next/image";
import { Icono } from "@/components/ui/Icono";
import { clasesBoton } from "@/components/ui/Boton";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { CUADRANTES, type Metricas } from "@/lib/almacen";
import { ALUMNOS, GRUPO, MAESTRA } from "@/lib/grupo";
import type { Alumno, Analisis, Cuadrante, SesionClase } from "@/lib/tipos";
import type { Nivel } from "./nivel";

// Tope de la misión: muy por debajo del límite del 双减 (promedio de 60 min al día en 3.º–6.º; docs/investigacion/05 §1.4).
export const MINUTOS_MISION = 15;

export type Reporte = Analisis["reportes"][number];

// El cuadrante usa solo la última semana; el historial completo va en el diagnóstico y en la ficha (app/_lib/progreso.ts).

// La evidencia de una misión va en papel, nunca en foto del niño (AGENTS.md, invariantes de pedagogía).
export const evidenciaEnPapel = (texto: string, nivel: Nivel = "primaria") =>
  /foto|fotograf|video|selfie/i.test(texto)
    ? nivel === "universidad"
      ? "Dibuja o escribe en tu cuaderno lo que hiciste."
      : "Dibuja o escribe en el recuadro de esta hoja lo que hiciste."
    : texto;

const textoWhatsApp = (r: Reporte, nombre: string) =>
  `Hola. Esta es la misión de ${nombre} (${GRUPO}) para esta semana: "${r.mision.titulo}". ` +
  `${r.mision.instrucciones} Toma unos ${MINUTOS_MISION} minutos. ${nombre} lleva su evidencia en papel ` +
  `a clase; no hace falta que ustedes la califiquen. Gracias. ${MAESTRA}`;

// Cuadrante heredado (lo usa /universidad): mosaico de grabado arriba, filas limpias abajo. Sin cajas pintadas.
export function CuadranteCard({
  c,
  alumnos,
  grupo = ALUMNOS,
  base = "/alumno",
  nivel = "primaria",
}: {
  c: Cuadrante;
  alumnos: Metricas[];
  grupo?: Alumno[];
  base?: string;
  nivel?: Nivel;
}) {
  const info = CUADRANTES[c];
  const alumno = (id: string) => grupo.find((a) => a.id === id);
  return (
    <div className="overflow-hidden rounded-tarjeta bg-hueso-50">
      <div className="relative h-28 overflow-hidden">
        <Image src={`/cuadrantes/${c}.jpg`} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" quality={85} className="absolute inset-0 h-full w-full object-cover" />
        <span className="absolute inset-0 bg-[linear-gradient(to_top,rgb(6_10_30/0.88)_0%,rgb(6_10_30/0.5)_50%,rgb(6_10_30/0.1)_100%)]" />
        <span className="absolute inset-x-4 bottom-3 text-white">
          <span className="block text-[0.9375rem] font-medium">{info.titulo}</span>
          <span className="block text-[0.8125rem] text-white/85">{info.accion}</span>
        </span>
      </div>
      <ul className="px-4 pb-2">
        {alumnos.length === 0 && <li className="py-3 text-chico text-granito-400">Nadie en este cuadrante.</li>}
        {alumnos.map((m) => {
          const a = alumno(m.alumnoId);
          return (
            <li key={m.alumnoId} className="flex items-center justify-between gap-3 border-b border-hueso-300 py-3 last:border-b-0">
              <span className="min-w-0">
                <Link href={`${base}/${m.alumnoId}`} className="font-medium text-rey-950 hover:underline">
                  {a?.nombre ?? m.alumnoId}
                </Link>
                <span className="block truncate text-[0.8125rem] text-granito-500">{a?.intereses.join(", ")}</span>
              </span>
              <span className="flex shrink-0 items-center gap-3 text-[0.8125rem] text-granito-600 tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <Icono nombre="mic" tamano={16} className="text-granito-400" />
                  {m.intervenciones}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Icono nombre="description" tamano={16} className="text-granito-400" />
                  {m.desempenoPapel === null
                    ? nivel === "universidad"
                      ? "sin examen"
                      : "sin hojas"
                    : `${Math.round(m.desempenoPapel * 100)}%`}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Columna({ icono, titulo, children }: { icono: string; titulo: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <h3 className="flex items-center gap-2 text-[0.9375rem] font-medium text-rey-950">
        <Icono nombre={icono} tamano={20} className="text-granito-400" />
        {titulo}
      </h3>
      <div className="mt-3 space-y-3 text-chico text-granito-700">{children}</div>
    </div>
  );
}

function Nombres({ nombres }: { nombres: string[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {nombres.map((n) => (
        <span key={n} className="rounded-full bg-white px-2.5 py-1 text-[0.8125rem] text-rey-950 ring-1 ring-inset ring-hueso-300">
          {n}
        </span>
      ))}
    </div>
  );
}

// "Qué explicar mañana y a quién mirar": la hoja del maestro del ciclo chino (docs/investigacion/05 §1.3).
export function ParaManana({
  dudas,
  metricas,
  grupo = ALUMNOS,
}: {
  dudas: SesionClase["dudasGrupo"];
  metricas: Metricas[];
  grupo?: Alumno[];
}) {
  const mirar = metricas.filter((m) => m.cuadrante === "rezago-oculto" || m.cuadrante === "parece-que-entiende");
  const retar = metricas.filter((m) => m.cuadrante === "domina");
  const animar = metricas.filter((m) => m.cuadrante === "callado-bien");
  if (!dudas.length && !mirar.length && !retar.length && !animar.length) return null;
  const nombre = (id: string) => grupo.find((a) => a.id === id)?.nombre ?? id;
  const nombres = (ms: Metricas[]) => ms.map((m) => nombre(m.alumnoId));
  return (
    <section>
      <h2 className="text-[1.75rem] leading-tight font-light tracking-[-0.03em] text-rey-950">Para mañana</h2>
      <p className="mt-1 text-chico text-granito-500">Qué explicar al grupo y a quién mirar en la siguiente clase.</p>
      <div className="mt-6 grid gap-10 rounded-tarjeta bg-hueso-50 p-6 sm:p-8 md:grid-cols-3 md:gap-8">
        <Columna icono="co_present" titulo="Explicar al grupo">
          {dudas.length ? (
            <ul className="space-y-3">
              {dudas.map((d, i) => (
                <li key={i}>
                  <span className="block font-medium text-rey-950">{d.tema}</span>
                  {d.texto}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-granito-400">Sin dudas registradas.</p>
          )}
        </Columna>
        <Columna icono="visibility" titulo="A quién mirar">
          {mirar.length ? <Nombres nombres={nombres(mirar)} /> : <p className="text-granito-400">Nadie por ahora.</p>}
          <p className="text-[0.8125rem] text-granito-500">Pídeles que expliquen cómo lo resolvieron, en voz alta o en papel.</p>
        </Columna>
        <Columna icono="flag" titulo="Retar y animar">
          {retar.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[0.8125rem] text-granito-500">Un nivel más</p>
              <Nombres nombres={nombres(retar)} />
            </div>
          )}
          {animar.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[0.8125rem] text-granito-500">Darle la palabra</p>
              <Nombres nombres={nombres(animar)} />
            </div>
          )}
          {!retar.length && !animar.length && <p className="text-granito-400">Nadie por ahora.</p>}
        </Columna>
      </div>
    </section>
  );
}

// Miniatura de la obra del alumno (public/misiones/<id>.jpg). Si no hay obra (p. ej. /universidad), queda un gris con la bandera.
function Obra({ id }: { id: string }) {
  const [falla, setFalla] = useState(false);
  return (
    <div className="relative h-36 shrink-0 overflow-hidden bg-hueso-200 sm:h-auto sm:w-36">
      {falla ? (
        <span className="absolute inset-0 grid place-items-center text-granito-400">
          <Icono nombre="flag" tamano={28} />
        </span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/misiones/${id}.jpg`} alt="" onError={() => setFalla(true)} className="absolute inset-0 h-full w-full object-cover" />
      )}
    </div>
  );
}

export function MisionCard({
  r,
  editar,
  grupo = ALUMNOS,
  base = "/alumno",
  whatsapp = true,
  nivel = "primaria",
}: {
  r: Reporte;
  editar: (f: (r: Reporte) => Reporte) => void;
  grupo?: Alumno[];
  base?: string;
  whatsapp?: boolean;
  nivel?: Nivel;
}) {
  const [editando, setEditando] = useState(false);
  const [abierta, setAbierta] = useState(false);
  const campo =
    "w-full rounded-md border border-hueso-300 bg-white px-3 py-2 text-chico text-rey-950 outline-none transition-[border-color,box-shadow] focus:border-rey-500 focus:shadow-[0_0_0_3px_var(--color-rey-100)]";
  const etiqueta = "mb-1 block text-[0.8125rem] text-granito-500";
  const alumno = grupo.find((a) => a.id === r.alumnoId);
  const nombre = alumno?.nombre ?? r.alumnoId;
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-tarjeta bg-hueso-50 sm:flex-row">
      {nivel === "primaria" && <Obra id={r.alumnoId} />}
      <div className="flex min-w-0 flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[0.8125rem] text-granito-500">
            <Link href={`${base}/${r.alumnoId}`} className="font-medium text-rey-950 hover:underline">
              {nombre}
            </Link>
            {alumno?.intereses.length ? <span>, {alumno.intereses.slice(0, 2).join(" y ")}</span> : null}
          </p>
          <div className="-my-1 -mr-2 flex shrink-0 items-center">
            {whatsapp && !editando && (
              <a
                href={`https://wa.me/?text=${encodeURIComponent(textoWhatsApp(r, nombre))}`}
                target="_blank"
                rel="noreferrer"
                className={clasesBoton({ variante: "fantasma", tamano: "chico" })}
              >
                <Icono nombre="send" /> Enviar a la familia
              </a>
            )}
            <button
              type="button"
              onClick={() => setEditando((e) => !e)}
              className={clasesBoton({ variante: editando ? "primario" : "fantasma", tamano: "chico" })}
            >
              <Icono nombre={editando ? "check" : "edit"} /> {editando ? "Listo" : "Editar"}
            </button>
          </div>
        </div>
        {editando ? (
          <div className="mt-4 space-y-3">
            <label className="block">
              <span className={etiqueta}>Diagnóstico</span>
              <textarea
                className={campo}
                rows={3}
                value={r.diagnostico}
                onChange={(e) => editar((x) => ({ ...x, diagnostico: e.target.value }))}
              />
            </label>
            <label className="block">
              <span className={etiqueta}>Misión</span>
              <input
                className={campo}
                value={r.mision.titulo}
                onChange={(e) => editar((x) => ({ ...x, mision: { ...x.mision, titulo: e.target.value } }))}
              />
            </label>
            <label className="block">
              <span className={etiqueta}>Instrucciones</span>
              <textarea
                className={campo}
                rows={4}
                value={r.mision.instrucciones}
                onChange={(e) => editar((x) => ({ ...x, mision: { ...x.mision, instrucciones: e.target.value } }))}
              />
            </label>
            <label className="block">
              <span className={etiqueta}>Evidencia en papel</span>
              <input
                className={campo}
                value={r.mision.evidencia}
                onChange={(e) => editar((x) => ({ ...x, mision: { ...x.mision, evidencia: e.target.value } }))}
              />
            </label>
          </div>
        ) : (
          <>
            <h3 className="mt-2 text-[1.125rem] leading-snug font-medium tracking-[-0.015em] text-rey-950">{r.mision.titulo}</h3>
            <p className={`mt-2 text-chico text-granito-700 ${abierta ? "" : "line-clamp-3"}`}>{r.mision.instrucciones}</p>
            {abierta && (
              <p className="mt-3 rounded-lg bg-white p-3 text-[0.8125rem] leading-relaxed text-granito-600">
                <span className="font-medium text-rey-950">Por qué esta misión. </span>
                {r.diagnostico}
              </p>
            )}
            <button
              type="button"
              onClick={() => setAbierta((v) => !v)}
              className="mt-2 inline-flex items-center gap-0.5 self-start text-[0.8125rem] font-medium text-rey-600 hover:underline"
            >
              {abierta ? "Ver menos" : "Leer todo"}
              <Icono nombre={abierta ? "expand_less" : "expand_more"} tamano={16} />
            </button>
            <div className="mt-auto pt-4">
            <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-hueso-300 pt-3 text-[0.8125rem] text-granito-600">
              <span className="inline-flex items-center gap-1.5">
                <Icono nombre="timer" tamano={16} className="text-granito-400" />
                Unos {MINUTOS_MISION} min
              </span>
              <span className="inline-flex min-w-0 items-start gap-1.5">
                <Icono nombre="edit_note" tamano={16} className="mt-px text-granito-400" />
                <span>{evidenciaEnPapel(r.mision.evidencia, nivel)}</span>
              </span>
            </div>
            </div>
          </>
        )}
      </div>
    </article>
  );
}
