// Contrato del registro de evidencia: lo que las rutas /api/registro/** reciben y devuelven.
// Es la versión real de db/contratos.md y manda sobre ese archivo. NO reemplaza lib/tipos.ts,
// que sigue vivo para las cuatro rutas del prototipo y el panel con datos de ejemplo.
// Reglas que el contrato hace visibles:
// - Todo id es un UUID opaco. El nombre de pila viene aparte.
// - Una hipótesis llega con su evidencia (lo que apoya y lo que contradice) y el último juicio de la maestra.
// - "pendiente", "omitida" e "ilegible" son falta de dato, nunca error.
// - El cliente del alumno nunca recibe respuestas correctas, hipótesis, probabilidades ni predicciones.
import { z } from "zod";

export const Id = z.uuid();
export const Fecha = z.string(); // ISO 8601

export const Alumno = z.object({ id: Id, nombrePila: z.string(), intereses: z.array(z.string()) });
export type Alumno = z.infer<typeof Alumno>;

export const Constructo = z.object({
  codigo: z.string(),
  categoria: z.string(),
  nombre: z.string(),
  familia: z.string(),
});
export type Constructo = z.infer<typeof Constructo>;

export const EstadoObservacion = z.enum(["leida", "ilegible", "omitida"]);
export const ClaseArtefacto = z.enum(["foto_hoja", "audio_clase", "audio_individual", "texto"]);

/** Un ejercicio tal como se imprimió: tipo de problema y su contenido. Nunca la clave. */
export const Enunciado = z.object({ tipo: z.string(), texto: z.string().nullable() }).catchall(z.unknown());

export const Observacion = z.object({
  id: Id,
  tipo: z.string(), // "respuesta_escrita" | "turno_oral" | "causa_propia" | "confianza_previa" | ...
  estado: EstadoObservacion,
  contenido: z.unknown(), // respuesta_escrita: { respuesta, pasos?, tachaduras? }; turno_oral: { texto }
  corregida: z.boolean(),
  confianzaLectura: z.number().nullable(),
  ocurrioEn: Fecha,
  fuente: z.object({ artefactoId: Id, clase: ClaseArtefacto, region: z.unknown().nullable() }),
  ejercicio: z.object({ itemId: Id, orden: z.number(), enunciado: Enunciado }).nullable(),
});
export type Observacion = z.infer<typeof Observacion>;

export const Evidencia = z.object({
  observacion: Observacion,
  sentido: z.enum(["apoya", "contradice"]),
  peso: z.number().nullable(),
});

export const Juicio = z.enum(["confirma", "refuta", "no_se"]);

export const Hipotesis = z.object({
  constructo: Constructo,
  probabilidad: z.number(), // 0..1; NO suman 1
  previa: z.number().nullable(),
  evidencia: z.array(Evidencia),
  juicio: z.object({ juicio: Juicio, nota: z.string().nullable(), en: Fecha }).nullable(),
});
export type Hipotesis = z.infer<typeof Hipotesis>;

export const CodigoError = z.enum([
  "sin_consentimiento",
  "no_encontrado",
  "no_permitido",
  "invalido",
  "interno",
  "sin_base", // extensión: no hay DATABASE_URL (503)
]);
export type CodigoError = z.infer<typeof CodigoError>;
export const ErrorApi = z.object({ error: z.string(), codigo: CodigoError });
export type ErrorApi = z.infer<typeof ErrorApi>;

// ---------------------------------------------------------------- cliente del maestro
export const RespuestaGrupo = z.object({
  grupo: z.object({ id: Id, nombre: z.string(), grado: z.string(), ciclo: z.string() }),
  docente: z.object({ id: Id, nombre: z.string() }).nullable().optional(), // la maestra del grupo
  alumnos: z.array(Alumno),
});

export const RespuestaExpediente = z.object({
  alumno: Alumno,
  formulacion: z.string().nullable(),
  evaluadoEn: Fecha.nullable(),
  alDia: z.boolean(), // false si hay evidencia vigente que la evaluación publicada no vio en su versión actual
  hipotesis: z.array(Hipotesis),
});

export const RespuestaEvidencia = z.object({ observaciones: z.array(Observacion) });

export const RespuestaHallazgos = z.object({
  hallazgos: z.array(
    z.object({ constructo: Constructo, alumnos: z.array(z.object({ alumno: Alumno, probabilidad: z.number() })) }),
  ),
});

export const Hoja = z.object({
  artefactoId: Id,
  fecha: Fecha,
  alumnoId: Id.nullable(), // null = sin dueño todavía
  tema: z.string(),
  aciertos: z.number(),
  total: z.number(),
  omitidos: z.number(),
  ilegibles: z.number(),
  pendientes: z.number(),
  errores: z.array(z.object({ tipo: z.string(), codigo: z.string(), descripcion: z.string() })),
});
export const RespuestaHojas = z.object({ hojas: z.array(Hoja) });

