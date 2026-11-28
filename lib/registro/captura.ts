// La captura entra al registro: hojas fotografiadas, audio de clase y lo que el alumno responde en el celular.
// Leer y juzgar van separados: aquí solo entra lo que está escrito o se dijo (observaciones); el acierto
// es una valoración que hace después una evaluación. La primera lectura de un artefacto se promueve.
// Atribución: una hoja se atribuye solo a un alumno inscrito con consentimiento de trabajo escrito; un turno,
// solo si la transcripción trae su nombre (la maestra lo dijo). Si no, queda sin dueño o "desconocido".
import { createHash } from "node:crypto";
import type { PoolClient } from "pg";
import { validarProblema } from "@/lib/motor";
import { almacen, extensionDe } from "./almacen-objetos";
import { abrirEjecucion, asegurarArquetipos, cerrarEjecucion, docenteDeGrupo, insertarLectura, promoverLectura, type ObservacionNueva } from "./ciclo";
import { ErrorRegistro } from "./db";

const TIPOS_FRACCION = ["fraccion.comparar", "fraccion.ordenar", "fraccion.sumar", "fraccion.representar", "fraccion.escribir"] as const;
export const TIPO_LEIDO = "ejercicio.leido"; // ejercicio que el lector no pudo encasillar: solo su texto

const normal = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();

async function datosGrupo(c: PoolClient, grupoId: string) {
  const g = await c.query(`select g.id, g.ciclo, e.nivel from grupo g join escuela e on e.id = g.escuela_id where g.id = $1`, [grupoId]);
  if (!g.rowCount) throw new ErrorRegistro("no_encontrado", "No existe ese grupo en el registro.");
  const { ciclo, nivel } = g.rows[0];
  // Retención: hasta el fin del ciclo escolar (31 de julio del segundo año del ciclo).
  const fin = /^\d{4}-(\d{4})$/.exec(ciclo)?.[1] ?? String(new Date().getFullYear() + 1);
  return { docente: await docenteDeGrupo(c, grupoId), retenerHasta: `${fin}-07-31`, nivel: nivel as string };
}

async function inscritos(c: PoolClient, grupoId: string) {
  const r = await c.query(
    `select p.id, p.nombre_pila from inscripcion i join persona p on p.id = i.persona_id where i.grupo_id = $1 and i.hasta is null`,
    [grupoId],
  );
  return r.rows as { id: string; nombre_pila: string }[];
}

async function guardarBytes(f: File, carpeta: "hojas" | "audio") {
  const a = almacen();
  if (!a) throw new ErrorRegistro("sin_base", "No hay almacén de objetos configurado: la captura no se registró.");
  return a.guardar(new Uint8Array(await f.arrayBuffer()), { carpeta, extension: extensionDe(f.type, carpeta === "hojas" ? "jpg" : "webm") });
}

// ---------------------------------------------------------------- hojas
export type EjercicioLeido = {
  orden: number;
  enunciado: string;
  problema: Record<string, unknown> & { tipo: string };
  estado: "leida" | "ilegible" | "omitida";
  respuesta: string | null;
  pasos: string[];
  tachaduras: string[];
  confianza: number;
};
export type HojaLeida = { nombreEscrito: string | null; alumnoId: string; tema: string; ejercicios: EjercicioLeido[] };

/** Convierte lo que el lector vio en un problema del registro: tipado si es de fracciones, si no, solo su texto. */
function problemaDe(e: EjercicioLeido) {
  const { tipo, ...campos } = e.problema;
  const limpio = Object.fromEntries(Object.entries(campos).filter(([, v]) => v !== null && v !== undefined));
  if ((TIPOS_FRACCION as readonly string[]).includes(tipo)) {
    const p = validarProblema({ tipo, version: 1, contenido: limpio });
    if (p) return { tipo, contenido: { ...p.contenido, texto: e.enunciado } };
  }
  return { tipo: TIPO_LEIDO, contenido: { texto: e.enunciado } };
}

