"use client";
// Expediente de progreso del alumno: una hoja carta, imprimible. Lee el almacén y los helpers de front; no escribe nada.
// Progreso contra su propio punto de partida. Sin ranking: el grupo aparece como un promedio de una línea.
import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { alCambiar, getRevisiones, getSesiones } from "@/lib/almacen";
import { ALUMNOS, CAMPO_FORMATIVO, ESCUELA, GRUPO, MAESTRA, TEMA_ACTUAL } from "@/lib/grupo";
import type { Analisis, RevisionPapel, SesionClase } from "@/lib/tipos";
import {
  avancePapel,
  erroresDe,
  frasesDe,
  lineaDeTiempo,
  pct,
  promedioGrupo,
  type PuntoProgreso,
} from "@/app/_lib/progreso";
import {
  alCambiarVista,
  type Confirmacion,
  getAnalisis,
  getCausasAlumno,
  getConfirmaciones,
} from "@/app/_lib/vista";

const MINUTOS_MISION = 15;
const ETIQUETA_CONFIRMACION: Record<Confirmacion | "sin-revisar", string> = {
  si: "Sí",
  no: "No",
  "no-se": "No sé",
  "sin-revisar": "Sin revisar",
};

const dia = (iso: string) => iso.slice(0, 10);
const fechaLarga = (f: string) => new Date(`${f}T12:00:00`).toLocaleDateString("es-MX", { day: "numeric", month: "long" });
const fechaCorta = (f: string) => new Date(`${f}T12:00:00`).toLocaleDateString("es-MX", { day: "numeric", month: "short" });

// Igual que en el panel: la evidencia de una misión va en papel, nunca en foto del niño.
const evidenciaEnPapel = (texto: string) =>
  /foto|fotograf|video|selfie/i.test(texto) ? "Dibuja o escribe en el recuadro de la hoja lo que hiciste." : texto;

/** Hechos de proceso derivados solo de datos con fecha. Si hay pocos datos, devuelve pocos hechos. */
function hechosDe(id: string, sesiones: SesionClase[], revisiones: RevisionPapel[]): string[] {
  const hechos: string[] = [];
  const hojas = revisiones
    .filter((r) => r.alumnoId === id && r.total > 0)
    .sort((a, b) => a.fecha.localeCompare(b.fecha));

  if (hojas.length > 0) {
    const pri = hojas[0];
    const ult = hojas[hojas.length - 1];
    hechos.push(
      hojas.length === 1
        ? `Hoja del ${fechaLarga(dia(pri.fecha))}: ${pri.aciertos} de ${pri.total} aciertos.`
        : `Hoja del ${fechaLarga(dia(pri.fecha))}: ${pri.aciertos} de ${pri.total} aciertos. Hoja del ${fechaLarga(dia(ult.fecha))}: ${ult.aciertos} de ${ult.total}.`,
    );
  }

  if (sesiones.length > 0) {
    const conVoz = sesiones.filter((s) => s.participaciones.some((p) => p.alumnoId === id));
    const intervenciones = conVoz.reduce(
      (n, s) => n + s.participaciones.filter((p) => p.alumnoId === id).reduce((m, p) => m + p.intervenciones, 0),
      0,
    );
    hechos.push(
      conVoz.length > 0
        ? `Habló en ${conVoz.length} de ${sesiones.length} clases registradas (${intervenciones} intervenciones en total).`
        : `No aparece en la participación de las ${sesiones.length} clases registradas.`,
    );
  }

  const frase = frasesDe(id, sesiones)[0];
  if (frase) {
    hechos.push(`Frase en clase (${fechaLarga(frase.fecha)}), respuesta ${frase.calidad}: «${frase.evidencia}»`);
  }

  if (hojas.length >= 2) {
    const ultima = hojas[hojas.length - 1];
    for (const e of erroresDe(id, revisiones)) {
      const enHojas = hojas.filter((h) => h.errores.some((x) => x.tipo === e.tipo)).length;
      const enUltima = ultima.errores.some((x) => x.tipo === e.tipo);
      if (enHojas >= 1 && !enUltima) {
        hechos.push(`Dejó de aparecer el error «${e.tipo}»: estuvo en ${enHojas} de ${hojas.length} hojas y no en la última.`);
      } else if (enHojas >= 2 && enUltima) {
        hechos.push(`Se repite el error «${e.tipo}»: aparece en ${enHojas} de ${hojas.length} hojas.`);
      }
      if (hechos.length >= 5) break;
    }
  }

  return hechos.slice(0, 5);
}

