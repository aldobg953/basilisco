// Composer universitario: todo lo que el alumno ve se deriva de los datos que ya existen (sin cambiar lib/tipos.ts).
// - Expediente: GRUPO_UNI + SESIONES/REVISIONES/ANALISIS_DEMO_UNI + métricas de progreso contra sí mismo (docs/investigacion/14).
// - Práctica: esquema Zod, serie de respaldo sin modelo y almacén en localStorage (sinapsis:composer-uni:*).
// Funciones puras salvo el bloque "Almacén", que solo toca el navegador y aguanta localStorage vacío o bloqueado.
// Reglas: la SI nunca pone calificaciones; nada aquí compara ni nombra a otros alumnos.
import { z } from "zod";
import { erroresDe, erroresQueSeVan, frasesDe, lineaDeTiempo, miMarca, vozConCalidad, type EstadoError } from "@/app/_lib/progreso";
import { RUTAS_POR_CARRERA, type OpcionRuta } from "@/app/universidad/_lib/ruta";
import { ANALISIS_DEMO_UNI, REVISIONES_DEMO_UNI, SESIONES_DEMO_UNI } from "./demo";
import { GRUPO_UNI, type AlumnoUni } from "./grupo";
import type { RevisionPapel, SesionClase } from "./tipos";

const dia = (iso: string) => iso.slice(0, 10);

/** "Cálculo I (Cálculo Diferencial)" → "Cálculo I". */
export const nombreCorto = (materia: string) => materia.replace(/\s*\(.*\)\s*$/, "");

export const alumnoComposer = (id: string): AlumnoUni | undefined => GRUPO_UNI.alumnos.find((a) => a.id === id);

// ───────────────────────── Materia: unidades y temas ─────────────────────────

export type Clase = { fecha: string; temas: string[]; dudas: string[] };
export type Unidad = { nombre: string; clases: Clase[] };

/**
 * Agrupa las clases en unidades. La unidad de una clase es el tema de las hojas revisadas ese mismo día
 * (el más frecuente); si ese día no hubo hojas, hereda la unidad de la clase anterior.
 * Las dudas son del grupo y anónimas (así vienen en la sesión).
 */
export function unidadesDe(sesiones: SesionClase[] = SESIONES_DEMO_UNI, revisiones: RevisionPapel[] = REVISIONES_DEMO_UNI): Unidad[] {
  const unidades: Unidad[] = [];
  let actual = "Sin unidad";
  for (const s of [...sesiones].sort((a, b) => a.fecha.localeCompare(b.fecha))) {
    const cuenta = new Map<string, number>();
    revisiones.filter((r) => dia(r.fecha) === dia(s.fecha)).forEach((r) => cuenta.set(r.tema, (cuenta.get(r.tema) ?? 0) + 1));
    const [masFrecuente] = [...cuenta.entries()].sort((a, b) => b[1] - a[1]);
    if (masFrecuente) actual = masFrecuente[0];
    const clase = { fecha: dia(s.fecha), temas: s.temas, dudas: s.dudasGrupo.map((d) => d.texto) };
    const u = unidades.find((x) => x.nombre === actual);
    if (u) u.clases.push(clase);
    else unidades.push({ nombre: actual, clases: [clase] });
  }
  return unidades;
}

// ───────────────────────── Expediente del alumno ─────────────────────────

export type HojaRegistrada = { fecha: string; tema: string; aciertos: number; total: number };
export type ErrorEstado = { tipo: string; estado: EstadoError | "registrado"; veces: number; ejemplos: string[] };

