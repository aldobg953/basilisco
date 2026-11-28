// Siembra del grupo ficticio de 3.º B (y el de universidad, solo lista y consentimientos) pasando por el
// ciclo real del esquema: artefacto, lectura, observaciones, entrega, evaluación publicada, decisiones.
// Uso: npm run db:sembrar. Entra con DATABASE_URL, el rol de la aplicación: si la siembra pasa, las reglas alcanzan.
// Datos ficticios y deterministas. Cuatro semanas de hojas (6, 13, 20 y 27 de noviembre) con ejercicios
// concretos; las del 20 y 27 reproducen los aciertos de lib/demo.ts (se comprueba al final).
// Las fechas de registro las pone la base (hoy); al pasado solo van capturado_en, ocurrio_en y referida_a.
// Los artefactos no tienen foto ni audio real: su llave de almacén es opaca ("demo/sin-objeto/...").
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import pg from "pg";
import { ALUMNOS, GRUPO_UNI, MAESTRA, TEMA_ACTUAL } from "@/lib/grupo";
import { ANALISIS_DEMO, REVISIONES_DEMO, SESIONES_DEMO } from "@/lib/demo";
import { CONCEPTOS, enunciado, esAcierto, resolver, type Problema } from "@/lib/motor";
import { abrirEjecucion, asegurarArquetipos, cerrarEjecucion, insertarLectura, promoverLectura, type ObservacionNueva } from "@/lib/registro/ciclo";
import { evaluarYPublicar, formulacionBase, type ResultadoAlumno } from "@/lib/registro/evaluar";
import { GRUPOS_DEMO, idDeterminista } from "@/lib/registro/ids";
import { disenarYProponer, proponerMision, proponerPlaneacion, type Mision } from "@/lib/registro/disenar";
import { aplicar, juzgar, resolver as resolverDecision } from "@/lib/registro/escrituras";
import { expediente, hoy, marca } from "@/lib/registro/lecturas";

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

type Hoja = { clave: string; fecha: string; titulo: string; problemas: Problema[] };
const HOJAS: Hoja[] = [
  {
    clave: "h-2", fecha: "2026-11-06T12:00:00.000Z", titulo: "Fracciones · hoja de inicio: medios",
    problemas: [rep(2, 1, true), rep(2, 1, false), esc(2, 1), cmp("1/2", "1/3"), esc(4, 1), rep(4, 2, true), cmp("1/4", "3/4"), rep(3, 1, false), esc(3, 2), cmp("1/2", "1/8")],
  },
  {
    clave: "h-1", fecha: "2026-11-13T12:00:00.000Z", titulo: "Fracciones · hoja de cuartos",
    problemas: [cmp("1/2", "1/4"), rep(4, 1, true), esc(4, 3), rep(4, 1, false), cmp("2/3", "1/3"), sum("1/4", "1/4"), cmp("1/3", "1/5"), esc(8, 1), ord("1/4", "1/2", "1/3"), rep(2, 1, false)],
  },
  {
    clave: "h1", fecha: "2026-11-20T12:00:00.000Z", titulo: "Fracciones · hoja 1: medios y cuartos",
    problemas: [rep(2, 1, true), rep(2, 1, false), esc(4, 1), cmp("1/2", "1/4"), rep(4, 1, false), esc(4, 3), cmp("1/3", "1/8"), rep(4, 3, true), cmp("2/4", "3/4"), esc(8, 3)],
  },
  {
    clave: "h2", fecha: "2026-11-27T12:00:00.000Z", titulo: "Fracciones · hoja 2: comparar y ordenar",
    problemas: [cmp("1/2", "1/4"), cmp("1/3", "1/6"), ord("1/3", "1/5", "1/2"), rep(3, 1, false), esc(4, 3), cmp("3/8", "3/4"), sum("1/4", "2/4"), cmp("2/4", "1/2"), rep(8, 3, true), esc(8, 5)],
  },
];

