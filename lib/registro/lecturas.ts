// Consultas de lectura del registro. Toda "evidencia" sale de evidencia_al / evidencia_vigente,
// la única definición que vive en la base; nada aquí reinterpreta qué cuenta como vigente.
import type { Q } from "./db";
import { ErrorRegistro } from "./db";
import type { Alumno, Decision, Hipotesis, Observacion, Tarea } from "./contrato";

type Fila = Record<string, unknown>;
const iso = (v: unknown) => (v instanceof Date ? v.toISOString() : String(v));
const num = (v: unknown) => (v === null || v === undefined ? null : Number(v));

export const filaAAlumno = (r: Fila): Alumno => ({
  id: r.persona_id as string,
  nombrePila: r.nombre_pila as string,
  intereses: (r.intereses as string[]) ?? [],
});

/** Enunciado de un problema impreso: tipo y contenido, sin clave ni pistas. */
export function enunciado(tipo: unknown, contenido: unknown) {
  const c = { ...((contenido as Record<string, unknown>) ?? {}) };
  delete c.pistas;
  const texto = typeof c.texto === "string" ? c.texto : null;
  delete c.texto;
  return { tipo: String(tipo), texto, ...c };
}
const pistas = (contenido: unknown): string[] => {
  const p = (contenido as { pistas?: unknown })?.pistas;
  return Array.isArray(p) ? p.map(String) : [];
};

// Columnas comunes para armar una Observacion. Requiere alias: o (observacion), x (artefacto),
// ii (instrumento_item, left join), pr (problema, left join).
const COLS_OBS = `o.region, x.clase as artefacto_clase, x.id as artefacto_id, ii.id as item_id, ii.orden as item_orden,
  pr.tipo as problema_tipo, pr.contenido as problema_contenido`;

export function filaAObservacion(r: Fila): Observacion {
  return {
    id: r.observacion_id as string,
    tipo: r.tipo as string,
    estado: r.estado as Observacion["estado"],
    contenido: r.contenido,
    corregida: Boolean(r.corregida),
    confianzaLectura: num(r.confianza),
    ocurrioEn: iso(r.ocurrio_en),
    fuente: {
      artefactoId: r.artefacto_id as string,
      clase: r.artefacto_clase as Observacion["fuente"]["clase"],
      region: r.region ?? null,
    },
    ejercicio: r.item_id
      ? { itemId: r.item_id as string, orden: Number(r.item_orden), enunciado: enunciado(r.problema_tipo, r.problema_contenido) }
      : null,
  };
}

export async function alumno(q: Q, personaId: string): Promise<Alumno> {
  const r = await q.query(`select id as persona_id, nombre_pila, intereses from persona where id = $1`, [personaId]);
  if (!r.rowCount) throw new ErrorRegistro("no_encontrado", "No existe ese alumno.");
  return filaAAlumno(r.rows[0]);
}

export async function grupo(q: Q, grupoId: string) {
  const g = await q.query(`select id, nombre, grado, ciclo from grupo where id = $1`, [grupoId]);
  if (!g.rowCount) throw new ErrorRegistro("no_encontrado", "No existe ese grupo.");
  const a = await q.query(
    `select p.id as persona_id, p.nombre_pila, p.intereses from inscripcion i join persona p on p.id = i.persona_id
      where i.grupo_id = $1 and i.hasta is null order by p.nombre_pila`,
    [grupoId],
  );
  const d = await q.query(
    `select d.id, d.nombre from grupo_docente gd join docente d on d.id = gd.docente_id where gd.grupo_id = $1 order by d.nombre limit 1`,
    [grupoId],
  );
  return { grupo: g.rows[0], docente: d.rows[0] ?? null, alumnos: a.rows.map(filaAAlumno) };
}

/** Evidencia vigente (o la de un momento pasado) de un alumno. */
export async function evidencia(q: Q, personaId: string, al?: string): Promise<Observacion[]> {
  await alumno(q, personaId);
  const r = await q.query(
    `select ev.observacion_id, ev.tipo, ev.estado, ev.contenido, ev.corregida, ev.confianza, ev.ocurrio_en, ${COLS_OBS}
       from evidencia_al(coalesce($2::timestamptz, clock_timestamp())) ev
       join observacion o on o.id = ev.observacion_id
       join artefacto x on x.id = ev.artefacto_id
       left join instrumento_item ii on ii.id = ev.instrumento_item_id
       left join problema pr on pr.id = ii.problema_id
      where ev.persona_id = $1
      order by ev.ocurrio_en, x.id, ev.orden`,
    [personaId, al ?? null],
  );
  return r.rows.map(filaAObservacion);
}

