// Siembra del grupo ficticio de 3.º B (y el de universidad, solo lista y consentimientos) pasando por el
// ciclo real del esquema: artefacto, lectura, observaciones, entrega, evaluación publicada.
// Uso: npm run db:sembrar  (entra con DATABASE_URL, el rol de la aplicación: si la siembra pasa, las reglas alcanzan).
// Datos ficticios. Las hojas del demo solo tenían "aciertos de total"; aquí cada hoja tiene 10 ejercicios
// concretos cuyas respuestas reproducen esos totales y los tipos de error de cada alumno (lib/demo.ts).
// Los artefactos no tienen foto ni audio real: su llave de almacén es opaca ("demo/sin-objeto/...").
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import pg from "pg";
import { ALUMNOS, GRUPO_UNI, MAESTRA, TEMA_ACTUAL } from "@/lib/grupo";
import { REVISIONES_DEMO, SESIONES_DEMO } from "@/lib/demo";
import { enunciado, esAcierto, resolver, type Problema } from "@/lib/motor";
import { abrirEjecucion, asegurarArquetipos, cerrarEjecucion, insertarLectura, promoverLectura } from "@/lib/registro/ciclo";
import { evaluarYPublicar } from "@/lib/registro/evaluar";
import { GRUPOS_DEMO, idDeterminista } from "@/lib/registro/ids";
import { disenarYProponer } from "@/lib/registro/disenar";

