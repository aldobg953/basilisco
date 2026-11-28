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
  alumnosPorCuadrante,
  erroresAgrupados,
  filasAlumnos,
  resumenGrupo,
  serieGrupo,
  type AlumnoRef,
} from "./_componentes/calculos";

const ORDEN: Cuadrante[] = ["domina", "callado-bien", "parece-que-entiende", "rezago-oculto"];
// Puntos discretos y suaves: solo identifican el cuadrante, no marcan mejor ni peor.
const PUNTO: Record<Cuadrante, string> = {
  domina: "bg-emerald-300",
  "callado-bien": "bg-sky-300",
  "parece-que-entiende": "bg-amber-300",
  "rezago-oculto": "bg-rose-300",
};
const TARJETA = "rounded-xl border border-slate-200 bg-white p-4 text-slate-900";
const MENOS = "−";

const redondear = (n: number) => Math.round(n);
const flecha = (n: number) => (redondear(n) > 0 ? "↑" : redondear(n) < 0 ? "↓" : "→");
const ptsFirmados = (n: number) => {
  const r = redondear(n);
  return `${r > 0 ? "+" : r < 0 ? MENOS : ""}${Math.abs(r)} pts`;
};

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
    <div className="space-y-8">
      <section>
        <Link href="/" className="text-sm text-slate-500 hover:underline">
          ← Panel
        </Link>
        <p className="mt-2 text-xs font-medium uppercase tracking-wide text-slate-400">{ESCUELA}</p>
        <h1 className="text-3xl font-bold">
          {cte ? `Vista para Dirección / CTE · Grupo ${GRUPO}` : "Estadísticas del grupo"}
        </h1>
        <p className="text-sm text-slate-500">
          {cte ? TEMA_ACTUAL : `${GRUPO} · ${MAESTRA} · ${TEMA_ACTUAL}`}
        </p>
        <p className="text-sm text-slate-500">
          {resumen.clases} clases · {resumen.hojas} hojas revisadas
        </p>
        {cte ? (
          <p className="mt-2 rounded-lg bg-slate-50 p-2 text-xs text-slate-600">
            Datos agregados del grupo, sin nombres de alumnos. Para conversar en el CTE, no para evaluar al docente.
          </p>
        ) : (
          <Link href="/grupo?vista=cte" className="mt-2 inline-block text-sm text-slate-500 hover:underline">
            Ver como Dirección / CTE →
          </Link>
        )}
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div className={TARJETA}>
          <p className="text-sm font-medium text-slate-500">Papel del grupo</p>
          <p className="mt-1 text-3xl font-bold">{pct(resumen.papelActual)}</p>
          <p className="mt-1 text-sm text-slate-600">
            {resumen.papelCambioPts === null
              ? "—"
              : redondear(resumen.papelCambioPts) === 0
                ? "→ sin cambio"
                : `${flecha(resumen.papelCambioPts)} ${ptsFirmados(resumen.papelCambioPts)} desde la primera semana`}
          </p>
        </div>

        <div className={TARJETA}>
          <p className="text-sm font-medium text-slate-500">Participación por clase</p>
          <p className="mt-1 text-3xl font-bold">
            {resumen.participacionPorClase === null ? "—" : resumen.participacionPorClase.toFixed(1)}
          </p>
          <p className="mt-1 text-sm text-slate-600">intervenciones por alumno en cada clase</p>
        </div>

        <div className={TARJETA}>
          <p className="text-sm font-medium text-slate-500">Turnos con nombre</p>
          <p className="mt-1 text-3xl font-bold">{pct(resumen.pctConNombre)}</p>
          <p className="mt-1 text-sm text-slate-600">
            {turnosConNombre} de {resumen.turnosTotal} turnos atribuidos a un alumno
          </p>
          <p className="mt-3 rounded-lg bg-slate-50 p-2 text-xs text-slate-600">
            Decir el nombre del alumno al darle la palabra mejora el registro.
          </p>
        </div>
      </section>

      <section className={TARJETA}>
        <h2 className="text-lg font-semibold">Promedio del grupo en papel</h2>
        <div className="mt-3">
          <Grafica titulo="Promedio del grupo en papel" series={[{ nombre: "Promedio del grupo", puntos: serie }]} />
        </div>
      </section>

      <section>
        <h2 className="mb-1 text-lg font-semibold">¿Dónde está cada quien?</h2>
        <p className="mb-4 text-sm text-slate-500">
          {cte ? "Distribución por cuadrante." : "Distribución por cuadrante. Los nombres van en orden alfabético."}
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          {ORDEN.map((c) => {
            const info = CUADRANTES[c];
            const alumnos = porCuadrante[c];
            return (
              <div key={c} className={TARJETA}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="flex items-center gap-2 font-semibold">
                      <span className={`inline-block h-2.5 w-2.5 rounded-full ${PUNTO[c]}`} aria-hidden="true" />
                      {info.titulo}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">acción: {info.accion}</p>
                  </div>
                  <p className="text-3xl font-bold">{alumnos.length}</p>
                </div>
                <div className="mt-3 text-sm">
                  {alumnos.length === 0 ? (
                    <p className="text-slate-400">Nadie por ahora</p>
                  ) : cte ? (
                    <p>{alumnos.length} alumnos</p>
                  ) : (
                    <NombresLista alumnos={alumnos} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="mb-1 text-lg font-semibold">Errores más frecuentes del grupo</h2>
        {errores.length === 0 ? (
          <p className={`${TARJETA} text-sm text-slate-500`}>Sin errores registrados todavía.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {errores.map((e) => (
              <div key={e.tipo} className={TARJETA}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="font-semibold">{e.tipo}</h3>
                  <span className="rounded-full border border-slate-300 px-2 py-0.5 text-xs text-slate-500">
                    Hipótesis del modelo; confírmala
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-600">
                  {e.veces} veces · afecta a {e.alumnos.length} alumnos
                </p>
                {!cte && (<>
                <p className="mt-3 text-xs text-slate-500">Agrupa a estos alumnos para revisar este error:</p>
                <div className="mt-1 text-sm">
                  <NombresLista alumnos={e.alumnos} />
                </div>
                </>)}
              </div>
            ))}
          </div>
        )}
        <p className="mt-3 text-sm text-slate-500">
          Reagrupar por tipo de error, no por nivel, ayuda a enseñar a quien lo necesita sin etiquetar a nadie.
        </p>
      </section>

      {cte && (
        <>
          <section>
            <h2 className="mb-3 text-lg font-semibold">Dudas del grupo</h2>
            {dudas.length === 0 ? (
              <p className={`${TARJETA} text-sm text-slate-500`}>Sin dudas registradas todavía.</p>
            ) : (
              <ul className={`${TARJETA} space-y-2 text-sm`}>
                {dudas.map((d, i) => (
                  <li key={i}>
                    <span className="font-medium">{d.tema}:</span> {d.texto}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h2 className="mb-1 text-lg font-semibold">Errores que persisten</h2>
            <p className="mb-3 text-sm text-slate-500">Cuántos alumnos tienen cada error, en las últimas hojas.</p>
            {persisten.size === 0 ? (
              <p className={`${TARJETA} text-sm text-slate-500`}>Aún no hay suficientes hojas para comparar.</p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {[...persisten]
                  .sort(([a], [b]) => a.localeCompare(b, "es"))
                  .map(([tipo, c]) => (
                    <div key={tipo} className={TARJETA}>
                      <h3 className="font-semibold">{tipo}</h3>
                      <p className="mt-1 text-sm text-slate-600">
                        {c.persistente} persistentes · {c.superado} superados · {c.nuevo} nuevos
                      </p>
                    </div>
                  ))}
              </div>
            )}
          </section>
        </>
      )}

      {!cte && (
      <section>
        <h2 className="mb-3 text-lg font-semibold">Cada alumno frente al grupo</h2>
        <div className={`${TARJETA} overflow-x-auto p-0`}>
          <table className="w-full min-w-[640px] text-left text-sm">
            <caption className="caption-bottom p-3 text-left text-xs text-slate-500">
              Orden alfabético. Cada número se lee junto al promedio del grupo, no contra otros alumnos.
            </caption>
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-2 font-medium">Alumno</th>
                <th className="px-4 py-2 font-medium">Papel al inicio</th>
                <th className="px-4 py-2 font-medium">Papel ahora</th>
                <th className="px-4 py-2 font-medium">Cambio vs sí mismo</th>
                <th className="px-4 py-2 font-medium">Vs. promedio del grupo</th>
                <th className="px-4 py-2 font-medium">Participación</th>
              </tr>
            </thead>
            <tbody>
              {filas.map((f) => (
                <tr key={f.id} className="border-t border-slate-100 align-top">
                  <td className="px-4 py-2 font-medium">
                    <Link href={`/alumno/${f.id}`} className="hover:underline">
                      {f.nombre}
                    </Link>
                  </td>
                  <td className="px-4 py-2">{pct(f.inicio)}</td>
                  <td className="px-4 py-2">{pct(f.ahora)}</td>
                  <td className="px-4 py-2">
                    {f.cambio === null ? "—" : `${flecha(f.cambio)} ${ptsFirmados(f.cambio)}`}
                  </td>
                  <td className="px-4 py-2">
                    {f.difVsGrupo === null
                      ? "—"
                      : redondear(f.difVsGrupo) > 0
                        ? `+${redondear(f.difVsGrupo)} pts sobre el promedio`
                        : redondear(f.difVsGrupo) < 0
                          ? `${MENOS}${Math.abs(redondear(f.difVsGrupo))} pts bajo el promedio`
                          : "en el promedio"}
                  </td>
                  <td className="px-4 py-2">{f.intervenciones} intervenciones</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      )}

      <p className="rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-500">
        Espejo privado para el maestro. Datos ficticios. Sin rankings.
      </p>
    </div>
  );
}

function NombresLista({ alumnos }: { alumnos: AlumnoRef[] }) {
  return (
    <p>
      {alumnos.map((a, i) => (
        <span key={a.id}>
          <Link href={`/alumno/${a.id}`} className="font-medium text-slate-900 underline-offset-2 hover:underline">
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
