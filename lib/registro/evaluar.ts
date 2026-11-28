// Evaluar con el motor: una ejecución de evaluación, una evaluación por alumno con su manifiesto
// (la evidencia vigente que vio), valoraciones de acierto, estimaciones con su evidencia, y publicar.
// Todo se calcula en memoria primero (la formulación se escribe al insertar: no se puede agregar
// después), luego se inserta, se cierra la ejecución y se publica.
import type { Q } from "./db";
import { CATALOGO, constructo as constructoMotor, estimar, validarProblema, type Estimacion } from "@/lib/motor";
import { abrirEjecucion, cerrarEjecucion, COMMIT, contenidoMotor, publicarEvaluacion } from "./ciclo";

export const DOMINIO_FRACCIONES = "mat.fracciones";
/** Peso de lo que el alumno responde en el celular frente a una hoja fotografiada (autorreporte). */
export const PESO_AUTORREPORTE = 0.5;

/** Asegura que el catálogo de constructos del motor esté en la base (revisión 1). Idempotente. */
export async function asegurarCatalogo(c: Q) {
  for (const k of CATALOGO) {
    await c.query(
      `insert into constructo(codigo, revision, dominio, familia, categoria, nombre, descripcion, simulador, simulador_commit, estado, fuente)
       select $1, $2, $3, $4, $5, $6, $7, $8, $9, 'catalogo', $10
        where not exists (select 1 from constructo where codigo = $1 and revision = $2)`,
      [k.codigo, k.revision, k.dominio, k.familia, k.categoria, k.nombre, k.descripcion, `lib/motor/catalogo#${k.codigo}`, COMMIT,
       "docs/investigacion/02-evidencia-voz-papel-y-misiones.md §3"],
    );
  }
}

type FilaEvidencia = {
  observacion_id: string;
  tipo: string;
  estado: "leida" | "ilegible" | "omitida";
  contenido: { respuesta?: unknown; texto?: unknown } | null;
  correccion_id: string | null;
  entrega_id: string | null;
  correccion_hablante_id: string | null;
  problema_tipo: string | null;
  problema_version: number | null;
  problema_contenido: unknown;
};

export type ResultadoAlumno = {
  personaId: string;
  nombrePila: string;
  insumos: FilaEvidencia[];
  estimaciones: Estimacion[];
  valoraciones: { observacionId: string; acierto: boolean }[];
};

/** Lee la evidencia vigente de un alumno en el dominio (hojas del dominio y turnos de clase) y corre el motor. */
/** `hasta`: deja fuera a propósito lo que ocurrió después (un manifiesto puede omitir evidencia, nunca citar ajena). */
export async function calcular(c: Q, personaId: string, nombrePila: string, dominio: string, hasta?: string): Promise<ResultadoAlumno> {
  const r = await c.query(
    `select ev.observacion_id, ev.tipo, ev.estado, ev.contenido, ev.correccion_id, ev.entrega_id, ev.correccion_hablante_id,
            pr.tipo as problema_tipo, pr.version as problema_version, pr.contenido as problema_contenido
       from evidencia_vigente ev
       join artefacto x on x.id = ev.artefacto_id
       left join instrumento i on i.id = x.instrumento_id
       left join instrumento_item ii on ii.id = ev.instrumento_item_id
       left join problema pr on pr.id = ii.problema_id
      where ev.persona_id = $1 and (i.dominio = $2 or x.clase = 'audio_clase')
        and ($3::timestamptz is null or ev.ocurrio_en <= $3)
      order by ev.ocurrio_en, ev.orden`,
    [personaId, dominio, hasta ?? null],
  );
  const insumos = r.rows as FilaEvidencia[];
  const obs = insumos.flatMap((f) => {
    if (f.tipo !== "respuesta_escrita" && f.tipo !== "respuesta_en_pantalla") return [];
    const problema = f.problema_tipo
      ? validarProblema({ tipo: f.problema_tipo, version: f.problema_version, contenido: contenidoMotor(f.problema_contenido) })
      : null;
    if (!problema) return [];
    const resp = f.contenido?.respuesta;
    return [
      {
        id: f.observacion_id,
        problema,
        respuesta: typeof resp === "string" ? resp : null,
        estado: f.estado,
        peso: f.tipo === "respuesta_en_pantalla" ? PESO_AUTORREPORTE : 1,
      },
    ];
  });
  const { estimaciones, valoraciones } = estimar(obs);
  return { personaId, nombrePila, insumos, estimaciones, valoraciones };
}

