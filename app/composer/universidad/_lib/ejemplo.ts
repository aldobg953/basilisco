// Datos de ejemplo del composer universitario · SOLO SERVIDOR (lo importan app/api/composer/**).
// Mismas formas que el registro real (datos.ts), armadas con el expediente del demo.
// Aquí viven las claves de los problemas asignados de ejemplo: nunca salen al navegador; el servidor revisa y responde "bien" o "casi".
import { BANCO, expedienteDe, type Base, type Expediente } from "@/lib/composer";
import { normalizar } from "@/app/composer/_motor/servidor";
import { idRegistro, uuidDe, type DatosAlumno, type Enunciado, type Marca, type Tarea } from "./datos";

type Clave =
  | { formato: "opcion"; correcta: number }
  | { formato: "numero" | "hueco"; valores: string[] }
  | { formato: "ordenar"; orden: string[] };

type ProblemaEjemplo = { clave: string; enunciado: Enunciado; pistas: string[]; resp: Clave };

// Hoja de repaso asignada (ejemplo): problemas distintos a los del banco de práctica libre.
const HOJA_REPASO: ProblemaEjemplo[] = [
  {
    clave: "cadena",
    enunciado: { texto: "Deriva g(x) = (2x + 5)³.", formato: "opcion", opciones: ["3(2x + 5)²", "6(2x + 5)²", "6x(2x + 5)²", "3(2x)²"] },
    pistas: ["¿Cuál es la función de afuera y cuál la de adentro?", "Después de derivar la de afuera, ¿falta multiplicar por algo?", "¿Cuánto vale la derivada de 2x + 5?"],
    resp: { formato: "opcion", correcta: 1 },
  },
  {
    clave: "limite",
    enunciado: { texto: "lím x→2 de (x² − 4) / (x − 2). Al evaluar sale 0/0. Escribe el valor del límite.", formato: "numero" },
    pistas: ["¿0/0 es un resultado o una señal de que falta trabajo?", "¿Cómo se factoriza x² − 4?", "Después de cancelar, ¿qué te queda para evaluar en x = 2?"],
    resp: { formato: "numero", valores: ["4"] },
  },
  {
    clave: "cociente",
    enunciado: {
      texto: "Completa el signo que falta en el numerador de f′(x) para f(x) = x³ / (x + 2).",
      formato: "hueco",
      pasos: ["f′(x) = [ 3x²(x + 2) ___ x³ · 1 ] / (x + 2)²"],
    },
    pistas: ["¿Con qué derivada empieza la resta de la regla del cociente?", "La de arriba derivada por la de abajo, y luego… ¿qué operación?", "¿Qué pasaría con el signo si fuera al revés?"],
    resp: { formato: "hueco", valores: ["-", "menos"] },
  },
  {
    clave: "orden",
    enunciado: {
      texto: "Ordena los pasos para derivar h(x) = (x² + 1)⁴.",
      formato: "ordenar",
      piezas: [
        { id: "c", texto: "Deriva la de afuera: 4u³" },
        { id: "a", texto: "Identifica la de afuera: u⁴" },
        { id: "d", texto: "Multiplica por la derivada de adentro: 2x" },
        { id: "b", texto: "Identifica la de adentro: u = x² + 1" },
      ],
    },
    pistas: ["¿Qué tienes que saber antes de derivar algo?", "¿Cuál de las dos funciones se deriva primero?", "¿Qué paso cierra la regla de la cadena?"],
    resp: { formato: "ordenar", orden: ["a", "b", "c", "d"] },
  },
];

const ASIGNADA = "2026-11-26T15:00:00-06:00";

const aplicacionDe = (alumno: string, que: string) => uuidDe(`aplicacion:${alumno}:${que}`);
const itemDe = (alumno: string, clave: string) => uuidDe(`item:${alumno}:${clave}`);