if (existsSync(".env.local")) {
  for (const l of readFileSync(".env.local", "utf8").split("\n")) {
    const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const rep = (partes: number, sombreadas: number, partesIguales: boolean): Problema => ({
  tipo: "fraccion.representar", version: 1, contenido: { partes, sombreadas, partesIguales } });
const esc = (partes: number, tomadas: number): Problema => ({ tipo: "fraccion.escribir", version: 1, contenido: { partes, tomadas } });
const cmp = (a: string, b: string): Problema => ({ tipo: "fraccion.comparar", version: 1, contenido: { a, b } });
const ord = (...fracciones: string[]): Problema => ({ tipo: "fraccion.ordenar", version: 1, contenido: { fracciones } });
const sum = (a: string, b: string): Problema => ({ tipo: "fraccion.sumar", version: 1, contenido: { a, b } });

const HOJAS = [
  {
    clave: "h1",
    fecha: "2026-11-20T12:00:00.000Z",
    titulo: "Fracciones · hoja 1: medios y cuartos",
    problemas: [rep(2, 1, true), rep(2, 1, false), esc(4, 1), cmp("1/2", "1/4"), rep(4, 1, false), esc(4, 3), cmp("1/3", "1/8"), rep(4, 3, true), cmp("2/4", "3/4"), esc(8, 3)],
  },
  {
    clave: "h2",
    fecha: "2026-11-27T12:00:00.000Z",
    titulo: "Fracciones · hoja 2: comparar y ordenar",
    problemas: [cmp("1/2", "1/4"), cmp("1/3", "1/6"), ord("1/3", "1/5", "1/2"), rep(3, 1, false), esc(4, 3), cmp("3/8", "3/4"), sum("1/4", "2/4"), cmp("2/4", "1/2"), rep(8, 3, true), esc(8, 5)],
  },
];

// Respuestas que difieren de la correcta, por alumno y hoja (número de ejercicio → respuesta escrita).
// OMITIDA / ILEGIBLE marcan falta de dato. Lo que no aparece está bien contestado.
const OMITIDA = "__omitida__";
const ILEGIBLE = "__ilegible__";
const FALLAS: Record<string, Record<string, Record<number, string>>> = {
  sofia: { h1: { 2: "1/2", 5: "1/4", 10: "3/6" }, h2: { 6: "3/8" } },
  mateo: {
    h1: { 2: "1/2", 3: "1/3", 4: "1/4", 5: "1/4", 6: "3/3", 7: "1/8", 10: OMITIDA },
    h2: { 1: "1/4", 2: "1/6", 3: "1/2, 1/3, 1/5", 4: "1/3", 6: "3/8", 8: "2/4" },
  },
  valentina: { h1: { 9: "2/4", 10: "3/5" }, h2: { 7: "4/4" } },
  diego: {
    h1: { 2: "1/2", 3: "1/3", 5: "1/4", 6: OMITIDA, 7: OMITIDA, 9: OMITIDA, 10: OMITIDA },
    h2: { 3: "1/3, 1/2, 1/5", 4: "1/3", 8: "1/2", 9: OMITIDA, 10: OMITIDA },
  },
  camila: {
    h1: { 1: "2/1", 3: "4/1", 5: OMITIDA, 6: "4/3", 7: OMITIDA, 8: "4/3", 9: ILEGIBLE, 10: "8/3" },
    h2: { 1: "1/4", 2: "1/6", 3: "1/2, 1/3, 1/5", 5: "4/3", 6: "3/8", 9: "8/3", 10: "8/5" },
  },
};

const correcta = async (p: Problema) => resolver(p); // la respuesta correcta la da el motor

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Falta DATABASE_URL (ver db/README.md).");
  const c = new pg.Client({ connectionString: url });
  await c.connect();
  const id = idDeterminista;
  try {
    const ya = await c.query(`select 1 from grupo where id = $1`, [GRUPOS_DEMO.primaria]);
    if (ya.rowCount) {
      console.log("La base ya está sembrada (existe el grupo de 3.º B). Para resembrar, usa una base nueva.");
      return;
    }
    await c.query("begin");

    // ---------------------------------------------------------------- organización
    const escuela = id("escuela:primaria");
    const g = GRUPOS_DEMO.primaria;
    const doc = id("docente:laura");
    await c.query(`insert into escuela(id, nombre, nivel) values ($1, $2, 'primaria')`, [escuela, 'Primaria "Ignacio Allende" (ficticia)']);
    await c.query(`insert into grupo(id, escuela_id, ciclo, grado, nombre) values ($1, $2, '2026-2027', '3', 'B')`, [g, escuela]);
    await c.query(`insert into docente(id, nombre) values ($1, $2)`, [doc, MAESTRA]);
    await c.query(`insert into grupo_docente values ($1, $2)`, [g, doc]);
    const persona: Record<string, string> = {};
    for (const a of ALUMNOS) {
      persona[a.id] = id(`persona:primaria:${a.id}`);
      await c.query(`insert into persona(id, nombre_pila, intereses) values ($1, $2, $3)`, [persona[a.id], a.nombre, a.intereses]);
      await c.query(`insert into inscripcion(persona_id, grupo_id, desde) values ($1, $2, '2026-08-25')`, [persona[a.id], g]);
      for (const alcance of ["trabajo_escrito", "audio_clase"]) {
        await c.query(
          `insert into consentimiento(persona_id, alcance, otorgado_en, version_aviso, comprobante, registrado_por)
           values ($1, $2, '2026-08-25', 'aviso-demo-v1', 'formato ficticio de la siembra', $3)`,
          [persona[a.id], alcance, doc],
        );
      }
    }

    // ---------------------------------------------------------------- catálogo
    await asegurarArquetipos(c, [
      ["problema", "fraccion.comparar"], ["problema", "fraccion.ordenar"], ["problema", "fraccion.sumar"],
      ["problema", "fraccion.representar"], ["problema", "fraccion.escribir"],
      ["observacion", "respuesta_escrita"], ["observacion", "turno_oral"], ["observacion", "respuesta_en_pantalla"],
      ["observacion", "causa_propia"], ["observacion", "confianza_previa"],
    ]);

    // ---------------------------------------------------------------- hojas: instrumento, aplicación, artefacto, lectura, entrega
    for (const h of HOJAS) {
      const ins = (await c.query(
        `insert into instrumento(grupo_id, clase, dominio, titulo) values ($1, 'hoja', 'mat.fracciones', $2) returning id`, [g, h.titulo])).rows[0].id;
      const items: string[] = [];
      for (const [i, p] of h.problemas.entries()) {
        const pr = (await c.query(
          `insert into problema(dominio, tipo, version, contenido, clave, origen) values ('mat.fracciones', $1, 1, $2, $3, 'catalogo') returning id`,
          [p.tipo, JSON.stringify({ ...p.contenido, texto: enunciado(p) }), JSON.stringify(await correcta(p))])).rows[0].id;
        items.push((await c.query(`insert into instrumento_item(instrumento_id, problema_id, orden) values ($1, $2, $3) returning id`, [ins, pr, i + 1])).rows[0].id);
      }
      for (const a of ALUMNOS) {
        const ap = (await c.query(
          `insert into aplicacion(instrumento_id, persona_id, proposito, condicion, lugar, modalidad, asignada_en)
           values ($1, $2, 'diagnostico', 'sin_si', 'aula', 'individual', clock_timestamp()) returning id`, [ins, persona[a.id]])).rows[0].id;
        const clave = `demo/sin-objeto/${id(`hoja:${h.clave}:${a.id}`)}`;
        const art = (await c.query(
          `insert into artefacto(grupo_id, clase, instrumento_id, almacen_clave, sha256, bytes, capturado_en, capturado_por, retener_hasta)
           values ($1, 'foto_hoja', $2, $3, $4, 0, $5, $6, '2027-07-31') returning id`,
          [g, ins, clave, createHash("sha256").update(clave).digest("hex"), h.fecha, doc])).rows[0].id;
        const fallas = FALLAS[a.id][h.clave] ?? {};
        const ejercicios = await Promise.all(h.problemas.map(async (p, i) => {
          const f = fallas[i + 1];
          const estado = f === OMITIDA ? "omitida" : f === ILEGIBLE ? "ilegible" : "leida";
          const respuesta = estado === "leida" ? (f ?? (await correcta(p))) : null;
          return { orden: i + 1, estado, respuesta };
        }));
        const ej = await abrirEjecucion(c, "lectura", { parametros: { fuente: "siembra" } });
        const { lecturaId } = await insertarLectura(c, {
          artefactoId: art, ejecucionId: ej, instrumentoId: ins,
          salida: { lector: "siembra", nombreEscrito: a.nombre, ejercicios },
          observaciones: ejercicios.map((e) => ({
            itemId: items[e.orden - 1], orden: e.orden, tipo: "respuesta_escrita", estado: e.estado as "leida",
            contenido: e.respuesta === null ? {} : { respuesta: e.respuesta }, confianza: e.estado === "leida" ? 0.9 : 0.4,
            ocurrioEn: h.fecha,
          })),
        });
        await cerrarEjecucion(c, ej);
        await promoverLectura(c, lecturaId);
        await c.query(`insert into entrega(artefacto_id, aplicacion_id, instrumento_id, origen) values ($1, $2, $3, 'lectura')`, [art, ap, ins]);
        // coherencia con lib/demo.ts: mismos aciertos de 10
        const aciertos = h.problemas.filter((p, i) => ejercicios[i].respuesta !== null && esAcierto(p, ejercicios[i].respuesta!)).length;
        const demo = REVISIONES_DEMO.find((r) => r.alumnoId === a.id && r.fecha === h.fecha);
        if (demo && demo.aciertos !== aciertos) throw new Error(`${a.id} ${h.clave}: ${aciertos} aciertos, el demo dice ${demo.aciertos}`);
      }
    }

    // ---------------------------------------------------------------- audio de clase: turnos con hablante solo si la maestra dijo el nombre
    for (const s of SESIONES_DEMO) {
      const clave = `demo/sin-objeto/${id(`audio:${s.id}`)}`;
      const art = (await c.query(
        `insert into artefacto(grupo_id, clase, almacen_clave, sha256, bytes, capturado_en, capturado_por, retener_hasta)
         values ($1, 'audio_clase', $2, $3, 0, $4, $5, '2027-07-31') returning id`,
        [g, clave, createHash("sha256").update(clave).digest("hex"), s.fecha, doc])).rows[0].id;
      const turnos = s.transcripcion.split("\n").map((l) => l.match(/^([^:]+):\s*(.*)$/)).filter(Boolean) as RegExpMatchArray[];
      const ej = await abrirEjecucion(c, "lectura", { parametros: { fuente: "siembra" } });
      const { lecturaId } = await insertarLectura(c, {
        artefactoId: art, ejecucionId: ej, instrumentoId: null,
        salida: { lector: "siembra", temas: s.temas, resumen: s.resumen, dudasGrupo: s.dudasGrupo, transcripcion: s.transcripcion },
        observaciones: turnos.map(([, quien, texto], i) => {
          const al = ALUMNOS.find((a) => a.nombre === quien.trim());
          const docente = /^maestr/i.test(quien.trim());
          return {
            orden: i + 1, tipo: "turno_oral", estado: "leida" as const, contenido: { texto },
            hablanteId: al ? persona[al.id] : null,
            hablanteRol: al ? ("alumno" as const) : docente ? ("docente" as const) : ("desconocido" as const),
            confianza: 0.8, ocurrioEn: new Date(new Date(s.fecha).getTime() + i * 60_000).toISOString(),
          };
        }),
      });
      await cerrarEjecucion(c, ej);
      await promoverLectura(c, lecturaId);
    }

    // ---------------------------------------------------------------- evaluación publicada de todo el grupo
    const personas = ALUMNOS.map((a) => ({ id: persona[a.id], nombrePila: a.nombre }));
    await evaluarYPublicar(c, personas, { referidaA: HOJAS[1].fecha });

    // ---------------------------------------------------------------- siguiente problema: uno por alumno, propuesto por el motor.
    // Mateo y Camila ya aceptados y aplicados (para que el cliente del alumno tenga algo en "hoy").
    for (const a of ALUMNOS) {
      const { decisionId } = await disenarYProponer(c, persona[a.id]);
      if (a.id === "mateo" || a.id === "camila") {
        await c.query(`update decision set resolucion = 'aceptada', resuelta_por = $2 where id = $1`, [decisionId, doc]);
        const d = (await c.query(`select instrumento_id from decision where id = $1`, [decisionId])).rows[0];
        await c.query(
          `insert into aplicacion(instrumento_id, persona_id, decision_id, proposito, condicion, lugar, modalidad, asignada_en, codigo)
           values ($1, $2, $3, 'diagnostico', 'sin_si', 'aula', 'individual', clock_timestamp(), $4)`,
          [d.instrumento_id, persona[a.id], decisionId, `SNP-DEMO-${a.id.toUpperCase()}`]);
      }
    }

    // ---------------------------------------------------------------- universidad: lista y consentimientos (sin hojas todavía)
    const escU = id("escuela:universidad");
    const gU = GRUPOS_DEMO.universidad;
    const docU = id("docente:ricardo");
    await c.query(`insert into escuela(id, nombre, nivel) values ($1, $2, 'universidad')`, [escU, GRUPO_UNI.institucion]);
    await c.query(`insert into grupo(id, escuela_id, ciclo, grado, nombre) values ($1, $2, '2026-2027', '1', $3)`, [gU, escU, GRUPO_UNI.grupo]);
    await c.query(`insert into docente(id, nombre) values ($1, $2)`, [docU, GRUPO_UNI.profesor]);
    await c.query(`insert into grupo_docente values ($1, $2)`, [gU, docU]);
    for (const a of GRUPO_UNI.alumnos) {
      const p = id(`persona:universidad:${a.id}`);
      await c.query(`insert into persona(id, nombre_pila, intereses) values ($1, $2, $3)`, [p, a.nombre, a.intereses]);
      await c.query(`insert into inscripcion(persona_id, grupo_id, desde) values ($1, $2, '2026-08-17')`, [p, gU]);
      await c.query(
        `insert into consentimiento(persona_id, alcance, otorgado_en, version_aviso, comprobante, registrado_por)
         values ($1, 'trabajo_escrito', '2026-08-17', 'aviso-demo-v1', 'formato ficticio de la siembra', $2)`, [p, docU]);
    }

    await c.query("commit");
    console.log(`Sembrado. Grupo 3.º B (${TEMA_ACTUAL}): ${g}`);
    for (const a of ALUMNOS) console.log(`  ${a.nombre.padEnd(10)} ${persona[a.id]}`);
    console.log(`Grupo universidad ${GRUPO_UNI.grupo}: ${gU}`);
  } catch (e) {
    await c.query("rollback").catch(() => {});
    throw e;
  } finally {
    await c.end();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