/** Prosa determinista a partir de las estimaciones; cada frase nombra cuánta evidencia la sostiene. */
export function formulacionBase(r: ResultadoAlumno): string {
  const conceptos = r.estimaciones
    .filter((e) => constructoMotor(e.constructo).familia === "concepto_erroneo" && e.probabilidad >= 0.5)
    .sort((a, b) => b.probabilidad - a.probabilidad);
  const aciertos = r.valoraciones.filter((v) => v.acierto).length;
  const partes = [`${r.nombrePila}: ${aciertos} de ${r.valoraciones.length} respuestas leídas son correctas.`];
  if (!conceptos.length) partes.push("Ninguna hipótesis de error de concepto pasa de 50 %.");
  for (const e of conceptos) {
    const apoya = e.evidencia.filter((x) => x.sentido === "apoya").length;
    const contradice = e.evidencia.filter((x) => x.sentido === "contradice").length;
    partes.push(
      `Hipótesis "${constructoMotor(e.constructo).nombre}" (${Math.round(e.probabilidad * 100)} %): ${apoya} respuesta(s) la apoyan y ${contradice} la contradicen.`,
    );
  }
  return partes.join(" ");
}

export type Formulador = (rs: ResultadoAlumno[]) => Promise<Map<string, string>>;

/** Evalúa a las personas dadas en una sola ejecución y publica cada evaluación. */
export async function evaluarYPublicar(
  c: Q,
  personas: { id: string; nombrePila: string }[],
  o: { dominio?: string; formular?: Formulador; modelo?: string | null; referidaA?: string; hasta?: string } = {},
) {
  const dominio = o.dominio ?? DOMINIO_FRACCIONES;
  await asegurarCatalogo(c);
  const resultados: ResultadoAlumno[] = [];
  for (const p of personas) resultados.push(await calcular(c, p.id, p.nombrePila, dominio, o.hasta));
  const prosa = o.formular ? await o.formular(resultados) : new Map<string, string>();

  const ej = await abrirEjecucion(c, "evaluacion", {
    modelo: o.formular ? (o.modelo ?? null) : null,
    promptVersion: o.formular ? "formulacion@1" : null,
    parametros: { motor: "lib/motor@1", dominio },
  });
  const evaluaciones: { personaId: string; evaluacionId: string }[] = [];
  for (const r of resultados) {
    const ev = await c.query(
      `insert into evaluacion(ejecucion_id, persona_id, dominio, referida_a, formulacion)
       values ($1, $2, $3, coalesce($4::timestamptz, clock_timestamp()), $5) returning id`,
      [ej, r.personaId, dominio, o.referidaA ?? null, prosa.get(r.personaId) ?? formulacionBase(r)],
    );
    const evaluacionId = ev.rows[0].id as string;
    for (const f of r.insumos) {
      await c.query(
        `insert into evaluacion_insumo(evaluacion_id, observacion_id, correccion_id, entrega_id, correccion_hablante_id)
         values ($1, $2, $3, $4, $5)`,
        [evaluacionId, f.observacion_id, f.correccion_id, f.entrega_id, f.correccion_hablante_id],
      );
    }
    for (const v of r.valoraciones) {
      await c.query(
        `insert into valoracion(evaluacion_id, observacion_id, dimension, rubrica, valor) values ($1, $2, 'acierto', 'lib/motor/esAcierto@1', $3)`,
        [evaluacionId, v.observacionId, JSON.stringify(v.acierto)],
      );
    }
    for (const e of r.estimaciones) {
      const s = await c.query(
        `insert into estimacion(evaluacion_id, constructo_codigo, constructo_revision, probabilidad, previa) values ($1, $2, $3, $4, $5) returning id`,
        [evaluacionId, e.constructo, e.revision, e.probabilidad, e.previa],
      );
      for (const x of e.evidencia) {
        await c.query(
          `insert into estimacion_evidencia(estimacion_id, evaluacion_id, observacion_id, sentido, peso) values ($1, $2, $3, $4, $5)`,
          [s.rows[0].id, evaluacionId, x.observacionId, x.sentido, x.peso],
        );
      }
    }
    evaluaciones.push({ personaId: r.personaId, evaluacionId });
  }
  await cerrarEjecucion(c, ej);
  for (const e of evaluaciones) await publicarEvaluacion(c, e.evaluacionId);
  return { ejecucionId: ej, evaluaciones, resultados };
}
