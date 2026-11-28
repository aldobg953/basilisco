"use client";
// Misiones en casa marcadas como cumplidas por la familia (vista /papas/[alumno]).
// Llave propia de localStorage para no tocar el contrato (lib/tipos.ts) ni lib/almacen.ts.
// Dispara el MISMO evento que lib/almacen.ts ("sinapsis:cambio"), así que cualquier página
// suscrita con alCambiar() de lib/almacen se entera sola cuando una familia sube su foto.

const K_MISIONES = "sinapsis:misiones";
const EVENTO = "sinapsis:cambio";

export type MisionCumplida = {
  alumnoId: string;
  /** Título de la misión que se cumplió: si la maestra genera una misión nueva, esta ya no cuenta. */
  titulo: string;
  /** ISO de cuando la familia la envió. */
  fecha: string;
  /** Foto de la evidencia: JPEG en data URL, lado largo ~800 px. */
  foto: string;
};

/** Una entrada por alumno (la más reciente). */
export function getMisiones(): Record<string, MisionCumplida> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(K_MISIONES);
    return raw ? (JSON.parse(raw) as Record<string, MisionCumplida>) : {};
  } catch {
    return {};
  }
}

/** La misión cumplida del alumno, solo si corresponde al título de la misión actual. */
export function getMisionCumplida(alumnoId: string, tituloActual?: string): MisionCumplida | null {
  const m = getMisiones()[alumnoId];
  if (!m) return null;
  if (tituloActual && m.titulo !== tituloActual) return null;
  return m;
}

/** Guarda la evidencia. Lanza error si el navegador no tiene espacio (QuotaExceededError). */
export function marcarCumplida(m: Omit<MisionCumplida, "fecha">): MisionCumplida {
  const nueva = { ...m, fecha: new Date().toISOString() };
  localStorage.setItem(K_MISIONES, JSON.stringify({ ...getMisiones(), [m.alumnoId]: nueva }));
  window.dispatchEvent(new Event(EVENTO));
  return nueva;
}

export function borrarMision(alumnoId: string) {
  const { [alumnoId]: _fuera, ...resto } = getMisiones();
  void _fuera;
  localStorage.setItem(K_MISIONES, JSON.stringify(resto));
  window.dispatchEvent(new Event(EVENTO));
}

/** Reduce la foto en el navegador (lado largo `lado` px, JPEG 0.72) y la devuelve como data URL. */
export async function reducirFoto(archivo: Blob, lado = 800): Promise<string> {
  const bitmap = await createImageBitmap(archivo);
  const escala = Math.min(1, lado / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * escala);
  canvas.height = Math.round(bitmap.height * escala);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("sin-canvas");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.72);
}
