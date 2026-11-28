// Cliente de Claude (solo servidor). Úsalo desde app/api/**/route.ts.
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
export const MODELO_CLAUDE = process.env.CLAUDE_MODEL ?? "claude-opus-5-5";

type Contenido = Anthropic.Beta.BetaContentBlockParam[] | string;

/** Pide a Claude una respuesta que cumpla exactamente con el esquema Zod. */
export async function claudeJSON<S extends z.ZodType>(
  schema: S,
  contenido: Contenido,
  system?: string,
): Promise<z.infer<S>> {
  const res = await client.beta.messages.parse({
    model: MODELO_CLAUDE,
    max_tokens: 16000,
    system,
    // Si un filtro de seguridad rechaza la petición, el servidor reintenta con otro modelo.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "medium", format: betaZodOutputFormat(schema) },
    messages: [{ role: "user", content: contenido }],
  });
  if (res.stop_reason === "refusal") throw new Error("Claude rechazó la petición");
  if (!res.parsed_output) throw new Error(`Respuesta sin JSON válido (stop_reason: ${res.stop_reason})`);
  return res.parsed_output as z.infer<S>;
}

/** ¿Hay llave configurada? Para responder con un mensaje claro en vez de fallar a media petición. */
export const hayLlaveClaude = () => Boolean(process.env.ANTHROPIC_API_KEY?.trim());

/**
 * Conversación en streaming: devuelve un ReadableStream de texto plano (UTF-8) con lo que va escribiendo Claude.
 * Si el modelo se niega o se corta, cierra con un aviso corto en español en lugar de romper el stream.
 */
export function claudeTextoStream(
  system: string,
  messages: Anthropic.Beta.BetaMessageParam[],
  { senal, effort = "medium" }: { senal?: AbortSignal; effort?: "low" | "medium" | "high" } = {},
): ReadableStream<Uint8Array> {
  const codificador = new TextEncoder();
  // Si el navegador cierra la conexión (o el alumno pulsa "Detener"), también se corta la petición a Claude.
  const corte = new AbortController();
  senal?.addEventListener("abort", () => corte.abort());
  return new ReadableStream({
    cancel() {
      corte.abort();
    },
    async start(controller) {
      const stream = client.beta.messages.stream(
        {
          model: MODELO,
          max_tokens: 64000,
          system,
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          output_config: { effort },
          messages,
        },
        { signal: corte.signal },
      );
      try {
        for await (const evento of stream) {
          if (evento.type === "content_block_delta" && evento.delta.type === "text_delta") {
            controller.enqueue(codificador.encode(evento.delta.text));
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") {
          controller.enqueue(codificador.encode("\n\nEso no lo puedo contestar. Pregúntame otra cosa de la materia y le seguimos."));
        } else if (final.stop_reason === "max_tokens") {
          controller.enqueue(codificador.encode("\n\n(Se me acabó el espacio. Pídeme que siga.)"));
        }
      } catch (e) {
        if (!corte.signal.aborted) {
          console.error(e);
          controller.enqueue(codificador.encode("\n\nSe me cortó la idea. ¿Me lo repites?"));
        }
      } finally {
        try {
          controller.close();
        } catch {
          // ya cerrado por el cliente
        }
      }
    },
  });
}

/** Convierte un File (de un FormData) en bloque de imagen para Claude. */
export async function imagenDeArchivo(f: File): Promise<Anthropic.Beta.BetaImageBlockParam> {
  const data = Buffer.from(await f.arrayBuffer()).toString("base64");
  const tipo = (["image/jpeg", "image/png", "image/gif", "image/webp"].includes(f.type) ? f.type : "image/jpeg") as
    | "image/jpeg"
    | "image/png"
    | "image/gif"
    | "image/webp";
  return { type: "image", source: { type: "base64", media_type: tipo, data } };
}
