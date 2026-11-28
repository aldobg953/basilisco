// Cliente de Gemini (solo servidor). Lo usamos para AUDIO: Claude no recibe audio.
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

const gemini = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MODELO = process.env.GEMINI_MODEL ?? "gemini-3.8-flash";

/** Manda un archivo de audio + instrucciones y regresa JSON validado con el esquema Zod. */
export async function geminiAudioJSON<S extends z.ZodType>(
  schema: S,
  audio: File,
  instrucciones: string,
): Promise<z.infer<S>> {
  const data = Buffer.from(await audio.arrayBuffer()).toString("base64");
  const res = await gemini.models.generateContent({
    model: MODELO,
    contents: [
      {
        role: "user",
        parts: [{ inlineData: { mimeType: audio.type || "audio/webm", data } }, { text: instrucciones }],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseJsonSchema: z.toJSONSchema(schema),
    },
  });
  return schema.parse(JSON.parse(res.text ?? "{}"));
}
