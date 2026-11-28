"use client";
// Fichas de entrenamiento: una hoja carta por alumno (docs/investigacion/14 §10.1).
// Cara 1: la escribe el alumno. Cara 2: la escribe la maestra. Solo papel: nunca compara a un alumno con otro.
import { useEffect, useState, type ReactNode } from "react";
import { Boton, Icono, TabsPill, cx } from "@/components/ui";
import { alCambiar, getRevisiones, getSesiones } from "@/lib/almacen";
import { ALUMNOS, ESCUELA, GRUPO, MAESTRA, TEMA_ACTUAL } from "@/lib/grupo";
import { erroresQueSeVan, type EstadoError } from "@/app/_lib/progreso";
import { alCambiarVista, getAnalisis } from "@/app/_lib/vista";
import type { Alumno, Analisis, RevisionPapel, SesionClase } from "@/lib/tipos";

// Hoja carta: en pantalla es un papel de 21.59 × 27.94 cm; al imprimir, los márgenes los pone @page.
const PAPEL =
  "mx-auto w-full max-w-[21.59cm] bg-white text-rey-950 shadow-[0_1px_3px_rgb(0_0_0/0.08)] ring-1 ring-black/[0.04] " +
  "print:max-w-none print:shadow-none print:ring-0 [print-color-adjust:exact]";
const HOJA = `${PAPEL} flex min-h-[27.94cm] break-after-page flex-col gap-[0.25cm] px-[1.5cm] py-[1.2cm] print:min-h-[25.4cm] print:p-0`;
const BOLETO = `${PAPEL} flex min-h-[13.97cm] break-inside-avoid flex-col gap-5 px-[1.5cm] py-[1.1cm] print:min-h-[12.2cm] print:p-0`;
const IMPRESION = "@page { size: letter; margin: 1.2cm 1.5cm; }";

const ETIQUETA: Record<EstadoError, string> = { persistente: "se repite", superado: "ya se superó", nuevo: "nuevo" };
const CONFIRMA = ["✓ confirmo", "✗ no", "? no sé"];
const SEGURIDAD = ["Nada", "Un poco", "Mucho"];
const ESCALA = Array.from({ length: 11 }, (_, i) => i);
const EJERCICIOS = Array.from({ length: 5 }, (_, i) => i + 1);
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

const fechaHoy = () => new Date().toLocaleDateString("es-MX", { dateStyle: "long" });

// ---------- Piezas de papel ----------

/** Renglón para escribir a mano: 9 mm de alto, cómodo para la letra de un niño. */
const Linea = ({ className }: { className?: string }) => (
  <span className={cx("block h-[9mm] flex-1 border-b border-granito-400", className)} />
);

/** Casilla dibujada (imprime nítida, no depende de la fuente). */
function Casilla({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 whitespace-nowrap", className)}>
      <span aria-hidden className="inline-block size-[0.95rem] shrink-0 rounded-[3px] border-[1.5px] border-granito-600" />
      {children}
    </span>
  );
}

function Casillas({ opciones, className }: { opciones: string[]; className?: string }) {
  return (
    <span className={cx("inline-flex flex-wrap items-center gap-x-5 gap-y-1", className)}>
      {opciones.map((o) => (
        <Casilla key={o}>{o}</Casilla>
      ))}
    </span>
  );
}

/** "□ No sé" al final de un renglón. */
const NoSe = () => <Casilla className="pb-1 text-sm text-granito-600">No sé</Casilla>;

