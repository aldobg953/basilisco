"use client";
// Panel del maestro (dueño: Aldo).
import { useEffect, useState } from "react";
import { alCambiar, calcularMetricas, CUADRANTES, getRevisiones, getSesiones, reiniciarDemo, type Metricas } from "@/lib/almacen";
import { ALUMNOS, GRUPO, MAESTRA, nombreDe, TEMA_ACTUAL } from "@/lib/grupo";
import type { Analisis, Cuadrante, RevisionPapel, SesionClase } from "@/lib/tipos";

const COLORES: Record<string, string> = {
  emerald: "border-emerald-300 bg-emerald-50",
  sky: "border-sky-300 bg-sky-50",
  amber: "border-amber-300 bg-amber-50",
  rose: "border-rose-300 bg-rose-50",
};
const ORDEN: Cuadrante[] = ["callado-bien", "domina", "rezago-oculto", "parece-que-entiende"];

export default function Panel() {
  const [sesiones, setSesiones] = useState<SesionClase[]>([]);
  const [revisiones, setRevisiones] = useState<RevisionPapel[]>([]);
  const [analisis, setAnalisis] = useState<Analisis | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const cargar = () => {
      setSesiones(getSesiones());
      setRevisiones(getRevisiones());
    };
    cargar();
    return alCambiar(cargar);
  }, []);

  const metricas = calcularMetricas(sesiones, revisiones);
  const dudas = sesiones.flatMap((s) => s.dudasGrupo);

  async function analizar() {
    setCargando(true);
    setError(null);
    try {
      const r = await fetch("/api/analisis", { method: "POST", body: JSON.stringify({ sesiones, revisiones }) });
      const json = await r.json();
      if (!r.ok) throw new Error(json.error);
      setAnalisis(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setCargando(false);
    }
  }

  async function descargarPapeleo() {
    const r = await fetch("/api/papeleo", { method: "POST", body: JSON.stringify({ analisis }) });
    const url = URL.createObjectURL(await r.blob());
    const a = document.createElement("a");
    a.href = url;
    a.download = `sinapsis-${GRUPO}-planeacion.docx`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">{MAESTRA} · Grupo {GRUPO}</p>
          <h1 className="text-3xl font-bold">{TEMA_ACTUAL}</h1>
          <p className="text-sm text-slate-500">
            {sesiones.length} clase(s) escuchada(s) · {revisiones.length} hoja(s) revisada(s)
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={reiniciarDemo} className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-600 hover:bg-white">
            Reiniciar demo
          </button>
          <button
            onClick={analizar}
            disabled={cargando}
            className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50"
          >
            {cargando ? "Analizando…" : "Generar diagnóstico y misiones"}
          </button>
        </div>
      </section>

      {error && <p className="rounded-lg bg-rose-100 p-3 text-sm text-rose-800">{error}</p>}

      <section>
        <h2 className="mb-1 text-lg font-semibold">Voz × Papel</h2>
        <p className="mb-4 text-sm text-slate-500">Cruce de lo que cada alumno dijo en clase con lo que hizo en papel.</p>
        <div className="grid gap-4 md:grid-cols-2">
          {ORDEN.map((c) => (
            <CuadranteCard key={c} c={c} alumnos={metricas.filter((m) => m.cuadrante === c)} />
          ))}
        </div>
      </section>

      {dudas.length > 0 && (
        <section>
          <h2 className="mb-2 text-lg font-semibold">Dudas del grupo</h2>
          <ul className="space-y-2">
            {dudas.map((d, i) => (
              <li key={i} className="rounded-lg border border-slate-200 bg-white p-3 text-sm">
                <span className="font-medium">{d.tema}:</span> {d.texto}
              </li>
            ))}
          </ul>
        </section>
      )}

      {analisis && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Misiones fuera de la pantalla</h2>
            <button onClick={descargarPapeleo} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700">
              📝 Descargar planeación + reporte (Word)
            </button>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {analisis.reportes.map((r) => (
              <article key={r.alumnoId} className="rounded-xl border border-slate-200 bg-white p-4">
                <h3 className="font-semibold">{nombreDe(r.alumnoId)}</h3>
                <p className="mt-1 text-sm text-slate-600">{r.diagnostico}</p>
                <div className="mt-3 rounded-lg bg-violet-50 p-3 text-sm">
                  <p className="font-semibold text-violet-800">🎯 {r.mision.titulo}</p>
                  <p className="mt-1">{r.mision.instrucciones}</p>
                  <p className="mt-1 text-xs text-slate-500">Evidencia: {r.mision.evidencia}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function CuadranteCard({ c, alumnos }: { c: Cuadrante; alumnos: Metricas[] }) {
  const info = CUADRANTES[c];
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
              {nombreDe(m.alumnoId)}{" "}
              <span className="text-xs font-normal text-slate-500">
                ({ALUMNOS.find((a) => a.id === m.alumnoId)?.intereses.join(", ")})
              </span>
            </span>
            <span className="text-slate-600">
              🎙 {m.intervenciones} · 📄 {m.desempenoPapel === null ? "sin hojas" : `${Math.round(m.desempenoPapel * 100)}%`}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