export type Expediente = {
  alumno: AlumnoUni;
  /** `corto` quita el paréntesis ("Cálculo I") para titulares y chips. */
  materia: { nombre: string; corto: string; grupo: string; profesor: string; institucion: string; temaActual: string };
  unidades: Unidad[];
  /** Hojas revisadas: el registro que firma el profesor. Es lo único que se muestra como calificación. */
  hojas: HojaRegistrada[];
  /** M1 · última hoja contra su mejor marca previa (null con menos de 2 hojas). Progreso, no calificación. */
  marca: ReturnType<typeof miMarca>;
  /** M2 · errores persistentes / superados / nuevos; "registrado" si aún no hay 2 hojas para comparar. */
  errores: ErrorEstado[];
  /** M3 · calidad oral de la última clase contra su promedio previo. */
  voz: ReturnType<typeof vozConCalidad>;
  frases: { fecha: string; evidencia: string; calidad: "correcta" | "parcial" | "incorrecta" }[];
  /** Hipótesis del modelo para el profesor; se usa como contexto, nunca como veredicto. */
  diagnostico: string | null;
  mision: { titulo: string; instrucciones: string; evidencia: string } | null;
  ruta: OpcionRuta[];
};

export function expedienteDe(alumnoId: string): Expediente | null {
  const alumno = alumnoComposer(alumnoId);
  if (!alumno) return null;
  const linea = lineaDeTiempo(alumno.id, SESIONES_DEMO_UNI, REVISIONES_DEMO_UNI);
  const detalle = erroresDe(alumno.id, REVISIONES_DEMO_UNI);
  const estados = erroresQueSeVan(alumno.id, REVISIONES_DEMO_UNI);
  const orden: Record<ErrorEstado["estado"], number> = { persistente: 0, nuevo: 1, registrado: 2, superado: 3 };
  const errores: ErrorEstado[] = detalle
    .map((e) => ({
      tipo: e.tipo,
      estado: estados?.find((x) => x.tipo === e.tipo)?.estado ?? ("registrado" as const),
      veces: e.veces,
      ejemplos: [...new Set(e.descripciones)].slice(0, 3),
    }))
    .sort((a, b) => orden[a.estado] - orden[b.estado] || b.veces - a.veces);
  const reporte = ANALISIS_DEMO_UNI.reportes.find((r) => r.alumnoId === alumno.id);

  return {
    alumno,
    materia: {
      nombre: GRUPO_UNI.materia,
      corto: nombreCorto(GRUPO_UNI.materia),
      grupo: GRUPO_UNI.grupo,
      profesor: GRUPO_UNI.profesor,
      institucion: GRUPO_UNI.institucion,
      temaActual: GRUPO_UNI.tema,
    },
    unidades: unidadesDe(),
    hojas: REVISIONES_DEMO_UNI.filter((r) => r.alumnoId === alumno.id && r.total > 0)
      .map((r) => ({ fecha: dia(r.fecha), tema: r.tema, aciertos: r.aciertos, total: r.total }))
      .sort((a, b) => a.fecha.localeCompare(b.fecha)),
    marca: miMarca(linea),
    errores,
    voz: vozConCalidad(linea),
    frases: frasesDe(alumno.id, SESIONES_DEMO_UNI).map((f) => ({ fecha: f.fecha, evidencia: f.evidencia, calidad: f.calidad })),
    diagnostico: reporte?.diagnostico ?? null,
    mision: reporte?.mision ?? null,
    ruta: RUTAS_POR_CARRERA[alumno.carrera] ?? [],
  };
}

const ESTADO_TEXTO: Record<ErrorEstado["estado"], string> = {
  persistente: "persistente (sigue en su última hoja)",
  nuevo: "nuevo (apareció en su última hoja)",
  superado: "superado (ya no aparece en su última hoja)",
  registrado: "registrado (aún no hay dos hojas para comparar)",
};

