// Dónde viven los bytes de fotos y audio. La base solo guarda la llave, el sha256 y el tamaño.
// Interfaz chica a propósito: el proveedor de almacenamiento para producción es decisión pendiente de
// Walter (región, retención, contrato de transferencia). Aquí solo hay una implementación local a disco
// para desarrollo, en ALMACEN_DIR (por omisión .almacen/, ignorada por git).
// Sin almacén disponible (por ejemplo en Vercel, donde el disco es de solo lectura) no se registra la captura.
import { createHash, randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

export type ObjetoGuardado = { clave: string; sha256: string; bytes: number };

export interface AlmacenObjetos {
  /** Guarda los bytes y devuelve una llave opaca. Nunca lleva nombres de alumnos en la llave. */
  guardar(datos: Uint8Array, o: { carpeta: "hojas" | "audio" | "texto"; extension: string }): Promise<ObjetoGuardado>;
}

class AlmacenLocal implements AlmacenObjetos {
  constructor(private readonly dir: string) {}
  async guardar(datos: Uint8Array, o: { carpeta: "hojas" | "audio" | "texto"; extension: string }) {
    const clave = `${o.carpeta}/${randomUUID()}.${o.extension.replace(/[^a-z0-9]/gi, "") || "bin"}`;
    const ruta = join(this.dir, clave);
    await mkdir(join(this.dir, o.carpeta), { recursive: true });
    await writeFile(ruta, datos, { flag: "wx" });
    return { clave, sha256: createHash("sha256").update(datos).digest("hex"), bytes: datos.byteLength };
  }
}

/** El almacén configurado, o null si no hay ninguno utilizable. */
export function almacen(): AlmacenObjetos | null {
  if (process.env.ALMACEN_DIR) return new AlmacenLocal(process.env.ALMACEN_DIR);
  if (process.env.VERCEL) return null; // sin proveedor elegido todavía
  return new AlmacenLocal(join(process.cwd(), ".almacen"));
}

export const extensionDe = (tipo: string, porDefecto: string) =>
  ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "audio/webm": "webm", "audio/ogg": "ogg", "audio/mp4": "m4a", "audio/mpeg": "mp3", "audio/wav": "wav" })[
    tipo.split(";")[0]
  ] ?? porDefecto;