/** Lo que quedó vigente de un ejercicio (hoja) o de un turno (audio), sin importar de quién sea. */
export async function vigenteDe(
  q: Q,
  ancla: { artefactoId: string; itemId?: string | null; tipo?: string | null; lecturaId?: string | null; orden?: number | null },
): Promise<Observacion[]> {
  const r = await q.query(
    `select ev.observacion_id, ev.tipo, ev.estado, ev.contenido, ev.corregida, ev.confianza, ev.ocurrio_en, ${COLS_OBS}
       from evidencia_vigente ev
       join observacion o on o.id = ev.observacion_id
       join artefacto x on x.id = ev.artefacto_id
       left join instrumento_item ii on ii.id = ev.instrumento_item_id
       left join problema pr on pr.id = ii.problema_id
      where ev.artefacto_id = $1
        and (($2::uuid is not null and ev.instrumento_item_id = $2 and ev.tipo = $3)
          or ($4::uuid is not null and ev.lectura_id = $4 and ev.orden = $5))`,
    [ancla.artefactoId, ancla.itemId ?? null, ancla.tipo ?? null, ancla.lecturaId ?? null, ancla.orden ?? null],
  );
  return r.rows.map(filaAObservacion);
}

const evaluacionPublicada = async (q: Q, personaId: string, dominio: string) =>
  (
    await q.query(
      `select id, formulacion, publicada_desde from evaluacion
        where persona_id = $1 and dominio = $2 and publicada_desde is not null and publicada_hasta is null`,
      [personaId, dominio],
    )
  ).rows[0] as { id: string; formulacion: string | null; publicada_desde: Date } | undefined;

/** Lo que el sistema cree de un alumno en un dominio y por qué: la evaluación publicada. */
export async function expediente(q: Q, personaId: string, dominio: string) {
  const a = await alumno(q, personaId);
  const ev = await evaluacionPublicada(q, personaId, dominio);
  if (!ev) return { alumno: a, formulacion: null, evaluadoEn: null, alDia: false, hipotesis: [] as Hipotesis[] };

  // Al día: toda la evidencia vigente de su dominio (hojas de ese dominio y turnos de clase) está en el
  // manifiesto en su versión actual (misma corrección de contenido).
  const alDia = (
    await q.query(
      `select not exists (
         select 1 from evidencia_vigente v join artefacto x on x.id = v.artefacto_id
           left join instrumento i on i.id = x.instrumento_id
          where v.persona_id = $1 and (i.dominio = $3 or x.clase = 'audio_clase')
            and not exists (select 1 from evaluacion_insumo ei where ei.evaluacion_id = $2
                              and ei.observacion_id = v.observacion_id
                              and ei.correccion_id is not distinct from v.correccion_id)) as al_dia`,
      [personaId, ev.id, dominio],
    )
  ).rows[0].al_dia as boolean;

  const est = await q.query(
    `select s.id, s.constructo_codigo as codigo, s.probabilidad, s.previa, c.categoria, c.nombre, c.familia
       from estimacion s join constructo c on c.codigo = s.constructo_codigo and c.revision = s.constructo_revision
      where s.evaluacion_id = $1 order by s.probabilidad desc, s.constructo_codigo`,
    [ev.id],
  );
  // La evidencia se muestra como la vio la evaluación: con la corrección que cita su manifiesto.
  const evi = await q.query(
    `select ee.estimacion_id, ee.sentido, ee.peso, o.id as observacion_id, o.tipo,
            coalesce(c.estado_corregido, o.estado) as estado, coalesce(c.contenido, o.contenido) as contenido,
            (ei.correccion_id is not null) as corregida, o.confianza, o.ocurrio_en, ${COLS_OBS}
       from estimacion_evidencia ee
       join evaluacion_insumo ei on ei.evaluacion_id = ee.evaluacion_id and ei.observacion_id = ee.observacion_id
       join observacion o on o.id = ee.observacion_id
       left join correccion c on c.id = ei.correccion_id
       join lectura l on l.id = o.lectura_id
       join artefacto x on x.id = l.artefacto_id
       left join instrumento_item ii on ii.id = o.instrumento_item_id
       left join problema pr on pr.id = ii.problema_id
      where ee.evaluacion_id = $1
      order by abs(ee.peso) desc nulls last, o.ocurrio_en`,
    [ev.id],
  );
  const jui = await q.query(
    `select distinct on (constructo_codigo) constructo_codigo, juicio, nota, registrado_en
       from juicio_docente where persona_id = $1 order by constructo_codigo, registrado_en desc`,
    [personaId],
  );
  const juicios = new Map(jui.rows.map((j) => [j.constructo_codigo as string, j]));
  const hipotesis: Hipotesis[] = est.rows.map((s) => {
    const j = juicios.get(s.codigo);
    return {
      constructo: { codigo: s.codigo, categoria: s.categoria, nombre: s.nombre, familia: s.familia },
      probabilidad: Number(s.probabilidad),
      previa: num(s.previa),
      evidencia: evi.rows
        .filter((e) => e.estimacion_id === s.id)
        .map((e) => ({ observacion: filaAObservacion(e), sentido: e.sentido, peso: num(e.peso) })),
      juicio: j ? { juicio: j.juicio, nota: j.nota, en: iso(j.registrado_en) } : null,
    };
  });
  return { alumno: a, formulacion: ev.formulacion, evaluadoEn: iso(ev.publicada_desde), alDia, hipotesis };
}

