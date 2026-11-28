"use client";
// Piezas del panel del maestro: cruce voz × papel, "para mañana" y misiones editables.
// Por defecto usan el grupo de primaria (lib/grupo); otra página puede pasar su grupo y su ruta base.
import { Icono } from "@/components/ui/Icono";
import Link from "next/link";
import { useState } from "react";
import { CUADRANTES, type Metricas } from "@/lib/almacen";
import { ALUMNOS, GRUPO, MAESTRA } from "@/lib/grupo";
import type { Alumno, Analisis, Cuadrante, SesionClase } from "@/lib/tipos";
import type { Nivel } from "./nivel";

const COLORES: Record<string, string> = {
  emerald: "border-emerald-300 bg-emerald-50",
  sky: "border-sky-300 bg-sky-50",
  amber: "border-amber-300 bg-amber-50",
  rose: "border-rose-300 bg-rose-50",
};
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
  const nombre = (id: string) => grupo.find((a) => a.id === id)?.nombre ?? id;
  return (
    <div className={`rounded-xl border-2 p-4 ${COLORES[info.color]}`}>
      <div className="flex items-baseline justify-between">
        <h3 className="font-semibold">{info.titulo}</h3>
        <span className="text-xs text-slate-500">{info.accion}</span>
      </div>
      <ul className="mt-3 space-y-1">
        {alumnos.length === 0 && <li className="text-sm text-slate-400">—</li>}
        {alumnos.map((m) => (
          <li key={m.alumnoId} className="flex justify-between text-sm">
            <span className="font-medium">
              <Link href={`${base}/${m.alumnoId}`} className="hover:underline">
                {nombre(m.alumnoId)}
              </Link>{" "}
              <span className="text-xs font-normal text-slate-500">
                ({grupo.find((a) => a.id === m.alumnoId)?.intereses.join(", ")})
              </span>
            </span>
            <span className="text-slate-600">
              <Icono nombre="mic" /> {m.intervenciones} · <Icono nombre="description" /> {m.desempenoPapel === null ? (nivel === "universidad" ? "sin examen" : "sin hojas") :`${Math.round(m.desempenoPapel * 100)}%`}
            </span>
          </li>
        ))}
      </ul>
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
  const nombres = (ms: Metricas[]) => ms.map((m) => nombre(m.alumnoId)).join(", ");
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4">
      <h2 className="text-lg font-semibold">Para mañana</h2>
      <div className="mt-3 grid gap-4 text-sm md:grid-cols-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Explicar al grupo</p>
          {dudas.length ? (
            <ul className="mt-1 list-disc space-y-1 pl-5">
              {dudas.map((d, i) => (
                <li key={i}>
                  <span className="font-medium">{d.tema}:</span> {d.texto}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-slate-400">Sin dudas registradas.</p>
          )}
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">A quién mirar</p>
          <p className="mt-1">{mirar.length ? nombres(mirar) : "—"}</p>
          <p className="mt-1 text-xs text-slate-500">Pídeles que expliquen cómo lo resolvieron, en voz alta o en papel.</p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Retar y animar</p>
          <p className="mt-1">
            {retar.length > 0 && (
              <>
                <b>Un nivel más:</b> {nombres(retar)}.{" "}
              </>
            )}
            {animar.length > 0 && (
              <>
                <b>Darle la palabra:</b> {nombres(animar)}.
              </>
            )}
            {!retar.length && !animar.length && "—"}
          </p>
        </div>
      </div>
    </section>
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
  const campo = "w-full rounded border border-slate-300 bg-white p-2 text-sm";
  const nombre = grupo.find((a) => a.id === r.alumnoId)?.nombre ?? r.alumnoId;
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-semibold">
          <Link href={`${base}/${r.alumnoId}`} className="hover:underline">
            {nombre}
          </Link>
        </h3>
        <div className="flex gap-3 text-xs">
          {whatsapp && (
            <a
              href={`https://wa.me/?text=${encodeURIComponent(textoWhatsApp(r, nombre))}`}
              target="_blank"
              rel="noreferrer"
              className="text-emerald-700 hover:underline"
            >
              Enviar a la familia (WhatsApp)
            </a>
          )}
          <button onClick={() => setEditando((e) => !e)} className="text-violet-700 hover:underline">
            {editando ? "Listo" : "Editar"}
          </button>
        </div>
      </div>
      {editando ? (
        <div className="mt-2 space-y-2">
          <textarea
            className={campo}
            rows={3}
            value={r.diagnostico}
            onChange={(e) => editar((x) => ({ ...x, diagnostico: e.target.value }))}
          />
          <input
            className={campo}
            value={r.mision.titulo}
            onChange={(e) => editar((x) => ({ ...x, mision: { ...x.mision, titulo: e.target.value } }))}
          />
          <textarea
            className={campo}
            rows={4}
            value={r.mision.instrucciones}
            onChange={(e) => editar((x) => ({ ...x, mision: { ...x.mision, instrucciones: e.target.value } }))}
          />
          <input
            className={campo}
            value={r.mision.evidencia}
            onChange={(e) => editar((x) => ({ ...x, mision: { ...x.mision, evidencia: e.target.value } }))}
          />
        </div>
      ) : (
        <>
          <p className="mt-1 text-sm text-slate-600">{r.diagnostico}</p>
          <div className="mt-3 rounded-lg bg-violet-50 p-3 text-sm">
            <p className="font-semibold text-violet-800"><Icono nombre="flag" /> {r.mision.titulo}</p>
            <p className="mt-1">{r.mision.instrucciones}</p>
            <p className="mt-1 text-xs text-slate-500">Evidencia en papel: {evidenciaEnPapel(r.mision.evidencia, nivel)}</p>
          </div>
        </>
      )}
    </article>
  );
}