/** Expediente en texto para el system prompt. Solo datos de este alumno; nada del resto del grupo salvo dudas anónimas. */
export function expedienteParaPrompt(e: Expediente): string {
  const pct = (v: number) => `${Math.round(v * 100)}%`;
  const l: string[] = [];
  l.push(`Alumno: ${e.alumno.nombre} · ${e.alumno.carrera} · le gusta: ${e.alumno.intereses.join(", ")}.`);
  l.push(`Materia: ${e.materia.nombre}, grupo ${e.materia.grupo}, ${e.materia.profesor}. Tema actual: ${e.materia.temaActual}.`);
  l.push("", "Clases vistas (por unidad):");
  for (const u of e.unidades) {
    l.push(`- ${u.nombre}:`);
    for (const c of u.clases) l.push(`  · ${c.fecha}: ${c.temas.join("; ")}${c.dudas.length ? ` (duda del grupo: "${c.dudas.join('"; "')}")` : ""}`);
  }
  l.push("", "Hojas revisadas por su profesor (registro oficial; NO las repitas como calificación ni las interpretes como nota):");
  for (const h of e.hojas) l.push(`- ${h.fecha} · ${h.tema}: ${h.aciertos} de ${h.total}`);
  if (e.marca) {
    l.push(
      "",
      `Progreso contra sí mismo (no es calificación): última hoja ${pct(e.marca.actual)} vs. su mejor marca previa ${pct(e.marca.marcaPrevia)} → "${e.marca.etiqueta}".`,
    );
  }
  if (e.voz) l.push(`Voz en clase: calidad de su última participación ${pct(e.voz.actual)} vs. su promedio previo ${pct(e.voz.previo)}.`);
  l.push("", "Errores en papel (hipótesis, no veredictos):");
  if (!e.errores.length) l.push("- Sin errores registrados.");
  for (const x of e.errores) l.push(`- ${x.tipo}: ${ESTADO_TEXTO[x.estado]}; ${x.veces} vez/veces. Ejemplos: ${x.ejemplos.join(" / ")}`);
  if (e.frases.length) {
    l.push("", "Lo que dijo en clase:");
    for (const f of e.frases.slice(0, 4)) l.push(`- ${f.fecha} (${f.calidad}): "${f.evidencia}"`);
  }
  if (e.mision) {
    l.push(
      "",
      `Misión pendiente (fuera de la pantalla, se entrega en papel): "${e.mision.titulo}". Instrucciones: ${e.mision.instrucciones} Evidencia: ${e.mision.evidencia}`,
    );
  }
  if (e.ruta.length) {
    l.push("", `Ruta de complemento para su carrera (sugerencias para platicar con su tutor, no obligaciones): ${e.ruta.map((r) => r.titulo).join("; ")}.`);
  }
  return l.join("\n");
}

/** Sugerencias para el chat vacío, sacadas de su propio expediente. */
export function sugerenciasDe(e: Expediente): { icono: string; titulo: string; detalle: string; texto: string }[] {
  const s: { icono: string; titulo: string; detalle: string; texto: string }[] = [];
  const foco = e.errores.find((x) => x.estado === "persistente" || x.estado === "nuevo") ?? e.errores[0];
  if (foco) {
    s.push({
      icono: "lightbulb",
      titulo: `Entender "${foco.tipo}"`,
      detalle: "Con otro ejemplo, no el de tu hoja",
      texto: `Explícame "${foco.tipo}" con un ejemplo distinto al de mi hoja. Ahí es donde me equivoco.`,
    });
  }
  if (e.mision) {
    s.push({
      icono: "flag",
      titulo: `Arrancar mi misión: ${e.mision.titulo}`,
      detalle: "Te guío con preguntas; la haces tú",
      texto: `Quiero empezar mi misión "${e.mision.titulo}". ¿Por dónde empiezo?`,
    });
  }
  const ultima = e.unidades.at(-1)?.clases.at(-1);
  if (ultima) {
    s.push({
      icono: "forum",
      titulo: "Repasar la última clase",
      detalle: ultima.temas.join(" y "),
      texto: `Repasemos lo de la última clase (${ultima.temas.join(" y ")}). Hazme preguntas para ver si lo entendí.`,
    });
  }
  return s;
}

// ───────────────────────── Práctica ─────────────────────────
// Métodos con evidencia (docs/investigacion/12-metodos-de-practica.md): recuperación, intercalado y ejemplos desvanecidos.

export const METODOS = ["recuperacion", "intercalado", "ejemplo-desvanecido"] as const;
export type Metodo = (typeof METODOS)[number];
export const METODO_TEXTO: Record<Metodo, string> = {
  recuperacion: "De memoria",
  intercalado: "Mezclado",
  "ejemplo-desvanecido": "Ejemplo a medias",
};

