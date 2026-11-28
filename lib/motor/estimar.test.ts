/** Pruebas de la estimación: identidad logit exacta, falta de dato, y un alumno con un error consistente. */
import "./resolver-pruebas.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";

const { estimar, logit, PREVIAS, PARAMETROS } = await import("./estimar");
type P = import("./problemas").Problema;
type O = import("./estimar").Observacion;

const comparar = (a: string, b: string): P => ({ tipo: "fraccion.comparar", version: 1, contenido: { a, b } });
const ordenar = (...fracciones: string[]): P => ({ tipo: "fraccion.ordenar", version: 1, contenido: { fracciones } });
const sumar = (a: string, b: string): P => ({ tipo: "fraccion.sumar", version: 1, contenido: { a, b } });

const por = (r: ReturnType<typeof estimar>, codigo: string) => {
  const e = r.estimaciones.find((x) => x.constructo === codigo);
  assert.ok(e, `falta ${codigo}`);
  return e;
};

const mixtas: O[] = [
  { id: "o1", problema: comparar("1/2", "1/4"), respuesta: "1/4", estado: "leida" },
  { id: "o2", problema: sumar("1/4", "2/4"), respuesta: "3/4", estado: "leida" },
  { id: "o3", problema: sumar("1/2", "1/3"), respuesta: "2/5", estado: "leida", peso: 0.5 },
  { id: "o4", problema: comparar("2/8", "1/2"), respuesta: "7/9", estado: "leida" },
  { id: "o5", problema: ordenar("1/3", "1/5", "1/2"), respuesta: "1/5, 1/3, 1/2", estado: "leida" },
];

test("devuelve los 7 constructos y una valoración por observación leída", () => {
  const r = estimar(mixtas);
  assert.equal(r.estimaciones.length, 7);
  assert.deepEqual(r.valoraciones, [
    { observacionId: "o1", acierto: false },
    { observacionId: "o2", acierto: true },
    { observacionId: "o3", acierto: false },
    { observacionId: "o4", acierto: false },
    { observacionId: "o5", acierto: true },
  ]);
});

test("identidad exacta: logit(probabilidad) = logit(previa) + suma de pesos", () => {
  const r = estimar(mixtas);
  for (const e of r.estimaciones) {
    const suma = e.evidencia.reduce((a, x) => a + x.peso, 0);
    assert.ok(Math.abs(logit(e.probabilidad) - (logit(e.previa) + suma)) < 1e-9, e.constructo);
    for (const x of e.evidencia) assert.equal(x.sentido, x.peso > 0 ? "apoya" : "contradice");
  }
  // Valor a mano: denominador mayor con una sola oportunidad (o1: dijo 1/4).
  const { s, g } = PARAMETROS;
  const e = por(r, "frac.denominador_mayor_es_mayor");
  const esperado = Math.log((1 - s + s * g) / (s * g)); // o5 ordenó bien: contradice con el mismo tamaño
  assert.deepEqual(
    e.evidencia.map((x) => [x.observacionId, x.sentido]),
    [
      ["o1", "apoya"],
      ["o5", "contradice"],
    ],
  );
  assert.ok(Math.abs(e.evidencia[0].peso - esperado) < 1e-12);
  assert.ok(Math.abs(e.evidencia[1].peso + esperado) < 1e-12);
  // El autorreporte (peso 0.5) entra a la mitad.
  const suma = por(r, "frac.suma_num_den");
  const o3 = suma.evidencia.find((x) => x.observacionId === "o3");
  assert.ok(o3 && Math.abs(o3.peso - 0.5 * esperado) < 1e-12);
  // o4 es un error que ningún concepto predice: apoya descuido con ln 3.
  const d = por(r, "gen.descuido").evidencia.find((x) => x.observacionId === "o4");
  assert.ok(d && Math.abs(d.peso - Math.log(3)) < 1e-12);
});

test("ilegible, omitida y respuestas que no se entienden no mueven nada", () => {
  const sinDato: O[] = [
    { id: "a", problema: comparar("1/2", "1/4"), respuesta: "1/4", estado: "ilegible" },
    { id: "b", problema: sumar("1/4", "2/4"), respuesta: null, estado: "omitida" },
    { id: "c", problema: sumar("1/4", "2/4"), respuesta: "garabato", estado: "leida" },
    { id: "d", problema: sumar("1/4", "2/4"), respuesta: null, estado: "leida" },
  ];
  const r = estimar(sinDato);
  assert.deepEqual(r.valoraciones, []);
  for (const e of r.estimaciones) {
    assert.equal(e.evidencia.length, 0);
    assert.ok(Math.abs(e.probabilidad - e.previa) < 1e-12);
    assert.equal(e.previa, PREVIAS[e.constructo]);
  }
});

test("las previas se pueden cambiar por constructo", () => {
  const r = estimar([], { "frac.suma_num_den": 0.4 });
  assert.equal(por(r, "frac.suma_num_den").probabilidad, 0.4);
  assert.throws(() => estimar([], { "gen.correcto": 1 }));
});

test("alumno que responde siempre como 'denominador mayor' sube esa hipótesis y baja gen.correcto", () => {
  const obs: O[] = [
    { id: "1", problema: comparar("1/2", "1/4"), respuesta: "1/4", estado: "leida" },
    { id: "2", problema: comparar("1/3", "1/5"), respuesta: "1/5", estado: "leida" },
    { id: "3", problema: ordenar("1/3", "1/5", "1/2"), respuesta: "1/2, 1/3, 1/5", estado: "leida" },
    { id: "4", problema: comparar("1/5", "3/5"), respuesta: "3/5", estado: "leida" },
  ];
  const r = estimar(obs);
  const dm = por(r, "frac.denominador_mayor_es_mayor");
  const gc = por(r, "gen.correcto");
  assert.ok(dm.probabilidad > 0.8, `denominador mayor = ${dm.probabilidad}`);
  assert.ok(gc.probabilidad < gc.previa, `gen.correcto = ${gc.probabilidad}`);
  // El problema donde el error no se nota (mismo denominador) no es evidencia del error.
  assert.ok(!dm.evidencia.some((x) => x.observacionId === "4"));
  // Comparar numeradores predice "iguales" en 1/2 vs 1/4: la respuesta 1/4 no la mueve.
  assert.ok(!por(r, "frac.compara_numeradores").evidencia.some((x) => x.observacionId === "1"));
});