// Lo que el lector leyó cuando difiere de la respuesta correcta (número de ejercicio → respuesta escrita).
// OMITIDA / ILEGIBLE son falta de dato. Lo que no aparece está bien contestado.
// Trayectorias: Sofía sube estable (5, 6, 7, 9); Mateo plano con "denominador mayor" desde el inicio (3, 4, 3, 4);
// Valentina alta (9, 9, 8, 9); Diego sube al pasar a material concreto (2, 2, 3, 5); Camila baja con la
// inversión de numerador y denominador (5, 4, 2, 3).
const OMITIDA = "__omitida__";
const ILEGIBLE = "__ilegible__";
const FALLAS: Record<string, Record<string, Record<number, string>>> = {
  sofia: {
    "h-2": { 2: "1/2", 4: "1/3", 6: OMITIDA, 8: "1/3", 9: "2/2" },
    "h-1": { 4: "1/4", 6: "3/4", 9: "1/2, 1/3, 1/4", 10: "1/2" },
    h1: { 2: "1/2", 5: "1/4", 10: "3/6" },
    h2: { 6: "3/8" },
  },
  mateo: {
    "h-2": { 2: "1/2", 3: "1/3", 4: "1/3", 5: ILEGIBLE, 6: "2/2", 8: "1/3", 10: "1/8" },
    "h-1": { 1: "1/4", 4: "1/4", 6: "1/4", 7: "1/5", 9: "1/2, 1/3, 1/4", 10: "1/2" },
    h1: { 2: "1/2", 3: "1/3", 4: "1/4", 5: "1/4", 6: "3/3", 7: "1/8", 10: OMITIDA },
    h2: { 1: "1/4", 2: "1/6", 3: "1/2, 1/3, 1/5", 4: "1/3", 6: "3/8", 8: "2/4" },
  },
  valentina: {
    "h-2": { 6: "1/4" },
    // el 9 lo leyó mal el lector (confianza baja): la maestra lo corrige a lo que de verdad escribió
    "h-1": { 6: "3/4", 9: "1/4, 1/2, 1/3" },
    h1: { 9: "2/4", 10: "3/5" },
    h2: { 7: "4/4" },
  },
  diego: {
    "h-2": { 2: "1/2", 4: OMITIDA, 5: OMITIDA, 6: "2/2", 7: OMITIDA, 8: "1/3", 9: OMITIDA, 10: OMITIDA },
    "h-1": { 2: "1/1", 3: OMITIDA, 4: "1/4", 5: OMITIDA, 6: OMITIDA, 7: OMITIDA, 9: OMITIDA, 10: "1/2" },
    h1: { 2: "1/2", 3: "1/3", 5: "1/4", 6: OMITIDA, 7: OMITIDA, 9: OMITIDA, 10: OMITIDA },
    h2: { 3: "1/3, 1/2, 1/5", 4: "1/3", 8: "1/2", 9: OMITIDA, 10: OMITIDA },
  },
  camila: {
    "h-2": { 3: "2/1", 5: "4/1", 6: "4/2", 9: "3/2", 10: OMITIDA },
    "h-1": { 1: "1/4", 2: "4/1", 3: "4/3", 7: "1/5", 8: "8/1", 9: OMITIDA },
    h1: { 1: "2/1", 3: "4/1", 5: OMITIDA, 6: "4/3", 7: OMITIDA, 8: "4/3", 9: ILEGIBLE, 10: "8/3" },
    h2: { 1: "1/4", 2: "1/6", 3: "1/2, 1/3, 1/5", 5: "4/3", 6: "3/8", 9: "8/3", 10: "8/5" },
  },
};
const ACIERTOS_ESPERADOS: Record<string, number[]> = {
  sofia: [5, 6, 7, 9], mateo: [3, 4, 3, 4], valentina: [9, 9, 8, 9], diego: [2, 2, 3, 5], camila: [5, 4, 2, 3],
};

// Corrección de la maestra: lo que de verdad escribió Valentina en el ejercicio 9 de la hoja del 13.
const CORRECCION = { alumno: "valentina", hoja: "h-1", orden: 9, respuesta: "1/4, 1/3, 1/2" };
// Hoja mal atribuida: el lector leyó "Camila" en la hoja de Diego del 6; la maestra la reasigna a Diego.
const MAL_ATRIBUIDA = { hoja: "h-2", duena: "diego", leyoA: "camila" };

