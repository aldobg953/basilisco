"use client";
// Fichas de entrenamiento: una hoja carta por alumno (docs/investigacion/14 §10.1).
// Cara 1: la escribe el alumno. Cara 2: la escribe la maestra. Solo papel: nunca compara a un alumno con otro.
import Link from "next/link";
import { useEffect, useState } from "react";
import { alCambiar, getRevisiones, getSesiones } from "@/lib/almacen";
import { ALUMNOS, ESCUELA, GRUPO, MAESTRA, TEMA_ACTUAL } from "@/lib/grupo";
import { erroresQueSeVan, type EstadoError } from "@/app/_lib/progreso";
import { alCambiarVista, getAnalisis } from "@/app/_lib/vista";
import type { Alumno, Analisis, RevisionPapel, SesionClase } from "@/lib/tipos";

const HOJA = "flex min-h-[25cm] break-after-page flex-col gap-4 p-2 text-black";
const ETIQUETA: Record<EstadoError, string> = { persistente: "se repite", superado: "ya se superó", nuevo: "nuevo" };
const CONFIRMA = "□ ✓ confirmo  □ ✗ no  □ ? no sé";
const ESCALA = Array.from({ length: 11 }, (_, i) => i);
const EJERCICIOS = Array.from({ length: 5 }, (_, i) => i + 1);

// El registro más reciente por fecha (ISO).
const masReciente = <T extends { fecha: string }>(xs: T[]): T | undefined =>
  [...xs].sort((x, y) => y.fecha.localeCompare(x.fecha))[0];

const Linea = () => <span className="block h-6 flex-1 border-b border-black" />;

