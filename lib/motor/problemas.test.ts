/** Pruebas de problemas: respuesta correcta, normalización y acierto por tipo. */
import "./resolver-pruebas.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";

const { resolver, normalizarRespuesta, esAcierto, enunciado, idProblema, validarProblema } = await import("./problemas");
type P = import("./problemas").Problema;

const comparar = (a: string, b: string): P => ({ tipo: "fraccion.comparar", version: 1, contenido: { a, b } });
const ordenar = (...fracciones: string[]): P => ({ tipo: "fraccion.ordenar", version: 1, contenido: { fracciones } });
const sumar = (a: string, b: string): P => ({ tipo: "fraccion.sumar", version: 1, contenido: { a, b } });
const representar = (partes: number, sombreadas: number, partesIguales: boolean): P => ({
  tipo: "fraccion.representar",
  version: 1,
  contenido: { partes, sombreadas, partesIguales },
});
const escribir = (partes: number, tomadas: number): P => ({ tipo: "fraccion.escribir", version: 1, contenido: { partes, tomadas } });

test("resolver da la respuesta correcta de cada tipo", () => {
  assert.equal(resolver(comparar("1/2", "1/4")), "1/2");
  assert.equal(resolver(comparar("1/2", "2/4")), "iguales");
  assert.equal(resolver(ordenar("1/3", "1/5", "1/2")), "1/5, 1/3, 1/2");
  assert.equal(resolver(sumar("1/4", "2/4")), "3/4");
  assert.equal(resolver(sumar("1/2", "1/3")), "5/6");
  assert.equal(resolver(representar(4, 1, true)), "1/4");
  assert.equal(resolver(representar(4, 1, false)), "no_son_partes_iguales");
  assert.equal(resolver(escribir(4, 3)), "3/4");
});

test("normalizarRespuesta tolera espacios y palabras clave, y da null si no entiende", () => {
  assert.equal(normalizarRespuesta(comparar("1/2", "1/4"), " 1 / 2 "), "1/2");
  assert.equal(normalizarRespuesta(comparar("1/2", "1/4"), "Son iguales"), "iguales");
  assert.equal(normalizarRespuesta(comparar("1/2", "1/4"), "2/4"), "1/2");
  assert.equal(normalizarRespuesta(ordenar("1/3", "1/5", "1/2"), "1/5 , 1/3,1/2"), "1/5, 1/3, 1/2");
  assert.equal(normalizarRespuesta(ordenar("1/3", "1/5", "1/2"), "1/5 < 1/3 < 1/2"), "1/5, 1/3, 1/2");
  assert.equal(normalizarRespuesta(representar(4, 1, false), "No son partes iguales"), "no_son_partes_iguales");
  assert.equal(normalizarRespuesta(escribir(4, 3), "tres cuartos"), null);
  assert.equal(normalizarRespuesta(sumar("1/4", "2/4"), ""), null);
});

test("esAcierto compara sumas por valor y lo demás por texto", () => {
  assert.equal(esAcierto(sumar("1/4", "2/4"), "6/8"), true);
  assert.equal(esAcierto(sumar("1/4", "2/4"), "3/8"), false);
  assert.equal(esAcierto(escribir(4, 3), "6/8"), false);
  assert.equal(esAcierto(escribir(4, 3), "¿?"), null);
});

test("enunciado, id estable y validación", () => {
  assert.match(enunciado(sumar("1/4", "2/4")), /1\/4 \+ 2\/4/);
  const a = { tipo: "fraccion.sumar", version: 1, contenido: { a: "1/4", b: "2/4" } } as P;
  const b = { contenido: { b: "2/4", a: "1/4" }, version: 1, tipo: "fraccion.sumar" } as P;
  assert.equal(idProblema(a), idProblema(b));
  assert.ok(validarProblema(a));
  assert.equal(validarProblema({ tipo: "fraccion.sumar", version: 1, contenido: { a: "x", b: "1/2" } }), null);
});
