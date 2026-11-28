import type { Cuadrante } from "@/lib/tipos";

/**
 * Los cuatro cuadrantes Voz × Papel. Color + glifo + relleno + etiqueta: nunca solo color.
 * Úsalo en el panel, en la impresión y en el Word para que siempre coincidan.
 */
export const CUADRANTES: Record<
  Cuadrante,
  { glifo: string; etiqueta: string; corto: string; coach: string; caja: string; titulo: string; ficha: "rey" | "lago" | "rezago" | "neutro" }
> = {
  domina: {
    glifo: "▲",
    etiqueta: "Participa y domina",
    corto: "Domina",
    coach: "Van en la cumbre. Dales reto extra y que expliquen a otros.",
    caja: "bg-rey-600 text-hueso-50 ring-1 ring-rey-700",
    titulo: "text-hueso-50",
    ficha: "rey",
  },
  "callado-bien": {
    glifo: "◐",
    etiqueta: "Callado pero bien en papel",
    corto: "Callado, bien",
    coach: "Sabe más de lo que dice. Dale la palabra.",
    caja: "bg-lago-100 text-lago-800 ring-1 ring-lago-200",
    titulo: "text-lago-700",
    ficha: "lago",
  },
  "parece-que-entiende": {
    glifo: "◇",
    etiqueta: "Habla pero falla en papel",
    corto: "Habla, falla",
    coach: "Lo explica en voz alta; en la hoja se le traba. Más práctica escrita.",
    caja: "bg-hueso-50 text-granito-700 border border-dashed border-granito-400",
    titulo: "text-granito-700",
    ficha: "neutro",
  },
  "rezago-oculto": {
    glifo: "■",
    etiqueta: "Rezago oculto",
    corto: "Rezago",
    coach: "Callado y con la hoja a medias. Nadie lo notaba; hoy sí.",
    caja:
      "text-ambar-800 border-[2.5px] border-ambar-700 bg-ambar-100 " +
      "bg-[repeating-linear-gradient(135deg,transparent_0_6px,rgb(138_71_6/0.10)_6px_7px)]",
    titulo: "text-ambar-800",
    ficha: "rezago",
  },
};
