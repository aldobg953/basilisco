// Herramientas del composer universitario · SOLO SERVIDOR.
// Cada herramienta lee la capa de datos (registro o ejemplo) y devuelve un componente del registro de la UI.
// El modelo decide CUÁNDO mostrar algo; QUÉ se muestra sale siempre de los datos.
import type { Expediente } from "@/lib/composer";
import { sellar, type Herramienta, type ResultadoHerramienta } from "@/app/composer/_motor/servidor";
import { CLASE_TEXTO, leerEnunciado, pasosDe, vistaTarea, type DatosAlumno, type Enunciado } from "./datos";
import { ejercicioDelBanco, type ClaveSellada } from "./ejemplo";

export type Contexto = { alumno: string; e: Expediente; datos: DatosAlumno };

/** Props públicas de un ejercicio: enunciado, pistas y una referencia opaca. Nunca la respuesta. */
export type PropsEjercicio = {
  ref: { tipo: "tarea"; aplicacionId: string; itemId: string } | { tipo: "libre"; token: string };
  etiqueta: string;
  titulo: string;
  enunciado: Enunciado;
  pistas: string[];
};

const tareaPorId = (c: Contexto, id: unknown) => c.datos.hoy.pendientes.find((t) => t.aplicacionId === id);

export function componenteTareas(c: Contexto): ResultadoHerramienta {
  const ts = c.datos.hoy.pendientes;
  return {
    componente: { componente: "tareas", props: { titulo: "Tareas", tareas: ts.map(vistaTarea) } },
    paraModelo: ts.length
      ? ts
          .map(
            (t) =>
              `- ${CLASE_TEXTO[t.clase]} "${t.titulo}" (aplicacionId ${t.aplicacionId}, ${t.devuelta ? "devuelta" : "pendiente"})` +
              (t.problemas.length ? `\n${t.problemas.map((p) => `  · itemId ${p.itemId}: ${leerEnunciado(p.enunciado).texto}`).join("\n")}` : "") +
              (t.clase === "defensa" ? " · defensa oral pendiente: dile que todavía no se puede grabar aquí y que la agenda su profesor; no la simules" : ""),
          )
          .join("\n")
      : "Hoy no hay tareas asignadas.",
  };
}

export function componenteCalificaciones(c: Contexto): ResultadoHerramienta {
  const hojas = c.datos.extras?.hojas ?? [];
  return {
    componente: { componente: "calificaciones", props: { titulo: "Calificaciones", materia: c.datos.extras?.materia.corto ?? null, hojas } },
    paraModelo: hojas.length
      ? `Se mostraron ${hojas.length} hojas registradas por su profesor. No las repitas como calificación, no promedies y no predigas nada.`
      : "Sin hojas registradas.",
  };
}

export function componenteMateria(c: Contexto): ResultadoHerramienta {
  const m = c.datos.extras?.materia ?? null;
  return {
    componente: { componente: "materia", props: { titulo: m?.corto ?? "Materia", materia: m } },
    paraModelo: m ? `Materia ${m.nombre}; tema actual ${m.temaActual}; ${m.unidades.length} unidades.` : "Sin dato de la materia en el registro.",
  };
}

export function componenteAvance(c: Contexto): ResultadoHerramienta {
  const m = c.datos.marca;
  return {
    componente: { componente: "avance", props: { titulo: "Tu avance", marca: m } },
    paraModelo: m
      ? `Errores que se van: ${m.erroresQueSeVan.map((x) => `${x.categoria} (${x.estado})`).join(", ") || "sin dato"}.`
      : "Sin dato de avance todavía.",
  };
}

export function componentePasos(c: Contexto, aplicacionId: unknown): ResultadoHerramienta {
  const t = tareaPorId(c, aplicacionId) ?? c.datos.hoy.pendientes[0];
  if (!t) return { componente: null, paraModelo: "No hay tareas para armar pasos.", error: true };
  return {
    componente: { componente: "pasos", props: { titulo: t.titulo, aplicacionId: t.aplicacionId, clase: t.clase, pasos: pasosDe(t) } },
    paraModelo: `Pasos de "${t.titulo}" mostrados como lista para palomear.`,
  };
}

export function ejercicioDeTarea(c: Contexto, aplicacionId: unknown, itemId?: unknown): ResultadoHerramienta {
  const t = tareaPorId(c, aplicacionId) ?? c.datos.hoy.pendientes.find((x) => x.clase === "hoja");
  const p = t?.problemas.find((x) => x.itemId === itemId) ?? t?.problemas[0];
  if (!t || !p || t.clase !== "hoja") return { componente: null, paraModelo: "Esa tarea no tiene problemas para contestar en pantalla.", error: true };
  const props: PropsEjercicio = {
    ref: { tipo: "tarea", aplicacionId: t.aplicacionId, itemId: p.itemId },
    etiqueta: `Tarea · ${t.titulo}`,
    titulo: `Problema ${p.orden}`,
    enunciado: leerEnunciado(p.enunciado),
    pistas: p.pistas,
  };
  return {
    componente: { componente: "ejercicio", props },
    paraModelo: `Se mostró el problema ${p.orden} de "${t.titulo}" (tarea asignada: no des la respuesta ni el procedimiento completo).`,
  };
}