export const ItemPracticaSchema = z.object({
  errorTipo: z.string().describe("tipo de error del expediente que ataca este reactivo, escrito igual que en el expediente"),
  metodo: z.enum(METODOS).describe("recuperacion: de memoria; intercalado: mezcla un tema distinto al anterior; ejemplo-desvanecido: pasos resueltos y el alumno completa el último"),
  enunciado: z.string().describe("instrucción corta en español de México; matemáticas en texto plano (x², →, √)"),
  pasos: z.array(z.string()).describe("solo para ejemplo-desvanecido: los pasos ya resueltos, el último con ___ donde va lo que falta; vacío en los demás"),
  opciones: z.array(z.string()).describe("exactamente 4 opciones cortas; las incorrectas son los errores típicos del alumno"),
  correcta: z.number().int().describe("índice (0 a 3) de la opción correcta"),
  pistas: z.array(z.string()).describe("exactamente 3 preguntas guía, de la más general a la más concreta; ninguna dice la respuesta"),
  explicacion: z.string().describe("1-2 frases: por qué la correcta es correcta; se muestra después de responder"),
});
export const PracticaSchema = z.object({ items: z.array(ItemPracticaSchema).describe("exactamente 5 reactivos") });
export type ItemPractica = z.infer<typeof ItemPracticaSchema> & { id: string };

export const ITEMS_POR_SERIE = 5;
export const MAX_PISTAS = 3;

