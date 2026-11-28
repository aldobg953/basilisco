// Contraste WCAG 2.x y simulación de daltonismo para la dirección final de SInapsis.
// Uso: node contraste.mjs   (lee tokens.css de esta misma carpeta)
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const aqui = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(aqui, "tokens.css"), "utf8");

// ── Resolver tokens --color-* (hex o var()) ──
const raw = {};
for (const m of css.matchAll(/--color-([\w-]+):\s*([^;]+);/g)) raw[m[1]] = m[2].trim();
const c = (name) => {
  let v = raw[name];
  if (!v) throw new Error(`Token inexistente: ${name}`);
  const ref = v.match(/var\(--color-([\w-]+)\)/);
  return ref ? c(ref[1]) : v.toLowerCase();
};

// ── WCAG ──
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const lin = (u) => (u <= 0.04045 ? u / 12.92 : ((u + 0.055) / 1.055) ** 2.4);
const L = (h) => { const [r, g, b] = rgb(h).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// [texto, fondo, uso, mínimo]  4.5 = texto normal AA · 3 = texto grande (≥24px o ≥18.66px bold) / UI no textual
const pares = [
  ["texto", "fondo", "Texto principal sobre fondo hueso", 4.5],
  ["texto", "superficie", "Texto principal sobre tarjeta", 4.5],
  ["texto-2", "fondo", "Texto secundario sobre fondo", 4.5],
  ["texto-2", "superficie", "Texto secundario sobre tarjeta", 4.5],
  ["tinta", "fondo", "Titulares y links azul rey sobre fondo", 4.5],
  ["tinta", "superficie", "Azul rey sobre tarjeta", 4.5],
  ["on-primary", "primary", "Botón primario: hueso sobre azul rey", 4.5],
  ["on-primary", "primary-hover", "Botón primario en hover", 4.5],
  ["hueso-100", "primary", "Texto hueso en banda azul del hero", 4.5],
  ["rey-200", "primary", "Texto secundario en banda azul (rey-200)", 4.5],
  ["hueso-50", "noche", "Texto en tarjeta de misión (rey-900)", 4.5],
  ["lago-300", "noche", "Etiqueta verde en tarjeta de misión", 4.5],
  ["rey-200", "noche", "Texto secundario en tarjeta de misión", 4.5],
  ["on-accent", "accent", "Tinta sobre chip/botón verde lago", 4.5],
  ["accent-texto", "fondo", "Verde para texto sobre fondo", 4.5],
  ["accent-texto", "superficie", "Verde para texto sobre tarjeta", 4.5],
  ["progreso", "fondo", "Barra de progreso (lago-600) sobre fondo claro", 3],
  ["progreso", "superficie", "Barra de progreso sobre tarjeta", 3],
  ["accent", "noche", "Chispa / barra de progreso sobre azul noche", 3],
  ["q-domina-texto", "q-domina-bg", "Cuadrante ▲ Participa y domina", 4.5],
  ["q-callado", "q-callado-bg", "Cuadrante ◐ Callado pero bien en papel", 4.5],
  ["texto", "q-callado-bg", "Texto general en cuadrante ◐", 4.5],
  ["q-habla", "q-habla-bg", "Cuadrante ◇ Habla pero falla en papel", 4.5],
  ["q-rezago", "q-rezago-bg", "Cuadrante ■ Rezago oculto", 4.5],
  ["texto", "q-rezago-bg", "Texto general en cuadrante ■", 4.5],
  ["granito-600", "q-rezago-bg", "Texto secundario en cuadrante ■", 4.5],
  ["granito-600", "lago-100", "Texto secundario en cuadrante ◐", 4.5],
  ["rey-100", "q-domina-bg", "Texto secundario en cuadrante ▲", 4.5],
  ["primary", "fondo", "Borde de botón secundario / íconos", 3],
  ["hueso-300", "fondo", "Línea divisoria (decorativa, sin requisito)", 0],
];

let fallas = 0;
const out = [];
out.push("CONTRASTE WCAG 2.x · SInapsis \"La chispa en la cumbre\"");
out.push("─".repeat(92));
for (const [fg, bg, uso, min] of pares) {
  const r = ratio(c(fg), c(bg));
  const ok = r >= min;
  if (!ok) fallas++;
  const nivel = min === 0 ? "decorativo" : min === 3 ? (ok ? "AA UI/grande" : "FALLA") : r >= 7 ? "AAA" : ok ? "AA" : "FALLA";
  out.push(`${r.toFixed(2).padStart(6)}:1  ${nivel.padEnd(13)} ${c(fg)} / ${c(bg)}  ${uso}`);
}

// ── Daltonismo: matrices de Machado et al. (2009), severidad 1.0, en RGB lineal ──
const M = {
  protanopia: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deuteranopia: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  tritanopia: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};
const sim = (h, m) => {
  const v = rgb(h).map(lin);
  return m.map((row) => Math.min(1, Math.max(0, row[0] * v[0] + row[1] * v[1] + row[2] * v[2])));
};
const oklab = ([r, g, b]) => {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const dE = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const cuadrantes = [
  ["▲ domina", "q-domina-bg"],
  ["◐ callado", "q-callado-bg"],
  ["◇ habla", "q-habla-bg"],
  ["■ rezago", "q-rezago-bg"],
  ["acento ▲", "q-domina"],
  ["acento ◐", "q-callado"],
  ["acento ◇", "q-habla"],
  ["acento ■", "q-rezago"],
];
out.push("");
out.push("DALTONISMO · distancia mínima OKLab entre cuadrantes (Machado 2009). >0.10 = se distinguen bien; <0.05 = se confunden");
out.push("─".repeat(92));
const grupos = { "fondos de tarjeta": cuadrantes.slice(0, 4), "color de acento/glifo": cuadrantes.slice(4) };
for (const [nombre, lista] of Object.entries(grupos)) {
  for (const [tipo, m] of [["visión típica", null], ...Object.entries(M)]) {
    let min = Infinity, par = "";
    for (let i = 0; i < lista.length; i++)
      for (let j = i + 1; j < lista.length; j++) {
        const a = m ? sim(c(lista[i][1]), m) : rgb(c(lista[i][1])).map(lin);
        const b = m ? sim(c(lista[j][1]), m) : rgb(c(lista[j][1])).map(lin);
        const d = dE(oklab(a), oklab(b));
        if (d < min) { min = d; par = `${lista[i][0]} vs ${lista[j][0]}`; }
      }
    out.push(`${nombre.padEnd(22)} ${tipo.padEnd(14)} min ΔE ${min.toFixed(3)}  (${par})`);
  }
}
out.push("");
out.push(fallas ? `✗ ${fallas} par(es) no cumplen.` : "✓ Todos los pares cumplen su mínimo.");
console.log(out.join("\n"));
process.exitCode = fallas ? 1 : 0;