export function ejercicioLibre(c: Contexto, n: number, tema?: string): ResultadoHerramienta {
  const x = ejercicioDelBanco(c.e, n, tema);
  const props: PropsEjercicio = {
    ref: { tipo: "libre", token: sellar(x.clave) },
    etiqueta: "Práctica libre",
    titulo: x.tema,
    enunciado: x.enunciado,
    pistas: x.pistas,
  };
  return { componente: { componente: "ejercicio", props }, paraModelo: `Se mostró un ejercicio de práctica libre sobre ${x.tema}.` };
}

function ejercicioGenerado(entrada: Record<string, unknown>): ResultadoHerramienta | null {
  const texto = typeof entrada.enunciado === "string" ? entrada.enunciado.trim() : "";
  const opciones = Array.isArray(entrada.opciones) ? entrada.opciones.filter((o): o is string => typeof o === "string").slice(0, 5) : [];
  const correcta = typeof entrada.correcta === "number" ? entrada.correcta : -1;
  const respuesta = typeof entrada.respuesta === "string" ? entrada.respuesta.trim() : "";
  const pistas = Array.isArray(entrada.pistas) ? entrada.pistas.filter((p): p is string => typeof p === "string").slice(0, 3) : [];
  const pasos = Array.isArray(entrada.pasos) ? entrada.pasos.filter((p): p is string => typeof p === "string").slice(0, 5) : [];
  if (!texto || !pistas.length) return null;
  let clave: ClaveSellada;
  let enunciado: Enunciado;
  if (opciones.length >= 2 && correcta >= 0 && correcta < opciones.length) {
    clave = { formato: "opcion", correcta };
    enunciado = { texto, formato: "opcion", opciones, pasos: pasos.length ? pasos : undefined };
  } else if (respuesta) {
    const formato = pasos.some((p) => p.includes("___")) ? "hueco" : "numero";
    clave = { formato, valores: [respuesta] };
    enunciado = { texto, formato, pasos: pasos.length ? pasos : undefined };
  } else return null;
  const props: PropsEjercicio = {
    ref: { tipo: "libre", token: sellar(clave) },
    etiqueta: "Práctica libre",
    titulo: typeof entrada.tema === "string" ? entrada.tema.slice(0, 60) : "Práctica libre",
    enunciado,
    pistas,
  };
  return { componente: { componente: "ejercicio", props }, paraModelo: "Ejercicio de práctica libre mostrado. Espera su respuesta." };
}

export function herramientasDe(c: Contexto): Herramienta[] {
  let libres = 0;
  const vacio = { type: "object" as const, properties: {}, additionalProperties: false };
  return [
    { nombre: "mostrar_tareas", descripcion: "Muestra sus tareas asignadas (hojas, misión, defensa oral) como tarjetas. Úsala cuando pregunte qué tiene pendiente.", esquema: vacio, ejecutar: async () => componenteTareas(c) },
    { nombre: "mostrar_calificaciones", descripcion: "Muestra las hojas revisadas y firmadas por su profesor. Úsala si pregunta por calificaciones; tú no comentas ni predices notas.", esquema: vacio, ejecutar: async () => componenteCalificaciones(c) },
    { nombre: "mostrar_materia", descripcion: "Muestra la materia con sus unidades y las clases vistas.", esquema: vacio, ejecutar: async () => componenteMateria(c) },
    { nombre: "mostrar_avance", descripcion: "Muestra su avance contra sí mismo: sus hojas en el tiempo y los errores que se van.", esquema: vacio, ejecutar: async () => componenteAvance(c) },
    {
      nombre: "mostrar_pasos",
      descripcion: "Muestra una lista de pasos para palomear de una tarea asignada (hoja, misión o defensa). Úsala cuando quiera arrancar una tarea.",
      esquema: { type: "object", properties: { aplicacionId: { type: "string" } }, required: ["aplicacionId"], additionalProperties: false },
      ejecutar: async (e) => componentePasos(c, e.aplicacionId),
    },
    {
      nombre: "abrir_problema_de_tarea",
      descripcion: "Muestra un problema de una hoja asignada como ejercicio interactivo para que lo conteste en pantalla. El servidor lo revisa.",
      esquema: {
        type: "object",
        properties: { aplicacionId: { type: "string" }, itemId: { type: "string" } },
        required: ["aplicacionId"],
        additionalProperties: false,
      },
      ejecutar: async (e) => ejercicioDeTarea(c, e.aplicacionId, e.itemId),
    },
    {
      nombre: "proponer_ejercicio",
      descripcion:
        "Manda un ejercicio de PRÁCTICA LIBRE (no es tarea) como componente interactivo. Escribe un problema NUEVO, distinto a sus tareas. Da 4 opciones con `correcta`, o una `respuesta` corta (número o expresión). Si incluyes `pasos`, el último puede tener ___ donde va la respuesta. La respuesta se guarda cifrada en el servidor; el alumno nunca la ve.",
      esquema: {
        type: "object",
        properties: {
          tema: { type: "string", description: "tema corto, como el tipo de error del expediente" },
          enunciado: { type: "string" },
          pasos: { type: "array", items: { type: "string" } },
          opciones: { type: "array", items: { type: "string" } },
          correcta: { type: "integer", description: "índice de la opción correcta" },
          respuesta: { type: "string", description: "respuesta corta si no hay opciones" },
          pistas: { type: "array", items: { type: "string" }, description: "3 preguntas guía, ninguna dice la respuesta" },
        },
        required: ["tema", "enunciado", "pistas"],
        additionalProperties: false,
      },
      ejecutar: async (e) => ejercicioGenerado(e) ?? ejercicioLibre(c, libres++, typeof e.tema === "string" ? e.tema : undefined),
    },
  ];
}