/** "¿Quién más?": errores de concepto que la evaluación publicada de cada alumno sostiene (p >= umbral). */
export async function hallazgos(q: Q, grupoId: string, dominio: string, umbral = 0.5) {
  await grupo(q, grupoId);
  const r = await q.query(
    `select c.codigo, c.categoria, c.nombre, c.familia, p.id as persona_id, p.nombre_pila, p.intereses, s.probabilidad
       from inscripcion i join persona p on p.id = i.persona_id
       join evaluacion e on e.persona_id = p.id and e.dominio = $2 and e.publicada_desde is not null and e.publicada_hasta is null
       join estimacion s on s.evaluacion_id = e.id
       join constructo c on c.codigo = s.constructo_codigo and c.revision = s.constructo_revision
      where i.grupo_id = $1 and i.hasta is null and c.familia = 'concepto_erroneo' and s.probabilidad >= $3
      order by c.codigo, s.probabilidad desc`,
    [grupoId, dominio, umbral],
  );
  type Hallazgo = { constructo: Hipotesis["constructo"]; alumnos: { alumno: Alumno; probabilidad: number }[] };
  const porConstructo = new Map<string, Hallazgo>();
  for (const f of r.rows) {
    const h: Hallazgo = porConstructo.get(f.codigo) ?? {
      constructo: { codigo: f.codigo, categoria: f.categoria, nombre: f.nombre, familia: f.familia },
      alumnos: [],
    };
    h.alumnos.push({ alumno: filaAAlumno(f), probabilidad: Number(f.probabilidad) });
    porConstructo.set(f.codigo, h);
  }
  return { hallazgos: [...porConstructo.values()].sort((a, b) => b.alumnos.length - a.alumnos.length) };
}

/** Hojas del grupo con y sin dueño, en la forma RevisionPapel extendida (vista v_revision_papel). */
export async function hojas(q: Q, grupoId: string) {
  await grupo(q, grupoId);
  const r = await q.query(
    `select v.* from v_revision_papel v join artefacto x on x.id = v.id where x.grupo_id = $1 order by v.fecha desc, v.id`,
    [grupoId],
  );
  return {
    hojas: r.rows.map((h) => ({
      artefactoId: h.id,
      fecha: iso(h.fecha),
      alumnoId: h.alumnoId ?? null,
      tema: h.tema,
      aciertos: Number(h.aciertos),
      total: Number(h.total),
      omitidos: Number(h.omitidos),
      ilegibles: Number(h.ilegibles),
      pendientes: Number(h.pendientes),
      errores: h.errores ?? [],
    })),
  };
}

/** Mi marca: el avance del alumno contra sí mismo, hoja por hoja. Sin códigos ni nombres de constructo. */
export async function marca(q: Q, personaId: string, dominio: string | null) {
  await alumno(q, personaId);
  const r = await q.query(
    `select v.fecha, v.aciertos, v.total, v.pendientes from v_revision_papel v
       join artefacto x on x.id = v.id join instrumento i on i.id = x.instrumento_id
      where v."alumnoId" = $1 and ($2::text is null or i.dominio = $2) order by v.fecha`,
    [personaId, dominio],
  );
  return {
    puntos: r.rows.map((p) => ({
      fecha: iso(p.fecha),
      aciertos: Number(p.aciertos),
      total: Number(p.total),
      pendientes: Number(p.pendientes),
    })),
    // Qué significa "ya no aparece" es decisión de producto pendiente con Jorge: vacío hasta entonces.
    erroresQueSeVan: [] as { categoria: string; estado: "en_entrenamiento" | "ya_no_aparece" | "nuevo" }[],
  };
}

async function problemasDe(q: Q, instrumentos: string[]) {
  if (!instrumentos.length) return new Map<string, Fila[]>();
  const r = await q.query(
    `select ii.instrumento_id, ii.id as item_id, ii.orden, pr.tipo, pr.contenido
       from instrumento_item ii join problema pr on pr.id = ii.problema_id
      where ii.instrumento_id = any($1::uuid[]) order by ii.orden`,
    [instrumentos],
  );
  const m = new Map<string, Fila[]>();
  for (const f of r.rows) m.set(f.instrumento_id, [...(m.get(f.instrumento_id) ?? []), f]);
  return m;
}

