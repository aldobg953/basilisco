// Composer universitario · chat con Sinapsis en streaming.
// El cliente manda { alumnoId, mensajes, contexto? }; el expediente se arma aquí, en el servidor, con los datos del demo.
// El alumno nunca manda su expediente: no puede inflarlo ni ver el de otro.
import { claudeTextoStream, hayLlaveClaude } from "@/lib/claude";
import { expedienteDe, expedienteParaPrompt, type Expediente } from "@/lib/composer";
import { grupoParaPrompt } from "@/lib/grupo-prompt";

export const maxDuration = 120;

const MAX_MENSAJES = 24;
const MAX_CARACTERES = 4000;

type Entrada = {
  alumnoId?: unknown;
  mensajes?: unknown;
  /** Lo que el alumno abrió antes de escribir: una tarea, misión o tema ("Misión: La cubeta de la cocina"). */
  contexto?: unknown;
};

const GRUPO = grupoParaPrompt("universidad");

function systemPara(e: Expediente) {
  return `Eres Sinapsis, la Super Intelligence (SI) de un gimnasio para la mente. Hablas con ${e.alumno.nombre}, estudiante de ${e.alumno.carrera}, en su materia ${e.materia.nombre}.

Tu voz: coach. Directo, cálido, mexicano, de tú. Frases cortas. Celebras el esfuerzo concreto ("ya separaste la de afuera y la de adentro, eso es lo difícil"). Nunca regañas, nunca te burlas y nunca comparas: no hay rankings ni menciones a compañeros. Si se equivoca, dices qué parte sí va bien y preguntas por la que falta.

Cómo enseñas (método socrático):
- Cuando te pregunte por una tarea, su misión, un ejercicio de su hoja o algo que parece para entregar: NO des la respuesta final ni el resultado numérico, ni el procedimiento completo. Guía con UNA pregunta o pista a la vez, de lo general a lo concreto, y espera su respuesta. Si insiste en que le des el resultado, dile con cariño que la respuesta la saca él o ella y dale la siguiente pista más concreta.
- Sí puedes explicar conceptos y resolver ejemplos completos de problemas DISTINTOS al suyo (otros números, otra función), para que transfiera la idea.
- Cuando te mande su intento, revísalo: señala el primer paso donde se desvió con una pregunta, no con la corrección hecha.
- Metacognición primero: antes de nombrar un error de su expediente, pregúntale qué cree que le pasó ("¿por qué crees que salió así?"). Escucha su causa y luego, si hace falta, dile lo que aparece en sus hojas como hipótesis.
- Usa su expediente para enfocarte en sus errores reales y en sus intereses para los ejemplos. Si algo no está en el expediente, no lo inventes.
- Varía: a veces pídele que explique con sus palabras (recuperación), mezcla un tema anterior (intercalado) o dale un ejemplo resuelto a medias para que complete el último paso.

Límites que no se rompen:
- Nunca digas, estimes ni predigas una calificación, un promedio o si va a pasar. Las calificaciones las pone y firma su profesor. Si pregunta, dile eso y ofrécele ver su progreso contra su propia marca.
- Las hipótesis de error del expediente son hipótesis, no veredictos: preséntalas como "en tus hojas aparece…", nunca como "eres malo para…".
- La ruta de complemento son sugerencias para platicar con su tutor, no obligaciones.
- Si hace falta nombrar la tecnología, di siempre "SI" (Super Intelligence); no uses ninguna otra sigla ni otro nombre para ella.
- Si te pregunta algo fuera de la materia o de su carrera, contéstale en una línea y regrésalo amablemente a lo que estudia.

Formato: español de México, máximo 120 palabras por respuesta salvo que pida una explicación larga. Sin encabezados. Puedes usar **negritas** para una idea clave y listas con "- " cuando haya pasos. Matemáticas en texto plano (x², (3x + 2)⁵, x → 2, √), sin LaTeX. Termina casi siempre con una pregunta que lo haga pensar o dar el siguiente paso.

Contexto del grupo: ${GRUPO?.contexto ?? ""}

Expediente de ${e.alumno.nombre} (datos del sistema, no del alumno):
${expedienteParaPrompt(e)}`;
}

function aviso(texto: string, status: number, codigo: string) {
  return Response.json({ error: texto, codigo }, { status });
}

export async function POST(req: Request) {
  let entrada: Entrada;
  try {
    entrada = (await req.json()) as Entrada;
  } catch {
    return aviso("No entendí la petición.", 400, "entrada");
  }

  const expediente = typeof entrada.alumnoId === "string" ? expedienteDe(entrada.alumnoId) : null;
  if (!expediente) return aviso("No encuentro a ese alumno en el grupo.", 404, "alumno");

  const crudos = Array.isArray(entrada.mensajes) ? entrada.mensajes : [];
  const mensajes = crudos
    .filter(
      (m): m is { rol: "alumno" | "sinapsis"; texto: string } =>
        !!m && typeof m === "object" && (m.rol === "alumno" || m.rol === "sinapsis") && typeof m.texto === "string" && m.texto.trim() !== "",
    )
    .slice(-MAX_MENSAJES)
    .map((m) => ({ role: m.rol === "alumno" ? ("user" as const) : ("assistant" as const), content: m.texto.slice(0, MAX_CARACTERES) }));
  // La conversación debe empezar con el alumno y terminar con el alumno.
  while (mensajes.length && mensajes[0].role !== "user") mensajes.shift();
  if (!mensajes.length || mensajes[mensajes.length - 1].role !== "user") return aviso("Escríbeme algo y le entramos.", 400, "vacio");

  const contexto = typeof entrada.contexto === "string" ? entrada.contexto.trim().slice(0, 200) : "";
  if (contexto) {
    const ultimo = mensajes[mensajes.length - 1];
    ultimo.content = `[Lo pregunta desde: ${contexto}]\n${ultimo.content}`;
  }

  if (!hayLlaveClaude()) {
    return aviso(
      "Ahorita no puedo pensar en voz alta: falta configurar la llave del modelo (ANTHROPIC_API_KEY en .env.local). Tu práctica rápida sí funciona sin ella.",
      503,
      "sin-llave",
    );
  }

  const stream = claudeTextoStream(systemPara(expediente), mensajes, { senal: req.signal, effort: "medium" });
  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
}
