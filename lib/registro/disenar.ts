// Diseñar el siguiente problema de un alumno con el motor: una ejecución de diseño que crea el problema,
// su instrumento, la decisión (propuesta, sin resolver) y la predicción de cada hipótesis, congelada al
// cerrar la ejecución. La maestra la acepta después; solo entonces se puede aplicar.
import type { Q } from "./db";
import { CONCEPTOS, constructo, disenar, esOportunidad, idProblema, validarProblema, type Problema } from "@/lib/motor";
import { abrirEjecucion, cerrarEjecucion, contenidoMotor } from "./ciclo";
import { ErrorRegistro } from "./db";
import { asegurarCatalogo, DOMINIO_FRACCIONES } from "./evaluar";

export async function disenarYProponer(c: Q, personaId: string, dominio = DOMINIO_FRACCIONES) {
  const p = await c.query(
    `select p.nombre_pila, i.grupo_id from persona p join inscripcion i on i.persona_id = p.id and i.hasta is null where p.id = $1 limit 1`,
    [personaId],
  );
  if (!p.rowCount) throw new ErrorRegistro("no_encontrado", "No existe ese alumno o no está inscrito.");
  const { nombre_pila, grupo_id } = p.rows[0];
  await asegurarCatalogo(c);

  const ev = await c.query(
    `select id from evaluacion where persona_id = $1 and dominio = $2 and publicada_desde is not null and publicada_hasta is null`,
    [personaId, dominio],
  );
  const evaluacionId: string | undefined = ev.rows[0]?.id;
  const est = evaluacionId
    ? (await c.query(`select constructo_codigo as constructo, probabilidad from estimacion where evaluacion_id = $1`, [evaluacionId])).rows
    : [];

  // No repetir un problema que ya se le propuso.
  const previos = await c.query(
    `select pr.tipo, pr.version, pr.contenido from decision d join instrumento_item ii on ii.instrumento_id = d.instrumento_id
       join problema pr on pr.id = ii.problema_id where d.persona_id = $1`,
    [personaId],
  );
  const excluir = previos.rows
    .map((r) => validarProblema({ tipo: r.tipo, version: r.version, contenido: contenidoMotor(r.contenido) }))
    .filter((x): x is Problema => Boolean(x))
    .map(idProblema);

  const d = disenar(
    est.map((e) => ({ constructo: e.constructo, probabilidad: Number(e.probabilidad) })),
    { excluir },
  );
  // El esquema exige al menos dos predicciones por problema y una de "ya lo entiende". Si el motor no
  // dejó hipótesis de concepto vivas (problema de práctica), se agregan las de cada error que el problema delataría.
  const predicciones = [...d.predicciones];
  if (predicciones.length < 2) {
    for (const k of CONCEPTOS) {
      if (esOportunidad(k, d.problema)) {
        predicciones.push({
          constructo: k,
          respuesta: constructo(k).simular(d.problema) as string,
          probabilidad: Number(est.find((e) => e.constructo === k)?.probabilidad ?? 0.05),
        });
      }
    }
  }

  const ej = await abrirEjecucion(c, "diseno", { parametros: { motor: "lib/motor/disenar@1", dominio } });
  const pr = await c.query(
    `insert into problema(dominio, tipo, version, contenido, origen, creado_por) values ($1, $2, 1, $3, 'generado', $4) returning id`,
    [dominio, d.problema.tipo, JSON.stringify({ ...d.problema.contenido, texto: d.enunciado }), ej],
  );
  const ins = await c.query(
    `insert into instrumento(grupo_id, clase, dominio, titulo, creado_por) values ($1, 'hoja', $2, $3, $4) returning id`,
    [grupo_id, dominio, `Siguiente problema de ${nombre_pila}`, ej],
  );
  const item = await c.query(`insert into instrumento_item(instrumento_id, problema_id, orden) values ($1, $2, 1) returning id`, [
    ins.rows[0].id,
    pr.rows[0].id,
  ]);
  const dec = await c.query(
    `insert into decision(ejecucion_id, clase, grupo_id, persona_id, instrumento_id, contenido, razon)
     values ($1, 'siguiente_problema', $2, $3, $4, $5, $6) returning id`,
    [ej, grupo_id, personaId, ins.rows[0].id, JSON.stringify({ enunciado: d.enunciado, problema: d.problema }), JSON.stringify(d.razon)],
  );
  const decisionId = dec.rows[0].id as string;
  if (evaluacionId) await c.query(`insert into decision_evaluacion values ($1, $2)`, [decisionId, evaluacionId]);
  for (const x of predicciones) {
    await c.query(
      `insert into prediccion(decision_id, instrumento_id, instrumento_item_id, constructo_codigo, constructo_revision, respuesta, probabilidad)
       values ($1, $2, $3, $4, 1, $5, $6)`,
      [decisionId, ins.rows[0].id, item.rows[0].id, x.constructo, JSON.stringify(x.respuesta), x.probabilidad],
    );
  }
  await cerrarEjecucion(c, ej);
  return { decisionId, diseno: d };
}