export default function FichasPage() {
  const [listo, setListo] = useState(false);
  const [sesiones, setSesiones] = useState<SesionClase[]>([]);
  const [revisiones, setRevisiones] = useState<RevisionPapel[]>([]);
  const [analisis, setAnalisis] = useState<Analisis | null>(null);

  useEffect(() => {
    const cargar = () => {
      setSesiones(getSesiones());
      setRevisiones(getRevisiones());
      setListo(true);
    };
    const cargarVista = () => setAnalisis(getAnalisis());
    cargar();
    cargarVista();
    const quitar = alCambiar(cargar);
    const quitarVista = alCambiarVista(cargarVista);
    return () => {
      quitar();
      quitarVista();
    };
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-2 print:hidden">
        <div>
          <Link href="/" className="text-sm text-slate-500 hover:underline">
            ← Volver al panel
          </Link>
          <h1 className="text-3xl font-bold">Fichas de entrenamiento</h1>
        </div>
        <button
          onClick={() => window.print()}
          className="rounded-lg border border-slate-900 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-white"
        >
          🖨 Imprimir fichas
        </button>
      </div>

      {!listo && <p className="text-sm text-slate-500">Cargando fichas…</p>}
      {listo &&
        ALUMNOS.map((a) => (
          <FichaAlumno key={a.id} a={a} sesiones={sesiones} revisiones={revisiones} analisis={analisis} />
        ))}
    </div>
  );
}

function FichaAlumno({
  a,
  sesiones,
  revisiones,
  analisis,
}: {
  a: Alumno;
  sesiones: SesionClase[];
  revisiones: RevisionPapel[];
  analisis: Analisis | null;
}) {
  // Solo se llama después de cargar en el cliente: no hay desfase de hidratación.
  const hoy = new Date().toLocaleDateString("es-MX", { dateStyle: "long" });
  const propias = revisiones.filter((r) => r.alumnoId === a.id);
  const anterior = masReciente(propias.filter((r) => r.total > 0));
  const ultima = masReciente(propias);
  const temaAnterior = ultima?.tema ?? masReciente(sesiones)?.temas[0] ?? TEMA_ACTUAL;
  const reporte = analisis?.reportes.find((r) => r.alumnoId === a.id);
  const lista = erroresQueSeVan(a.id, revisiones);
  const filas: { tipo: string; estado: EstadoError }[] = lista?.length
    ? lista
    : [...new Set(ultima?.errores.map((e) => e.tipo) ?? [])].map((tipo) => ({ tipo, estado: "nuevo" as const }));

  return (
    <>
      <section className={HOJA}>
        <header className="flex items-baseline justify-between border-b-2 border-black pb-2">
          <div>
            <p className="text-xs">
              {ESCUELA} · Grupo {GRUPO}
            </p>
            <h1 className="text-2xl font-bold">Mi entrenamiento · {a.nombre}</h1>
          </div>
          <p className="text-right text-xs">Semana del {hoy}</p>
        </header>

        <div className="flex flex-wrap justify-between gap-2 text-sm">
          <p>
            {anterior
              ? `Mi marca anterior: ${anterior.aciertos}/${anterior.total}`
              : "Mi marca anterior: aún no hay con qué comparar"}
          </p>
          {anterior && <p>Esta semana: ___/___ □ Superé □ Igual □ Todavía no</p>}
        </div>

        <div className="space-y-2">
          <h2 className="font-semibold">Calentamiento</h2>
          <p className="text-xs">Del tema anterior: {temaAnterior}</p>
          <p className="text-xs italic">Tu maestra anota las 2 preguntas.</p>
          {[1, 2].map((n) => (
            <div key={n} className="flex items-end gap-2">
              <span className="text-sm">{n}.</span>
              <Linea />
            </div>
          ))}
        </div>

        <div className="space-y-3">
          <h2 className="font-semibold">Serie de la semana</h2>
          <p className="text-xs">{TEMA_ACTUAL}</p>
          {EJERCICIOS.map((n) => (
            <div key={n} className="space-y-1">
              <div className="flex items-end gap-2">
                <span className="w-24 text-sm">Ejercicio {n}</span>
                <Linea />
              </div>
              <p className="text-xs">¿Qué tan seguro estoy antes de corregir? □ Nada □ Un poco □ Mucho</p>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <p className="font-semibold">Si me equivoqué, yo creo que fue porque…</p>
          <p className="text-xs italic">Escríbelo antes de revisar.</p>
          <div className="flex items-end gap-2">
            <Linea />
            <span className="text-sm">□ No sé</span>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-2">
          <h2 className="font-semibold">Mi misión</h2>
          {reporte ? (
            <>
              <p className="font-semibold">🎯 {reporte.mision.titulo}</p>
              <p className="text-sm">{reporte.mision.instrucciones}</p>
            </>
          ) : (
            <p className="text-sm">Tu maestra te dará tu misión.</p>
          )}
          <div className="flex-1 rounded-lg border-2 border-dashed border-black p-3">
            <p className="text-sm font-semibold">Mi evidencia</p>
            <p className="text-xs">Dibuja o escribe aquí lo que hiciste (en papel).</p>
          </div>
        </div>

        <div className="space-y-2">
          <p className="font-semibold">¿Cuánto me costó?</p>
          <div className="flex gap-2">
            {ESCALA.map((n) => (
              <span key={n} className="flex h-8 w-8 items-center justify-center rounded-full border border-black text-sm">
                {n}
              </span>
            ))}
          </div>
          <p className="text-xs">Trae esta hoja a clase. No se compara con nadie: es tu marca contra tu marca.</p>
        </div>
      </section>

      <section className={HOJA}>
        <header className="flex items-baseline justify-between border-b-2 border-black pb-2">
          <div>
            <p className="text-xs">
              {ESCUELA} · Grupo {GRUPO}
            </p>
            <h1 className="text-2xl font-bold">Notas de la maestra · {a.nombre}</h1>
          </div>
          <p className="text-right text-xs">{MAESTRA}</p>
        </header>

        <div className="space-y-2">
          <h2 className="font-semibold">Hipótesis del error (tú decides)</h2>
          <p className="text-xs">La hipótesis es del sistema; la confirmas tú. ✗ la quita del diagnóstico.</p>
          {filas.length ? (
            filas.map((f) => (
              <div key={f.tipo} className="border-b border-slate-400 pb-2">
                <p className="text-sm font-semibold">
                  {f.tipo} <span className="text-xs font-normal">({ETIQUETA[f.estado]})</span>
                </p>
                <p className="text-sm">{CONFIRMA}</p>
              </div>
            ))
          ) : (
            <p className="text-sm">Sin errores registrados todavía.</p>
          )}
        </div>

        <div className="space-y-2">
          <p className="font-semibold">Nota del proceso (lo que hizo bien)</p>
          <Linea />
          <Linea />
        </div>

        <div className="space-y-2">
          <p className="font-semibold">Su siguiente paso</p>
          <Linea />
          <Linea />
        </div>

        <p className="text-sm font-semibold">Escalón de la próxima ficha: □ ↑ sube □ = igual □ ↓ baja</p>

        <div className="mt-auto space-y-3 text-sm">
          <div className="flex items-end gap-2">
            <span className="whitespace-nowrap">Firma de la maestra:</span>
            <Linea />
            <span className="whitespace-nowrap">Fecha:</span>
            <span className="block h-6 w-40 border-b border-black" />
          </div>
          <footer className="border-t border-black pt-2 text-xs">
            Después de llenarla, fotografía solo la hoja (nunca al niño) en Revisión.
          </footer>
        </div>
      </section>
    </>
  );
}
