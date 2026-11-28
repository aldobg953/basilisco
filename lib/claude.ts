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
