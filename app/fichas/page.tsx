"use client";
// Fichas de entrenamiento: una hoja carta por alumno (docs/investigacion/14 §10.1).
// Cara 1: la escribe el alumno. Cara 2: la escribe la maestra. Solo papel: nunca compara a un alumno con otro.
import { Icono } from "@/components/ui/Icono";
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
const BOLETO = "flex min-h-[12cm] break-inside-avoid flex-col gap-3 border-b-2 border-dashed border-black p-2 text-black";
const LETRAS = ["A", "B", "C", "D"];

// Tipos de hoja del selector. Contenido de ejemplo sobre el tema actual; la clave de respuestas nunca se imprime.
type TipoHoja = "semanal" | "boleto" | "rondas" | "practica" | "familia";
const TIPOS: { id: TipoHoja; etiqueta: string }[] = [
  { id: "semanal", etiqueta: "Ficha semanal" },
  { id: "boleto", etiqueta: "Boleto de salida" },
  { id: "rondas", etiqueta: "Dos rondas" },
  { id: "practica", etiqueta: "Práctica a la medida" },
  { id: "familia", etiqueta: "Hoja para la familia" },
];
const MINUTOS_MISION = 15; // Convención de AGENTS.md: misión de unos 15 minutos.
const BOLETO_PREGUNTAS = [
  "Dibuja un círculo y píntale 1/4.",
  "¿Cuál es más grande, 1/2 o 1/4? Dibuja y explica.",
  "Parte una tira en 8 partes iguales y pinta 3/8.",
];
const RONDAS = {
  pregunta: "Una pizza se parte en 4 partes iguales y te comes 1. ¿Qué fracción de la pizza te comiste?",
  opciones: ["1/4", "1/2", "1/3", "4/1"],
};

// Banco de práctica por tipo de error (offline). Ejercicios parecidos al error, nunca su respuesta; solo pistas, nunca soluciones.
const BANCO: Record<string, { enunciado: string; pista: string }[]> = {
  Comparación: [
    { enunciado: "¿Qué es más grande, 1/3 o 1/6? Dibuja las dos.", pista: "Mira el tamaño de cada pedazo, no el número." },
    { enunciado: "¿Qué es más grande, 1/5 o 1/2? Dibuja un rectángulo para cada una.", pista: "Pon los dos dibujos del mismo tamaño y mira cuánto mide cada pedazo." },
    { enunciado: "Escribe > o < entre 2/8 y 2/4. Dibuja las dos del mismo tamaño para comprobarlo.", pista: "Dibuja el entero igual en las dos y cuenta cuántos pedazos iguales pintaste." },
  ],
  Representación: [
    { enunciado: "Dibuja un rectángulo, divídelo en 4 partes iguales y pinta 3.", pista: "Antes de pintar, revisa que las 4 partes sean del mismo tamaño." },
    { enunciado: "Dibuja un círculo, divídelo en 8 partes iguales y pinta 5.", pista: "Si lo doblas a la mitad varias veces, las partes quedan más parejas." },
    { enunciado: "Dibuja una tira, divídela en 6 partes iguales y pinta 2 de ellas.", pista: "Primero marca las partes iguales y cuéntalas antes de pintar." },
  ],
  Lectura: [
    { enunciado: "Lee en voz alta 5/8 y escríbelo con palabras.", pista: "El número de abajo dice en cuántas partes iguales se partió el entero." },
    { enunciado: "Escribe con números: tres cuartos.", pista: "Cuartos quiere decir partes iguales de un entero. ¿Cuántas partes?" },
    { enunciado: "Una pizza se partió en 6 partes iguales y te comiste 2. Escribe con números la fracción que te comiste.", pista: "Arriba va lo que tomaste; abajo, en cuántas partes iguales se partió la pizza." },
  ],
};

// Calentamiento: algo que ya domina, para empezar sin presión.
const CALENTAMIENTO = { enunciado: "Dibuja un círculo y píntale la mitad.", pista: "Una mitad son 2 partes iguales." };