const Problema = z.object({ itemId: Id, orden: z.number(), enunciado: Enunciado });

export const Decision = z.object({
  id: Id,
  clase: z.enum(["siguiente_problema", "mision", "accion_grupo", "planeacion"]),
  alumno: Alumno.nullable(),
  contenido: z.unknown(),
  razon: z.unknown(),
  problemas: z.array(Problema),
  predicciones: z.array(
    z.object({ itemId: Id, constructo: Constructo, respuesta: z.unknown(), probabilidad: z.number() }),
  ),
  resolucion: z.enum(["aceptada", "rechazada"]).nullable(),
  creadaEn: Fecha,
});
export type Decision = z.infer<typeof Decision>;
export const RespuestaDecisiones = z.object({ decisiones: z.array(Decision) });

// Cuerpos de escritura
const CorreccionHoja = z.object({
  artefactoId: Id,
  itemId: Id,
  tipo: z.string().default("respuesta_escrita"),
  accion: z.enum(["contenido", "anular"]),
  contenido: z.unknown().optional(),
  estado: EstadoObservacion.optional(), // con accion "contenido"; si falta, "leida"
});
const CorreccionTurno = z.object({
  artefactoId: Id,
  lecturaId: Id,
  orden: z.number().int().positive(),
  accion: z.enum(["hablante", "anular", "contenido"]),
  hablanteId: Id.optional(),
  contenido: z.unknown().optional(),
  estado: EstadoObservacion.optional(),
});
const CorreccionRetiro = z.object({ artefactoId: Id, accion: z.literal("retirar"), retiraId: Id });
export const CuerpoCorreccion = z.union([CorreccionRetiro, CorreccionHoja, CorreccionTurno]);
export type CuerpoCorreccion = z.infer<typeof CuerpoCorreccion>;
/** `vigente`: lo que quedó de ese ejercicio o turno después de aplicar el cambio. Puede venir vacío:
 *  retirar una anulación devuelve la corrección anterior no retirada (o el lector), y si la lectura
 *  oficial no trae ese ejercicio no queda ninguna observación vigente hasta que otra relectura lo traiga. */
export const RespuestaCorreccion = z.object({ correccionId: Id, vigente: z.array(Observacion) });

export const CuerpoEntrega = z.object({ artefactoId: Id, alumnoId: Id });
export const RespuestaEntrega = z.object({ entregaId: Id });

export const CuerpoJuicio = z.object({
  alumnoId: Id,
  constructo: z.string(),
  juicio: Juicio,
  nota: z.string().max(2000).optional(),
});
export const RespuestaJuicio = z.object({ juicioId: Id });

export const CuerpoResolucion = z.object({ resolucion: z.enum(["aceptada", "rechazada"]) });
export const RespuestaResolucion = z.object({ decision: Decision });
export const RespuestaAplicar = z.object({ aplicacionId: Id, codigo: z.string() });

// ---------------------------------------------------------------- cliente del alumno
export const Tarea = z.object({
  aplicacionId: Id,
  clase: z.enum(["hoja", "mision", "defensa"]),
  proposito: z.enum(["diagnostico", "practica", "mision", "defensa"]),
  titulo: z.string(),
  codigo: z.string().nullable(),
  lugar: z.enum(["aula", "casa", "otro"]),
  problemas: z.array(Problema.extend({ pistas: z.array(z.string()) })), // nunca la respuesta
  asignadaEn: Fecha,
  devuelta: z.boolean(),
});
export type Tarea = z.infer<typeof Tarea>;
export const RespuestaHoy = z.object({ alumno: Alumno, pendientes: z.array(Tarea) });

export const RespuestaMarca = z.object({
  puntos: z.array(z.object({ fecha: Fecha, aciertos: z.number(), total: z.number(), pendientes: z.number() })),
  erroresQueSeVan: z.array(
    z.object({ categoria: z.string(), estado: z.enum(["en_entrenamiento", "ya_no_aparece", "nuevo"]) }),
  ),
});

export const CuerpoRespuestas = z.object({
  respuestas: z
    .array(
      z.object({
        itemId: Id,
        tipo: z.enum(["respuesta_en_pantalla", "causa_propia", "confianza_previa"]),
        contenido: z.unknown(),
        pistasUsadas: z.number().int().min(0).optional(),
      }),
    )
    .min(1)
    .max(50),
});
export const RespuestaRespuestas = z.object({ recibidas: z.number() });
