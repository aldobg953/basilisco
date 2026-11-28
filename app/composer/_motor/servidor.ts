// Motor del composer · servidor. Solo se importa desde app/api/**.
// - flujoNdjson: abre el stream NDJSON y da `emitir` a quien lo llena.
// - conversarConHerramientas: bucle de herramientas con Claude en streaming; cada herramienta devuelve un componente
//   con datos del servidor (nunca de la imaginación del modelo) y un resumen corto para el modelo.
// - sellar / abrir: token AES-GCM para que la respuesta de un ejercicio generado viaje cifrada y solo el servidor la lea.
import Anthropic from "@anthropic-ai/sdk";
import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from "node:crypto";
import type { Evento } from "./protocolo";

export type Emitir = (e: Evento) => void;

export function flujoNdjson(trabajo: (emitir: Emitir, senal: AbortSignal) => Promise<void>, senalExterna?: AbortSignal) {
  const cod = new TextEncoder();
  const corte = new AbortController();
  senalExterna?.addEventListener("abort", () => corte.abort());
  const stream = new ReadableStream<Uint8Array>({
    cancel() {
      corte.abort();
    },
    async start(controller) {
      const emitir: Emitir = (e) => {
        try {
          controller.enqueue(cod.encode(JSON.stringify(e) + "\n"));
        } catch {
          // el cliente ya cerró
        }
      };
      try {
        await trabajo(emitir, corte.signal);
      } catch (e) {
        if (!corte.signal.aborted) {
          console.error(e);
          emitir({ t: "error", mensaje: "Se me cortó la idea. ¿Me lo repites?" });
        }
      } finally {
        emitir({ t: "fin" });
        try {
          controller.close();
        } catch {
          // ya cerrado
        }
      }
    },
  });
  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
}

/** Escribe un texto en pedacitos, para que el guion sin llave se sienta como el modelo. */
export async function escribirPausado(emitir: Emitir, texto: string, senal: AbortSignal) {
  const trozos = texto.match(/\S+\s*/g) ?? [texto];
  for (let i = 0; i < trozos.length; i += 3) {
    if (senal.aborted) return;
    emitir({ t: "texto", d: trozos.slice(i, i + 3).join("") });
    await new Promise((r) => setTimeout(r, 35));
  }
}

// ───────────────────────── Herramientas con Claude ─────────────────────────

export type ResultadoHerramienta = {
  /** Componente a mostrar en la conversación; null si la herramienta solo informa al modelo. */
  componente: { componente: string; props: Record<string, unknown> } | null;
  /** Lo que lee el modelo como tool_result: datos útiles para seguir, nunca la respuesta de un ejercicio asignado. */
  paraModelo: string;
  error?: boolean;
};

export type Herramienta = {
  nombre: string;
  descripcion: string;
  esquema: Anthropic.Beta.BetaTool.InputSchema;
  ejecutar: (entrada: Record<string, unknown>) => Promise<ResultadoHerramienta>;
};

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const MODELO = process.env.CLAUDE_MODEL ?? "claude-opus-5-5";
const MAX_VUELTAS = 5;

export const hayLlave = () => Boolean(process.env.ANTHROPIC_API_KEY?.trim());

export async function conversarConHerramientas({
  system,
  mensajes,
  herramientas,
  emitir,
  senal,
}: {
  system: string;
  mensajes: Anthropic.Beta.BetaMessageParam[];
  herramientas: Herramienta[];
  emitir: Emitir;
  senal: AbortSignal;
}) {
  const tools: Anthropic.Beta.BetaToolUnion[] = herramientas.map((h) => ({ name: h.nombre, description: h.descripcion, input_schema: h.esquema }));
  const historial = [...mensajes];
  for (let vuelta = 0; vuelta < MAX_VUELTAS; vuelta++) {
    const stream = client.beta.messages.stream(
      {
        model: MODELO,
        max_tokens: 16000,
        system,
        tools,
        tool_choice: { type: "auto" },
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config: { effort: "low" },
        messages: historial,
      },
      { signal: senal },
    );
    for await (const ev of stream) {
      if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") emitir({ t: "texto", d: ev.delta.text });
    }
    const final = await stream.finalMessage();
    if (final.stop_reason === "refusal") {
      emitir({ t: "texto", d: "\n\nEso no lo puedo contestar. Pregúntame otra cosa de la materia y le seguimos." });
      return;
    }
    if (final.stop_reason !== "tool_use") {
      if (final.stop_reason === "max_tokens") emitir({ t: "texto", d: "\n\n(Se me acabó el espacio. Pídeme que siga.)" });
      return;
    }
    const usos = final.content.filter((b): b is Anthropic.Beta.BetaToolUseBlock => b.type === "tool_use");
    const resultados: Anthropic.Beta.BetaToolResultBlockParam[] = [];
    for (const uso of usos) {
      const h = herramientas.find((x) => x.nombre === uso.name);
      const entrada = uso.input && typeof uso.input === "object" ? (uso.input as Record<string, unknown>) : {};
      const r = h ? await h.ejecutar(entrada).catch((): ResultadoHerramienta => ({ componente: null, paraModelo: "Falló al leer los datos.", error: true })) : null;
      if (r?.componente) emitir({ t: "componente", id: uso.id, ...r.componente });
      resultados.push({ type: "tool_result", tool_use_id: uso.id, content: r?.paraModelo ?? "Esa herramienta no existe.", is_error: !r || r.error });
    }
    historial.push({ role: "assistant", content: final.content });
    historial.push({ role: "user", content: resultados });
  }
}

// ───────────────────────── Token de ejercicio (AES-GCM) ─────────────────────────

// Sin COMPOSER_CLAVE ni ANTHROPIC_API_KEY: llave al azar por proceso (los tokens mueren al reiniciar; nunca una constante pública).
const LLAVE_DEL_PROCESO = randomBytes(32);

function llave(): Buffer {
  const base = process.env.COMPOSER_CLAVE?.trim() || process.env.ANTHROPIC_API_KEY?.trim();
  return base ? Buffer.from(hkdfSync("sha256", base, "sinapsis-composer", "ejercicio-v1", 32)) : LLAVE_DEL_PROCESO;
}

export function sellar(dato: unknown): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", llave(), iv);
  const cuerpo = Buffer.concat([c.update(JSON.stringify(dato), "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), cuerpo]).toString("base64url");
}

export function abrir<T>(token: unknown): T | null {
  if (typeof token !== "string" || token.length > 4000) return null;
  try {
    const b = Buffer.from(token, "base64url");
    const d = createDecipheriv("aes-256-gcm", llave(), b.subarray(0, 12));
    d.setAuthTag(b.subarray(12, 28));
    return JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8")) as T;
  } catch {
    return null;
  }
}

/** Compara respuestas cortas sin castigar espacios, mayúsculas ni el signo de multiplicar. */
export function normalizar(v: unknown): string {
  return String(v ?? "")
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[\s·*×]/g, "")
    .replace(/−/g, "-")
    .replace(/,/g, ".");
}
