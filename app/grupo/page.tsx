"use client";
// Espejo privado del grupo para el maestro: resumen, distribución por cuadrante, errores y cada alumno frente al promedio.
// Todo se ordena alfabéticamente y los números se leen contra el promedio del grupo, nunca contra otros alumnos.
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { alCambiar, CUADRANTES, getRevisiones, getSesiones } from "@/lib/almacen";
import { ALUMNOS, ESCUELA, GRUPO, MAESTRA, TEMA_ACTUAL } from "@/lib/grupo";
import { erroresQueSeVan, pct, type EstadoError } from "@/app/_lib/progreso";
import type { Cuadrante, RevisionPapel, SesionClase } from "@/lib/tipos";
import Grafica from "@/app/_lib/Grafica";
import {
  Boton,
  CUADRANTES as CUADRANTES_UI,
  FranjaMetricas,
  GlifoCuadrante,
  Icono,
  Insignia,
  Metrica,
  type Delta,
} from "@/components/ui";
import {
  alumnosPorCuadrante,
  erroresAgrupados,
  filasAlumnos,
  resumenGrupo,
  serieGrupo,
  type AlumnoRef,
} from "./_componentes/calculos";

const ORDEN: Cuadrante[] = ["domina", "callado-bien", "parece-que-entiende", "rezago-oculto"];
const MENOS = "−";
const H2 = "text-[1.5rem] leading-tight font-light tracking-[-0.025em] text-rey-950";
const FILAS = "divide-y divide-hueso-300 border-y border-hueso-300";

const redondear = (n: number) => Math.round(n);
const flecha = (n: number) => (redondear(n) > 0 ? "↑" : redondear(n) < 0 ? "↓" : "→");
const ptsFirmados = (n: number) => {
  const r = redondear(n);
  return `${r > 0 ? "+" : r < 0 ? MENOS : ""}${Math.abs(r)} pts`;
};
const direccion = (n: number): Delta["direccion"] => (redondear(n) > 0 ? "sube" : redondear(n) < 0 ? "baja" : "igual");

