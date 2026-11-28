// Contrato compartido de Sinapsis.
// NO cambiar nombres de campos sin avisar al equipo: el panel, /clase y /revision dependen de esto.
// Los esquemas Zod sirven doble: como tipos de TypeScript y como formato de salida que se le pide a la SI.
import { z } from "zod";

export const AlumnoSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  intereses: z.array(z.string()),
});
export type Alumno = z.infer<typeof AlumnoSchema>;

// ---- Módulo micrófono (/clase) ----
export const ParticipacionSchema = z.object({
  alumnoId: z.string().describe("id del alumno; usa el que corresponde al nombre que dijo el maestro"),
  intervenciones: z.number().describe("cuántas veces habló en la sesión"),
  calidad: z.enum(["correcta", "parcial", "incorrecta"]),
  evidencia: z.string().describe("frase textual del alumno en la transcripción"),
});

export const SesionClaseSchema = z.object({
  temas: z.array(z.string()).describe("temas que se vieron en clase"),
  dudasGrupo: z.array(z.object({ tema: z.string(), texto: z.string() })),
  participaciones: z.array(ParticipacionSchema),
  resumen: z.string().describe("resumen de 2-3 frases de la clase para el maestro"),
  transcripcion: z.string().describe("transcripción con turnos: 'Maestro: ...' / 'Sofía: ...' / 'Alumno sin identificar: ...'"),
});
export type SesionClase = z.infer<typeof SesionClaseSchema> & { id: string; fecha: string };

// ---- Módulo papel (/revision) ----
export const RevisionPapelSchema = z.object({
  alumnoId: z.string().describe("id del alumno según el nombre escrito en la hoja; 'desconocido' si no se lee"),
  tema: z.string(),
  aciertos: z.number(),
  total: z.number(),
  errores: z.array(z.object({ tipo: z.string(), descripcion: z.string() })),
});
export type RevisionPapel = z.infer<typeof RevisionPapelSchema> & { id: string; fecha: string };

// ---- Panel del maestro + papeleo (/) ----
export const AnalisisSchema = z.object({
  reportes: z.array(
    z.object({
      alumnoId: z.string(),
      diagnostico: z.string().describe("2-3 frases: qué domina, dónde está el rezago, cruzando participación oral y trabajo en papel"),
      mision: z.object({
        titulo: z.string(),
        instrucciones: z.string().describe("actividad FUERA de la pantalla (casa, calle, patio) usando sus intereses"),
        evidencia: z.string().describe("qué foto o producto debe entregar"),
      }),
    }),
  ),
  planeacion: z.object({
    campoFormativo: z.string(),
    contenido: z.string().describe("contenido del programa de la NEM, ej. \"Estudio de los números\""),
    pda: z.string().describe("Proceso de Desarrollo de Aprendizaje (PDA) del grado que se trabaja en la semana"),
    sesiones: z.array(z.object({ dia: z.string(), actividad: z.string(), ajusteGrupo: z.string() })),
  }),
});
export type Analisis = z.infer<typeof AnalisisSchema>;

export type Cuadrante = "domina" | "callado-bien" | "rezago-oculto" | "parece-que-entiende";