// El registro más reciente por fecha (ISO).
const masReciente = <T extends { fecha: string }>(xs: T[]): T | undefined =>
  [...xs].sort((x, y) => y.fecha.localeCompare(x.fecha))[0];

// Errores de la semana de un alumno: M2 (erroresQueSeVan) o, sin historial, los tipos de su última hoja como "nuevo".
function filasDeErrores(alumnoId: string, revisiones: RevisionPapel[]): { tipo: string; estado: EstadoError }[] {
  const lista = erroresQueSeVan(alumnoId, revisiones);
  if (lista?.length) return lista;
  const ultima = masReciente(revisiones.filter((r) => r.alumnoId === alumnoId));
  return [...new Set(ultima?.errores.map((e) => e.tipo) ?? [])].map((tipo) => ({ tipo, estado: "nuevo" as const }));
}

const Linea = () => <span className="block h-6 flex-1 border-b border-black" />;
const fechaHoy = () => new Date().toLocaleDateString("es-MX", { dateStyle: "long" });

const Burbujas = () => (
  <div className="flex gap-3">
    {LETRAS.map((l) => (
      <span key={l} className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-black text-base">
        {l}
      </span>
    ))}
  </div>
);

// Encabezado común de todas las hojas: escuela · grupo, título y fecha/nota a la derecha.
function Encabezado({ titulo, derecha }: { titulo: string; derecha: string }) {
  return (
    <header className="flex items-baseline justify-between border-b-2 border-black pb-2">
      <div>
        <p className="text-xs">
          {ESCUELA} · Grupo {GRUPO}
        </p>
        <h1 className="text-2xl font-bold">{titulo}</h1>
      </div>
      <p className="text-right text-xs">{derecha}</p>
    </header>
  );
}