function Contenido() {
  const cte = useSearchParams().get("vista") === "cte";
  const [sesiones, setSesiones] = useState<SesionClase[]>([]);
  const [revisiones, setRevisiones] = useState<RevisionPapel[]>([]);

  useEffect(() => {
    const cargar = () => {
      setSesiones(getSesiones());
      setRevisiones(getRevisiones());
    };
    cargar();
    return alCambiar(cargar);
  }, []);

  const resumen = resumenGrupo(sesiones, revisiones);
  const serie = serieGrupo(sesiones, revisiones);
  const filas = filasAlumnos(sesiones, revisiones);
  const porCuadrante = alumnosPorCuadrante(sesiones, revisiones);
  const cuadranteDe = new Map<string, Cuadrante>(ORDEN.flatMap((c) => porCuadrante[c].map((a) => [a.id, c] as const)));
  const errores = erroresAgrupados(revisiones);
  const turnosConNombre = resumen.turnosTotal - resumen.turnosSinIdentificar;
  const dudas = sesiones.flatMap((s) => s.dudasGrupo);
  const persisten = new Map<string, Record<EstadoError, number>>();
  for (const a of ALUMNOS) {
    for (const e of erroresQueSeVan(a.id, revisiones) ?? []) {
      const c = persisten.get(e.tipo) ?? { persistente: 0, superado: 0, nuevo: 0 };
      c[e.estado]++;
      persisten.set(e.tipo, c);
    }
  }

  return (
    <div className="space-y-14">
      <section className="space-y-5">
        <Link href="/" className="inline-flex items-center gap-1 text-sm text-granito-500 hover:text-rey-950">
          <Icono nombre="arrow_back" tamano={18} /> Panel
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="space-y-2">
            <p className="text-sm text-granito-500">{ESCUELA}</p>
            <h1 className="text-[2.75rem] leading-[1.05] font-light tracking-[-0.04em] text-rey-950">
              {cte ? "Vista para Dirección / CTE" : "Estadísticas del grupo"}
            </h1>
            <p className="text-[0.9375rem] text-granito-600">
              {cte ? `Grupo ${GRUPO}, ${TEMA_ACTUAL}` : `${GRUPO}, ${MAESTRA}, ${TEMA_ACTUAL}`}
            </p>
            <p className="text-sm text-granito-500">
              {resumen.clases} clases, {resumen.hojas} hojas revisadas
            </p>
          </div>
          {!cte && (
            <Boton href="/grupo?vista=cte" variante="secundario" tamano="chico" icono={<Icono nombre="visibility" />}>
              Ver como Dirección / CTE
            </Boton>
          )}
        </div>
        {cte && (
          <p className="flex items-start gap-2 rounded-xl bg-hueso-50 px-4 py-3 text-sm text-granito-600">
            <Icono nombre="lock" tamano={18} className="mt-0.5 text-granito-400" />
            Datos agregados del grupo, sin nombres de alumnos. Para conversar en el CTE, no para evaluar al docente.
          </p>
        )}
      </section>

      <section className="space-y-3">
        <FranjaMetricas titulo="Resumen del grupo">
          <Metrica
            etiqueta="Papel del grupo"
            valor={pct(resumen.papelActual)}
            ayuda="Promedio de aciertos del grupo en la hoja más reciente."
            delta={
              resumen.papelCambioPts === null
                ? undefined
                : redondear(resumen.papelCambioPts) === 0
                  ? { valor: "sin cambio", direccion: "igual" }
                  : {
                      valor: ptsFirmados(resumen.papelCambioPts),
                      direccion: direccion(resumen.papelCambioPts),
                      contra: "desde la primera semana",
                    }
            }
            serie={serie.length > 1 ? serie.map((p) => Math.round(p.valor * 100)) : undefined}
          />
          <Dato
            etiqueta="Participación por clase"
            valor={resumen.participacionPorClase === null ? "—" : resumen.participacionPorClase.toFixed(1)}
            nota="intervenciones por alumno en cada clase"
          />
          <Dato
            etiqueta="Turnos con nombre"
            valor={pct(resumen.pctConNombre)}
            nota={`${turnosConNombre} de ${resumen.turnosTotal} turnos atribuidos a un alumno`}
          />
          <Dato etiqueta="Hojas revisadas" valor={String(resumen.hojas)} nota={`en ${resumen.clases} clases`} />
        </FranjaMetricas>
        <p className="flex items-center gap-1.5 text-[0.8125rem] text-granito-500">
          <Icono nombre="record_voice_over" tamano={16} className="text-granito-400" />
          Decir el nombre del alumno al darle la palabra mejora el registro.
        </p>
      </section>

      <section className="space-y-5">
        <h2 className={H2}>Promedio del grupo en papel</h2>
        <div className="rounded-2xl border border-hueso-300 bg-white px-4 pt-5 pb-3">
          <Grafica titulo="Promedio del grupo en papel" series={[{ nombre: "Promedio del grupo", color: "#2340c8", puntos: serie }]} />
        </div>
      </section>

      <section className="space-y-5">
        <div className="space-y-1">
          <h2 className={H2}>¿Dónde está cada quien?</h2>
          <p className="text-sm text-granito-500">
            {cte ? "Distribución por cuadrante." : "Distribución por cuadrante. Los nombres van en orden alfabético."}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4">
          {ORDEN.map((c) => {
            const info = CUADRANTES[c];
            const alumnos = porCuadrante[c];
            return (
              <div key={c} className="space-y-3">
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-hueso-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/cuadrantes/${c}.jpg`} alt="" className="absolute inset-0 h-full w-full object-cover" />
                  <span className="absolute inset-0 bg-[linear-gradient(to_top,rgb(6_10_30/0.88)_0%,rgb(6_10_30/0.6)_40%,rgb(6_10_30/0.1)_72%,transparent_100%)]" />
                  <span className="absolute top-3 right-3 grid min-w-11 place-items-center rounded-full bg-black/55 px-3 py-1.5 text-[1.375rem] leading-none font-medium tracking-[-0.02em] text-white tabular-nums ring-1 ring-white/15">
                    {alumnos.length}
                  </span>
                  <span className="absolute inset-x-3 bottom-3 text-white">
                    <span className="flex items-center gap-1.5 text-[0.9375rem] font-medium">
                      <GlifoCuadrante cuadrante={c} tamano={16} />
                      {info.titulo}
                    </span>
                    <span className="mt-0.5 block text-[0.8125rem] leading-snug text-white/90">acción: {info.accion}</span>
                  </span>
                </div>
                <div className="px-1 text-sm">
                  {alumnos.length === 0 ? (
                    <p className="text-granito-400">Nadie por ahora</p>
                  ) : cte ? (
                    <p className="text-granito-600">{alumnos.length} alumnos</p>
                  ) : (
                    <NombresLista alumnos={alumnos} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-5">
        <h2 className={H2}>Errores más frecuentes del grupo</h2>
        {errores.length === 0 ? (
          <p className="rounded-xl bg-hueso-50 px-5 py-6 text-sm text-granito-500">Sin errores registrados todavía.</p>
        ) : (
          <ul className={FILAS}>
            {errores.map((e) => (
              <li key={e.tipo} className="grid gap-x-8 gap-y-2 py-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[0.9375rem] font-medium text-rey-950">{e.tipo}</h3>
                    <Insignia icono={<Icono nombre="help" tamano={14} />}>Hipótesis del modelo; confírmala</Insignia>
                  </div>
                  <p className="text-sm text-granito-500 tabular-nums">
                    {e.veces} veces, afecta a {e.alumnos.length} alumnos
                  </p>
                </div>
                {!cte && (
                  <div className="space-y-1 text-sm">
                    <p className="text-[0.8125rem] text-granito-500">Agrupa a estos alumnos para revisar este error:</p>
                    <NombresLista alumnos={e.alumnos} />
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
        <p className="text-sm text-granito-500">
          Reagrupar por tipo de error, no por nivel, ayuda a enseñar a quien lo necesita sin etiquetar a nadie.
        </p>
      </section>

      {cte && (
        <>
          <section className="space-y-5">
            <h2 className={H2}>Dudas del grupo</h2>
            {dudas.length === 0 ? (
              <p className="rounded-xl bg-hueso-50 px-5 py-6 text-sm text-granito-500">Sin dudas registradas todavía.</p>
            ) : (
              <ul className={`${FILAS} text-[0.9375rem]`}>
                {dudas.map((d, i) => (
                  <li key={i} className="py-3 text-granito-600">
                    <span className="font-medium text-rey-950">{d.tema}:</span> {d.texto}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="space-y-5">
            <div className="space-y-1">
              <h2 className={H2}>Errores que persisten</h2>
              <p className="text-sm text-granito-500">Cuántos alumnos tienen cada error, en las últimas hojas.</p>
            </div>
            {persisten.size === 0 ? (
              <p className="rounded-xl bg-hueso-50 px-5 py-6 text-sm text-granito-500">Aún no hay suficientes hojas para comparar.</p>
            ) : (
              <table className="w-full text-[0.9375rem]">
                <thead>
                  <tr className="border-b border-hueso-300 text-left text-[0.8125rem] text-granito-500">
                    <th className="py-2.5 font-normal">Error</th>
                    <th className="py-2.5 text-right font-normal">Persistentes</th>
                    <th className="py-2.5 text-right font-normal">Superados</th>
                    <th className="py-2.5 text-right font-normal">Nuevos</th>
                  </tr>
                </thead>
                <tbody>
                  {[...persisten]
                    .sort(([a], [b]) => a.localeCompare(b, "es"))
                    .map(([tipo, c]) => (
                      <tr key={tipo} className="border-b border-hueso-300">
                        <td className="py-3 font-medium text-rey-950">{tipo}</td>
                        <td className="py-3 text-right tabular-nums text-granito-600">{c.persistente}</td>
                        <td className="py-3 text-right tabular-nums text-granito-600">{c.superado}</td>
                        <td className="py-3 text-right tabular-nums text-granito-600">{c.nuevo}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            )}
          </section>
        </>
      )}

      {!cte && (
        <section className="space-y-5">
          <h2 className={H2}>Cada alumno frente al grupo</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-[0.9375rem]">
              <caption className="caption-bottom pt-3 text-left text-[0.8125rem] text-granito-500">
                Orden alfabético. Cada número se lee junto al promedio del grupo, no contra otros alumnos.
              </caption>
              <thead>
                <tr className="border-b border-hueso-300 text-left text-[0.8125rem] text-granito-500">
                  <th className="py-2.5 font-normal">Alumno</th>
                  <th className="py-2.5 font-normal">Estilo</th>
                  <th className="py-2.5 text-right font-normal">Papel al inicio</th>
                  <th className="py-2.5 text-right font-normal">Papel ahora</th>
                  <th className="py-2.5 text-right font-normal">Cambio vs sí mismo</th>
                  <th className="py-2.5 pl-6 font-normal">Vs. promedio del grupo</th>
                  <th className="py-2.5 text-right font-normal">Participación</th>
                  <th className="w-8" />
                </tr>
              </thead>
              <tbody>
                {filas.map((f) => {
                  const alumno = ALUMNOS.find((a) => a.id === f.id);
                  const c = cuadranteDe.get(f.id);
                  return (
                    <tr key={f.id} className="group border-b border-hueso-300 transition-colors hover:bg-hueso-50">
                      <td className="py-3 pr-4">
                        <Link href={`/alumno/${f.id}`} className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={`/misiones/${f.id}.jpg`} alt="" className="size-10 shrink-0 rounded-full bg-hueso-200 object-cover" />
                          <span className="min-w-0">
                            <span className="block font-medium text-rey-950">{f.nombre}</span>
                            <span className="block truncate text-[0.8125rem] text-granito-500">{alumno?.intereses.join(", ")}</span>
                          </span>
                        </Link>
                      </td>
                      <td className="py-3 pr-4">
                        {c ? <Insignia cuadrante={c}>{CUADRANTES_UI[c].corto}</Insignia> : <span className="text-granito-400">—</span>}
                      </td>
                      <td className="py-3 text-right tabular-nums text-granito-600">{pct(f.inicio)}</td>
                      <td className="py-3 text-right tabular-nums font-medium text-rey-950">{pct(f.ahora)}</td>
                      <td className="py-3 text-right tabular-nums text-granito-600">
                        {f.cambio === null ? "—" : `${flecha(f.cambio)} ${ptsFirmados(f.cambio)}`}
                      </td>
                      <td className="py-3 pl-6 tabular-nums text-granito-600">
                        {f.difVsGrupo === null
                          ? "—"
                          : redondear(f.difVsGrupo) > 0
                            ? `+${redondear(f.difVsGrupo)} pts sobre el promedio`
                            : redondear(f.difVsGrupo) < 0
                              ? `${MENOS}${Math.abs(redondear(f.difVsGrupo))} pts bajo el promedio`
                              : "en el promedio"}
                      </td>
                      <td className="py-3 text-right tabular-nums text-granito-600">{f.intervenciones} intervenciones</td>
                      <td className="py-3 text-right">
                        <Link href={`/alumno/${f.id}`} aria-label={`Abrir la ficha de ${f.nombre}`}>
                          <Icono nombre="chevron_right" className="text-granito-400 transition-colors group-hover:text-rey-950" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <p className="flex items-center gap-1.5 border-t border-hueso-300 pt-4 text-[0.8125rem] text-granito-500">
        <Icono nombre="lock" tamano={16} className="text-granito-400" />
        Espejo privado para el maestro. Datos ficticios. Sin rankings.
      </p>
    </div>
  );
}

/** Celda de la franja con una nota gris debajo del número, sin chip de cambio. */
function Dato({ etiqueta, valor, nota }: { etiqueta: string; valor: string; nota: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-2 bg-hueso-50 px-5 py-4">
      <dt className="truncate text-[0.8125rem] font-medium text-granito-600">{etiqueta}</dt>
      <dd className="tabular text-[2rem] leading-none font-light tracking-[-0.035em] text-rey-950">{valor}</dd>
      <dd className="text-xs text-granito-500">{nota}</dd>
    </div>
  );
}

function NombresLista({ alumnos }: { alumnos: AlumnoRef[] }) {
  return (
    <p>
      {alumnos.map((a, i) => (
        <span key={a.id}>
          <Link href={`/alumno/${a.id}`} className="font-medium text-rey-950 underline-offset-2 hover:underline">
            {a.nombre}
          </Link>
          {i < alumnos.length - 1 && ", "}
        </span>
      ))}
    </p>
  );
}

export default function GrupoPage() {
  return (
    <Suspense>
      <Contenido />
    </Suspense>
  );
}
