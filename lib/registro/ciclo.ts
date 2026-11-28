// El ciclo del esquema, en el orden que la base exige: abrir una ejecución, insertar sus resultados,
// cerrarla; promover una lectura con promover_lectura; publicar con publicar_evaluacion.
// Nunca update ni delete directos (salvo las columnas que cierran algo y el esquema permite).
import type { Q } from "./db";

export const COMMIT = process.env.VERCEL_GIT_COMMIT_SHA ?? process.env.SINAPSIS_COMMIT ?? "local";

type TipoEjecucion = "lectura" | "evaluacion" | "diseno";

export async function abrirEjecucion(
  q: Q,
  tipo: TipoEjecucion,
  o: { proposito?: "operacion" | "reanalisis"; modelo?: string | null; promptVersion?: string | null; parametros?: unknown } = {},
): Promise<string> {
  const modelo = o.modelo ?? null;
  const r = await q.query(
    `insert into ejecucion(tipo, proposito, modelo, prompt_version, codigo_commit, parametros, estado)
     values ($1, $2, $3, $4, $5, $6, 'en_curso') returning id`,
    [tipo, o.proposito ?? "operacion", modelo, modelo ? (o.promptVersion ?? "sin_version") : null, COMMIT, JSON.stringify(o.parametros ?? {})],
  );
  return r.rows[0].id;
}

export const cerrarEjecucion = (q: Q, id: string, estado: "terminada" | "fallida" = "terminada") =>
  q.query(`update ejecucion set estado = $2 where id = $1`, [id, estado]);

export const promoverLectura = (q: Q, lecturaId: string) => q.query(`select promover_lectura($1)`, [lecturaId]);
export const publicarEvaluacion = (q: Q, evaluacionId: string) => q.query(`select publicar_evaluacion($1)`, [evaluacionId]);

export async function docenteDeGrupo(q: Q, grupoId: string): Promise<string> {
  const r = await q.query(`select docente_id from grupo_docente where grupo_id = $1 order by docente_id limit 1`, [grupoId]);
  if (!r.rowCount) throw new Error("El grupo no tiene docente registrado");
  return r.rows[0].docente_id;
}

export type ObservacionNueva = {
  itemId?: string | null;
  orden: number;
  tipo: string;
  version?: number;
  estado: "leida" | "ilegible" | "omitida";
  contenido: unknown;
  confianza?: number | null;
  region?: unknown;
  ocurrioEn: string | Date;
  hablanteId?: string | null;
  hablanteRol?: "alumno" | "docente" | "coro" | "desconocido" | null;
};

/** Inserta una lectura candidata con sus observaciones, dentro de una ejecución de lectura abierta. */
export async function insertarLectura(
  q: Q,
  a: { artefactoId: string; ejecucionId: string; instrumentoId: string | null; salida: unknown; observaciones: ObservacionNueva[] },
): Promise<{ lecturaId: string; observaciones: string[] }> {
  const l = await q.query(
    `insert into lectura(artefacto_id, ejecucion_id, instrumento_id, salida) values ($1, $2, $3, $4) returning id`,
    [a.artefactoId, a.ejecucionId, a.instrumentoId, JSON.stringify(a.salida ?? {})],
  );
  const lecturaId = l.rows[0].id as string;
  const ids: string[] = [];
  for (const o of a.observaciones) {
    const r = await q.query(
      `insert into observacion(lectura_id, instrumento_id, instrumento_item_id, orden, hablante_id, hablante_rol, tipo, version,
                               estado, contenido, confianza, region, ocurrio_en)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) returning id`,
      [
        lecturaId,
        o.itemId ? a.instrumentoId : null,
        o.itemId ?? null,
        o.orden,
        o.hablanteId ?? null,
        o.hablanteRol ?? null,
        o.tipo,
        o.version ?? 1,
        o.estado,
        JSON.stringify(o.contenido ?? {}),
        o.confianza ?? null,
        o.region === undefined || o.region === null ? null : JSON.stringify(o.region),
        o.ocurrioEn,
      ],
    );
    ids.push(r.rows[0].id);
  }
  return { lecturaId, observaciones: ids };
}

/** ¿El artefacto ya tiene (o tuvo) una lectura oficial? La primera lectura se promueve; las relecturas quedan candidatas. */
export const yaTuvoOficial = async (q: Q, artefactoId: string) =>
  ((await q.query(`select 1 from lectura where artefacto_id = $1 and oficial_desde is not null limit 1`, [artefactoId])).rowCount ?? 0) > 0;

/** Asegura que el arquetipo exista en el registro (la base rechaza tipos desconocidos). Idempotente. */
export async function asegurarArquetipos(q: Q, filas: [clase: "observacion" | "problema", tipo: string][]) {
  for (const [clase, tipo] of filas) {
    await q.query(
      `insert into arquetipo(clase, tipo, version) select $1, $2, 1
        where not exists (select 1 from arquetipo where clase = $1 and tipo = $2 and version = 1)`,
      [clase, tipo],
    );
  }
}

/** El contenido de un problema tal como lo entiende el motor: sin el texto impreso ni las pistas. */
export function contenidoMotor(contenido: unknown) {
  const c = { ...((contenido as Record<string, unknown>) ?? {}) };
  delete c.texto;
  delete c.pistas;
  return c;
}
