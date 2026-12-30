// WCAG contrast of every text color token against the backgrounds it can sit on. Fails below 4.5:1.
// Run: node fixtures/contrast.mjs
import { readFileSync } from "node:fs";
const read = (f) => readFileSync(new URL(`../src/${f}`, import.meta.url), "utf8");
const css = read("styles.css"), theme = read("theme.ts"), marks = read("marks.tsx");
const vars = Object.fromEntries([...css.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6});/g)].map((m) => [m[1], m[2]]));
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lum = (h) => { const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const mix = (c, bg, p) => "#" + rgb(c).map((v, i) => Math.round(v * p + rgb(bg)[i] * (1 - p)).toString(16).padStart(2, "0")).join("");
const WHITE = "#ffffff";
const bgs = { white: WHITE, "surface-2": vars["surface-2"], bg: vars.bg };
const tinted = { ok: vars["ok-bg"], warn: vars["warn-bg"], bad: vars["bad-bg"], brand: vars["brand-tint"] };

const texts = {};
for (const k of ["text", "text-2", "muted", "faint", "brand", "brand-600", "ok", "warn", "bad", "info"]) texts[`--${k}`] = vars[k];
for (const m of theme.matchAll(/(\w+): \{ label: "[^"]*"(?:, short: "[^"]*")?, color: "(#[0-9a-f]{6})"/g)) texts[`theme ${m[1]}`] = m[2];
for (const m of theme.matchAll(/export const (ADDED|REMOVED|CHANGED|OUT_COLOR|IN_COLOR|INK) = "(#[0-9a-f]{6})"/g)) texts[`theme ${m[1]}`] = m[2];
for (const m of marks.matchAll(/(\w+): \{ label: "[^"]*", color: "(#[0-9a-f]{6})"/g)) texts[`marks ${m[1]}`] = m[2];
// Domain inks: same formula as theme.ts domainInk (hue mixed with the ink color).
const factor = Number(/\* ([0-9.]+) \+ 0x1e \* /.exec(theme)?.[1] ?? 0.68);
const hues = [...theme.matchAll(/(?:^|\n)\s*"?([\w-]+)"?: "(#[0-9a-f]{6})",/g)].filter((m) => /KNOWN|^[a-z-]+$/.test(m[1])).map((m) => m[2]);
for (const h of [...new Set([...hues, ...[...theme.matchAll(/FALLBACK = \[([^\]]*)\]/g)].flatMap((m) => [...m[1].matchAll(/#[0-9a-f]{6}/g)].map((x) => x[0]))])]) {
  const ink = "#" + [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * factor + 0x1e * (1 - factor)).toString(16).padStart(2, "0")).join("");
  texts[`domain ink of ${h}`] = ink;
}
for (const m of css.matchAll(/[^-a-z]color: *(#[0-9a-fA-F]{6})\b/g)) if (m[1].toLowerCase() !== "#ffffff") texts[`styles.css color ${m[1]}`] = m[1].toLowerCase();
const rows = [];
for (const [name, c] of Object.entries(texts)) {
  const against = { ...bgs, "chip (11% tint)": mix(c, WHITE, 0.11) };
  for (const [k, v] of Object.entries(tinted)) if (name.includes(k) || (k === "brand" && /brand|implemented|next|decided/.test(name))) against[`${k} tint`] = v;
  for (const [bn, bc] of Object.entries(against)) rows.push({ name, c, bn, r: ratio(c, bc) });
}
// CSS lint: no text under 12 px, no outline removed without a visible focus style.
const lint = [];
for (const m of css.matchAll(/font(?:-size)?:[^;}]*?(\d+(?:\.\d+)?)px/g)) if (Number(m[1]) < 12) lint.push(`font ${m[0]}`);
for (const m of css.matchAll(/([^{}]+)\{[^}]*outline: *none[^}]*\}/g)) if (!css.includes(`${m[1].trim().split(",")[0]}:focus-visible`)) lint.push(`outline removed: ${m[1].trim().slice(0, 60)}`);
for (const l of lint) console.log(`LINT ${l}`);
const bad = rows.filter((x) => x.r < 4.5);
for (const x of rows.sort((a, b) => a.r - b.r).slice(0, 12)) console.log(`${x.r.toFixed(2)}  ${x.name} ${x.c} on ${x.bn}`);
console.log(`\n${rows.length} text/background pairs, ${bad.length} below 4.5:1`);
for (const x of bad) console.log(`FAIL ${x.r.toFixed(2)} ${x.name} ${x.c} on ${x.bn}`);
process.exit(bad.length || lint.length ? 1 : 0);