export type Mision = { titulo: string; instrucciones: string; evidencia: string; minutos: number; materiales: string[]; lugar?: "casa" | "otro" };

/** Una misión fuera de la pantalla para un alumno: decisión de clase misión con su instrumento, propuesta. */
export async function proponerMision(c: Q, personaId: string, m: Mision, o: { dominio?: string; razon?: unknown } = {}) {
  const dominio = o.dominio ?? DOMINIO_FRACCIONES;
  const p = await c.query(`select grupo_id from inscripcion where persona_id = $1 and hasta is null limit 1`, [personaId]);
  if (!p.rowCount) throw new ErrorRegistro("no_encontrado", "Ese alumno no está inscrito.");
  const grupoId = p.rows[0].grupo_id;
  await c.query(
    `insert into arquetipo(clase, tipo, version) select 'problema', 'mision.actividad', 1
      where not exists (select 1 from arquetipo where clase = 'problema' and tipo = 'mision.actividad' and version = 1)`,
  );
  const ev = await c.query(
    `select id from evaluacion where persona_id = $1 and dominio = $2 and publicada_desde is not null and publicada_hasta is null`,
    [personaId, dominio],
  );
  const ej = await abrirEjecucion(c, "diseno", { parametros: { fuente: "mision", dominio } });
  const pr = await c.query(
    `insert into problema(dominio, tipo, version, contenido, origen, creado_por) values ($1, 'mision.actividad', 1, $2, 'generado', $3) returning id`,
    [dominio, JSON.stringify({ texto: m.titulo, instrucciones: m.instrucciones, evidencia: m.evidencia, minutos: m.minutos, materiales: m.materiales }), ej],
  );
  const ins = await c.query(
    `insert into instrumento(grupo_id, clase, dominio, titulo, creado_por) values ($1, 'mision', $2, $3, $4) returning id`,
    [grupoId, dominio, m.titulo, ej],
  );
  await c.query(`insert into instrumento_item(instrumento_id, problema_id, orden) values ($1, $2, 1)`, [ins.rows[0].id, pr.rows[0].id]);
  const dec = await c.query(
    `insert into decision(ejecucion_id, clase, grupo_id, persona_id, instrumento_id, contenido, razon)
     values ($1, 'mision', $2, $3, $4, $5, $6) returning id`,
    [ej, grupoId, personaId, ins.rows[0].id, JSON.stringify(m), JSON.stringify(o.razon ?? {})],
  );
  if (ev.rows[0]) await c.query(`insert into decision_evaluacion values ($1, $2)`, [dec.rows[0].id, ev.rows[0].id]);
  await cerrarEjecucion(c, ej);
  return { decisionId: dec.rows[0].id as string };
}

/** Planeación semanal del grupo: decisión de grupo apoyada en las evaluaciones publicadas de sus alumnos. */
export async function proponerPlaneacion(c: Q, grupoId: string, contenido: unknown, razon: unknown, dominio = DOMINIO_FRACCIONES) {
  const ej = await abrirEjecucion(c, "diseno", { parametros: { fuente: "planeacion", dominio } });
  const dec = await c.query(
    `insert into decision(ejecucion_id, clase, grupo_id, contenido, razon) values ($1, 'planeacion', $2, $3, $4) returning id`,
    [ej, grupoId, JSON.stringify(contenido), JSON.stringify(razon)],
  );
  await c.query(
    `insert into decision_evaluacion(decision_id, evaluacion_id)
     select $1, e.id from evaluacion e join inscripcion i on i.persona_id = e.persona_id and i.grupo_id = $2 and i.hasta is null
      where e.dominio = $3 and e.publicada_desde is not null and e.publicada_hasta is null`,
    [dec.rows[0].id, grupoId, dominio],
  );
  await cerrarEjecucion(c, ej);
  return { decisionId: dec.rows[0].id as string };
}