// En la última hoja, cada alumno escribe primero la causa de su error y cuán seguro estaba (metacognición).
const METACOGNICION: Record<string, { orden: number; causa: string; confianza: "seguro" | "mas_o_menos" | "no_se" }> = {
  sofia: { orden: 6, causa: "Yo creo que me equivoqué porque vi que el 8 es más grande que el 4.", confianza: "seguro" },
  mateo: { orden: 1, causa: "Yo creo que me equivoqué porque el 4 es más que el 2.", confianza: "seguro" },
  valentina: { orden: 7, causa: "Yo creo que me equivoqué porque no me fijé y conté de más.", confianza: "mas_o_menos" },
  diego: { orden: 4, causa: "No sé.", confianza: "no_se" },
  camila: { orden: 5, causa: "Yo creo que me equivoqué porque puse primero cuántos pedazos hay.", confianza: "mas_o_menos" },
};

// Análisis de cada alumno en la evaluación más reciente: escrito a mano, determinista. Dice qué domina, la
// hipótesis principal como hipótesis por confirmar y en qué evidencia se apoya. Nunca nombra a otro alumno.
// `principal` debe ser el error de concepto con mayor estimación del motor (se comprueba): si el texto y la
// estimación se contradicen, gana la estimación.
const ANALISIS: Record<string, { principal: string | null; texto: string }> = {
  sofia: {
    principal: "frac.partes_desiguales",
    texto:
      "Sofía subió de 5/10 a 9/10 en cuatro semanas; el 27 escribió, representó y ordenó todas las fracciones sin error. Hipótesis para confirmar con ella: al principio no exigía partes iguales (lo hizo en las hojas del 6, 13 y 20), pero el 27 resolvió bien la figura con partes desiguales. El 27 eligió 3/8 sobre 3/4 y escribió que el 8 es más grande que el 4: conviene preguntarle cómo compara cuando el numerador es igual.",
  },
  mateo: {
    principal: "frac.denominador_mayor_es_mayor",
    texto:
      "Mateo casi siempre reconoce la fracción en figuras con partes iguales, pero en papel se mantiene entre 3/10 y 4/10. Hipótesis para confirmar con él: cree que un denominador mayor es una fracción mayor; aparece en todas sus comparaciones de fracciones con distinto denominador desde el 6 de noviembre, en clase dijo \"un cuarto es más grande porque cuatro es más que dos\" y el 27 escribió la misma razón. También sombrea partes desiguales; conviene que compruebe con tiras de papel antes de responder.",
  },
  valentina: {
    principal: null,
    texto:
      "Valentina se mantiene entre 8/10 y 9/10 desde el 6 de noviembre: compara, ordena, escribe y representa fracciones sin un error que se repita. Sus fallas son aisladas y distintas cada semana, así que el motor no sostiene ninguna hipótesis de error de concepto. No tiene turnos con su nombre en las clases grabadas: darle la palabra puede mostrar lo que ya sabe.",
  },
  diego: {
    principal: "frac.partes_desiguales",
    texto:
      "Diego pasó de 2/10 a 5/10 en cuatro semanas y ya compara bien fracciones con igual numerador. Hipótesis para confirmar con él: todavía no comprueba que las partes sean iguales; en las cuatro hojas aceptó figuras con partes desiguales como fracciones. Deja muchos ejercicios en blanco, que cuentan como falta de dato, no como error.",
  },
  camila: {
    principal: "frac.invierte_num_den",
    texto:
      "Camila reconoce bien las figuras con partes desiguales y resuelve las sumas de igual denominador, pero en papel bajó de 5/10 a 3/10. Hipótesis para confirmar con ella: invierte numerador y denominador al escribir una fracción (escribió 4/1, 4/3 y 8/3 en lugar de 1/4, 3/4 y 3/8); desde el 13 también elige la fracción de denominador mayor al comparar. Conviene preguntarle primero cómo lee una fracción.",
  },
};