export type Base = Omit<ItemPractica, "id" | "errorTipo" | "metodo">;
// Banco de respaldo (sin modelo): dos reactivos por tipo de error del demo, uno de memoria y uno a medias.
// Problemas distintos a los de las hojas y la clase para no regalar tareas.
export const BANCO: Record<string, { recuperacion: Base; desvanecido: Base }> = {
  "Regla de la cadena": {
    recuperacion: {
      enunciado: "Deriva f(x) = (3x − 1)⁴.",
      pasos: [],
      opciones: ["4(3x − 1)³", "12(3x − 1)³", "4(3x)³", "12x(3x − 1)³"],
      correcta: 1,
      pistas: [
        "¿Cuál es la función de afuera y cuál la de adentro?",
        "Ya derivaste la de afuera. ¿Te falta multiplicar por algo?",
        "¿Cuánto vale la derivada de lo de adentro, 3x − 1?",
      ],
      explicacion: "Regla de la cadena: la de afuera derivada (4u³) por la derivada de adentro (3). Queda 12(3x − 1)³.",
    },
    desvanecido: {
      enunciado: "Completa el último paso de h(x) = (x² − 5)³.",
      pasos: ["Afuera: u³ → 3u²", "Adentro: u = x² − 5 → u′ = 2x", "h′(x) = 3(x² − 5)² · ___"],
      opciones: ["2x", "x²", "2", "3x"],
      correcta: 0,
      pistas: [
        "¿Qué regla dice que multiplicas por algo al final?",
        "Mira el segundo paso: ya calculaste algo ahí.",
        "¿Qué es u′ en este ejemplo?",
      ],
      explicacion: "Se multiplica por la derivada de lo de adentro, u′ = 2x. Queda h′(x) = 6x(x² − 5)².",
    },
  },
  "Signo en la regla del cociente": {
    recuperacion: {
      enunciado: "Si f(x) = x² / (x + 1), ¿cuál es el numerador de f′(x) antes de simplificar?",
      pasos: [],
      opciones: ["2x(x + 1) − x²·1", "x²·1 − 2x(x + 1)", "2x · 1", "2x(x + 1) + x²·1"],
      correcta: 0,
      pistas: [
        "Dilo en voz alta: ¿con qué derivada empieza la resta?",
        "La de arriba derivada por la de abajo, menos… ¿qué?",
        "¿Qué le pasa al signo si inviertes el orden de la resta?",
      ],
      explicacion: "(f/g)′ = (f′g − fg′) / g². Aquí f′ = 2x, g = x + 1, f = x², g′ = 1: 2x(x + 1) − x².",
    },
    desvanecido: {
      enunciado: "Completa el numerador de r(x) = 3x / (x² + 2).",
      pasos: ["f = 3x → f′ = 3", "g = x² + 2 → g′ = 2x", "r′(x) = [ ___ ] / (x² + 2)²"],
      opciones: ["3(x² + 2) − 3x·2x", "3x·2x − 3(x² + 2)", "3 · 2x", "3(x² + 2) + 3x·2x"],
      correcta: 0,
      pistas: [
        "¿Cuál de las dos derivadas va primero en la resta?",
        "Arma f′·g y luego f·g′. ¿Cuál restas a cuál?",
        "¿El signo de en medio es más o menos?",
      ],
      explicacion: "f′g − fg′ = 3(x² + 2) − 3x·2x. Si inviertes el orden, todo el resultado cambia de signo.",
    },
  },
  "Indeterminación 0/0": {
    recuperacion: {
      enunciado: "lím x→3 de (x² − 9) / (x − 3). Al evaluar sale 0/0. ¿Cuánto vale el límite?",
      pasos: [],
      opciones: ["0", "No existe", "6", "3"],
      correcta: 2,
      pistas: [
        "¿0/0 es un resultado o una señal de que falta trabajo?",
        "¿Cómo se factoriza x² − 9?",
        "Después de cancelar, ¿qué te queda para evaluar en x = 3?",
      ],
      explicacion: "0/0 es indeterminado, no cero. x² − 9 = (x − 3)(x + 3); al cancelar queda x + 3, que en x = 3 vale 6.",
    },
    desvanecido: {
      enunciado: "Derivada de f(x) = x² por definición. Completa el paso antes de hacer h → 0.",
      pasos: ["[(x + h)² − x²] / h", "= (2xh + h²) / h", "= ___"],
      opciones: ["2x + h", "2x + h²", "0", "2xh"],
      correcta: 0,
      pistas: [
        "¿Ya puedes sustituir h = 0, o primero hay algo que simplificar?",
        "¿Qué factor comparten 2xh y h²?",
        "Divide cada término entre h. ¿Qué queda?",
      ],
      explicacion: "Primero se simplifica: (2xh + h²)/h = 2x + h. Solo después h → 0 y queda 2x.",
    },
  },
  "Álgebra al simplificar": {
    recuperacion: {
      enunciado: "Desarrolla (x + 3)(x − 2).",
      pasos: [],
      opciones: ["x² + x − 6", "x² − 6", "x² + 5x − 6", "x² − x − 6"],
      correcta: 0,
      pistas: [
        "¿Cuántos productos salen al multiplicar dos binomios?",
        "Multiplica cada término del primero por cada término del segundo.",
        "¿Qué términos semejantes puedes juntar al final?",
      ],
      explicacion: "x·x + x·(−2) + 3·x + 3·(−2) = x² + x − 6. Son cuatro productos; no se pierde ninguno.",
    },
    desvanecido: {
      enunciado: "Completa la simplificación de (x² − 25) / (x + 5), con x ≠ −5.",
      pasos: ["x² − 25 = (x − 5)(x + 5)", "(x − 5)(x + 5) / (x + 5)", "= ___"],
      opciones: ["x − 5", "x + 5", "x − 25", "−5"],
      correcta: 0,
      pistas: [
        "¿Qué factor está arriba y abajo a la vez?",
        "Solo se cancelan factores completos, no términos sueltos.",
        "Al cancelar (x + 5), ¿qué factor sobrevive?",
      ],
      explicacion: "Se cancela el factor completo (x + 5) y queda x − 5. Cancelar x² con x sería cancelar términos, no factores.",
    },
  },
  "Notación de límite": {
    recuperacion: {
      enunciado: "Mientras no evalúes, ¿qué debe ir en cada renglón?",
      pasos: [],
      opciones: ["lím con su flecha x → a", "Solo el signo =", "El resultado final", "Nada, se sobreentiende"],
      correcta: 0,
      pistas: [
        "¿Qué cambia entre 'el límite de f' y 'f'?",
        "¿En qué momento desaparece el lím de tu hoja?",
        "¿A qué valor tiende x, y dónde lo escribes?",
      ],
      explicacion: "El lím con x → a acompaña cada renglón hasta que evalúas. Sin él estás diciendo que la función vale eso, no su límite.",
    },
    desvanecido: {
      enunciado: "¿Cuál renglón está bien escrito?",
      pasos: ["lím x→2 (x² + x) / x", "= lím x→2 (x + 1)", "___"],
      opciones: ["= 3", "x + 1 = 3", "= lím 3", "→ 3"],
      correcta: 0,
      pistas: [
        "¿Ya evaluaste en este renglón?",
        "Cuando evalúas, ¿sigue haciendo falta el lím?",
        "¿Qué conecta un renglón con el siguiente?",
      ],
      explicacion: "Al evaluar en x = 2 ya no va lím: queda = 3. Los demás pierden el signo = o dejan un lím sin variable.",
    },
  },
};
const TEMAS_GENERALES = ["Regla de la cadena", "Signo en la regla del cociente", "Indeterminación 0/0"];

