// Where something lives on the map: turns domains, capabilities and evidence into jump targets.

import type { Evidence, Snapshot } from "./data";
import type { Lens, Selection } from "./state";
import { endpointKey } from "./system";

export interface Place { label: string; kind: string; lens: Lens; sel: Selection }

const MAX = 8;

export function placesOf(snap: Snapshot, x: { domains: string[]; capabilities: string[]; evidence: Evidence[] }): Place[] {
  const k = snap.knowledge;
  const out: Place[] = [];
  const add = (p: Place) => { if (!out.some((o) => o.sel.type === p.sel.type && o.sel.id === p.sel.id)) out.push(p); };
  for (const id of x.domains) { const d = k.domains.find((d) => d.id === id); if (d) add({ label: d.name, kind: "Dominio", lens: "architecture", sel: { type: "domain", id } }); }
  for (const id of x.capabilities) { const c = k.capabilities.find((c) => c.id === id); if (c) add({ label: c.name, kind: "Capacidad", lens: "capabilities", sel: { type: "capability", id } }); }
  const modules = new Set((snap.structure.modules ?? []).map((m) => m.module));
  const endpoints = new Set(snap.structure.endpoints.map(endpointKey));
  const pages = new Set((snap.structure.pages ?? []).filter((p) => p.kind === "page").map((p) => p.route));
  const tables = new Set((snap.database?.tables ?? []).map((t) => t.name));
  for (const e of x.evidence) {
    const i = e.ref.indexOf(":");
    const kind = e.ref.slice(0, i), rest = e.ref.slice(i + 1);
    if (kind === "endpoint" && endpoints.has(rest)) add({ label: rest, kind: "Endpoint", lens: "system", sel: { type: "endpoint", id: rest } });
    else if (kind === "page" && pages.has(rest)) add({ label: rest, kind: "Pantalla", lens: "system", sel: { type: "page", id: rest } });
    else if (kind === "table" && tables.has(rest)) add({ label: rest, kind: "Tabla", lens: "data", sel: { type: "table", id: rest } });
    else if (kind === "symbol" || kind === "file") {
      const mod = kind === "symbol" ? rest.split(":")[0] : rest.replace(/:\d+$/, "").replace(/\.(tsx|ts|mjs|js)$/, "");
      if (modules.has(mod)) add({ label: mod, kind: "Módulo", lens: "system", sel: { type: "module", id: mod } });
    }
  }
  return out.slice(0, MAX);
}

/** What a plan link points to: a plan item or a decision, with a readable name. */
export function planRef(snap: Snapshot, id: string): { title: string; state: "done" | "doing" | "next" | "undecided" | "dropped"; sel: Selection } | null {
  const plan = snap.knowledge.plan;
  const item = plan?.items.find((i) => i.id === id);
  if (item) return { title: item.title, state: item.state, sel: { type: "plan", id } };
  const d = plan?.decisions.find((x) => x.id === id);
  if (d) return { title: `Decisión: ${d.title}`, state: d.state === "open" ? "undecided" : "done", sel: { type: "decision", id } };
  return null;
}
