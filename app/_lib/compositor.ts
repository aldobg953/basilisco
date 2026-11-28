// Contrato del compositor del maestro: el maestro le pide algo a la SI desde el panel
// y recibe un borrador editable (ficha, mensaje, planeación, para mañana o misión).
// Lo usan la ruta /api/componer (formato de salida del modelo) y la UI del compositor.
// Los borradores se guardan en localStorage del navegador (Walter lo moverá a lib/almacen si hace falta).
import { z } from "zod";

export const TIPOS_BORRADOR = ["ficha", "mensaje", "planeacion", "para-manana", "mision", "respuesta"] as const;

export const BorradorSchema = z.object({
  respuesta: z.string().describe("respuesta breve y cálida al maestro, 1-2 frases, en español de México"),
  tipo: z.enum(TIPOS_BORRADOR).describe("qué armaste; 'respuesta' si solo contestas una pregunta"),
  titulo: z.string().describe("título corto del borrador"),
  alumnoIds: z.array(z.string()).describe("ids de los alumnos a quienes va dirigido; vacío si es para el grupo"),
  bloques: z
    .array(z.object({ etiqueta: z.string(), texto: z.string() }))
    .describe("secciones editables del borrador, en orden (ej. 'Ejercicio 1', 'Pista', 'Lunes', 'Mensaje')"),
});
export type BorradorModelo = z.infer<typeof BorradorSchema>;
export type Borrador = BorradorModelo & { id: string; instruccion: string; creado: string };

const CLAVE = "sinapsis:borradores";

export function leerBorradores(): Borrador[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(CLAVE) ?? "[]") as Borrador[];
  } catch {
    return [];
  }
}

export function guardarBorradores(lista: Borrador[]) {
  localStorage.setItem(CLAVE, JSON.stringify(lista));
}

/** Texto plano del borrador, para WhatsApp o para copiar. */
export const textoDeBorrador = (b: Pick<Borrador, "titulo" | "bloques">) =>
  [b.titulo, ...b.bloques.map((x) => `${x.etiqueta}: ${x.texto}`)].join("\n\n");
