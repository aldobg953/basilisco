// Semáforo de carreras (modelo 红黄牌, docs/alcance.md) filtrado para la institución.
// Números copiados a mano de docs/datos/brechas_carreras_chihuahua.csv (filas ámbito = Chihuahua).
// Método, niveles de fiabilidad y supuesto de stock estatal: docs/investigacion/chihuahua/03_mercado_laboral_y_brechas.md §5–§7.
// No se importa docs/ en runtime.
// Regla: color solo si ámbito = Chihuahua, confianza alta o media, sin marca SENSIBLE al supuesto de stock,
// y clasificación falta / equilibrio / sobra (docente_aparte no entra). Todo lo demás es gris: sin señal clara.
// Confianza (03 §6): baja si matrícula < 400; alta si matrícula ≥ 1,000 y ENOE n ≥ 30; si no, media.

export type ColorSemaforo = "verde" | "amarillo" | "rojo" | "gris";
export type FilaSemaforo = {
  campo: string;
  color: ColorSemaforo;
  indice?: number;
  matricula?: number;
  confianza?: "alta" | "media" | "baja";
  porque: string;
  fuente: string;
};

const FUENTE = "IMCO 2026 y ANUIES; docs/datos/brechas_carreras_chihuahua.csv (est.)";

export const ROTULO_COLOR: Record<ColorSemaforo, string> = {
  verde: "Hay señal de demanda por cubrir",
  amarillo: "En equilibrio",
  rojo: "La oferta supera la señal de demanda; no significa cerrar el programa",
  gris: "Sin señal clara",
};

export const CLASE_PUNTO: Record<ColorSemaforo, string> = {
  verde: "bg-emerald-500",
  amarillo: "bg-amber-400",
  rojo: "bg-rose-500",
  gris: "bg-slate-400",
};

export const ORDEN_COLOR: ColorSemaforo[] = ["verde", "amarillo", "rojo", "gris"];

export const FILAS_SEMAFORO: FilaSemaforo[] = [
  // Verde: falta
  {
    campo: "Contabilidad y fiscalización",
    color: "verde",
    indice: 1.447,
    matricula: 6419,
    confianza: "alta",
    porque: "Índice de brecha 1.447 · matrícula 6,419 (ANUIES 2025-26) · confianza alta · estimación nuestra",
    fuente: FUENTE,
  },
  {
    campo: "Construcción e ingeniería civil",
    color: "verde",
    indice: 1.398,
    matricula: 1775,
    confianza: "alta",
    porque: "Índice de brecha 1.398 · matrícula 1,775 (ANUIES 2025-26) · confianza alta · estimación nuestra",
    fuente: FUENTE,
  },
  {
    campo: "Ingeniería de procesos químicos",
    color: "verde",
    indice: 2.078,
    matricula: 973,
    confianza: "media",
    porque: "Índice de brecha 2.078 · matrícula 973 (ANUIES 2025-26) · confianza media · estimación nuestra",
    fuente: FUENTE,
  },
  {
    campo: "Electricidad y generación de energía",
    color: "verde",
    indice: 1.149,
    matricula: 922,
    confianza: "media",
    porque: "Índice de brecha 1.149 · matrícula 922 (ANUIES 2025-26) · confianza media · estimación nuestra",
    fuente: FUENTE,
  },
  {
    campo: "Ciencias políticas",
    color: "verde",
    indice: 0.982,
    matricula: 1027,
    confianza: "alta",
    porque: "Índice de brecha 0.982 · matrícula 1,027 (ANUIES 2025-26) · confianza alta · estimación nuestra",
    fuente: FUENTE,
  },
  {
    campo: "Desarrollo de software",
    color: "verde",
    indice: 0.592,
    matricula: 5504,
    confianza: "alta",
    porque:
      "Índice de brecha 0.592 · matrícula 5,504 (ANUIES 2025-26) · confianza alta · estimación nuestra; campo IMCO más cercano a Sistemas Computacionales (equivalencia nuestra)",
    fuente: FUENTE,
  },
  // Amarillo: equilibrio
  {
    campo: "Finanzas banca y seguros",
    color: "amarillo",
    indice: -0.186,
    matricula: 2334,
    confianza: "alta",
    porque: "Índice de brecha -0.186 · matrícula 2,334 (ANUIES 2025-26) · confianza alta · estimación nuestra",
    fuente: FUENTE,
  },
  {
    campo: "Mercadotecnia y publicidad",
    color: "amarillo",
    indice: 0.431,
    matricula: 2642,
    confianza: "alta",
    porque: "Índice de brecha 0.431 · matrícula 2,642 (ANUIES 2025-26) · confianza alta · estimación nuestra",
    fuente: FUENTE,
  },
  // Rojo: sobra
  {
    campo: "Psicología",
    color: "rojo",
    indice: -0.698,
    matricula: 6814,
    confianza: "alta",
    porque: "Índice de brecha -0.698 · matrícula 6,814 (ANUIES 2025-26) · confianza alta · estimación nuestra",
    fuente: FUENTE,
  },
  {
    campo: "Negocios y comercio",
    color: "rojo",
    indice: -1.086,
    matricula: 8330,
    confianza: "alta",
    porque: "Índice de brecha -1.086 · matrícula 8,330 (ANUIES 2025-26) · confianza alta · estimación nuestra",
    fuente: FUENTE,
  },
  // Gris: sin señal clara
  {
    campo: "Ingeniería industrial",
    color: "gris",
    porque: "Sin señal clara: depende del supuesto de stock estatal",
    fuente: FUENTE,
  },
  {
    campo: "Mecánica y profesiones afines al trabajo metálico",
    color: "gris",
    porque: "Sin señal clara: depende del supuesto de stock estatal",
    fuente: FUENTE,
  },
  {
    campo: "Electrónica automatización y aplicaciones de la mecánica-eléctrica",
    color: "gris",
    porque: "Sin señal clara: depende del supuesto de stock estatal",
    fuente: FUENTE,
  },
  {
    campo: "Vehículos barcos y aeronaves motorizadas",
    color: "gris",
    porque:
      "Sin señal clara: señal contradictoria; requiere datos de empleo por ocupación (no solo por carrera)",
    fuente: FUENTE,
  },
  {
    campo: "Ciencias computacionales",
    color: "gris",
    matricula: 304,
    confianza: "baja",
    porque: "Sin señal clara: matrícula 304 (ANUIES 2025-26) · confianza baja: menos de 400 estudiantes",
    fuente: FUENTE,
  },
  {
    campo: "Sin fila específica en el IMCO",
    color: "gris",
    porque:
      "No hay un campo propio para esta carrera; los más cercanos (Mecánica, Electrónica) son sensibles al supuesto de stock.",
    fuente: FUENTE,
  },
];

// Carreras del demo → campo del IMCO. Equivalencias nuestras, no del IMCO.
export const CAMPO_DE_CARRERA: Record<string, string> = {
  "Ingeniería Industrial": "Ingeniería industrial",
  "Ingeniería Mecatrónica": "Sin fila específica en el IMCO",
  // Equivalencia nuestra: no hay campo IMCO con ese nombre; se usa el más cercano.
  "Ingeniería en Sistemas Computacionales": "Desarrollo de software",
};

export function filaDeCarrera(carrera: string): FilaSemaforo {
  const campo = CAMPO_DE_CARRERA[carrera];
  return (
    FILAS_SEMAFORO.find((f) => f.campo === campo) ?? {
      campo: carrera,
      color: "gris",
      porque: "Esta carrera todavía no tiene fila en el semáforo.",
      fuente: FUENTE,
    }
  );
}