function GraficaAvance({ linea, diasClase }: { linea: PuntoProgreso[]; diasClase: Set<string> }) {
  const W = 560;
  const H = 170;
  const pad = 40;
  const n = linea.length;
  const x = (i: number) => (n <= 1 ? W / 2 : pad + (i * (W - 2 * pad)) / (n - 1));
  const yPapel = (v: number) => 12 + (1 - v) * 56; // panel de arriba: 12..68
  const maxInterv = Math.max(1, ...linea.map((p) => p.intervenciones));
  const yBarra = (v: number) => 150 - (v / maxInterv) * 50; // panel de abajo: base en 150
  const puntos = linea.map((p, i) => (p.papel === null ? null : { x: x(i), y: yPapel(p.papel), v: p.papel }));
  const conPapel = puntos.filter((p): p is { x: number; y: number; v: number } => p !== null);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Avance en papel y participación en clase por fecha">
      <text x={0} y={10} className="fill-slate-600 text-[11px]">Papel (aciertos)</text>
      <line x1={pad} x2={W - pad} y1={yPapel(1)} y2={yPapel(1)} stroke="#e2e8f0" strokeDasharray="3 3" />
      <line x1={pad} x2={W - pad} y1={yPapel(0)} y2={yPapel(0)} stroke="#cbd5e1" />
      {conPapel.length > 1 && (
        <polyline
          points={conPapel.map((p) => `${p.x},${p.y}`).join(" ")}
          fill="none"
          stroke="#7c3aed"
          strokeWidth={2.5}
        />
      )}
      {conPapel.map((p) => (
        <g key={`p-${p.x}`}>
          <circle cx={p.x} cy={p.y} r={4} fill="#7c3aed" />
          <text x={p.x} y={p.y - 8} textAnchor="middle" className="fill-slate-800 text-[11px] font-semibold">
            {pct(p.v)}
          </text>
        </g>
      ))}

      <text x={0} y={92} className="fill-slate-600 text-[11px]">Participación (intervenciones)</text>
      <line x1={pad} x2={W - pad} y1={150} y2={150} stroke="#cbd5e1" />
      {linea.map((p, i) =>
        diasClase.has(p.fecha) ? (
          <g key={`b-${p.fecha}`}>
            <rect
              x={x(i) - 14}
              y={yBarra(p.intervenciones)}
              width={28}
              height={150 - yBarra(p.intervenciones)}
              rx={3}
              fill="#38bdf8"
            />
            <text x={x(i)} y={yBarra(p.intervenciones) - 4} textAnchor="middle" className="fill-slate-800 text-[11px]">
              {p.intervenciones}
            </text>
          </g>
        ) : null,
      )}
      {linea.map((p, i) => (
        <text key={`f-${p.fecha}`} x={x(i)} y={166} textAnchor="middle" className="fill-slate-500 text-[11px]">
          {fechaCorta(p.fecha)}
        </text>
      ))}
    </svg>
  );
}

// useParams en un client component necesita Suspense para que el build de Next 16 no bloquee el prerender.
export default function Expediente() {
  return (
    <Suspense fallback={null}>
      <ExpedienteAlumno />
    </Suspense>
  );
}

