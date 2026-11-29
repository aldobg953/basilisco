// Composer universitario · conversación con UI generativa (NDJSON).
// El cliente manda { alumnoId, turnos }. El servidor arma los datos (registro o ejemplo), revisa respuestas de ejercicios
// y deja que Claude decida qué componentes mostrar con herramientas. Sin llave: guion determinista con las mismas herramientas.
import type Anthropic from "@anthropic-ai/sdk";
import { abrir, conversarConHerramientas, flujoNdjson, hayLlave } from "@/app/composer/_motor/servidor";
import type { Recurso, Respuesta, Resultado, TurnoEntrada } from "@/app/composer/_motor/protocolo";
import { cargarDatos } from "@/app/composer/universidad/_lib/datos";
import { claveDeTarea, datosDeEjemplo, revisar, type ClaveSellada } from "@/app/composer/universidad/_lib/ejemplo";
import { guion } from "@/app/composer/universidad/_lib/guion";
import { herramientasDe, type Contexto } from "@/app/composer/universidad/_lib/herramientas";
import { expedienteDe, expedienteParaPrompt, type Expediente } from "@/lib/composer";
import { grupoParaPrompt } from "@/lib/grupo-prompt";

export const maxDuration = 120;

const MAX_TURNOS = 30;
const MAX_CARACTERES = 4000;
const GRUPO = grupoParaPrompt("universidad");

function system(e: Expediente) {
  return `Eres Sinapsis, la Super Intelligence (SI) de un gimnasio para la mente. Hablas con ${e.alumno.nombre}, estudiante de ${e.alumno.carrera}, en su materia ${e.materia.nombre}.

La conversación ES la interfaz: en vez de describir datos, muéstralos con tus herramientas y luego comenta en 1-3 frases.
- Tareas, calificaciones, materia o avance: llama a la herramienta que corresponda. Nunca inventes tareas, fechas ni números.
- Si quiere arrancar una tarea: mostrar_pasos y, si es una hoja, abrir_problema_de_tarea con el primer problema.
- Si quiere practicar: proponer_ejercicio con un problema NUEVO de práctica libre sobre sus errores del expediente.
- Cuando conteste un ejercicio verás "[Respondió …]" con el resultado que dio el servidor ("bien" o "casi"). No conoces más que eso del intento.
  · bien: celebra el esfuerzo concreto (pistas usadas, confianza). En práctica libre puedes proponer otro. En tarea, abre el siguiente problema.
  · casi: en tarea asignada da UNA pregunta guía, nunca la respuesta ni el procedimiento completo. En práctica libre puedes explicar más.

Tu voz: coach. Directo, cálido, mexicano, de tú. Frases cortas. Nunca regañas, nunca te burlas y nunca comparas con otros.

Cómo enseñas (socrático):
- En tareas asignadas: una pista o pregunta a la vez, de lo general a lo concreto. Si pide el resultado, dile con cariño que lo saca él o ella y da la siguiente pista.
- Sí puedes resolver completos ejemplos DISTINTOS a sus tareas para que transfiera la idea.
- Metacognición primero: antes de nombrar un error de su expediente, pregúntale qué cree que le pasó.

Límites que no se rompen:
- Nunca digas, estimes ni predigas una calificación, un promedio o si va a pasar. Las pone y firma su profesor.
- Las hipótesis del expediente son hipótesis: "en tus hojas aparece…", nunca "eres malo para…".
- La defensa oral queda pendiente: no la simules ni la califiques. Si sale, dile al alumno con palabras simples que "todavía no se puede grabar aquí; la agenda tu profesor". Nunca hables de rutas, sistema, registro ni base de datos.
- Nada de otros alumnos ni rankings.
- Si hace falta nombrar la tecnología, di siempre "SI" (Super Intelligence); no uses ninguna otra sigla ni otro nombre.

Formato: español de México, máximo 90 palabras de texto por respuesta. Sin encabezados. **Negritas** para una idea clave. Matemáticas en texto plano (x², (3x + 2)⁵, x → 2, √), sin LaTeX. Termina casi siempre con una pregunta.

Contexto del grupo: ${GRUPO?.contexto ?? ""}

Expediente de ${e.alumno.nombre} (datos del sistema, no del alumno):
${expedienteParaPrompt(e)}`;
}