/**
 * Serie de respaldo sin modelo: los errores del alumno primero (persistentes, nuevos, luego superados para repasar),
 * intercalando temas entre reactivos y alternando de memoria / ejemplo a medias.
 */
export function practicaDeRespaldo(e: Expediente): ItemPractica[] {
  const propios = e.errores.map((x) => x.tipo).filter((t) => BANCO[t]);
  // Siempre hay al menos 3 tipos (los generales completan). Nunca dos reactivos seguidos del mismo tipo.
  const tipos = [...new Set([...propios, ...TEMAS_GENERALES])].slice(0, 3);
  const patron = [
    [0, "recuperacion"],
    [1, "recuperacion"],
    [0, "desvanecido"],
    [2, "recuperacion"],
    [1, "desvanecido"],
  ] as const;
  return patron.map(([t, variante], n) => {
    const metodo: Metodo = variante === "desvanecido" ? "ejemplo-desvanecido" : n === 0 ? "recuperacion" : "intercalado";
    return { ...BANCO[tipos[t]][variante], id: `respaldo-${n}`, errorTipo: tipos[t], metodo };
  });
}

/** Deja pasar solo reactivos que la UI puede revisar sola; completa con el respaldo si faltan. */
export function normalizarPractica(items: z.infer<typeof ItemPracticaSchema>[], respaldo: ItemPractica[]): ItemPractica[] {
  const validos = items
    .filter((i) => i.opciones.length >= 2 && i.opciones.length <= 5 && i.correcta >= 0 && i.correcta < i.opciones.length && i.pistas.length > 0)
    .map((i, n) => ({ ...i, pistas: i.pistas.slice(0, 3), id: `modelo-${n}` }));
  const faltan = respaldo.filter((r) => !validos.some((v) => v.enunciado === r.enunciado));
  return [...validos, ...faltan].slice(0, ITEMS_POR_SERIE);
}

// ───────────────────────── Almacén (navegador) ─────────────────────────
// Lo único nuevo que se guarda: resultados de práctica y el historial del chat, por alumno.

export type ResultadoReactivo = { errorTipo: string; metodo: Metodo; correcto: boolean; pistas: number };
export type SeriePractica = { id: string; fecha: string; origen: "modelo" | "respaldo"; reactivos: ResultadoReactivo[] };
export type MensajeChat = { rol: "alumno" | "sinapsis"; texto: string; fecha: string; aviso?: boolean };

const PREFIJO = "sinapsis:composer-uni";
const EVENTO = `${PREFIJO}:cambio`;
export const clavePractica = (alumnoId: string) => `${PREFIJO}:practica:${alumnoId}`;
export const claveChat = (alumnoId: string) => `${PREFIJO}:chat:${alumnoId}`;

/** Texto crudo de una clave (o null). Pensado para useSyncExternalStore: un string es una instantánea estable. */
export function leerCrudo(clave: string): string | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage.getItem(clave);
  } catch {
    return null;
  }
}

export function parsearLista<T>(crudo: string | null): T[] {
  if (!crudo) return [];
  try {
    const v = JSON.parse(crudo);
    return Array.isArray(v) ? (v as T[]) : [];
  } catch {
    return [];
  }
}

