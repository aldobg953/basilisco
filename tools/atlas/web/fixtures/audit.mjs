// Renders every lens and every detail panel with the REAL snapshot (tools/atlas/data) and reports
// raw ids, English words, empty sections and very long texts. Run: python3 tools/atlas/atlas.py build && node fixtures/audit.mjs
import { readFileSync, readdirSync } from "node:fs";
import { createServer } from "vite";
import react from "@vitejs/plugin-react";

const dir = new URL("../../data/", import.meta.url);
const index = JSON.parse(readFileSync(new URL("index.json", dir), "utf8"));
const entry = index.snapshots.find((s) => s.id === index.latest) ?? index.snapshots.at(-1);
const snap = JSON.parse(readFileSync(new URL(`${entry.file}`, dir), "utf8"));
const vite = await createServer({ plugins: [react()], server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom", logLevel: "error" });
const { createElement: h } = await import("react");
const { renderToString } = await import("react-dom/server");
const load = (p) => vite.ssrLoadModule(p);
const { Home } = await load("/src/Home.tsx"), { PlanView } = await load("/src/PlanView.tsx"), { ProblemsView } = await load("/src/ProblemsView.tsx");
const { PagesView } = await load("/src/PagesView.tsx"), { ContractsView } = await load("/src/ContractsView.tsx"), { DbList } = await load("/src/DbList.tsx");
const { Panel } = await load("/src/Panel.tsx"), { NO_FILTER } = await load("/src/state.ts"), { diffSnapshots } = await load("/src/data.ts");
const noop = () => {};
const k = snap.knowledge;
const ids = new Set([...(k.plan?.items ?? []), ...(k.plan?.decisions ?? []), ...(k.problems ?? []), ...k.capabilities, ...k.rules, ...k.flows].map((x) => x.id).filter((i) => /[-.\d_]/.test(i)));
const EN = /\b(the|with|and|of|from|for|not|are|is|when|that|this|user|request|response|error)\b/i;
const findings = new Map();
const note = (where, msg) => { const key = `${where}: ${msg}`; findings.set(key, (findings.get(key) ?? 0) + 1); };

function audit(where, html) {
  if (/undefined|\[object|NaN/.test(html.replace(/<[^>]*>/g, " "))) note(where, "contains undefined/NaN/[object]");
  if (/<h3[^>]*>[^<]*(<[^>]+>[^<]*)*<\/h3>\s*<\/section>/.test(html)) note(where, "section with a title and no content");
  const visible = html.replace(/<code[^>]*>.*?<\/code>/gs, " ").replace(/<style.*?<\/style>/gs, "");
  const texts = visible.split(/<[^>]+>/).map((t) => t.replace(/&[a-z#0-9]+;/g, " ").trim()).filter(Boolean);
  for (const t of texts) {
    if (t.length > 350) note(where, `long text (${t.length}): "${t.slice(0, 70)}…"`);
    for (const id of ids) if (new RegExp(`(^|[^\\w-])${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^\\w-]|$)`).test(t)) note(where, `raw id "${id}" in "${t.slice(0, 60)}…"`);
    const m = EN.exec(t); if (m && t.split(/\s+/).length > 3 && !/^[A-Z][a-z]+$/.test(t)) note(where, `English word "${m[1]}" in "${t.slice(0, 70)}…"`);
  }
}
const panel = (sel, lens = "capabilities") => renderToString(h(Panel, { snap, index, lens, sel, step: 0, diff: null, compareId: null, onStep: noop, onSelect: noop, onPreviewRule: noop, onGo: noop, onClose: noop }));

audit("home", renderToString(h(Home, { snap, onGo: noop })));
audit("plan", renderToString(h(PlanView, { snap, panelWidth: 0, onSelect: noop })));
audit("problems", renderToString(h(ProblemsView, { snap, filter: NO_FILTER, panelWidth: 0, onFilter: noop, onSelect: noop })));
audit("pages", renderToString(h(PagesView, { snap, onOpenEndpoint: noop, onOpenPage: noop })));
for (const tab of ["keys", "contracts", "env"]) audit(`data:${tab}`, renderToString(h(ContractsView, { snap, tab, sel: null, onSelect: noop })));
audit("data:tables(phone)", renderToString(h(DbList, { snap, sel: null, onSelect: noop })));
audit("capabilities", panel(null));
audit("flows", panel(null, "flows"));
audit("evolution", panel(null, "evolution"));
for (const d of k.domains) audit(`domain ${d.id}`, panel({ type: "domain", id: d.id }));
for (const c of k.capabilities) audit(`capability ${c.id}`, panel({ type: "capability", id: c.id }));
for (const f of k.flows) audit(`flow ${f.id}`, panel({ type: "flow", id: f.id }, "flows"));
for (const r of k.rules) audit(`rule ${r.id}`, panel({ type: "rule", id: r.id }));
for (const i of k.plan?.items ?? []) audit(`plan ${i.id}`, panel({ type: "plan", id: i.id }, "plan"));
for (const i of k.plan?.decisions ?? []) audit(`decision ${i.id}`, panel({ type: "decision", id: i.id }, "plan"));
for (const i of k.problems ?? []) audit(`problem ${i.id}`, panel({ type: "problem", id: i.id }, "problems"));
for (const e of snap.structure.endpoints) audit(`endpoint ${e.method} ${e.path}`, panel({ type: "endpoint", id: `${e.method} ${e.path}` }, "system"));
for (const t of snap.database?.tables ?? []) audit(`table ${t.name}`, panel({ type: "table", id: t.name }, "system"));
for (const g of k.glossary ?? []) audit(`term ${g.term}`, panel({ type: "term", id: g.term }, "home"));
for (const p of k.permissions ?? []) audit(`permission ${p.id}`, panel({ type: "permission", id: p.id }, "home"));
if (index.snapshots.length > 1) audit("evolution diff", panel(null, "evolution").length ? renderToString(h(Panel, { snap, index, lens: "evolution", sel: null, step: 0, diff: diffSnapshots(snap, snap), compareId: null, onStep: noop, onSelect: noop, onPreviewRule: noop, onGo: noop, onClose: noop })) : "");

for (const [m, n] of findings) console.log(`${n > 1 ? `[x${n}] ` : ""}${m}`);
console.log(`\n${findings.size} distinct findings on snapshot ${entry.id}`);
await vite.close();