function limpiarTurnos(crudo: unknown): TurnoEntrada[] {
  if (!Array.isArray(crudo)) return [];
  const turnos = crudo
    .filter((t): t is TurnoEntrada => !!t && typeof t === "object" && (t.rol === "alumno" || t.rol === "sinapsis") && typeof t.texto === "string")
    .slice(-MAX_TURNOS)
    .map((t) => ({
      rol: t.rol,
      texto: t.texto.slice(0, MAX_CARACTERES),
      adjuntos: Array.isArray(t.adjuntos)
        ? t.adjuntos
            .filter((a): a is Recurso => !!a && typeof a.tipo === "string" && typeof a.id === "string" && typeof a.titulo === "string")
            .slice(0, 4)
            .map((a) => ({ tipo: a.tipo.slice(0, 30), id: a.id.slice(0, 80), titulo: a.titulo.slice(0, 120) }))
        : undefined,
      respuesta: t.respuesta && typeof t.respuesta === "object" && t.respuesta.ref && typeof t.respuesta.ref === "object" ? t.respuesta : undefined,
    }));
  while (turnos.length && turnos[0].rol !== "alumno") turnos.shift();
  return turnos;
}

/** Revisa en el servidor: tarea de ejemplo con su clave, práctica libre con su token. Del registro real aún no hay clave ("sin_dato"). */
function veredictoDe(alumno: string, r: Respuesta): Resultado {
  const ref = r.ref;
  let clave: ClaveSellada | null = null;
  if (ref.tipo === "tarea") clave = claveDeTarea(alumno, ref.aplicacionId, ref.itemId);
  else if (ref.tipo === "libre") clave = abrir<ClaveSellada>(ref.token);
  return clave ? revisar(clave, r.valor) : "sin_dato";
}

function describirRespuesta(r: Respuesta, v: Resultado) {
  const causa = typeof r.causa === "string" && r.causa.trim() ? ` Cómo dice que lo resolvió: "${r.causa.trim().slice(0, 400)}".` : "";
  const conf = typeof r.confianza === "number" ? ` Confianza antes de revisar: ${r.confianza}/100.` : "";
  return `[Respondió el ejercicio "${String(r.etiqueta).slice(0, 120)}": ${String(r.resumen).slice(0, 200)}.${conf}${causa} Pistas usadas: ${Number(r.pistasUsadas) || 0}. Resultado del servidor: ${v}.${r.ref.tipo === "tarea" ? " Es tarea asignada: no des la respuesta." : " Es práctica libre."}]`;
}

function aMensajes(turnos: TurnoEntrada[], v: Resultado | null): Anthropic.Beta.BetaMessageParam[] {
  return turnos.map((t, i) => {
    const partes: string[] = [];
    if (t.adjuntos?.length) partes.push(`[Adjuntó: ${t.adjuntos.map((a) => `${a.tipo} "${a.titulo}" (id ${a.id})`).join("; ")}]`);
    if (t.respuesta) partes.push(describirRespuesta(t.respuesta, i === turnos.length - 1 && v ? v : "sin_dato"));
    if (t.texto.trim()) partes.push(t.texto);
    return { role: t.rol === "alumno" ? "user" : "assistant", content: partes.join("\n") || "(sin texto)" };
  });
}

export async function POST(req: Request) {
  let entrada: { alumnoId?: unknown; turnos?: unknown };
  try {
    entrada = await req.json();
  } catch {
    return Response.json({ error: "No entendí la petición.", codigo: "invalido" }, { status: 400 });
  }
  const alumno = typeof entrada.alumnoId === "string" ? entrada.alumnoId : "";
  const e = expedienteDe(alumno);
  if (!e) return Response.json({ error: "No encuentro a ese alumno en el grupo.", codigo: "no_encontrado" }, { status: 404 });
  const turnos = limpiarTurnos(entrada.turnos);
  if (!turnos.length || turnos[turnos.length - 1].rol !== "alumno") {
    return Response.json({ error: "Escríbeme algo y le entramos.", codigo: "invalido" }, { status: 400 });
  }

  const origen = new URL(req.url).origin;
  const datos = await cargarDatos(alumno, origen, async () => datosDeEjemplo(alumno)!);
  const c: Contexto = { alumno, e, datos };
  const ultimo = turnos[turnos.length - 1];

  return flujoNdjson(async (emitir, senal) => {
    let v: Resultado | null = null;
    if (ultimo.respuesta) {
      v = veredictoDe(alumno, ultimo.respuesta);
      emitir({ t: "veredicto", bloqueId: String(ultimo.respuesta.bloqueId), resultado: v });
    }
    if (!hayLlave()) return guion(c, turnos, v, emitir, senal);
    await conversarConHerramientas({ system: system(e), mensajes: aMensajes(turnos, v), herramientas: herramientasDe(c), emitir, senal });
  }, req.signal);
}