export async function registrarHoja(
  c: PoolClient,
  a: { grupoId: string; foto: File; hoja: HojaLeida; salida: unknown; modelo: string; promptVersion: string },
) {
  const g = await datosGrupo(c, a.grupoId);
  const objeto = await guardarBytes(a.foto, "hojas");
  await asegurarArquetipos(c, [...TIPOS_FRACCION.map((t) => ["problema", t] as ["problema", string]), ["problema", TIPO_LEIDO], ["observacion", "respuesta_escrita"]]);
  const dominio = g.nivel === "universidad" ? "mat.calculo" : "mat.fracciones";
  const ej = await abrirEjecucion(c, "lectura", { modelo: a.modelo, promptVersion: a.promptVersion });
  const ins = (await c.query(
    `insert into instrumento(grupo_id, clase, dominio, titulo, creado_por) values ($1, 'hoja', $2, $3, $4) returning id`,
    [a.grupoId, dominio, a.hoja.tema || "Hoja leída", ej])).rows[0].id as string;
  const ejercicios = [...a.hoja.ejercicios].sort((x, y) => x.orden - y.orden).map((e, i) => ({ ...e, orden: i + 1 }));
  const items: string[] = [];
  for (const e of ejercicios) {
    const p = problemaDe(e);
    const pr = (await c.query(
      `insert into problema(dominio, tipo, version, contenido, origen, creado_por) values ($1, $2, 1, $3, 'leido', $4) returning id`,
      [dominio, p.tipo, JSON.stringify(p.contenido), ej])).rows[0].id;
    items.push((await c.query(`insert into instrumento_item(instrumento_id, problema_id, orden) values ($1, $2, $3) returning id`, [ins, pr, e.orden])).rows[0].id);
  }
  const ahora = new Date().toISOString();
  const art = (await c.query(
    `insert into artefacto(grupo_id, clase, instrumento_id, almacen_clave, sha256, bytes, capturado_en, capturado_por, retener_hasta)
     values ($1, 'foto_hoja', $2, $3, $4, $5, $6, $7, $8) returning id`,
    [a.grupoId, ins, objeto.clave, objeto.sha256, objeto.bytes, ahora, g.docente, g.retenerHasta])).rows[0].id as string;
  const { lecturaId } = await insertarLectura(c, {
    artefactoId: art, ejecucionId: ej, instrumentoId: ins, salida: a.salida,
    observaciones: ejercicios.map((e, i) => ({
      itemId: items[i], orden: e.orden, tipo: "respuesta_escrita", estado: e.estado,
      contenido: e.estado === "leida" ? { respuesta: e.respuesta ?? "", pasos: e.pasos, tachaduras: e.tachaduras } : { tachaduras: e.tachaduras },
      confianza: Math.min(1, Math.max(0, e.confianza)), ocurrioEn: ahora,
    })),
  });
  await cerrarEjecucion(c, ej);
  await promoverLectura(c, lecturaId);

  // Atribución propuesta por el lector. Si no procede (no hay alumno o falta consentimiento), la hoja queda sin dueño.
  let aviso: string | null = null;
  const lista = await inscritos(c, a.grupoId);
  const quien = lista.find((p) => normal(p.nombre_pila) === normal(a.hoja.alumnoId) || (a.hoja.nombreEscrito && normal(p.nombre_pila) === normal(a.hoja.nombreEscrito)));
  if (quien) {
    await c.query("savepoint atribucion");
    try {
      const ap = (await c.query(
        `insert into aplicacion(instrumento_id, persona_id, proposito, condicion, lugar, modalidad, asignada_en)
         values ($1, $2, 'practica', 'sin_si', 'aula', 'individual', clock_timestamp()) returning id`, [ins, quien.id])).rows[0].id;
      await c.query(`insert into entrega(artefacto_id, aplicacion_id, instrumento_id, origen) values ($1, $2, $3, 'lectura')`, [art, ap, ins]);
      await c.query("release savepoint atribucion");
    } catch (e) {
      await c.query("rollback to savepoint atribucion");
      aviso = `La hoja quedó sin dueño: ${e instanceof Error ? e.message : String(e)}`;
    }
  } else {
    aviso = "La hoja quedó sin dueño: el nombre no corresponde a un alumno inscrito. La maestra puede decir de quién es.";
  }
  return { artefactoId: art, aviso };
}