function tareasDe(e: Expediente): Tarea[] {
  const a = e.alumno.id;
  const tareas: Tarea[] = [
    {
      aplicacionId: aplicacionDe(a, "hoja-repaso"),
      clase: "hoja",
      proposito: "practica",
      titulo: "Hoja de repaso: derivadas y límites",
      codigo: `C1-${a.slice(0, 3).toUpperCase()}-07`,
      lugar: "casa",
      problemas: HOJA_REPASO.map((p, i) => ({ itemId: itemDe(a, p.clave), orden: i + 1, enunciado: { ...p.enunciado, tipo: p.enunciado.formato }, pistas: p.pistas })),
      asignadaEn: ASIGNADA,
      devuelta: false,
    },
  ];
  if (e.mision) {
    tareas.push({
      aplicacionId: aplicacionDe(a, "mision"),
      clase: "mision",
      proposito: "mision",
      titulo: e.mision.titulo,
      codigo: null,
      lugar: "casa",
      problemas: [{ itemId: itemDe(a, "mision"), orden: 1, enunciado: { tipo: "mision", texto: e.mision.instrucciones, formato: "abierta", pasos: [e.mision.evidencia] }, pistas: [] }],
      asignadaEn: ASIGNADA,
      devuelta: false,
    });
  }
  tareas.push({
    aplicacionId: aplicacionDe(a, "defensa"),
    clase: "defensa",
    proposito: "defensa",
    titulo: "Defensa oral de tu hoja",
    codigo: null,
    lugar: "aula",
    problemas: [],
    asignadaEn: ASIGNADA,
    devuelta: false,
  });
  return tareas;
}

const ESTADO: Record<Expediente["errores"][number]["estado"], Marca["erroresQueSeVan"][number]["estado"]> = {
  persistente: "en_entrenamiento",
  registrado: "en_entrenamiento",
  nuevo: "nuevo",
  superado: "ya_no_aparece",
};

export function datosDeEjemplo(alumno: string): DatosAlumno | null {
  const e = expedienteDe(alumno);
  if (!e) return null;
  return {
    origen: "ejemplo",
    hoy: { alumno: { id: idRegistro(alumno), nombrePila: e.alumno.nombre, intereses: e.alumno.intereses }, pendientes: tareasDe(e) },
    marca: {
      puntos: e.hojas.map((h) => ({ fecha: h.fecha, aciertos: h.aciertos, total: h.total, pendientes: 0 })),
      erroresQueSeVan: e.errores.map((x) => ({ categoria: x.tipo, estado: ESTADO[x.estado] })),
    },
    extras: {
      materia: {
        nombre: e.materia.nombre,
        corto: e.materia.corto,
        grupo: e.materia.grupo,
        profesor: e.materia.profesor,
        temaActual: e.materia.temaActual,
        unidades: e.unidades.map((u) => ({ nombre: u.nombre, clases: u.clases.map((c) => ({ fecha: c.fecha, temas: c.temas })) })),
      },
      hojas: e.hojas,
    },
  };
}

// ───────────────────────── Revisión (servidor) ─────────────────────────

export type ClaveSellada = Clave;

export function claveDeTarea(alumno: string, aplicacionId: unknown, itemId: unknown): Clave | null {
  if (aplicacionId !== aplicacionDe(alumno, "hoja-repaso")) return null;
  return HOJA_REPASO.find((p) => itemDe(alumno, p.clave) === itemId)?.resp ?? null;
}

export function revisar(clave: Clave, valor: unknown): "bien" | "casi" {
  switch (clave.formato) {
    case "opcion":
      return Number(valor) === clave.correcta ? "bien" : "casi";
    case "numero":
    case "hueco":
      return clave.valores.some((v) => normalizar(v) === normalizar(valor)) ? "bien" : "casi";
    case "ordenar":
      return Array.isArray(valor) && valor.join(",") === clave.orden.join(",") ? "bien" : "casi";
  }
}

// ───────────────────────── Práctica libre del banco (sin llave) ─────────────────────────

/** Siguiente reactivo del banco para practicar, alternando temas y formatos. Devuelve el enunciado y su clave (para sellar). */
export function ejercicioDelBanco(e: Expediente, n: number, tema?: string): { tema: string; enunciado: Enunciado; pistas: string[]; clave: Clave } {
  const propios = e.errores.filter((x) => x.estado !== "superado").map((x) => x.tipo);
  const temas = [...new Set([...(tema && BANCO[tema] ? [tema] : []), ...propios, ...Object.keys(BANCO)])].filter((t) => BANCO[t]);
  const t = temas[n % temas.length];
  const b: Base = n % 2 === 0 ? BANCO[t].recuperacion : BANCO[t].desvanecido;
  return {
    tema: t,
    enunciado: { texto: b.enunciado, formato: "opcion", pasos: b.pasos.length ? b.pasos : undefined, opciones: b.opciones },
    pistas: b.pistas,
    clave: { formato: "opcion", correcta: b.correcta },
  };
}
