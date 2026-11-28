/** Pruebas del diseñador: separa hipótesis vivas, incluye a gen.correcto y es determinista. */
import "./resolver-pruebas.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";

const { disenar, candidatos, gananciaEsperada, idProblema } = await import("./index");
type E = Pick<import("./estimar").Estimacion, "constructo" | "probabilidad">;

const base = (vivas: Record<string, number>): E[] =>
  (
    [
      "frac.suma_num_den",
      "frac.denominador_mayor_es_mayor",
      "frac.compara_numeradores",
      "frac.partes_desiguales",
      "frac.invierte_num_den",
      "gen.descuido",
      "gen.correcto",
    ] as const
  ).map((c) => ({ constructo: c, probabilidad: vivas[c] ?? (c === "gen.correcto" ? 0.3 : 0.01) }));

test("con 'denominador mayor' y 'compara numeradores' vivas elige un problema que las separa", () => {
  const d = disenar(base({ "frac.denominador_mayor_es_mayor": 0.4, "frac.compara_numeradores": 0.4 }));
  assert.equal(d.razon.criterio, "ganancia_esperada");
  assert.deepEqual(d.razon.hipotesis, ["frac.denominador_mayor_es_mayor", "frac.compara_numeradores", "gen.correcto"]);
  const pred = Object.fromEntries(d.predicciones.map((p) => [p.constructo, p.respuesta]));
  assert.notEqual(pred["frac.denominador_mayor_es_mayor"], pred["frac.compara_numeradores"]);
  assert.ok("gen.correcto" in pred);
  assert.equal(d.predicciones.find((p) => p.constructo === "gen.correcto")?.probabilidad, 0.3);
  assert.equal(d.razon.candidatos.length, 10);
  for (let i = 1; i < d.razon.candidatos.length; i++) {
    assert.ok(d.razon.candidatos[i - 1].puntos >= d.razon.candidatos[i].puntos);
  }
  assert.equal(d.razon.candidatos[0].id, idProblema(d.problema));
  assert.equal(typeof d.enunciado, "string");
});

test("es determinista y respeta excluir", () => {
  const est = base({ "frac.denominador_mayor_es_mayor": 0.4, "frac.compara_numeradores": 0.4 });
  const a = disenar(est);
  assert.deepEqual(disenar(est), a);
  const b = disenar(est, { excluir: [idProblema(a.problema)] });
  assert.notEqual(idProblema(b.problema), idProblema(a.problema));
});

test("la ganancia es 0 si todas las hipótesis predicen lo mismo y positiva si difieren", () => {
  const mezcla = [
    { codigo: "frac.suma_num_den" as const, pi: 0.5 },
    { codigo: "gen.correcto" as const, pi: 0.5 },
  ];
  const comparar = candidatos().find((p) => p.tipo === "fraccion.comparar")!;
  const sumar = candidatos().find((p) => p.tipo === "fraccion.sumar")!;
  assert.ok(Math.abs(gananciaEsperada(comparar, mezcla)) < 1e-12);
  assert.ok(gananciaEsperada(sumar, mezcla) > 0.3);
});

test("sin hipótesis de concepto vivas elige práctica y lo dice", () => {
  const d = disenar(base({}));
  assert.equal(d.razon.criterio, "practica");
  assert.deepEqual(d.razon.hipotesis, ["gen.correcto"]);
  assert.deepEqual(
    d.predicciones.map((p) => p.constructo),
    ["gen.correcto"],
  );
});

test("el espacio de candidatos es determinista y sin repetidos", () => {
  const ids = candidatos().map(idProblema);
  assert.ok(ids.length >= 30);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(candidatos().map(idProblema), ids);
});