function ExpedienteAlumno() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";
  const alumno = ALUMNOS.find((a) => a.id === id);

  const [sesiones, setSesiones] = useState<SesionClase[]>([]);
  const [revisiones, setRevisiones] = useState<RevisionPapel[]>([]);
  const [analisis, setAnalisis] = useState<Analisis | null>(null);
  const [confirmaciones, setConfirmaciones] = useState<Record<string, Confirmacion>>({});
  const [causas, setCausas] = useState<Record<string, string>>({});

  useEffect(() => {
    const cargar = () => {
      setSesiones(getSesiones());
      setRevisiones(getRevisiones());
      setAnalisis(getAnalisis());
      setConfirmaciones(getConfirmaciones());
      setCausas(getCausasAlumno());
    };
    cargar();
    const quitarAlmacen = alCambiar(cargar);
    const quitarVista = alCambiarVista(cargar);
    return () => {
      quitarAlmacen();
      quitarVista();
    };
  }, []);

  if (!alumno) {
    return (
      <div className="mx-auto max-w-xl space-y-3 rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-xl font-bold">No encontramos a ese alumno</h1>
        <p className="text-sm text-slate-600">
          El identificador «{id}» no está en el grupo {GRUPO}. Revisa la lista de alumnos en el panel.
        </p>
        <Link href="/" className="inline-block text-sm font-semibold text-violet-700 hover:underline">
          ← Volver al panel
        </Link>
      </div>
    );
  }

  const linea = lineaDeTiempo(alumno.id, sesiones, revisiones);
  const avance = avancePapel(linea);
  const diasClase = new Set(sesiones.map((s) => dia(s.fecha)));
  const grupoPapel = promedioGrupo(sesiones, revisiones)
    .map((p) => p.papel)
    .filter((v): v is number => v !== null)
    .at(-1);
  const periodo =
    linea.length === 0
      ? "Sin datos todavía"
      : linea[0].fecha === linea[linea.length - 1].fecha
        ? fechaLarga(linea[0].fecha)
        : `${fechaLarga(linea[0].fecha)} al ${fechaLarga(linea[linea.length - 1].fecha)}`;
  const hechos = hechosDe(alumno.id, sesiones, revisiones);
  const mision = analisis?.reportes.find((r) => r.alumnoId === alumno.id)?.mision;
  const hipotesis = erroresDe(alumno.id, revisiones).slice(0, 4);
  const causa = causas[alumno.id];

  return (
    <div className="space-y-4">
      <style>{"@page { size: letter; margin: 12mm; }"}</style>

      <nav className="mx-auto flex max-w-[8.5in] items-center justify-between print:hidden">
        <Link href={`/alumno/${alumno.id}`} className="text-sm font-semibold text-violet-700 hover:underline">
          ← Ficha del alumno
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700"
        >
          🖨 Imprimir expediente
        </button>
      </nav>

      <article className="mx-auto flex max-w-[8.5in] flex-col gap-4 bg-white p-8 text-[13px] leading-snug text-slate-900 shadow-lg print:max-w-none print:gap-3 print:p-0 print:shadow-none">
        <header className="flex items-start justify-between border-b-2 border-slate-900 pb-2">
          <div>
            <p className="text-xs text-slate-600">{ESCUELA}</p>
            <h1 className="text-2xl font-bold tracking-tight">Expediente de progreso</h1>
          </div>
          <p className="text-right text-xl font-bold">{alumno.nombre}</p>
        </header>

        <dl className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
          <div className="flex gap-2"><dt className="font-semibold">Grupo:</dt><dd>{GRUPO}</dd></div>
          <div className="flex gap-2"><dt className="font-semibold">Maestra:</dt><dd>{MAESTRA}</dd></div>
          <div className="flex gap-2"><dt className="font-semibold">Alumno:</dt><dd>{alumno.nombre}</dd></div>
          <div className="flex gap-2"><dt className="font-semibold">Periodo:</dt><dd>{periodo}</dd></div>
          <div className="flex gap-2"><dt className="font-semibold">Campo formativo:</dt><dd>{CAMPO_FORMATIVO}</dd></div>
          <div className="flex gap-2"><dt className="font-semibold">Contenido:</dt><dd>{TEMA_ACTUAL}</dd></div>
        </dl>

        <section className="space-y-2">
          <h2 className="border-b border-slate-300 pb-1 text-base font-bold">1. Su avance contra su propio punto de partida</h2>
          {linea.length === 0 ? (
            <p className="text-slate-500">Todavía no hay hojas ni clases con fecha para este alumno.</p>
          ) : (
            <>
              <GraficaAvance linea={linea} diasClase={diasClase} />
              {avance ? (
                <p>
                  Papel: <b>{pct(avance.inicio)}</b> al inicio → <b>{pct(avance.actual)}</b> ahora
                  {avance.hojas > 1 && (
                    <>
                      {" "}
                      ({avance.cambio >= 0 ? "+" : "−"}
                      {Math.abs(Math.round(avance.cambio * 100))} puntos)
                    </>
                  )}
                  .{avance.hojas === 1 && " Solo hay una hoja, así que todavía no hay cambio que medir."}
                </p>
              ) : (
                <p className="text-slate-500">Sin hojas revisadas todavía.</p>
              )}
            </>
          )}
          <p className="text-xs text-slate-600">Promedio del grupo: {pct(grupoPapel ?? null)}</p>
        </section>

        <section className="space-y-2">
          <h2 className="border-b border-slate-300 pb-1 text-base font-bold">2. Hechos de proceso</h2>
          {hechos.length === 0 ? (
            <p className="text-slate-500">Aún no hay hechos con fecha para mostrar.</p>
          ) : (
            <ol className="list-decimal space-y-1 pl-5">
              {hechos.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ol>
          )}
        </section>

        <section className="space-y-2">
          <h2 className="border-b border-slate-300 pb-1 text-base font-bold">3. Lo que sigue</h2>
          {mision ? (
            <div className="rounded-lg border border-slate-300 p-3">
              <p className="font-semibold">
                Misión (fuera de la pantalla, unos {MINUTOS_MISION} minutos): {mision.titulo}
              </p>
              <p>{mision.instrucciones}</p>
              <p className="text-xs">
                <b>Evidencia en papel:</b> {evidenciaEnPapel(mision.evidencia)}
              </p>
            </div>
          ) : (
            <p className="text-slate-500">Aún no hay misión para este alumno. Genérala desde el panel.</p>
          )}

          <p className="pt-1 font-semibold">Hipótesis de error y lo que confirmó la maestra</p>
          {hipotesis.length === 0 ? (
            <p className="text-slate-500">Sin errores registrados en las hojas.</p>
          ) : (
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-400 text-left">
                  <th className="py-1 pr-2">Tipo de error</th>
                  <th className="py-1 pr-2">Lo que se vio en la hoja</th>
                  <th className="py-1 pr-2">Confirmación</th>
                </tr>
              </thead>
              <tbody>
                {hipotesis.map((h) => {
                  const c = confirmaciones[`${alumno.id}:${h.tipo}`];
                  return (
                    <tr key={h.tipo} className="border-b border-slate-200 align-top">
                      <td className="py-1 pr-2 font-semibold">{h.tipo}</td>
                      <td className="py-1 pr-2">{h.descripciones[h.descripciones.length - 1]}</td>
                      <td className="py-1 pr-2">{ETIQUETA_CONFIRMACION[c ?? "sin-revisar"]}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          <p className="pt-1 text-xs">
            <b>Lo que escribió el alumno sobre su error:</b>{" "}
            {causa ? <span className="italic">«{causa}»</span> : <span className="text-slate-500">Todavía no hay texto del alumno.</span>}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="border-b border-slate-300 pb-1 text-base font-bold">4. Lo que yo pienso de mi avance</h2>
          <div className="space-y-4 rounded-lg border-2 border-dashed border-slate-400 p-3">
            <div className="h-5 border-b border-slate-400" />
            <div className="h-5 border-b border-slate-400" />
            <div className="h-5 border-b border-slate-400" />
          </div>
        </section>

        <footer className="mt-auto space-y-4 pt-2">
          <div className="grid grid-cols-2 gap-10 pt-6 text-center text-xs">
            <div>
              <div className="border-t border-slate-900 pt-1">
                <p className="font-semibold">Firma del maestro</p>
                <p className="text-slate-600">{MAESTRA}</p>
              </div>
            </div>
            <div>
              <div className="border-t border-slate-900 pt-1">
                <p className="font-semibold">Enterado: madre, padre o tutor</p>
                <p className="text-slate-600">Confirma que leyó este expediente; no lo califica.</p>
              </div>
            </div>
          </div>
          <p className="border-t border-slate-300 pt-2 text-[10px] text-slate-500">
            Borrador generado con Sinapsis. El maestro revisó y decide. Sin clasificaciones ni comparaciones públicas. Datos
            ficticios.
          </p>
        </footer>
      </article>
    </div>
  );
}