function escribir(clave: string, valor: unknown): boolean {
  try {
    window.localStorage.setItem(clave, JSON.stringify(valor));
    window.dispatchEvent(new Event(EVENTO));
    return true;
  } catch {
    return false;
  }
}

export function suscribirComposer(cb: () => void) {
  window.addEventListener(EVENTO, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENTO, cb);
    window.removeEventListener("storage", cb);
  };
}

export const getPracticas = (alumnoId: string) => parsearLista<SeriePractica>(leerCrudo(clavePractica(alumnoId)));
export const guardarPractica = (alumnoId: string, serie: SeriePractica) => escribir(clavePractica(alumnoId), [...getPracticas(alumnoId), serie]);

export const getChat = (alumnoId: string) => parsearLista<MensajeChat>(leerCrudo(claveChat(alumnoId)));
/** Guarda los últimos 60 mensajes; el chat se ve completo aunque el navegador no deje guardar. */
export const guardarChat = (alumnoId: string, mensajes: MensajeChat[]) => escribir(claveChat(alumnoId), mensajes.slice(-60));
export const borrarChat = (alumnoId: string) => escribir(claveChat(alumnoId), []);

// ───────────────────────── Progreso de la práctica (contra sí mismo) ─────────────────────────

const fechaLocal = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const KG_POR_DISCO = 5;
export const DISCOS = 4;

/** Kilos de un reactivo: los discos que quedaron en la barra si lo resolvió; 0 si no. */
export const kilosDe = (r: ResultadoReactivo) => (r.correcto ? Math.max(0, DISCOS - r.pistas) * KG_POR_DISCO : 0);

export function resumenPractica(series: SeriePractica[], hoy = new Date()) {
  const dias = new Set(series.map((s) => fechaLocal(new Date(s.fecha))));
  // Racha: días seguidos con al menos una serie, contando desde hoy (o desde ayer si hoy aún no practica).
  let racha = 0;
  const cursor = new Date(hoy);
  if (!dias.has(fechaLocal(cursor))) cursor.setDate(cursor.getDate() - 1);
  while (dias.has(fechaLocal(cursor))) {
    racha++;
    cursor.setDate(cursor.getDate() - 1);
  }
  const reactivos = series.flatMap((s) => s.reactivos);
  const ultima = series.at(-1);
  const kilos = (rs: ResultadoReactivo[]) => rs.reduce((n, r) => n + kilosDe(r), 0);
  const mejorPrevia = series.length > 1 ? Math.max(...series.slice(0, -1).map((s) => kilos(s.reactivos))) : null;
  return {
    series: series.length,
    hoy: dias.has(fechaLocal(hoy)),
    racha,
    kilosTotales: kilos(reactivos),
    ultima: ultima ? { aciertos: ultima.reactivos.filter((r) => r.correcto).length, total: ultima.reactivos.length, kilos: kilos(ultima.reactivos) } : null,
    /** Mejor serie anterior a la última, en kilos: su propia marca. */
    mejorPrevia,
  };
}

const LETRA = ["D", "L", "M", "Mi", "J", "V", "S"];

/** Últimos 5 días para <Racha>. Antes de su primera serie, los días quedan neutros; después, un día sin serie es guion punteado. */
export function semanaDe(series: SeriePractica[], hoy = new Date()) {
  const dias = new Set(series.map((s) => fechaLocal(new Date(s.fecha))));
  const primera = series.length ? fechaLocal(new Date(series[0].fecha)) : null;
  return Array.from({ length: 5 }, (_, i) => {
    const d = new Date(hoy);
    d.setDate(d.getDate() - (4 - i));
    const f = fechaLocal(d);
    const esHoy = i === 4;
    const estado: "hecho" | "hoy" | "pendiente" | "fallo" = dias.has(f)
      ? "hecho"
      : esHoy
        ? "hoy"
        : primera && f > primera
          ? "fallo"
          : "pendiente";
    return { dia: LETRA[d.getDay()], fecha: d.getDate(), estado };
  });
}
