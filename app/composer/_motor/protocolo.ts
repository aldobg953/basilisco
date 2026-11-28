// Motor del composer (compartido entre niveles): formas de la conversación y del stream.
// El stream del servidor es NDJSON: una línea JSON por evento. El cliente arma los turnos con esos eventos.
// Nada de aquí trae respuestas correctas: un ejercicio viaja con enunciado, pistas y una referencia opaca.

/** Algo de la app que se adjunta a la conversación como ficha de contexto (como los recursos de Shopify). */
export type Recurso = { tipo: string; id: string; titulo: string };

export type Bloque =
  | { tipo: "texto"; texto: string }
  | { tipo: "componente"; id: string; componente: string; props: Record<string, unknown> };

/** Lo que el alumno contestó en un componente interactivo; viaja como su turno. */
export type Respuesta = {
  bloqueId: string;
  /** Referencia opaca del ejercicio (tarea asignada o token de práctica libre). */
  ref: Record<string, unknown>;
  etiqueta: string;
  valor: unknown;
  /** Texto corto para mostrar el turno ("Elegí: 12(3x − 1)³"). */
  resumen: string;
  confianza: number | null;
  causa: string;
  pistasUsadas: number;
};

export type Resultado = "bien" | "casi" | "sin_dato";

export type Turno = {
  id: string;
  rol: "alumno" | "sinapsis";
  bloques: Bloque[];
  adjuntos?: Recurso[];
  respuesta?: Respuesta;
  /** Aviso del sistema (error de red, etc.), se muestra discreto. */
  aviso?: boolean;
};

export type Conversacion = {
  id: string;
  alumno: string;
  titulo: string;
  creada: string;
  actualizada: string;
  turnos: Turno[];
  /** Veredictos por bloque de ejercicio: el componente los muestra sin conocer la respuesta. */
  veredictos: Record<string, Resultado>;
};

/** Eventos del stream (una línea JSON cada uno). */
export type Evento =
  | { t: "texto"; d: string }
  | { t: "componente"; id: string; componente: string; props: Record<string, unknown> }
  | { t: "veredicto"; bloqueId: string; resultado: Resultado }
  | { t: "fin" }
  | { t: "error"; mensaje: string };

/** Lo que el cliente manda al servidor por cada turno (el servidor no confía en nada más). */
export type TurnoEntrada = {
  rol: "alumno" | "sinapsis";
  texto: string;
  adjuntos?: Recurso[];
  respuesta?: Respuesta;
};

/** Convierte un turno guardado en lo mínimo que viaja al servidor: el texto y las marcas de qué se mostró. */
export function turnoParaServidor(t: Turno): TurnoEntrada {
  const texto = t.bloques
    .map((b) => (b.tipo === "texto" ? b.texto : `[Sinapsis mostró: ${b.componente}${typeof b.props.titulo === "string" ? ` · ${b.props.titulo}` : ""}]`))
    .join("\n")
    .trim();
  return { rol: t.rol, texto, adjuntos: t.adjuntos, respuesta: t.respuesta };
}

export const nuevoId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
