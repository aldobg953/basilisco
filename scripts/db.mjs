// Comandos de base de datos de Sinapsis, sin depender de psql: solo Node y `pg`.
//   node scripts/db.mjs esquema   carga db/esquema.sql en DATABASE_URL_DUENO y crea el rol con el que entra la aplicación
//   node scripts/db.mjs probar    crea una base desechable en el servidor de DATABASE_URL_DUENO, carga el esquema,
//                                 corre db/prueba.sql y la borra
// Lee .env.local si existe (mismas variables que la aplicación).
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import pg from "pg";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");

function cargarEnv() {
  const f = join(raiz, ".env.local");
  if (!existsSync(f)) return;
  for (const linea of readFileSync(f, "utf8").split("\n")) {
    const m = linea.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
cargarEnv();

const DUENO = process.env.DATABASE_URL_DUENO;
const APP = process.env.DATABASE_URL;

function exige(v, nombre) {
  if (!v) {
    console.error(`Falta ${nombre}. Copia .env.example a .env.local y llénala (ver db/README.md).`);
    process.exit(1);
  }
  return v;
}

// psql entiende metacomandos (\set ...); el servidor no. Se quitan antes de mandar el archivo.
const sinMetacomandos = (sql) => sql.split("\n").filter((l) => !/^\s*\\/.test(l)).join("\n");
const leerSql = (archivo) => sinMetacomandos(readFileSync(join(raiz, "db", archivo), "utf8"));

async function conectar(url) {
  const c = new pg.Client({ connectionString: url });
  c.on("notice", (n) => {
    if (n.severity === "WARNING") console.log(`  ${n.message}`);
  });
  await c.connect();
  return c;
}

const urlConBase = (url, base) => {
  const u = new URL(url);
  u.pathname = `/${base}`;
  return u.toString();
};

async function cargarEsquema(url) {
  const c = await conectar(url);
  try {
    const ya = await c.query("select to_regclass('public.observacion') is not null as hay");
    if (ya.rows[0].hay) {
      console.log("La base ya tiene el esquema; no se vuelve a cargar.");
      return;
    }
    await c.query(leerSql("esquema.sql"));
    console.log("Esquema cargado.");
  } finally {
    await c.end();
  }
}

// El rol de la aplicación: el usuario y la contraseña de DATABASE_URL, con inicio de sesión y miembro de
// sinapsis_app (que esquema.sql crea sin inicio de sesión). Nunca es el dueño de la base.
async function crearRolApp() {
  if (!APP) {
    console.log("Sin DATABASE_URL: no se crea el rol de la aplicación.");
    return;
  }
  const u = new URL(APP);
  const usuario = decodeURIComponent(u.username);
  const clave = decodeURIComponent(u.password);
  const dueno = decodeURIComponent(new URL(DUENO).username);
  if (!usuario || usuario === dueno) {
    console.error("DATABASE_URL debe usar un rol distinto del dueño (ver db/README.md).");
    process.exit(1);
  }
  const c = await conectar(DUENO);
  try {
    const existe = await c.query("select 1 from pg_roles where rolname = $1", [usuario]);
    const ident = c.escapeIdentifier(usuario);
    const lit = c.escapeLiteral(clave);
    if (!existe.rowCount) await c.query(`create role ${ident} login password ${lit}`);
    await c.query(`grant sinapsis_app to ${ident}`);
    const base = decodeURIComponent(new URL(APP).pathname.slice(1));
    await c.query(`grant connect on database ${c.escapeIdentifier(base)} to ${ident}`);
    console.log(`Rol de la aplicación listo: ${usuario} (miembro de sinapsis_app).`);
  } finally {
    await c.end();
  }
}

async function probar() {
  const base = `${process.env.PRUEBA_PREFIJO ?? "sinapsis_prueba"}_${process.pid}`;
  const admin = await conectar(exige(DUENO, "DATABASE_URL_DUENO"));
  await admin.query(`create database ${base}`);
  try {
    const url = urlConBase(DUENO, base);
    const c = await conectar(url);
    try {
      await c.query(leerSql("esquema.sql"));
      await c.query(leerSql("prueba.sql"));
    } finally {
      await c.end();
    }
    console.log("Prueba del esquema: bien.");
  } finally {
    await admin.query(`drop database if exists ${base} with (force)`);
    await admin.end();
  }
}

const cmd = process.argv[2];
try {
  if (cmd === "esquema") {
    await cargarEsquema(exige(DUENO, "DATABASE_URL_DUENO"));
    await crearRolApp();
  } else if (cmd === "probar") {
    await probar();
  } else {
    console.error("Uso: node scripts/db.mjs esquema | probar");
    process.exit(1);
  }
} catch (e) {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
}
