/** Pruebas del catálogo: cada simulador sobre un problema de ejemplo y la regla de oportunidad. */
import "./resolver-pruebas.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";

const { CATALOGO, constructo, esOportunidad } = await import("./catalogo");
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

test("el catálogo tiene los 7 códigos exactos con familia y dominio", () => {
  assert.deepEqual(
    CATALOGO.map((c) => [c.codigo, c.familia, c.dominio, c.revision]),
    [
      ["frac.suma_num_den", "concepto_erroneo", "mat.fracciones", 1],
      ["frac.denominador_mayor_es_mayor", "concepto_erroneo", "mat.fracciones", 1],
      ["frac.compara_numeradores", "concepto_erroneo", "mat.fracciones", 1],
      ["frac.partes_desiguales", "concepto_erroneo", "mat.fracciones", 1],
      ["frac.invierte_num_den", "concepto_erroneo", "mat.fracciones", 1],
      ["gen.descuido", "descuido", "general", 1],
      ["gen.correcto", "dominio", "general", 1],
    ],
  );
});

test("suma numeradores y denominadores: 1/2 + 1/3 = 2/5", () => {
  const c = constructo("frac.suma_num_den");
  assert.equal(c.simular(sumar("1/2", "1/3")), "2/5");
  assert.equal(c.simular(sumar("1/4", "2/4")), "3/8");
  assert.equal(c.simular(comparar("1/2", "1/4")), "1/2"); // no le afecta: responde bien
});

test("denominador mayor es mayor: elige 1/4 sobre 1/2 y ordena por denominador", () => {
  const c = constructo("frac.denominador_mayor_es_mayor");
  assert.equal(c.simular(comparar("1/2", "1/4")), "1/4");
  assert.equal(c.simular(comparar("1/5", "3/5")), "3/5"); // mismo denominador: no le afecta
  assert.equal(c.simular(ordenar("1/3", "1/5", "1/2")), "1/2, 1/3, 1/5");
});

test("compara numeradores: iguales si coinciden, si no el numerador mayor", () => {
  const c = constructo("frac.compara_numeradores");
  assert.equal(c.simular(comparar("1/2", "1/4")), "iguales");
  assert.equal(c.simular(comparar("2/8", "1/2")), "2/8");
  assert.equal(c.simular(comparar("1/5", "3/5")), "3/5");
});

test("partes desiguales: nombra la fracción aunque las partes no sean iguales", () => {
  const c = constructo("frac.partes_desiguales");
  assert.equal(c.simular(representar(4, 1, false)), "1/4");
  assert.equal(c.simular(representar(4, 1, true)), "1/4");
});

test("invierte numerador y denominador al escribir y al representar", () => {
  const c = constructo("frac.invierte_num_den");
  assert.equal(c.simular(escribir(4, 3)), "4/3");
  assert.equal(c.simular(representar(4, 1, true)), "4/1");
  assert.equal(c.simular(representar(4, 1, false)), "no_son_partes_iguales");
});

test("descuido no predice respuesta y correcto responde bien", () => {
  assert.equal(constructo("gen.descuido").simular(sumar("1/4", "2/4")), null);
  assert.equal(constructo("gen.correcto").simular(sumar("1/4", "2/4")), "3/4");
});

test("esOportunidad: solo donde el simulador predice algo distinto de lo correcto", () => {
  assert.equal(esOportunidad("frac.suma_num_den", sumar("1/4", "2/4")), true);
  assert.equal(esOportunidad("frac.suma_num_den", comparar("1/2", "1/4")), false);
  assert.equal(esOportunidad("frac.denominador_mayor_es_mayor", comparar("1/5", "3/5")), false);
  assert.equal(esOportunidad("frac.partes_desiguales", representar(4, 1, true)), false);
  assert.equal(esOportunidad("gen.correcto", comparar("1/5", "3/5")), true);
});