const MATERIALES: Record<string, string[]> = {
  sofia: ["dos tiras de papel del mismo largo", "colores", "pegamento"],
  mateo: ["hoja", "una tira de papel para medir", "colores"],
  valentina: ["una tira de papel", "lápiz"],
  diego: ["un plato como molde", "hoja", "colores", "8 frijoles"],
  camila: ["hoja", "colores"],
};

const correcta = (p: Problema) => resolver(p);
const finDelDia = (f: string) => `${f.slice(0, 10)}T23:59:59.000Z`;

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Falta DATABASE_URL (ver db/README.md).");
  const c = new pg.Client({ connectionString: url });
  await c.connect();
  const id = idDeterminista;
  const q = c as unknown as pg.PoolClient; // las funciones de lib/registro solo usan query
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
      ["problema", "fraccion.representar"], ["problema", "fraccion.escribir"], ["problema", "mision.actividad"],
      ["observacion", "respuesta_escrita"], ["observacion", "turno_oral"], ["observacion", "respuesta_en_pantalla"],
      ["observacion", "causa_propia"], ["observacion", "confianza_previa"],
    ]);

    // ---------------------------------------------------------------- hojas: instrumento, aplicación, artefacto, lectura, entrega
    const nuevaHoja = async (instrumento: string, fecha: string, clave: string) => {
      const llave = `demo/sin-objeto/${id(clave)}`;
      return (await c.query(
        `insert into artefacto(grupo_id, clase, instrumento_id, almacen_clave, sha256, bytes, capturado_en, capturado_por, retener_hasta)
         values ($1, 'foto_hoja', $2, $3, $4, 0, $5, $6, '2027-07-31') returning id`,
        [g, instrumento, llave, createHash("sha256").update(llave).digest("hex"), fecha, doc])).rows[0].id as string;
    };
    for (const h of HOJAS) {
      const ins = (await c.query(
        `insert into instrumento(grupo_id, clase, dominio, titulo) values ($1, 'hoja', 'mat.fracciones', $2) returning id`, [g, h.titulo])).rows[0].id;
      const items: string[] = [];
      for (const [i, p] of h.problemas.entries()) {
        const pr = (await c.query(
          `insert into problema(dominio, tipo, version, contenido, clave, origen) values ('mat.fracciones', $1, 1, $2, $3, 'catalogo') returning id`,
          [p.tipo, JSON.stringify({ ...p.contenido, texto: enunciado(p) }), JSON.stringify(correcta(p))])).rows[0].id;
        items.push((await c.query(`insert into instrumento_item(instrumento_id, problema_id, orden) values ($1, $2, $3) returning id`, [ins, pr, i + 1])).rows[0].id);
      }
      const aplic: Record<string, string> = {};
      for (const a of ALUMNOS) {
        aplic[a.id] = (await c.query(
          `insert into aplicacion(instrumento_id, persona_id, proposito, condicion, lugar, modalidad, asignada_en)
           values ($1, $2, 'diagnostico', 'sin_si', 'aula', 'individual', clock_timestamp()) returning id`, [ins, persona[a.id]])).rows[0].id;
      }
      for (const a of ALUMNOS) {
        const art = await nuevaHoja(ins, h.fecha, `hoja:${h.clave}:${a.id}`);
        const fallas = FALLAS[a.id][h.clave] ?? {};
        const ejercicios = h.problemas.map((p, i) => {
          const f = fallas[i + 1];
          const estado = f === OMITIDA ? ("omitida" as const) : f === ILEGIBLE ? ("ilegible" as const) : ("leida" as const);
          return { orden: i + 1, estado, respuesta: estado === "leida" ? (f ?? correcta(p)) : null };
        });
        const meta = h.clave === "h2" ? METACOGNICION[a.id] : undefined;
        const corregido = CORRECCION.alumno === a.id && CORRECCION.hoja === h.clave ? CORRECCION.orden : null;
        const observaciones: ObservacionNueva[] = ejercicios.map((e) => ({
          itemId: items[e.orden - 1], orden: e.orden, tipo: "respuesta_escrita", estado: e.estado,
          contenido: e.respuesta === null ? {} : { respuesta: e.respuesta },
          confianza: e.estado !== "leida" ? 0.4 : e.orden === corregido ? 0.45 : 0.9, ocurrioEn: h.fecha,
        }));
        if (meta) {
          observaciones.push(
            { itemId: items[meta.orden - 1], orden: 11, tipo: "causa_propia", estado: "leida", contenido: { texto: meta.causa }, confianza: 0.9, ocurrioEn: h.fecha },
            { itemId: items[meta.orden - 1], orden: 12, tipo: "confianza_previa", estado: "leida", contenido: { nivel: meta.confianza }, confianza: 0.9, ocurrioEn: h.fecha },
          );
        }
        const malAtribuida = MAL_ATRIBUIDA.hoja === h.clave && MAL_ATRIBUIDA.duena === a.id;
        const leyoNombre = malAtribuida ? ALUMNOS.find((x) => x.id === MAL_ATRIBUIDA.leyoA)!.nombre : a.nombre;
        const ej = await abrirEjecucion(c, "lectura", { parametros: { fuente: "siembra" } });
        const { lecturaId } = await insertarLectura(c, {
          artefactoId: art, ejecucionId: ej, instrumentoId: ins,
          salida: { lector: "siembra", nombreEscrito: leyoNombre, ejercicios }, observaciones,
        });
        await cerrarEjecucion(c, ej);
        await promoverLectura(c, lecturaId);
        if (malAtribuida) {
          // el lector propuso a otra alumna; la maestra dice de quién es y su entrega gana
          await c.query(`insert into entrega(artefacto_id, aplicacion_id, instrumento_id, origen) values ($1, $2, $3, 'lectura')`, [art, aplic[MAL_ATRIBUIDA.leyoA], ins]);
          await c.query(`insert into entrega(artefacto_id, aplicacion_id, instrumento_id, origen, docente_id) values ($1, $2, $3, 'docente', $4)`, [art, aplic[a.id], ins, doc]);
        } else {
          await c.query(`insert into entrega(artefacto_id, aplicacion_id, instrumento_id, origen) values ($1, $2, $3, 'lectura')`, [art, aplic[a.id], ins]);
        }
        if (corregido) {
          await c.query(
            `insert into correccion(artefacto_id, instrumento_item_id, tipo_observacion, accion, contenido, estado_corregido, docente_id)
             values ($1, $2, 'respuesta_escrita', 'contenido', $3, 'leida', $4)`,
            [art, items[corregido - 1], JSON.stringify({ respuesta: CORRECCION.respuesta }), doc]);
        }
      }
    }

    // ---------------------------------------------------------------- audio de clase: turnos con hablante solo si la maestra dijo el nombre
    for (const s of SESIONES_DEMO) {
      const llave = `demo/sin-objeto/${id(`audio:${s.id}`)}`;
      const art = (await c.query(
        `insert into artefacto(grupo_id, clase, almacen_clave, sha256, bytes, capturado_en, capturado_por, retener_hasta)
         values ($1, 'audio_clase', $2, $3, 0, $4, $5, '2027-07-31') returning id`,
        [g, llave, createHash("sha256").update(llave).digest("hex"), s.fecha, doc])).rows[0].id;
      const turnos = s.transcripcion.split("\n").map((l) => l.match(/^([^:]+):\s*(.*)$/)).filter(Boolean) as RegExpMatchArray[];
      const ej = await abrirEjecucion(c, "lectura", { parametros: { fuente: "siembra" } });
      const { lecturaId } = await insertarLectura(c, {
        artefactoId: art, ejecucionId: ej, instrumentoId: null,
        salida: { lector: "siembra", temas: s.temas, resumen: s.resumen, dudasGrupo: s.dudasGrupo, transcripcion: s.transcripcion },
        observaciones: turnos.map(([, quien, texto], i) => {
          const al = ALUMNOS.find((a) => a.nombre === quien.trim());
          const docente = /^maestr/i.test(quien.trim());
          return {
            orden: i + 1, tipo: "turno_oral", estado: "leida" as const, contenido: { texto, etiqueta: quien.trim() },
            hablanteId: al ? persona[al.id] : null,
            hablanteRol: al ? ("alumno" as const) : docente ? ("docente" as const) : ("desconocido" as const),
            confianza: 0.8, ocurrioEn: new Date(new Date(s.fecha).getTime() + i * 60_000).toISOString(),
          };
        }),
      });
      await cerrarEjecucion(c, ej);
      await promoverLectura(c, lecturaId);
    }

    // ---------------------------------------------------------------- una evaluación publicada por semana y por alumno
    // Cada manifiesto lleva la evidencia ocurrida hasta esa fecha. La más reciente lleva el análisis escrito.
    const personas = ALUMNOS.map((a) => ({ id: persona[a.id], nombrePila: a.nombre }));
    const clavePorPersona = Object.fromEntries(ALUMNOS.map((a) => [persona[a.id], a.id]));
    let finales: ResultadoAlumno[] = [];
    for (const [i, h] of HOJAS.entries()) {
      const ultima = i === HOJAS.length - 1;
      const r = await evaluarYPublicar(q, personas, {
        referidaA: h.fecha,
        hasta: finDelDia(h.fecha),
        formular: async (rs) => new Map(rs.map((x) => [x.personaId, ultima ? ANALISIS[clavePorPersona[x.personaId]].texto : formulacionBase(x)])),
      });
      if (ultima) finales = r.resultados;
    }
    // si el texto y la estimación se contradicen, gana la estimación: la siembra falla para reescribir el texto
    for (const r of finales) {
      const k = clavePorPersona[r.personaId];
      const top = r.estimaciones
        .filter((e) => (CONCEPTOS as readonly string[]).includes(e.constructo) && e.probabilidad >= 0.5)
        .sort((x, y) => y.probabilidad - x.probabilidad)[0];
      const principal = ANALISIS[k].principal;
      const ok = principal === null ? !top : top && r.estimaciones.find((e) => e.constructo === principal)!.probabilidad >= top.probabilidad - 1e-9;
      if (!ok) throw new Error(`${k}: el análisis escrito dice "${principal}", el motor estima primero "${top?.constructo ?? "ninguna"}" (${top?.probabilidad})`);
    }

    // ---------------------------------------------------------------- juicios de la maestra: los tres estados
    await juzgar(q, { alumnoId: persona.mateo, constructo: "frac.denominador_mayor_es_mayor", juicio: "confirma", nota: "Lo platiqué con él con las tiras: dice que el 4 gana porque es más grande." });
    await juzgar(q, { alumnoId: persona.camila, constructo: "frac.invierte_num_den", juicio: "no_se", nota: "Todavía no lo platico con ella." });
    await juzgar(q, { alumnoId: persona.mateo, constructo: "frac.compara_numeradores", juicio: "refuta", nota: "Con igual denominador sí compara bien; el 2/4 contra 1/2 fue otra cosa." });

    // ---------------------------------------------------------------- trabajos personalizados: siguiente problema y misión por alumno
    const trabajos: Record<string, { problema: string; mision: string }> = {};
    for (const a of ALUMNOS) {
      const reporte = ANALISIS_DEMO.reportes.find((r) => r.alumnoId === a.id)!;
      const m: Mision = {
        titulo: reporte.mision.titulo,
        instrucciones: reporte.mision.instrucciones,
        evidencia: reporte.mision.evidencia,
        minutos: 15,
        materiales: MATERIALES[a.id],
        lugar: "casa",
      };
      const { decisionId: problema } = await disenarYProponer(q, persona[a.id]);
      const { decisionId: mision } = await proponerMision(q, persona[a.id], m, {
        razon: { criterio: "intereses_e_hipotesis", hipotesis: ANALISIS[a.id].principal, intereses: a.intereses, fuente: "ANALISIS_DEMO de lib/demo.ts" },
      });
      trabajos[a.id] = { problema, mision };
    }
    // estados: Mateo, Camila y Sofía aceptadas y aplicadas; Valentina y Diego propuestas, esperando a la maestra
    const codigos: Record<string, string> = {};
    for (const k of ["mateo", "camila", "sofia"]) {
      for (const [tipo, d] of [["problema", trabajos[k].problema], ["mision", trabajos[k].mision]] as const) {
        await resolverDecision(q, d, "aceptada");
        const r = await aplicar(q, d, `SNP-${id(`codigo:${k}:${tipo}`).slice(0, 5).toUpperCase()}`);
        if (d === trabajos[k].problema) codigos[k] = r.codigo;
      }
    }
    // Sofía ya devolvió su siguiente problema: hoja registrada después de aceptar, leída y entregada por el código impreso.
    // Respondió lo que predecía "ya lo entiende": queda un caso completo de predicción contra respuesta.
    {
      const d = (await c.query(
        `select d.instrumento_id, ap.id as aplicacion_id, ii.id as item_id, pr.respuesta
           from decision d join aplicacion ap on ap.decision_id = d.id
           join instrumento_item ii on ii.instrumento_id = d.instrumento_id
           join prediccion pr on pr.decision_id = d.id and pr.instrumento_item_id = ii.id and pr.constructo_codigo = 'gen.correcto'
          where d.id = $1`, [trabajos.sofia.problema])).rows[0];
      const ahora = new Date().toISOString();
      const art = await nuevaHoja(d.instrumento_id, ahora, `hoja:devuelta:sofia`);
      const ej = await abrirEjecucion(c, "lectura", { parametros: { fuente: "siembra" } });
      const { lecturaId } = await insertarLectura(c, {
        artefactoId: art, ejecucionId: ej, instrumentoId: d.instrumento_id,
        salida: { lector: "siembra", codigoImpreso: codigos.sofia, ejercicios: [{ orden: 1, respuesta: d.respuesta }] },
        observaciones: [{ itemId: d.item_id, orden: 1, tipo: "respuesta_escrita", estado: "leida", contenido: { respuesta: d.respuesta }, confianza: 0.95, ocurrioEn: ahora }],
      });
      await cerrarEjecucion(c, ej);
      await promoverLectura(c, lecturaId);
      await c.query(`insert into entrega(artefacto_id, aplicacion_id, instrumento_id, origen) values ($1, $2, $3, 'codigo_hoja')`, [art, d.aplicacion_id, d.instrumento_id]);
    }
    // planeación de la semana para el grupo (propuesta)
    await proponerPlaneacion(q, g, ANALISIS_DEMO.planeacion, {
      criterio: "hallazgos_del_grupo", fuente: "ANALISIS_DEMO de lib/demo.ts", semana: "2026-11-30",
    });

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

    await comprobar(q, persona);
    await c.query("commit");
    console.log(`Sembrado y comprobado. Grupo 3.º B (${TEMA_ACTUAL}): ${g}`);
    for (const a of ALUMNOS) console.log(`  ${a.nombre.padEnd(10)} ${persona[a.id]}`);
    console.log(`Grupo universidad ${GRUPO_UNI.grupo}: ${gU}`);
  } catch (e) {
    await c.query("rollback").catch(() => {});
    throw e;
  } finally {
    await c.end();
  }
}

