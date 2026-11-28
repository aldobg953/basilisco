// Prueba de la captura sin llaves de modelo: registra una hoja, una hoja sin dueño y una clase con una salida
// de modelo simulada, contra una base YA SEMBRADA (agrega filas). Uso: npx tsx scripts/probar-captura.mts
import pg from "pg";
import { registrarHoja, registrarClase } from "@/lib/registro/captura";
import { GRUPOS_DEMO } from "@/lib/registro/ids";
import { evidencia } from "@/lib/registro/lecturas";
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const tx = async <T,>(fn: (c: pg.PoolClient) => Promise<T>) => { const c = await pool.connect(); try { await c.query("begin"); const r = await fn(c); await c.query("commit"); return r; } catch (e) { await c.query("rollback"); throw e; } finally { c.release(); } };
const foto = new File([new Uint8Array([0xff, 0xd8, 1, 2, 3])], "h.jpg", { type: "image/jpeg" });
const hoja = { nombreEscrito: "Diego", alumnoId: "diego", tema: "Fracciones", ejercicios: [
  { orden: 1, enunciado: "¿Cuál es más grande: 1/2 o 1/4?", problema: { tipo: "fraccion.comparar", a: "1/2", b: "1/4", fracciones: null, partes: null, sombreadas: null, partesIguales: null, tomadas: null }, estado: "leida" as const, respuesta: "1/2", pasos: ["dibujé dos pizzas"], tachaduras: ["1/4"], confianza: 0.92 },
  { orden: 2, enunciado: "Explica qué es un medio", problema: { tipo: "otro", a: null, b: null, fracciones: null, partes: null, sombreadas: null, partesIguales: null, tomadas: null }, estado: "omitida" as const, respuesta: null, pasos: [], tachaduras: [], confianza: 0.5 } ] };
const r1 = await tx((c) => registrarHoja(c, { grupoId: GRUPOS_DEMO.primaria, foto, hoja, salida: { prueba: true, hoja }, modelo: "modelo-de-prueba", promptVersion: "revision@2" }));
console.log("hoja", r1);
const r2 = await tx((c) => registrarHoja(c, { grupoId: GRUPOS_DEMO.primaria, foto, hoja: { ...hoja, nombreEscrito: "Pedro", alumnoId: "desconocido" }, salida: {}, modelo: "m", promptVersion: "p" }));
console.log("hoja sin dueño", r2);
const audio = new File([new Uint8Array([1, 2, 3])], "c.webm", { type: "audio/webm" });
const r3 = await tx((c) => registrarClase(c, { grupoId: GRUPOS_DEMO.primaria, audio, transcripcion: "Maestra: Camila, ¿cuánto es la mitad de 8?\nCamila: Cuatro.\nAlumno sin identificar: ¡Yo sabía!", salida: {}, modelo: "m", promptVersion: "clase@1" }));
console.log("clase", r3);
try { await tx((c) => registrarClase(c, { grupoId: GRUPOS_DEMO.universidad, audio, transcripcion: "Maestro: hola", salida: {}, modelo: "m", promptVersion: "p" })); } catch (e) { console.log("clase universidad rechazada:", (e as Error).message); }
const c = await pool.connect();
const ev = await evidencia(c, "3e9ad46c-eff0-5371-b627-885d56a0036f");
console.log("evidencia de Diego de la hoja nueva:", JSON.stringify(ev.filter((o) => o.fuente.artefactoId === r1.artefactoId).map((o) => [o.estado, o.contenido, o.ejercicio?.enunciado])));
const t = await c.query(`select o.orden, o.hablante_rol, p.nombre_pila from observacion o join lectura l on l.id=o.lectura_id left join persona p on p.id=o.hablante_id where l.artefacto_id=$1 order by 1`, [r3.artefactoId]);
console.log("turnos", t.rows);
c.release(); await pool.end();
