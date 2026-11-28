// Escrituras que son solo base de datos: lo que la maestra corrige, atribuye, juzga y acepta.
// Todo es una fila nueva (nada se edita ni se borra); las reglas del esquema deciden si procede.
// Sin sesión de usuario en el piloto: la docente es la del grupo del artefacto o del alumno.
import type { PoolClient } from "pg";
import { randomBytes } from "node:crypto";
import { ErrorRegistro } from "./db";
import { docenteDeGrupo } from "./ciclo";
import { decision, vigenteDe } from "./lecturas";
import type { CuerpoCorreccion } from "./contrato";

async function artefacto(c: PoolClient, id: string) {
  const r = await c.query(`select id, grupo_id, clase, instrumento_id from artefacto where id = $1`, [id]);
  if (!r.rowCount) throw new ErrorRegistro("no_encontrado", "No existe ese artefacto.");
  return r.rows[0] as { id: string; grupo_id: string; clase: string; instrumento_id: string | null };
}

async function grupoDePersona(c: PoolClient, personaId: string): Promise<string> {
  const r = await c.query(
    `select grupo_id from inscripcion where persona_id = $1 and hasta is null order by desde desc limit 1`,
    [personaId],
  );
  if (!r.rowCount) throw new ErrorRegistro("no_encontrado", "Ese alumno no está inscrito en ningún grupo.");
  return r.rows[0].grupo_id;
}

export async function corregir(c: PoolClient, b: CuerpoCorreccion) {
  const x = await artefacto(c, b.artefactoId);
  const doc = await docenteDeGrupo(c, x.grupo_id);
  let ancla: { itemId?: string | null; tipo?: string | null; lecturaId?: string | null; orden?: number | null };
  let id: string;
  if (b.accion === "retirar") {
    const r0 = await c.query(
      `select instrumento_item_id, tipo_observacion, lectura_id, orden from correccion where id = $1 and artefacto_id = $2`,
      [b.retiraId, b.artefactoId],
    );
    if (!r0.rowCount) throw new ErrorRegistro("no_encontrado", "No existe esa corrección en ese artefacto.");
    const k = r0.rows[0];
    ancla = { itemId: k.instrumento_item_id, tipo: k.tipo_observacion, lecturaId: k.lectura_id, orden: k.orden };
    const r = await c.query(
      `insert into correccion(artefacto_id, accion, retira_id, docente_id) values ($1, 'retirar', $2, $3) returning id`,
      [b.artefactoId, b.retiraId, doc],
    );
    id = r.rows[0].id;
  } else {
    const enHoja = "itemId" in b;
    if (b.accion === "contenido" && b.contenido === undefined && (b.estado ?? "leida") === "leida") {
      throw new ErrorRegistro("invalido", "Una corrección de contenido necesita `contenido` (o `estado` ilegible u omitida).");
    }
    if (b.accion === "hablante" && !("hablanteId" in b && b.hablanteId)) {
      throw new ErrorRegistro("invalido", "Una corrección de hablante necesita `hablanteId`.");
    }
    ancla = enHoja ? { itemId: b.itemId, tipo: b.tipo } : { lecturaId: b.lecturaId, orden: b.orden };
    const contenido = b.accion === "contenido" ? JSON.stringify(b.contenido ?? {}) : null;
    const estado = b.accion === "contenido" ? (b.estado ?? "leida") : null;
    const r = await c.query(
      `insert into correccion(artefacto_id, instrumento_item_id, tipo_observacion, lectura_id, orden, accion,
                              contenido, estado_corregido, hablante_id, docente_id)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) returning id`,
      [
        b.artefactoId,
        enHoja ? b.itemId : null,
        enHoja ? b.tipo : null,
        enHoja ? null : b.lecturaId,
        enHoja ? null : b.orden,
        b.accion,
        contenido,
        estado,
        !enHoja && b.accion === "hablante" ? b.hablanteId : null,
        doc,
      ],
    );
    id = r.rows[0].id;
  }
  // Lo que realmente quedó: puede ser la corrección anterior no retirada, el lector, o nada.
  const vigente = await vigenteDe(c, { artefactoId: b.artefactoId, ...ancla });
  return { correccionId: id, vigente };
}