/** Comprobaciones de la siembra: si alguna falla, no se guarda nada. */
async function comprobar(q: pg.PoolClient, persona: Record<string, string>) {
  const falla = (m: string) => { throw new Error(`Comprobación de la siembra: ${m}`); };
  // aciertos por hoja: las cuatro trayectorias, y las del 20 y 27 iguales a lib/demo.ts
  const v = await q.query(
    `select v."alumnoId", v.fecha, v.aciertos, v.pendientes from v_revision_papel v join artefacto x on x.id = v.id
      where x.capturado_en < '2026-11-28' order by v.fecha`);
  for (const a of ALUMNOS) {
    const filas = v.rows.filter((r) => r.alumnoId === persona[a.id]);
    const obtenidos = filas.map((r) => Number(r.aciertos));
    if (JSON.stringify(obtenidos) !== JSON.stringify(ACIERTOS_ESPERADOS[a.id])) falla(`${a.id}: aciertos ${obtenidos}, esperados ${ACIERTOS_ESPERADOS[a.id]}`);
    if (filas.some((r) => Number(r.pendientes) > 0)) falla(`${a.id}: hay ejercicios pendientes en las hojas sembradas`);
    for (const r of filas) {
      const demo = REVISIONES_DEMO.find((d) => d.alumnoId === a.id && d.fecha === new Date(r.fecha).toISOString());
      if (demo && demo.aciertos !== Number(r.aciertos)) falla(`${a.id} ${demo.fecha}: ${r.aciertos} aciertos, el demo dice ${demo.aciertos}`);
    }
    if (filas.length !== HOJAS.length) falla(`${a.id}: ${filas.length} hojas con dueño, esperaba ${HOJAS.length}`);
  }
  for (const a of ALUMNOS) {
    const ex = await expediente(q, persona[a.id], "mat.fracciones");
    if (!ex.formulacion) falla(`${a.id} sin formulación`);
    if (!ex.hipotesis.some((h) => h.evidencia.some((e) => e.sentido === "apoya"))) falla(`${a.id}: ninguna hipótesis con evidencia a favor`);
    if (!ex.hipotesis.some((h) => h.evidencia.some((e) => e.sentido === "contradice"))) falla(`${a.id}: ninguna hipótesis con evidencia en contra`);
    const serie = await q.query(`select count(*)::int as n from evaluacion where persona_id = $1 and publicada_desde is not null`, [persona[a.id]]);
    if (serie.rows[0].n !== HOJAS.length) falla(`${a.id}: ${serie.rows[0].n} evaluaciones publicadas, esperaba ${HOJAS.length}`);
    const tr = await q.query(`select count(*)::int as n from decision where persona_id = $1`, [persona[a.id]]);
    if (tr.rows[0].n < 1) falla(`${a.id} sin trabajo personalizado`);
    // el cliente del alumno nunca recibe claves, hipótesis, probabilidades ni predicciones
    const deAlumno = JSON.stringify([await hoy(q, persona[a.id]), await marca(q, persona[a.id], null)]);
    for (const prohibido of ['"clave"', '"probabilidad"', '"predicciones"', '"hipotesis"', '"constructo"', "frac.", "gen.correcto", "gen.descuido"]) {
      if (deAlumno.includes(prohibido)) falla(`${a.id}: el cliente del alumno recibiría ${prohibido}`);
    }
  }
  for (const k of ["mateo", "camila"]) if (!(await hoy(q, persona[k])).pendientes.length) falla(`hoy de ${k} viene vacío`);
  const juicios = await q.query(`select array_agg(distinct juicio order by juicio) as j from juicio_docente`);
  if (JSON.stringify(juicios.rows[0].j) !== JSON.stringify(["confirma", "no_se", "refuta"])) falla(`juicios: ${juicios.rows[0].j}`);
  const casos = await q.query(
    `select (select count(*) from observacion where estado = 'ilegible')::int as ilegibles,
            (select count(*) from observacion where estado = 'omitida')::int as omitidas,
            (select count(*) from correccion where accion = 'contenido')::int as correcciones,
            (select count(*) from entrega where origen = 'docente')::int as reasignadas,
            (select count(*) from observacion where tipo = 'causa_propia')::int as causas,
            (select count(*) from observacion where tipo = 'confianza_previa')::int as confianzas,
            (select count(*) from entrega e join aplicacion a on a.id = e.aplicacion_id where a.decision_id is not null)::int as devueltas,
            (select count(*) from decision where clase = 'planeacion')::int as planeaciones`);
  const k = casos.rows[0];
  if (!(k.ilegibles && k.omitidas && k.correcciones && k.reasignadas && k.causas === 5 && k.confianzas === 5 && k.devueltas && k.planeaciones)) {
    falla(`variedad de evidencia incompleta: ${JSON.stringify(k)}`);
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
