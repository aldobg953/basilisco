// Evalúa a todo el grupo con el motor: una ejecución de evaluación, una evaluación por alumno con su
// manifiesto (la evidencia vigente), valoraciones, estimaciones con su evidencia, y publica cada una.
// La prosa la escribe el modelo a partir de las estimaciones (cada frase cita evidencia); sin llave de
// modelo, o con { "formular": false }, se usa la formulación determinista.
import { z } from "zod";
import { MODELO_CLAUDE } from "@/lib/claude";
import { transaccion } from "@/lib/registro/db";
import { evaluarYPublicar } from "@/lib/registro/evaluar";
import { formuladorConModelo, type Citas } from "@/lib/registro/formular";
import { resolverGrupo } from "@/lib/registro/ids";
import { cuerpo, registro } from "@/lib/registro/ruta";

export const maxDuration = 120;
const Cuerpo = z.object({ dominio: z.string().default("mat.fracciones"), formular: z.boolean().default(true) });

export async function POST(req: Request, ctx: { params: Promise<{ grupoId: string }> }) {
  const { grupoId } = await ctx.params;
  return registro(async () => {
    const b = await cuerpo(req, Cuerpo);
    const conModelo = b.formular && Boolean(process.env.ANTHROPIC_API_KEY);
    const citas: Citas = new Map();
    return transaccion(async (c) => {
      const g = resolverGrupo(grupoId);
      const p = await c.query(
        `select p.id, p.nombre_pila from inscripcion i join persona p on p.id = i.persona_id where i.grupo_id = $1 and i.hasta is null order by p.nombre_pila`,
        [g],
      );
      const r = await evaluarYPublicar(c, p.rows.map((x) => ({ id: x.id, nombrePila: x.nombre_pila })), {
        dominio: b.dominio,
        formular: conModelo ? formuladorConModelo(citas) : undefined,
        modelo: conModelo ? MODELO_CLAUDE : null,
      });
      return {
        ejecucionId: r.ejecucionId,
        formulacion: conModelo ? "modelo" : "determinista",
        evaluaciones: r.evaluaciones.map((e) => ({ alumnoId: e.personaId, evaluacionId: e.evaluacionId, citas: citas.get(e.personaId) ?? null })),
      };
    });
  }, 201);
}