/** La maestra dice de quién es una hoja. Si el alumno no tenía asignado ese instrumento, se le asigna. */
export async function entregar(c: PoolClient, artefactoId: string, alumnoId: string) {
  const x = await artefacto(c, artefactoId);
  if (x.clase === "audio_clase" || !x.instrumento_id) {
    throw new ErrorRegistro("invalido", "Un audio de clase no se entrega: sus turnos se atribuyen con una corrección de hablante.");
  }
  const doc = await docenteDeGrupo(c, x.grupo_id);
  const ap = await c.query(
    `select id from aplicacion where instrumento_id = $1 and persona_id = $2 order by asignada_en desc limit 1`,
    [x.instrumento_id, alumnoId],
  );
  let aplicacionId: string = ap.rows[0]?.id;
  if (!aplicacionId) {
    const n = await c.query(
      `insert into aplicacion(instrumento_id, persona_id, proposito, condicion, lugar, modalidad, asignada_en)
       values ($1, $2, 'practica', 'sin_si', 'aula', 'individual', clock_timestamp()) returning id`,
      [x.instrumento_id, alumnoId],
    );
    aplicacionId = n.rows[0].id;
  }
  const r = await c.query(
    `insert into entrega(artefacto_id, aplicacion_id, instrumento_id, origen, docente_id)
     values ($1, $2, $3, 'docente', $4) returning id`,
    [artefactoId, aplicacionId, x.instrumento_id, doc],
  );
  return { entregaId: r.rows[0].id as string };
}

export async function juzgar(
  c: PoolClient,
  b: { alumnoId: string; constructo: string; juicio: "confirma" | "refuta" | "no_se"; nota?: string },
) {
  const k = await c.query(`select revision, dominio from constructo where codigo = $1 order by revision desc limit 1`, [b.constructo]);
  if (!k.rowCount) throw new ErrorRegistro("invalido", `No existe el constructo ${b.constructo}.`);
  const doc = await docenteDeGrupo(c, await grupoDePersona(c, b.alumnoId));
  // La evaluación que la maestra estaba viendo: la publicada más reciente que estima ese constructo.
  const ev = await c.query(
    `select e.id from evaluacion e join estimacion s on s.evaluacion_id = e.id
      where e.persona_id = $1 and s.constructo_codigo = $2 and e.publicada_desde is not null and e.publicada_hasta is null
      order by e.publicada_desde desc limit 1`,
    [b.alumnoId, b.constructo],
  );
  const r = await c.query(
    `insert into juicio_docente(persona_id, constructo_codigo, constructo_revision, juicio, nota, evaluacion_id, docente_id)
     values ($1, $2, $3, $4, $5, $6, $7) returning id`,
    [b.alumnoId, b.constructo, k.rows[0].revision, b.juicio, b.nota ?? null, ev.rows[0]?.id ?? null, doc],
  );
  return { juicioId: r.rows[0].id as string };
}

export async function resolver(c: PoolClient, decisionId: string, resolucion: "aceptada" | "rechazada") {
  const d = await c.query(`select grupo_id from decision where id = $1`, [decisionId]);
  if (!d.rowCount) throw new ErrorRegistro("no_encontrado", "No existe esa decisión.");
  const doc = await docenteDeGrupo(c, d.rows[0].grupo_id);
  await c.query(`update decision set resolucion = $2, resuelta_por = $3 where id = $1`, [decisionId, resolucion, doc]);
  return { decision: await decision(c, decisionId) };
}

const nuevoCodigo = () => {
  const abc = "ACDEFGHJKMNPQRTUVWXY34679"; // sin letras que se confunden al copiarlas a mano
  return "SNP-" + [...randomBytes(5)].map((b) => abc[b % abc.length]).join("");
};

/** Entrega al alumno una decisión aceptada. Si ya se aplicó, devuelve la misma aplicación (no imprime dos códigos). */
export async function aplicar(c: PoolClient, decisionId: string, codigoFijo?: string) {
  const d = await c.query(`select clase, persona_id, instrumento_id from decision where id = $1`, [decisionId]);
  if (!d.rowCount) throw new ErrorRegistro("no_encontrado", "No existe esa decisión.");
  const { clase, persona_id, instrumento_id } = d.rows[0];
  if (!persona_id || !instrumento_id) {
    throw new ErrorRegistro("invalido", "Solo se aplican decisiones de un alumno con su instrumento (siguiente problema o misión).");
  }
  const ya = await c.query(`select id, codigo from aplicacion where decision_id = $1 limit 1`, [decisionId]);
  if (ya.rowCount) return { aplicacionId: ya.rows[0].id as string, codigo: ya.rows[0].codigo as string };
  const mision = clase === "mision";
  const codigo = codigoFijo ?? nuevoCodigo();
  const r = await c.query(
    `insert into aplicacion(instrumento_id, persona_id, decision_id, proposito, condicion, lugar, modalidad, asignada_en, codigo)
     values ($1, $2, $3, $4, 'sin_si', $5, 'individual', clock_timestamp(), $6) returning id`,
    [instrumento_id, persona_id, decisionId, mision ? "mision" : "diagnostico", mision ? "casa" : "aula", codigo],
  );
  return { aplicacionId: r.rows[0].id as string, codigo };
}
