// Conexión al registro (solo servidor). La aplicación entra con DATABASE_URL, un rol miembro de
// sinapsis_app que puede leer e insertar pero no borrar ni reescribir historia. Nunca como dueño.
// Toda regla que la base rechaza se traduce aquí a un error del contrato con su código.
import pg from "pg";
import type { CodigoError } from "./contrato";

declare global {
  var __sinapsisPool: pg.Pool | undefined;
}

export const hayBase = () => Boolean(process.env.DATABASE_URL);

export function pool(): pg.Pool {
  if (!process.env.DATABASE_URL) throw new ErrorRegistro("sin_base", "El registro no está conectado: falta DATABASE_URL.");
  globalThis.__sinapsisPool ??= new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
  return globalThis.__sinapsisPool;
}

export type Q = Pick<pg.PoolClient, "query">;

/** Corre `fn` en una transacción; si algo falla, nada queda escrito. */
export async function transaccion<T>(fn: (c: pg.PoolClient) => Promise<T>): Promise<T> {
  const c = await pool().connect();
  try {
    await c.query("begin");
    const r = await fn(c);
    await c.query("commit");
    return r;
  } catch (e) {
    await c.query("rollback").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}

export const ESTADO_HTTP: Record<CodigoError, number> = {
  sin_consentimiento: 403,
  no_encontrado: 404,
  no_permitido: 409,
  invalido: 400,
  interno: 500,
  sin_base: 503,
};

export class ErrorRegistro extends Error {
  constructor(
    public readonly codigo: CodigoError,
    mensaje: string,
  ) {
    super(mensaje);
  }
}

// Mensajes de las reglas del esquema que significan "esa operación no procede en este estado".
const REGLAS_DE_ESTADO = [
  "ya está cerrada",
  "ya fue fijada",
  "no ha sido aceptada",
  "aún no está cerrada",
  "no tiene predicción completa",
  "no se aplica",
  "no admite",
  "no cubre",
  "ya fue oficial",
  "no terminó bien",
  "solo se retira",
  "antes de aceptarse",
  "no está cerrada",
  "no se atribuye",
  "no es de la persona evaluada",
  "cita",
  "solo crece",
  "no se borra",
];

/** Traduce un error de Postgres (o propio) al error del contrato. */
export function traducir(e: unknown): ErrorRegistro {
  if (e instanceof ErrorRegistro) return e;
  const err = e as { code?: string; message?: string };
  const m = err?.message ?? String(e);
  if (/consentimiento/i.test(m)) return new ErrorRegistro("sin_consentimiento", m);
  switch (err?.code) {
    case "22P02": // texto que no es uuid, json inválido
    case "23514": // check
    case "23502": // not null
      return new ErrorRegistro("invalido", m);
    case "23503":
      return new ErrorRegistro("invalido", `Hace referencia a algo que no existe o no corresponde: ${m}`);
    case "23505":
      return new ErrorRegistro("no_permitido", `Ya existe: ${m}`);
    case "42501":
      return new ErrorRegistro("no_permitido", m);
    case "P0001":
      if (REGLAS_DE_ESTADO.some((r) => m.includes(r))) return new ErrorRegistro("no_permitido", m);
      return new ErrorRegistro("invalido", m);
  }
  return new ErrorRegistro("interno", m);
}