/** Franja de curvas de nivel de la sierra: solo trazo azul tenue, imprime bien en blanco y negro. */
function CurvasSierra({ className }: { className?: string }) {
  const W = 800;
  const curvas = Array.from({ length: 6 }, (_, k) => {
    const pts: string[] = [];
    for (let x = 0; x <= W; x += 10) {
      const y =
        10 + k * 4.2 +
        (7 - k * 0.9) * Math.sin(x * 0.009 + 0.6) +
        (4 - k * 0.5) * Math.sin(x * 0.023 + 1.9 + k * 0.15) +
        (5 - k * 0.7) * Math.exp(-(((x - 560) / 70) ** 2)) * -1.4;
      pts.push(`${x},${y.toFixed(1)}`);
    }
    return pts.join(" ");
  });
  return (
    <svg viewBox={`0 0 ${W} 44`} preserveAspectRatio="none" aria-hidden className={cx("block h-5 w-full", className)}>
      <g fill="none" strokeWidth="1" vectorEffect="non-scaling-stroke">
        {curvas.map((pts, k) => (
          <polyline key={k} points={pts} className={k === 0 ? "stroke-rey-400" : "stroke-rey-200"} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
    </svg>
  );
}

const Logo = () => (
  <span className="text-[1.25rem] leading-none tracking-[-0.03em] text-rey-600" aria-label="Sinapsis">
    <span className="font-extrabold">SI</span>
    <span className="font-light">napsis</span>
  </span>
);

// Encabezado común de todas las hojas: logo, título grande en peso ligero y datos de la escuela en gris.
function Encabezado({ antetitulo, titulo, derecha }: { antetitulo?: string; titulo: string; derecha: string }) {
  return (
    <header className="space-y-2">
      <div className="flex items-end justify-between gap-6">
        <div>
          {antetitulo && <p className="text-base text-granito-600">{antetitulo}</p>}
          <h1 className="text-[2.25rem] font-light leading-[1.05] tracking-[-0.03em]">{titulo}</h1>
        </div>
        <div className="flex flex-col items-end gap-1.5 text-right text-xs leading-[1.1rem] text-granito-600">
          <Logo />
          <div>
            <p>{ESCUELA}</p>
            <p>Grupo {GRUPO}</p>
            <p>{derecha}</p>
          </div>
        </div>
      </div>
      <CurvasSierra />
    </header>
  );
}

/** Título de sección con número de paso en círculo de tinta. */
function Paso({ n, titulo, nota, derecha }: { n?: number; titulo: string; nota?: ReactNode; derecha?: ReactNode }) {
  return (
    <div className="flex items-baseline gap-3">
      {n !== undefined && (
        <span className="tabular flex size-7 shrink-0 translate-y-[-1px] items-center justify-center self-center rounded-full border-[1.5px] border-rey-600 text-sm font-semibold text-rey-600">
          {n}
        </span>
      )}
      <h2 className="text-lg font-semibold tracking-[-0.01em]">{titulo}</h2>
      {nota && <p className="text-sm text-granito-600">{nota}</p>}
      {derecha && <p className="ml-auto text-xs text-granito-600">{derecha}</p>}
    </div>
  );
}

const Pie = ({ children, className }: { children: ReactNode; className?: string }) => (
  <footer className={cx("border-t border-hueso-300 pt-3 text-xs text-granito-600", className)}>{children}</footer>
);

const Burbujas = () => (
  <div className="flex gap-4">
    {LETRAS.map((l) => (
      <span key={l} className="flex size-11 items-center justify-center rounded-full border-[1.5px] border-granito-600 text-base font-medium">
        {l}
      </span>
    ))}
  </div>
);

// ---------- Página ----------

export default function FichasPage() {
  const [listo, setListo] = useState(false);
  const [tipo, setTipo] = useState<TipoHoja>("semanal");
  const [quien, setQuien] = useState("todos");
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

  const alumnos = quien === "todos" ? ALUMNOS : ALUMNOS.filter((a) => a.id === quien);

  return (
    <div className="space-y-8 print:space-y-0">
      <style>{IMPRESION}</style>
      {/* Mesa gris detrás del papel (solo pantalla). */}
      <div aria-hidden className="fixed inset-0 -z-10 bg-hueso-50 print:hidden" />

      <div className="mx-auto max-w-[21.59cm] space-y-5 print:hidden">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <Boton href="/" variante="fantasma" tamano="chico" icono={<Icono nombre="arrow_back" />} className="-ml-3">
              Volver al panel
            </Boton>
            <h1 className="text-2xl font-semibold tracking-[-0.02em]">Fichas de entrenamiento</h1>
          </div>
          <Boton onClick={() => window.print()} icono={<Icono nombre="print" />}>
            Imprimir fichas
          </Boton>
        </div>
        <div className="flex flex-col gap-3">
          <div className="overflow-x-auto">
            <TabsPill
              etiqueta="Tipo de hoja"
              pestanas={TIPOS}
              activa={tipo}
              onCambio={(id) => setTipo(id as TipoHoja)}
            />
          </div>
          <div className="overflow-x-auto">
            <TabsPill
              etiqueta="Alumno"
              pestanas={[{ id: "todos", etiqueta: "Todo el grupo" }, ...ALUMNOS.map((a) => ({ id: a.id, etiqueta: a.nombre }))]}
              activa={quien}
              onCambio={setQuien}
            />
          </div>
        </div>
      </div>

      {!listo && <p className="text-center text-sm text-granito-600">Cargando fichas…</p>}
      {listo &&
        tipo === "semanal" &&
        alumnos.map((a) => (
          <FichaAlumno key={a.id} a={a} sesiones={sesiones} revisiones={revisiones} analisis={analisis} />
        ))}
      {listo &&
        tipo === "boleto" &&
        alumnos.map((a, i) => <BoletoSalida key={a.id} a={a} cortaPagina={i % 2 === 1} />)}
      {listo && tipo === "rondas" && alumnos.map((a) => <HojaRondas key={a.id} a={a} />)}
      {listo && tipo === "practica" && alumnos.map((a) => <PracticaMedida key={a.id} a={a} revisiones={revisiones} />)}
      {listo &&
        tipo === "familia" &&
        alumnos.map((a) => (
          <HojaFamilia key={a.id} a={a} reporte={analisis?.reportes.find((r) => r.alumnoId === a.id)} />
        ))}
    </div>
  );
}

// Marcador de gimnasio: la marca anterior contra la de esta semana (siempre contra sí mismo).
function Marcador({ anterior }: { anterior: RevisionPapel | undefined }) {
  return (
    <div className="grid grid-cols-[1fr_1.35fr] gap-4">
      <div className="flex flex-col justify-between gap-2 rounded-xl border border-hueso-300 bg-hueso-50 px-5 py-2 print:bg-white">
        <p className="text-sm text-granito-600">Mi marca anterior</p>
        {anterior ? (
          <p className="tabular text-[2rem] font-light leading-none tracking-[-0.03em] text-rey-600">
            {anterior.aciertos}
            <span className="text-granito-400">/{anterior.total}</span>
          </p>
        ) : (
          <p className="text-base">Aún no hay con qué comparar</p>
        )}
      </div>
      {anterior ? (
        <div className="flex flex-col justify-between gap-1 rounded-xl border-[1.5px] border-rey-600 px-5 py-2">
          <p className="text-sm text-granito-600">Esta semana</p>
          <div className="flex items-end justify-between gap-5">
            <div className="flex items-end gap-2 text-[2rem] font-light leading-none text-granito-400">
              <span className="block h-[0.85cm] w-[1.7cm] border-b-[1.5px] border-granito-400" />
              /
              <span className="block h-[0.85cm] w-[1.7cm] border-b-[1.5px] border-granito-400" />
            </div>
            <div className="flex flex-col gap-0.5 text-sm">
              <Casilla>Superé</Casilla>
              <Casilla>Igual</Casilla>
              <Casilla>Todavía no</Casilla>
            </div>
          </div>
        </div>
      ) : (
        <div />
      )}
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
        <Encabezado antetitulo="Mi entrenamiento" titulo={a.nombre} derecha={`Semana del ${hoy}`} />

        <Marcador anterior={anterior} />

        <div className="space-y-1">
          <Paso
            n={1}
            titulo="Calentamiento"
            nota={
              <>
                Del tema anterior: {temaAnterior}. <span className="ml-2 italic">Tu maestra anota las 2 preguntas.</span>
              </>
            }
          />
          <div className="grid grid-cols-2 gap-x-8 pl-10">
            {[1, 2].map((n) => (
              <div key={n} className="flex items-end gap-3">
                <span className="tabular pb-1 text-sm text-granito-600">{n}.</span>
                <Linea />
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-1">
          <Paso n={2} titulo="Serie de la semana" nota={TEMA_ACTUAL} derecha="¿Qué tan seguro estoy antes de corregir?" />
          <div className="grid grid-cols-[auto_1fr_auto] items-end gap-x-4 pl-10">
            {EJERCICIOS.map((n) => (
              <div key={n} className="contents">
                <span className="whitespace-nowrap pb-1 text-sm">Ejercicio {n}</span>
                <Linea />
                <Casillas opciones={SEGURIDAD} className="pb-1 text-sm" />
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-1">
          <Paso n={3} titulo="Si me equivoqué, yo creo que fue porque…" nota="Escríbelo antes de revisar." />
          <div className="flex items-end gap-4 pl-10">
            <Linea />
            <NoSe />
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-2">
          <Paso n={4} titulo="Mi misión" />
          <div className="grid flex-1 grid-cols-[2.1fr_1fr] gap-4 rounded-xl border border-hueso-300 p-3">
            <div className="flow-root">
              {/* eslint-disable-next-line @next/next/no-img-element -- miniatura estática; next/image no aporta en papel. */}
              <img
                src={`/misiones/${a.id}.jpg`}
                alt=""
                className="float-left mb-1 mr-3 size-[1.9cm] rounded-lg object-cover ring-1 ring-hueso-300 print:grayscale"
              />
              {reporte ? (
                <>
                  <p className="mb-1 flex items-start gap-1.5 text-[0.9375rem] font-semibold leading-snug">
                    <Icono nombre="flag" className="text-rey-600" /> {reporte.mision.titulo}
                  </p>
                  <p className="text-xs leading-[1.4]">{reporte.mision.instrucciones}</p>
                </>
              ) : (
                <p className="text-sm">Tu maestra te dará tu misión.</p>
              )}
            </div>
            <div className="flex min-h-[4cm] flex-col rounded-lg border-[1.5px] border-dashed border-granito-400 p-3">
              <p className="text-sm font-semibold">Mi evidencia</p>
              <p className="text-xs text-granito-600">Dibuja o escribe aquí lo que hiciste (en papel).</p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-6 border-t border-hueso-300 pt-3">
          <div>
            <p className="text-base font-semibold">¿Cuánto me costó?</p>
            <p className="text-xs text-granito-600">Trae esta hoja a clase. No se compara con nadie: es tu marca contra tu marca.</p>
          </div>
          <div className="flex shrink-0 gap-1.5">
            {ESCALA.map((n) => (
              <span
                key={n}
                className="tabular flex size-7 items-center justify-center rounded-full border-[1.5px] border-granito-400 text-sm"
              >
                {n}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className={HOJA}>
        <Encabezado antetitulo="Notas de la maestra" titulo={a.nombre} derecha={MAESTRA} />

        <div className="space-y-3">
          <Paso titulo="Hipótesis del error (tú decides)" />
          <p className="text-sm text-granito-600">La hipótesis es del sistema; la confirmas tú. ✗ la quita del diagnóstico.</p>
          {filas.length ? (
            <div className="divide-y divide-hueso-300 rounded-xl border border-hueso-300">
              {filas.map((f) => (
                <div key={f.tipo} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <p className="text-base font-semibold">
                    {f.tipo} <span className="text-sm font-normal text-granito-600">({ETIQUETA[f.estado]})</span>
                  </p>
                  <Casillas opciones={CONFIRMA} className="text-sm" />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm">Sin errores registrados todavía.</p>
          )}
        </div>

        <div>
          <Paso titulo="Nota del proceso (lo que hizo bien)" />
          <Linea className="block" />
          <Linea className="block" />
        </div>

        <div>
          <Paso titulo="Su siguiente paso" />
          <Linea className="block" />
          <Linea className="block" />
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <p className="text-base font-semibold">Escalón de la próxima ficha:</p>
          <Casillas opciones={["↑ sube", "= igual", "↓ baja"]} className="text-sm" />
        </div>

        <div className="mt-auto space-y-4 text-sm">
          <div className="flex items-end gap-3">
            <span className="whitespace-nowrap pb-1">Firma de la maestra:</span>
            <Linea />
            <span className="whitespace-nowrap pb-1">Fecha:</span>
            <Linea className="w-40 flex-none" />
          </div>
          <Pie>Después de llenarla, fotografía solo la hoja (nunca al niño) en Revisión.</Pie>
        </div>
      </section>
    </>
  );
}

// Boleto de salida con pronóstico: media hoja por alumno; dos boletos por carta.
function BoletoSalida({ a, cortaPagina }: { a: Alumno; cortaPagina: boolean }) {
  return (
    <section className={cx(BOLETO, cortaPagina && "break-after-page", !cortaPagina && "print:border-b print:border-dashed print:border-granito-400 print:pb-6")}>
      <Encabezado antetitulo="Boleto de salida" titulo={a.nombre} derecha={fechaHoy()} />
      <p className="text-sm text-granito-600">{TEMA_ACTUAL}</p>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
        <span className="font-semibold">¿Crees que te va a salir?</span>
        <Casillas opciones={["Sí", "No sé", "No"]} />
      </div>
      {BOLETO_PREGUNTAS.map((p, i) => (
        <div key={p}>
          <p className="text-base">
            <span className="tabular mr-2 font-semibold text-rey-600">{i + 1}</span>
            {p}
          </p>
          <Linea className="block" />
        </div>
      ))}
      <div className="mt-auto space-y-2 text-sm">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <span className="font-semibold">¿Te salió?</span>
          <Casillas opciones={["Sí", "A medias", "No"]} />
        </div>
        <div className="flex items-end gap-3">
          <span className="whitespace-nowrap pb-1">¿Cómo lo resolviste?</span>
          <Linea />
        </div>
      </div>
      <Pie>Es para ver cómo vas, no es calificación.</Pie>
    </section>
  );
}

// Hoja de dos rondas (Peer Instruction): una carta por alumno. Sin clave de respuestas.
function HojaRondas({ a }: { a: Alumno }) {
  return (
    <section className={HOJA}>
      <Encabezado antetitulo="Dos rondas" titulo={a.nombre} derecha={fechaHoy()} />
      <div className="space-y-3">
        <p className="text-sm text-granito-600">{TEMA_ACTUAL}</p>
        <p className="text-xl leading-snug">{RONDAS.pregunta}</p>
        <div className="flex flex-wrap gap-8 text-base">
          {RONDAS.opciones.map((texto, i) => (
            <span key={LETRAS[i]}>
              <span className="font-semibold text-rey-600">{LETRAS[i]})</span> {texto}
            </span>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <Paso n={1} titulo="Ronda 1 — yo solo/a" />
        <div className="space-y-3 pl-10">
          <Burbujas />
          <p className="flex flex-wrap items-center gap-x-5 text-sm">
            <span>¿Qué tan seguro estoy?</span>
            <Casillas opciones={SEGURIDAD} />
          </p>
        </div>
      </div>

      <p className="rounded-xl border border-hueso-300 bg-hueso-50 px-4 py-3 text-base font-semibold print:bg-white">
        Ahora platica con un compañero (2 minutos)
      </p>

      <div className="space-y-3">
        <Paso n={2} titulo="Ronda 2 — después de platicar" />
        <div className="pl-10">
          <Burbujas />
        </div>
      </div>

      <div>
        <p className="text-base font-semibold">Si cambié de respuesta, fue porque…</p>
        <Linea className="block" />
        <Linea className="block" />
      </div>

      <div>
        <p className="text-base font-semibold">Si me equivoqué, yo creo que fue porque…</p>
        <p className="text-sm italic text-granito-600">Escríbelo antes de ver cualquier pista.</p>
        <div className="flex items-end gap-4">
          <Linea />
          <NoSe />
        </div>
      </div>

      <Pie className="mt-auto">Tu maestra lo usa para ver cómo piensas, no es calificación.</Pie>
    </section>
  );
}

// Hoja para la familia: una carta por alumno con la misión de la semana. Sin calificación, sin fotos del niño o la niña.
function ListaFamilia({ titulo, items }: { titulo: string; items: string[] }) {
  return (
    <div className="space-y-2">
      <p className="text-base font-semibold">{titulo}</p>
      <ul className="list-disc space-y-1.5 pl-6 marker:text-rey-400">
        {items.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  );
}

function HojaFamilia({ a, reporte }: { a: Alumno; reporte: Analisis["reportes"][number] | undefined }) {
  return (
    <section className={cx(HOJA, "text-[0.9375rem] leading-relaxed")}>
      <Encabezado antetitulo="Carta para la familia de" titulo={a.nombre} derecha={fechaHoy()} />

      <div className="space-y-3">
        <p>Estimada familia:</p>
        <p>{`Esta semana ${a.nombre} trae una misión para hacer fuera de la pantalla, con lo que le gusta (${a.intereses.join(" y ")}). Es una actividad para hacer en casa, en la calle o en el patio.`}</p>
      </div>

      <div className="flex gap-4 rounded-xl border border-hueso-300 p-4">
        {/* eslint-disable-next-line @next/next/no-img-element -- miniatura estática; next/image no aporta en papel. */}
        <img src={`/misiones/${a.id}.jpg`} alt="" className="size-[2.4cm] shrink-0 rounded-lg object-cover ring-1 ring-hueso-300 print:grayscale" />
        <div className="space-y-1.5">
          <h2 className="text-sm text-granito-600">La misión de {a.nombre}</h2>
          {reporte ? (
            <>
              <p className="flex items-center gap-1.5 font-semibold">
                <Icono nombre="flag" className="text-rey-600" /> {reporte.mision.titulo}
              </p>
              <p>{reporte.mision.instrucciones}</p>
            </>
          ) : (
            <p>La maestra les avisará la misión de esta semana.</p>
          )}
          <p className="flex items-center gap-1.5 text-granito-600">
            <Icono nombre="timer" /> Toma unos {MINUTOS_MISION} minutos.
          </p>
        </div>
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

      <div className="space-y-1">
        <p>{a.nombre} trae la hoja a clase.</p>
        <p>La maestra también se las manda por WhatsApp.</p>
      </div>

      <div className="mt-auto space-y-3">
        <p>{MAESTRA}</p>
        <div className="flex max-w-[10cm] items-end gap-3">
          <span className="pb-1">Firma:</span>
          <Linea />
        </div>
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
      <Encabezado antetitulo="Práctica a la medida" titulo={a.nombre} derecha={fechaHoy()} />
      <p className="-mt-3 text-sm text-granito-600">Hecha con tus propios errores</p>

      <div className="space-y-1">
        <Paso titulo="Calentamiento (ya lo dominas)" />
        <p className="text-base">{CALENTAMIENTO.enunciado}</p>
        <p className="text-sm italic text-granito-600">Pista: {CALENTAMIENTO.pista}</p>
        <div className="flex items-end gap-3">
          <span className="pb-1 text-sm">Respuesta:</span>
          <Linea />
        </div>
      </div>

      {ejercicios.length ? (
        <div className="space-y-5">
          <Paso titulo="Practica" />
          {ejercicios.map((e, i) => (
            <div key={e.enunciado} className="break-inside-avoid space-y-2">
              <p className="text-base">
                <span className="tabular mr-2 font-semibold text-rey-600">{i + 1}</span>
                {e.enunciado}
              </p>
              <p className="text-sm text-granito-600">Pista: {e.pista}</p>
              <div className="h-24 rounded-lg border border-granito-300" />
              <p className="flex flex-wrap items-center gap-x-5 text-sm">
                <span>¿Qué tan seguro estoy?</span>
                <Casillas opciones={SEGURIDAD} />
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm">Esta semana no tienes errores que repetir: tu maestra te dará algo nuevo.</p>
      )}

      <div className="mt-auto">
        <p className="text-base font-semibold">Si me equivoqué, yo creo que fue porque…</p>
        <p className="text-sm italic text-granito-600">Escríbelo antes de revisar.</p>
        <div className="flex items-end gap-4">
          <Linea />
          <NoSe />
        </div>
      </div>

      <Pie>Es una práctica para ti, no es calificación. La hipótesis de tu error la confirma tu maestra.</Pie>
    </section>
  );
}
