// La prosa para la maestra la escribe el modelo a partir de las estimaciones del motor, nunca al revés.
// Cada frase debe citar evidencia del manifiesto de ESE alumno; una frase sin cita válida se descarta, y si
// no queda ninguna se usa la formulación determinista. Nunca nombra a otro alumno ni da la respuesta.
import { z } from "zod";
import { claudeJSON } from "@/lib/claude";
import { constructo as constructoMotor } from "@/lib/motor";
import { formulacionBase, type Formulador, type ResultadoAlumno } from "./evaluar";

const Salida = z.object({
  alumnos: z.array(
    z.object({
      clave: z.string().describe("la clave del alumno tal como viene en la entrada, p. ej. a1"),
      frases: z
        .array(z.object({ texto: z.string(), evidencia: z.array(z.string()).describe("claves de evidencia que la sostienen, p. ej. a1e3") }))
        .describe("2 o 3 frases"),
    }),
  ),
});

const SISTEMA = `Escribes, para una maestra de primaria en México, 2 o 3 frases sobre cada alumno a partir de lo que estimó un motor de diagnóstico.
Reglas:
- Di qué domina, cuál es la hipótesis principal ("hipótesis para confirmar con él o con ella") y en qué evidencia se apoya.
- Una hipótesis es una hipótesis: nunca la presentes como diagnóstico ni como etiqueta del niño.
- Cada frase cita al menos una clave de evidencia de ESE alumno. No inventes datos que no estén en la entrada.
- Nunca nombres a otro alumno. Nunca escribas la respuesta correcta como algo que el alumno deba copiar.
- Español de México, claro y breve. Di "SI" o "motor" si necesitas nombrar al sistema.`;

export type Citas = Map<string, { texto: string; evidencia: string[] }[]>;

export function formuladorConModelo(citas: Citas = new Map()): Formulador {
  return async (rs: ResultadoAlumno[]) => {
    const mapa = new Map<string, string>(); // clave corta -> id de observación
    const entrada = rs.map((r, i) => {
      const a = `a${i + 1}`;
      const porId = new Map(r.insumos.map((f) => [f.observacion_id, f]));
      let n = 0;
      const corta = (obsId: string) => {
        const k = `${a}e${++n}`;
        mapa.set(k, obsId);
        return k;
      };
      return {
        clave: a,
        nombre: r.nombrePila,
        aciertos: `${r.valoraciones.filter((v) => v.acierto).length} de ${r.valoraciones.length}`,
        hipotesis: r.estimaciones
          .filter((e) => e.evidencia.length)
          .sort((x, y) => y.probabilidad - x.probabilidad)
          .slice(0, 4)
          .map((e) => ({
            hipotesis: constructoMotor(e.constructo).nombre,
            probabilidad: Math.round(e.probabilidad * 100) / 100,
            evidencia: e.evidencia.slice(0, 8).map((x) => {
              const f = porId.get(x.observacionId);
              return { clave: corta(x.observacionId), sentido: x.sentido, respuesta: f?.contenido?.respuesta ?? null, problema: f?.problema_contenido ?? null };
            }),
          })),
      };
    });
    const salida = await claudeJSON(Salida, JSON.stringify(entrada), SISTEMA);
    const res = new Map<string, string>();
    for (const [i, r] of rs.entries()) {
      const a = `a${i + 1}`;
      const propias = new Set(r.insumos.map((f) => f.observacion_id));
      const frases = (salida.alumnos.find((x) => x.clave === a)?.frases ?? [])
        .map((f) => ({ texto: f.texto.trim(), evidencia: f.evidencia.filter((k) => k.startsWith(`${a}e`)).map((k) => mapa.get(k)).filter((x): x is string => Boolean(x) && propias.has(x!)) }))
        // sin cita válida, o nombrando a otro alumno del grupo, la frase no entra
        .filter((f) => f.texto && f.evidencia.length > 0 && !rs.some((o) => o.personaId !== r.personaId && f.texto.includes(o.nombrePila)));
      citas.set(r.personaId, frases);
      res.set(r.personaId, frases.length ? frases.map((f) => f.texto).join(" ") : formulacionBase(r));
    }
    return res;
  };
}
