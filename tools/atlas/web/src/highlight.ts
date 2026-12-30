import type { Snapshot } from "./data";
import type { Selection } from "./state";

export interface Highlight {
  domains: Set<string>;
  caps: Set<string>;
  relationships: Set<string>;
  // Capability dependency edges to draw: [from, to, kind]
  capEdges: [string, string, "out" | "in" | "blocked"][];
}

const empty = (): Highlight => ({ domains: new Set(), caps: new Set(), relationships: new Set(), capEdges: [] });

/** What the map should keep in focus for a given selection; everything else recedes. */
export function focusFor(snap: Snapshot, sel: Selection | null, step: number): Highlight | null {
  // Code-level selections (modules, tables, endpoints) belong to the system lens.
  if (!sel || !["domain", "capability", "relationship", "rule", "flow"].includes(sel.type)) return null;
  const k = snap.knowledge;
  const h = empty();
  const capById = new Map(k.capabilities.map((c) => [c.id, c]));
  if (sel.type === "domain") {
    h.domains.add(sel.id);
    for (const r of k.relationships) {
      if (r.from === sel.id || r.to === sel.id) {
        h.relationships.add(r.id);
        h.domains.add(r.from);
        h.domains.add(r.to);
      }
    }
    for (const c of k.capabilities) if (c.domain === sel.id) h.caps.add(c.id);
  } else if (sel.type === "capability") {
    const c = capById.get(sel.id);
    if (!c) return null;
    h.caps.add(c.id);
    h.domains.add(c.domain);
    for (const dep of new Set([...c.depends_on, ...c.blocked_by])) {
      const other = capById.get(dep);
      if (!other) continue;
      h.caps.add(dep);
      h.domains.add(other.domain);
      h.capEdges.push([c.id, dep, c.blocked_by.includes(dep) && other.status !== "implemented" && other.status !== "verified" ? "blocked" : "out"]);
    }
    for (const other of k.capabilities) {
      if (other.depends_on.includes(c.id) || other.blocked_by.includes(c.id)) {
        h.caps.add(other.id);
        h.domains.add(other.domain);
        h.capEdges.push([other.id, c.id, "in"]);
      }
    }
    for (const r of k.relationships) {
      if (h.domains.has(r.from) && h.domains.has(r.to) && (r.from === c.domain || r.to === c.domain)) h.relationships.add(r.id);
    }
  } else if (sel.type === "relationship") {
    const r = k.relationships.find((x) => x.id === sel.id);
    if (!r) return null;
    h.relationships.add(r.id);
    h.domains.add(r.from);
    h.domains.add(r.to);
  } else if (sel.type === "rule") {
    const rule = k.rules.find((x) => x.id === sel.id);
    if (!rule) return null;
    h.domains.add(rule.domain);
    for (const d of rule.domains) h.domains.add(d);
    for (const cid of rule.capabilities) {
      const c = capById.get(cid);
      if (c) {
        h.caps.add(cid);
        h.domains.add(c.domain);
      }
    }
    for (const r of k.relationships) if (h.domains.has(r.from) && h.domains.has(r.to) && (r.from === rule.domain || r.to === rule.domain)) h.relationships.add(r.id);
  } else if (sel.type === "flow") {
    const f = k.flows.find((x) => x.id === sel.id);
    if (!f) return null;
    for (const s of f.steps) h.domains.add(s.domain);
    for (const cid of f.capabilities) if (capById.has(cid)) h.caps.add(cid);
    const cur = f.steps[Math.min(step, f.steps.length - 1)];
    const prev = f.steps[step - 1];
    if (cur && prev && cur.domain !== prev.domain) {
      for (const r of k.relationships) {
        if ((r.from === prev.domain && r.to === cur.domain) || (r.to === prev.domain && r.from === cur.domain)) h.relationships.add(r.id);
      }
    }
  }
  return h;
}

/** Matches for a search query: the map lights them up while typing. */
export function searchMatches(snap: Snapshot, q: string): Highlight | null {
  const query = q.trim().toLowerCase();
  if (query.length < 2) return null;
  const h = empty();
  const hit = (...xs: (string | undefined)[]) => xs.some((x) => x && x.toLowerCase().includes(query));
  const k = snap.knowledge;
  for (const d of k.domains) {
    if (hit(d.name, d.id, d.summary, ...(d.glossary ?? []).map((g) => g.term))) h.domains.add(d.id);
    if (d.structure.endpoints.some((e) => hit(e)) || d.structure.tables.some((t) => hit(t))) h.domains.add(d.id);
  }
  for (const c of k.capabilities) if (hit(c.name, c.summary, c.id)) { h.caps.add(c.id); h.domains.add(c.domain); }
  for (const r of k.rules) if (hit(r.title, r.condition)) { h.domains.add(r.domain); for (const c of r.capabilities) h.caps.add(c); }
  return h;
}
