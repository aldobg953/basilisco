// Renders every view to a string with the fictional fixture (and with an emptied copy) to catch crashes
// and empty screens without a browser. Run: npm run fixture && node fixtures/smoke.mjs
import { readFileSync } from "node:fs";
import { createServer } from "vite";
import react from "@vitejs/plugin-react";

const vite = await createServer({ plugins: [react()], server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom", logLevel: "error" });
const { createElement: h } = await import("react");
const { renderToString } = await import("react-dom/server");
const load = (p) => vite.ssrLoadModule(p);
const snap = JSON.parse(readFileSync(new URL("./out/data/fixture.json", import.meta.url), "utf8"));
const empty = structuredClone(snap);
empty.knowledge.plan = undefined; empty.knowledge.problems = undefined; empty.structure.pages = []; empty.structure.storage = []; empty.structure.schemas = []; empty.structure.env = [];

const { Home } = await load("/src/Home.tsx");
const { PlanView } = await load("/src/PlanView.tsx");
const { ProblemsView } = await load("/src/ProblemsView.tsx");
const { PagesView } = await load("/src/PagesView.tsx");
const { ContractsView } = await load("/src/ContractsView.tsx");
const { PlanDetail, DecisionDetail, ProblemDetail } = await load("/src/PlanPanel.tsx");
const { NO_FILTER } = await load("/src/state.ts");
const { DbList } = await load("/src/DbList.tsx");
const { Panel } = await load("/src/Panel.tsx");
const { diffSnapshots } = await load("/src/data.ts");
const index = JSON.parse(readFileSync(new URL("./out/data/index.json", import.meta.url), "utf8"));
const noop = () => {};
let failed = 0;
const check = (name, html, ...must) => {
  const missing = must.filter((m) => !html.includes(m));
  if (!html.length || missing.length) { failed++; console.log(`FAIL ${name}: missing ${JSON.stringify(missing)}`); } else console.log(`ok   ${name} (${html.length} chars)`);
};
const p0 = snap.knowledge.plan.items[0].id, d0 = snap.knowledge.plan.decisions[0].id, q0 = snap.knowledge.problems[0].id;

check("home", renderToString(h(Home, { snap, onGo: noop })), "Qué tenemos", "Qué sigue", "Qué está roto");
check("home (empty)", renderToString(h(Home, { snap: empty, onGo: noop })), "Todavía no hay plan declarado", "Todavía no hay problemas registrados");
check("plan", renderToString(h(PlanView, { snap, panelWidth: 0, onSelect: noop })), "Siguiente", "Decisiones abiertas", "Recomendada");
check("plan (empty)", renderToString(h(PlanView, { snap: empty, panelWidth: 0, onSelect: noop })), "Todavía no hay trabajo planeado");
check("problems", renderToString(h(ProblemsView, { snap, filter: NO_FILTER, panelWidth: 0, onFilter: noop, onSelect: noop })), "Gravedad", "Comprobado");
check("problems (filtered to nothing)", renderToString(h(ProblemsView, { snap, filter: { ...NO_FILTER, sev: ["critical"], st: ["discarded"] }, panelWidth: 0, onFilter: noop, onSelect: noop })), "Ningún problema coincide");
check("problems (empty)", renderToString(h(ProblemsView, { snap: empty, filter: NO_FILTER, panelWidth: 0, onFilter: noop, onSelect: noop })), "Todavía no hay problemas registrados");
check("pages", renderToString(h(PagesView, { snap, onOpenEndpoint: noop, onOpenPage: noop })), "Pantallas");
check("pages (empty)", renderToString(h(PagesView, { snap: empty, onOpenEndpoint: noop, onOpenPage: noop })), "no encontró pantallas");
for (const tab of ["keys", "contracts", "env"]) check(`contracts:${tab}`, renderToString(h(ContractsView, { snap, tab, sel: null, onSelect: noop })), "<code>");
for (const tab of ["keys", "contracts", "env"]) check(`contracts:${tab} (empty)`, renderToString(h(ContractsView, { snap: empty, tab, sel: null, onSelect: noop })), "no ");
const props = { snap, onSelect: noop, onGo: noop };
check("plan detail", renderToString(h(PlanDetail, { ...props, id: p0 })), "Fuentes");
check("decision detail", renderToString(h(DecisionDetail, { ...props, id: d0 })), "Opciones");
check("problem detail", renderToString(h(ProblemDetail, { ...props, id: q0 })), "Evidencia", "Dónde ocurre");
check("problem detail (unknown)", renderToString(h(ProblemDetail, { ...props, id: "nope" })), "No se encontró");

check("db list (phone)", renderToString(h(DbList, { snap, sel: null, onSelect: noop })), "Tablas por zona", "Columnas:");
check("db list (no database)", renderToString(h(DbList, { snap: { ...snap, database: undefined }, sel: null, onSelect: noop })), "no incluye tablas");

// Evolution: one snapshot with no commit, then a changed copy.
const evo = (s, diff, idx = index) => renderToString(h(Panel, { snap: s, index: idx, lens: "evolution", sel: null, step: 0, diff, compareId: null, onStep: noop, onSelect: noop, onPreviewRule: noop, onGo: noop, onClose: noop }));
const bare = structuredClone(snap); bare.meta.short = ""; bare.meta.sha = ""; bare.meta.date = "";
check("evolution (single snapshot, no commit)", evo(bare, null), "Solo hay una versión", "sin commit", "sin fecha");
const after = structuredClone(snap);
after.knowledge.plan.items[0].state = after.knowledge.plan.items[0].state === "done" ? "doing" : "done";
after.knowledge.problems.pop();
after.knowledge.problems.push({ ...snap.knowledge.problems[0], id: "new-one", title: "Problema nuevo" });
after.structure.pages = after.structure.pages.slice(1);
const d = diffSnapshots(snap, after);
console.log("diff:", JSON.stringify({ pages: d.pages, plan: d.plan.state_changed.length, problems: [d.problems.added, d.problems.removed], empty: d.empty }));
check("evolution (changes)", evo(after, d), "Plan: cambios de estado", "Problemas nuevos", "Pantallas eliminadas");
check("diff empty when equal", String(diffSnapshots(snap, structuredClone(snap)).empty), "true");

await vite.close();
process.exit(failed ? 1 : 0);