export default function FichasPage() {
  const [listo, setListo] = useState(false);
  const [tipo, setTipo] = useState<TipoHoja>("semanal");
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
          <Icono nombre="print" /> Imprimir fichas
        </button>
        <div className="flex w-full flex-wrap gap-2">
          {TIPOS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={tipo === t.id}
              onClick={() => setTipo(t.id)}
              className={`rounded-lg border px-3 py-1.5 text-sm font-semibold ${
                tipo === t.id ? "border-slate-900 bg-slate-900 text-white" : "border-slate-400 text-slate-700 hover:bg-white"
              }`}
            >
              {t.etiqueta}
            </button>
          ))}
        </div>
      </div>

      {!listo && <p className="text-sm text-slate-500">Cargando fichas…</p>}
      {listo &&
        tipo === "semanal" &&
        ALUMNOS.map((a) => (
          <FichaAlumno key={a.id} a={a} sesiones={sesiones} revisiones={revisiones} analisis={analisis} />
        ))}
      {listo &&
        tipo === "boleto" &&
        ALUMNOS.map((a, i) => <BoletoSalida key={a.id} a={a} cortaPagina={i % 2 === 1} />)}
      {listo && tipo === "rondas" && ALUMNOS.map((a) => <HojaRondas key={a.id} a={a} />)}
      {listo && tipo === "practica" && ALUMNOS.map((a) => <PracticaMedida key={a.id} a={a} revisiones={revisiones} />)}
      {listo &&
        tipo === "familia" &&
        ALUMNOS.map((a) => (
          <HojaFamilia key={a.id} a={a} reporte={analisis?.reportes.find((r) => r.alumnoId === a.id)} />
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
  const hoy = fechaHoy();
  const propias = revisiones.filter((r) => r.alumnoId === a.id);
  const anterior = masReciente(propias.filter((r) => r.total > 0));
  const ultima = masReciente(propias);
  const temaAnterior = ultima?.tema ?? masReciente(sesiones)?.temas[0] ?? TEMA_ACTUAL;
  const reporte = analisis?.reportes.find((r) => r.alumnoId === a.id);
  const filas = filasDeErrores(a.id, revisiones);

  return (
    <>
      <section className={HOJA}>
        <Encabezado titulo={`Mi entrenamiento · ${a.nombre}`} derecha={`Semana del ${hoy}`} />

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
              <p className="font-semibold"><Icono nombre="flag" /> {reporte.mision.titulo}</p>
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
        <Encabezado titulo={`Notas de la maestra · ${a.nombre}`} derecha={MAESTRA} />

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

// Boleto de salida con pronóstico: media hoja por alumno; dos boletos por carta.
function BoletoSalida({ a, cortaPagina }: { a: Alumno; cortaPagina: boolean }) {
  return (
    <section className={cortaPagina ? `${BOLETO} break-after-page` : BOLETO}>
      <Encabezado titulo={a.nombre} derecha={fechaHoy()} />
      <p className="text-sm font-semibold">Boleto de salida · {TEMA_ACTUAL}</p>
      <p className="text-sm">¿Crees que te va a salir? □ Sí □ No sé □ No</p>
      {BOLETO_PREGUNTAS.map((p, i) => (
        <div key={p} className="space-y-1">
          <p className="text-sm">
            {i + 1}) {p}
          </p>
          <Linea />
          <Linea />
        </div>
      ))}
      <div className="mt-auto space-y-2 text-sm">
        <p>¿Te salió? □ Sí □ A medias □ No</p>
        <div className="flex items-end gap-2">
          <span className="whitespace-nowrap">¿Cómo lo resolviste?</span>
          <Linea />
        </div>
      </div>
      <footer className="border-t border-black pt-1 text-xs">Es para ver cómo vas, no es calificación.</footer>
    </section>
  );
}

// Hoja de dos rondas (Peer Instruction): una carta por alumno. Sin clave de respuestas.
function HojaRondas({ a }: { a: Alumno }) {
  return (
    <section className={HOJA}>
      <Encabezado titulo={a.nombre} derecha={fechaHoy()} />
      <p className="text-sm font-semibold">Dos rondas · {TEMA_ACTUAL}</p>
      <p className="text-base">{RONDAS.pregunta}</p>
      <div className="flex flex-wrap gap-4 text-sm">
        {RONDAS.opciones.map((texto, i) => (
          <span key={LETRAS[i]}>
            {LETRAS[i]}) {texto}
          </span>
        ))}
      </div>

      <div className="space-y-2">
        <p className="font-semibold">Ronda 1 — yo solo/a</p>
        <Burbujas />
        <p className="text-sm">¿Qué tan seguro estoy? □ Nada □ Un poco □ Mucho</p>
      </div>

      <p className="font-semibold">Ahora platica con un compañero (2 minutos)</p>

      <div className="space-y-2">
        <p className="font-semibold">Ronda 2 — después de platicar</p>
        <Burbujas />
      </div>

      <div className="space-y-2">
        <p className="text-sm">Si cambié de respuesta, fue porque…</p>
        <Linea />
        <Linea />
      </div>

      <div className="space-y-2">
        <p className="text-sm">Si me equivoqué, yo creo que fue porque…</p>
        <p className="text-xs italic">Escríbelo antes de ver cualquier pista.</p>
        <div className="flex items-end gap-2">
          <Linea />
          <span className="text-sm">□ No sé</span>
        </div>
      </div>

      <footer className="mt-auto border-t border-black pt-2 text-xs">
        Tu maestra lo usa para ver cómo piensas, no es calificación.
      </footer>
    </section>
  );
}

// Hoja para la familia: una carta por alumno con la misión de la semana. Sin calificación, sin fotos del niño o la niña.
function ListaFamilia({ titulo, items }: { titulo: string; items: string[] }) {
  return (
    <div className="space-y-2">
      <p className="font-semibold">{titulo}</p>
      <ul className="list-disc space-y-1 pl-6">
        {items.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  );
}

function HojaFamilia({ a, reporte }: { a: Alumno; reporte: Analisis["reportes"][number] | undefined }) {
  return (
    <section className={HOJA}>
      <Encabezado titulo={`Carta para la familia de ${a.nombre}`} derecha={fechaHoy()} />

      <div className="space-y-3">
        <p>Estimada familia:</p>
        <p>{`Esta semana ${a.nombre} trae una misión para hacer fuera de la pantalla, con lo que le gusta (${a.intereses.join(" y ")}). Es una actividad para hacer en casa, en la calle o en el patio.`}</p>
      </div>

      <div className="space-y-2">
        <h2 className="font-semibold">La misión de {a.nombre}</h2>
        {reporte ? (
          <>
            <p className="font-semibold">
              <Icono nombre="flag" /> {reporte.mision.titulo}
            </p>
            <p>{reporte.mision.instrucciones}</p>
          </>
        ) : (
          <p>La maestra les avisará la misión de esta semana.</p>
        )}
        <p>
          <Icono nombre="timer" /> Toma unos {MINUTOS_MISION} minutos.
        </p>
      </div>

      <ListaFamilia
        titulo="Lo que sí pueden hacer"
        items={[
          "Preguntarle “¿cómo lo resolviste?” y escuchar su respuesta.",
          "Si la misión es de un oficio, ser la persona adulta a la que el niño o la niña entrevista.",
          "Dejar que se equivoque y lo intente otra vez.",
        ]}
      />

      <ListaFamilia
        titulo="Lo que no hace falta (ni conviene) hacer"
        items={[
          "No calificarla.",
          "No darle la respuesta. Si se atora, una pista o un ejemplo parecido.",
          "No tomarle fotos al niño o a la niña. La evidencia es en papel.",
        ]}
      />

      <div className="space-y-2">
        <p>{a.nombre} trae la hoja a clase.</p>
        <p>La maestra también se las manda por WhatsApp.</p>
      </div>

      <div className="mt-auto space-y-3">
        <p>{MAESTRA}</p>
        <p>Firma: ____________________</p>
      </div>
    </section>
  );
}

// Práctica a la medida: una carta por alumno con ejercicios de sus errores que se repiten o son nuevos.
// Máximo 6 ejercicios, repartidos en round-robin entre sus tipos (3 por tipo en el banco).
function PracticaMedida({ a, revisiones }: { a: Alumno; revisiones: RevisionPapel[] }) {
  const tipos = filasDeErrores(a.id, revisiones)
    .filter((f) => (f.estado === "persistente" || f.estado === "nuevo") && BANCO[f.tipo])
    .map((f) => f.tipo);
  const ejercicios: { enunciado: string; pista: string }[] = [];
  for (let i = 0; i < 3 && ejercicios.length < 6; i++) {
    for (const t of tipos) {
      const e = BANCO[t][i];
      if (e && ejercicios.length < 6) ejercicios.push(e);
    }
  }

  return (
    <section className={HOJA}>
      <Encabezado titulo="Práctica a la medida" derecha={fechaHoy()} />
      <p className="text-sm">Hecha con tus propios errores · {a.nombre}</p>

      <div className="space-y-2">
        <h2 className="font-semibold">Calentamiento (ya lo dominas)</h2>
        <p className="text-sm">{CALENTAMIENTO.enunciado}</p>
        <p className="text-xs italic">Pista: {CALENTAMIENTO.pista}</p>
        <div className="flex items-end gap-2">
          <span className="text-sm">Respuesta:</span>
          <Linea />
        </div>
      </div>

      {ejercicios.length ? (
        <div className="space-y-4">
          <h2 className="font-semibold">Practica</h2>
          {ejercicios.map((e, i) => (
            <div key={e.enunciado} className="space-y-2">
              <p className="text-sm">
                {i + 1}. {e.enunciado}
              </p>
              <p className="text-xs">Pista: {e.pista}</p>
              <div className="h-20 rounded-lg border border-black" />
              <p className="text-xs">¿Qué tan seguro estoy? □ Nada □ Un poco □ Mucho</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm">Esta semana no tienes errores que repetir: tu maestra te dará algo nuevo.</p>
      )}

      <div className="mt-auto space-y-2">
        <p className="font-semibold">Si me equivoqué, yo creo que fue porque…</p>
        <p className="text-xs italic">Escríbelo antes de revisar.</p>
        <div className="flex items-end gap-2">
          <Linea />
          <span className="text-sm">□ No sé</span>
        </div>
      </div>

      <footer className="border-t border-black pt-2 text-xs">
        Es una práctica para ti, no es calificación. La hipótesis de tu error la confirma tu maestra.
      </footer>
    </section>
  );
}