/** Lo que le toca hoy: aplicaciones suyas que aún no se devuelven. Nunca la respuesta. */
export async function hoy(q: Q, personaId: string): Promise<{ alumno: Alumno; pendientes: Tarea[] }> {
  const a = await alumno(q, personaId);
  const r = await q.query(
    `select ap.id, i.id as instrumento_id, i.clase, ap.proposito, i.titulo, ap.codigo, ap.lugar, ap.asignada_en
       from aplicacion ap join instrumento i on i.id = ap.instrumento_id
      where ap.persona_id = $1 and not exists (select 1 from entrega e where e.aplicacion_id = ap.id)
      order by ap.asignada_en desc`,
    [personaId],
  );
  const probs = await problemasDe(q, r.rows.map((t) => t.instrumento_id));
  return {
    alumno: a,
    pendientes: r.rows.map((t) => ({
      aplicacionId: t.id,
      clase: t.clase,
      proposito: t.proposito,
      titulo: t.titulo,
      codigo: t.codigo,
      lugar: t.lugar,
      problemas: (probs.get(t.instrumento_id) ?? []).map((p) => ({
        itemId: p.item_id as string,
        orden: Number(p.orden),
        enunciado: enunciado(p.tipo, p.contenido),
        pistas: pistas(p.contenido),
      })),
      asignadaEn: iso(t.asignada_en),
      devuelta: false,
    })),
  };
}

const SQL_DECISION = `select d.id, d.clase, d.contenido, d.razon, d.resolucion, d.creada_en, d.instrumento_id,
    p.id as persona_id, p.nombre_pila, p.intereses
  from decision d left join persona p on p.id = d.persona_id`;

async function armarDecisiones(q: Q, filas: Fila[]): Promise<Decision[]> {
  const ids = filas.map((d) => d.id as string);
  const probs = await problemasDe(q, filas.map((d) => d.instrumento_id as string).filter(Boolean));
  const pred = ids.length
    ? (
        await q.query(
          `select pr.decision_id, pr.instrumento_item_id, pr.respuesta, pr.probabilidad, c.codigo, c.categoria, c.nombre, c.familia
             from prediccion pr join constructo c on c.codigo = pr.constructo_codigo and c.revision = pr.constructo_revision
            where pr.decision_id = any($1::uuid[]) order by pr.probabilidad desc`,
          [ids],
        )
      ).rows
    : [];
  return filas.map((d) => ({
    id: d.id as string,
    clase: d.clase as Decision["clase"],
    alumno: d.persona_id ? filaAAlumno(d) : null,
    contenido: d.contenido,
    razon: d.razon,
    problemas: (probs.get(d.instrumento_id as string) ?? []).map((p) => ({
      itemId: p.item_id as string,
      orden: Number(p.orden),
      enunciado: enunciado(p.tipo, p.contenido),
    })),
    predicciones: pred
      .filter((p) => p.decision_id === d.id)
      .map((p) => ({
        itemId: p.instrumento_item_id,
        constructo: { codigo: p.codigo, categoria: p.categoria, nombre: p.nombre, familia: p.familia },
        respuesta: p.respuesta,
        probabilidad: Number(p.probabilidad),
      })),
    resolucion: (d.resolucion as Decision["resolucion"]) ?? null,
    creadaEn: iso(d.creada_en),
  }));
}

export async function decision(q: Q, id: string): Promise<Decision> {
  const r = await q.query(`${SQL_DECISION} where d.id = $1`, [id]);
  if (!r.rowCount) throw new ErrorRegistro("no_encontrado", "No existe esa decisión.");
  return (await armarDecisiones(q, r.rows))[0];
}

export async function decisiones(q: Q, grupoId: string, estado: string | null) {
  await grupo(q, grupoId);
  const filtro =
    estado === "propuesta" ? "and d.resolucion is null" : estado === "aceptada" || estado === "rechazada" ? "and d.resolucion = $2" : "";
  const params = filtro.includes("$2") ? [grupoId, estado] : [grupoId];
  // Solo decisiones de corridas de diseño ya cerradas: una abierta todavía puede recibir predicciones.
  const r = await q.query(
    `${SQL_DECISION} join ejecucion j on j.id = d.ejecucion_id and j.estado = 'terminada'
      where d.grupo_id = $1 ${filtro} order by d.creada_en desc`,
    params,
  );
  return { decisiones: await armarDecisiones(q, r.rows) };
}