// ---------------------------------------------------------------- audio de clase
export async function registrarClase(
  c: PoolClient,
  a: { grupoId: string; audio: File; transcripcion: string; salida: unknown; modelo: string; promptVersion: string },
) {
  const g = await datosGrupo(c, a.grupoId);
  await asegurarArquetipos(c, [["observacion", "turno_oral"]]);
  const ahora = new Date();
  // La base rechaza grabar la clase si un inscrito no tiene consentimiento de audio de clase: se intenta
  // antes de guardar los bytes, para no dejar un objeto huérfano.
  await c.query("savepoint prueba_consentimiento");
  await c.query(
    `insert into artefacto(grupo_id, clase, almacen_clave, sha256, bytes, capturado_en, capturado_por, retener_hasta)
     values ($1, 'audio_clase', 'prueba', 'prueba', 0, $2, $3, $4)`,
    [a.grupoId, ahora.toISOString(), g.docente, g.retenerHasta],
  );
  await c.query("rollback to savepoint prueba_consentimiento");
  const objeto = await guardarBytes(a.audio, "audio");
  const art = (await c.query(
    `insert into artefacto(grupo_id, clase, almacen_clave, sha256, bytes, capturado_en, capturado_por, retener_hasta)
     values ($1, 'audio_clase', $2, $3, $4, $5, $6, $7) returning id`,
    [a.grupoId, objeto.clave, objeto.sha256, objeto.bytes, ahora.toISOString(), g.docente, g.retenerHasta])).rows[0].id as string;
  const lista = await inscritos(c, a.grupoId);
  const turnos = a.transcripcion.split("\n").map((l) => /^([^:]{1,40}):\s*(.+)$/.exec(l.trim())).filter((m): m is RegExpExecArray => Boolean(m));
  const ej = await abrirEjecucion(c, "lectura", { modelo: a.modelo, promptVersion: a.promptVersion });
  const observaciones: ObservacionNueva[] = turnos.map(([, quien, texto], i) => {
    const al = lista.find((p) => normal(p.nombre_pila) === normal(quien));
    const docente = /^maestr[oa]|^profesor|^docente/i.test(quien.trim());
    return {
      orden: i + 1, tipo: "turno_oral", estado: "leida", contenido: { texto, etiqueta: quien.trim() },
      hablanteId: al?.id ?? null, hablanteRol: al ? "alumno" : docente ? "docente" : "desconocido",
      ocurrioEn: ahora.toISOString(),
    };
  });
  const { lecturaId } = await insertarLectura(c, { artefactoId: art, ejecucionId: ej, instrumentoId: null, salida: a.salida, observaciones });
  await cerrarEjecucion(c, ej);
  await promoverLectura(c, lecturaId);
  return { artefactoId: art };
}

// ---------------------------------------------------------------- respuestas del alumno en el celular
export async function registrarRespuestas(
  c: PoolClient,
  aplicacionId: string,
  respuestas: { itemId: string; tipo: string; contenido: unknown; pistasUsadas?: number }[],
) {
  const ap = await c.query(
    `select a.id, a.instrumento_id, a.persona_id, i.grupo_id from aplicacion a join instrumento i on i.id = a.instrumento_id where a.id = $1`,
    [aplicacionId],
  );
  if (!ap.rowCount) throw new ErrorRegistro("no_encontrado", "No existe esa aplicación.");
  const { instrumento_id, grupo_id } = ap.rows[0];
  const g = await datosGrupo(c, grupo_id);
  await asegurarArquetipos(c, respuestas.map((r) => ["observacion", r.tipo] as ["observacion", string]));
  const ahora = new Date().toISOString();
  const cuerpo = JSON.stringify(respuestas);
  // El texto del alumno vive completo en la salida de la lectura; no hay bytes que guardar aparte.
  const art = (await c.query(
    `insert into artefacto(grupo_id, clase, instrumento_id, almacen_clave, sha256, bytes, capturado_en, capturado_por, retener_hasta)
     values ($1, 'texto', $2, $3, $4, $5, $6, $7, $8) returning id`,
    [grupo_id, instrumento_id, `inline/${aplicacionId}/${Date.now()}`, createHash("sha256").update(cuerpo).digest("hex"),
     Buffer.byteLength(cuerpo), ahora, g.docente, g.retenerHasta])).rows[0].id as string;
  const ej = await abrirEjecucion(c, "lectura", { parametros: { fuente: "celular_del_alumno" } });
  const { lecturaId } = await insertarLectura(c, {
    artefactoId: art, ejecucionId: ej, instrumentoId: instrumento_id, salida: { respuestas },
    observaciones: respuestas.map((r, i) => ({
      itemId: r.itemId, orden: i + 1, tipo: r.tipo, estado: "leida",
      contenido: { ...(typeof r.contenido === "object" && r.contenido !== null ? r.contenido : { respuesta: r.contenido }), pistasUsadas: r.pistasUsadas ?? 0 },
      confianza: 1, ocurrioEn: ahora,
    })),
  });
  await cerrarEjecucion(c, ej);
  await promoverLectura(c, lecturaId);
  // De quién es: lo identifica la aplicación misma (como el código impreso en una hoja).
  await c.query(`insert into entrega(artefacto_id, aplicacion_id, instrumento_id, origen) values ($1, $2, $3, 'codigo_hoja')`, [art, aplicacionId, instrumento_id]);
  return { recibidas: respuestas.length };
}
