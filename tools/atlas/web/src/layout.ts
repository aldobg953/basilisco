import { forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY, type SimulationNodeDatum } from "d3-force";
import type { Capability, Domain, Relationship, Snapshot } from "./data";

export interface DomainNode {
  domain: Domain;
  x: number;
  y: number;
  r: number;
  orbit: number;
  hidden?: boolean;
}

export interface CapNode {
  cap: Capability;
  x: number;
  y: number;
  angle: number;
  r: number;
}

export interface GroupArc {
  domain: string;
  group: string;
  start: number;
  end: number;
}

export interface Layout {
  domains: Map<string, DomainNode>;
  caps: Map<string, CapNode>;
  arcs: GroupArc[];
  bounds: { x0: number; y0: number; x1: number; y1: number };
}

// Positions survive between snapshots so the map morphs instead of reshuffling.
const memory = new Map<string, { x: number; y: number }>();

const isFoundation = (d: Domain) => d.kind === "foundation";

export function domainRadius(d: Domain, caps: number): number {
  if (d.kind === "discovered") return 34;
  if (isFoundation(d)) return 40;
  return Math.max(48, Math.min(96, 38 + 9.5 * Math.sqrt(caps) + 1.6 * Math.sqrt(d.structure.endpoints.length)));
}

export function computeLayout(snap: Snapshot): Layout {
  const k = snap.knowledge;
  const capsBy = new Map<string, Capability[]>();
  for (const c of k.capabilities) {
    if (!capsBy.has(c.domain)) capsBy.set(c.domain, []);
    capsBy.get(c.domain)!.push(c);
  }
  const visible = k.domains.filter((d) => !isFoundation(d));
  const order = [...visible].sort((a, b) => {
    const rank = (d: Domain) => (d.kind === "core" ? 0 : d.kind === "supporting" ? 1 : 2);
    return rank(a) - rank(b) || a.id.localeCompare(b.id);
  });

  type N = SimulationNodeDatum & { id: string; r: number; orbit: number };
  const nodes: N[] = order.map((d, i) => {
    const caps = capsBy.get(d.id)?.length ?? 0;
    const r = domainRadius(d, caps);
    const orbit = r + 24;
    const remembered = memory.get(d.id);
    const ring = d.kind === "core" ? 230 : 460;
    const a = (i / order.length) * Math.PI * 2 - Math.PI / 2;
    return {
      id: d.id,
      r,
      orbit,
      x: remembered?.x ?? Math.cos(a) * ring,
      y: remembered?.y ?? Math.sin(a) * ring,
      fx: remembered?.x,
      fy: remembered?.y,
    };
  });
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const links = k.relationships
    .filter((r) => byId.has(r.from) && byId.has(r.to))
    .map((r) => ({ source: r.from, target: r.to, w: Math.max(1, r.weight) + r.explanations.length * 6 }));

  const anyFree = nodes.some((n) => n.fx === undefined);
  if (anyFree) {
    const sim = forceSimulation(nodes)
      .force(
        "link",
        forceLink<N, { source: string; target: string; w: number }>(links)
          .id((n) => n.id)
          .distance((l) => (l.source as unknown as N).orbit + (l.target as unknown as N).orbit + 190)
          .strength((l) => Math.min(0.9, 0.12 + Math.log1p(l.w) / 10)),
      )
      .force("charge", forceManyBody<N>().strength((n) => -900 - n.r * 18))
      .force("collide", forceCollide<N>().radius((n) => n.orbit + 95).strength(1))
      .force("x", forceX(0).strength(0.05))
      .force("y", forceY(0).strength(0.07))
      .stop();
    for (let i = 0; i < 500; i++) sim.tick();
  }
  for (const n of nodes) memory.set(n.id, { x: n.x!, y: n.y! });

  const domains = new Map<string, DomainNode>();
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const n of nodes) {
    const d = k.domains.find((x) => x.id === n.id)!;
    domains.set(n.id, { domain: d, x: n.x!, y: n.y!, r: n.r, orbit: n.orbit });
    x0 = Math.min(x0, n.x! - n.orbit - 40);
    y0 = Math.min(y0, n.y! - n.orbit - 40);
    x1 = Math.max(x1, n.x! + n.orbit + 40);
    y1 = Math.max(y1, n.y! + n.orbit + 40);
  }
  if (!isFinite(x0)) { x0 = -400; y0 = -300; x1 = 400; y1 = 300; }

  // Foundation sits below the map as bedrock: everything rests on it.
  for (const d of k.domains.filter(isFoundation)) {
    const r = domainRadius(d, capsBy.get(d.id)?.length ?? 0);
    domains.set(d.id, { domain: d, x: (x0 + x1) / 2, y: y1 + 90, r, orbit: r + 22 });
    y1 += 170;
  }

  // Capabilities orbit their domain, grouped into contiguous arcs.
  const caps = new Map<string, CapNode>();
  const arcs: GroupArc[] = [];
  for (const [domainId, list] of capsBy) {
    const dn = domains.get(domainId);
    if (!dn) continue;
    const groups = new Map<string, Capability[]>();
    for (const c of [...list].sort((a, b) => Number(!!a.undeclared) - Number(!!b.undeclared))) {
      const g = c.undeclared ? "Sin declarar" : c.group;
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g)!.push(c);
    }
    const total = list.length + groups.size * 0.6;
    const step = (Math.PI * 2) / Math.max(total, 6);
    let a = -Math.PI / 2 - (list.length > 1 ? step * 0.5 : 0);
    for (const [g, items] of groups) {
      const start = a;
      for (const c of items) {
        caps.set(c.id, { cap: c, angle: a, x: dn.x + Math.cos(a) * dn.orbit, y: dn.y + Math.sin(a) * dn.orbit, r: c.undeclared ? 5 : 7.5 });
        a += step;
      }
      arcs.push({ domain: domainId, group: g, start: start - step * 0.35, end: a - step * 0.65 });
      a += step * 0.6;
    }
  }
  return { domains, caps, arcs, bounds: { x0, y0, x1, y1 } };
}

export function edgePath(a: DomainNode, b: DomainNode, bend = 0.14, pad = 6): { d: string; mid: { x: number; y: number }; at: (t: number) => { x: number; y: number }; angle: number } {
  const dx = b.x - a.x, dy = b.y - a.y;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist, uy = dy / dist;
  // Perpendicular offset keeps A→B and B→A apart.
  const nx = -uy, ny = ux;
  const off = dist * bend;
  const cx = (a.x + b.x) / 2 + nx * off, cy = (a.y + b.y) / 2 + ny * off;
  const sa = trim(a.x, a.y, cx, cy, a.r + pad);
  const sb = trim(b.x, b.y, cx, cy, b.r + pad + 4);
  const at = (t: number) => ({
    x: (1 - t) * (1 - t) * sa.x + 2 * (1 - t) * t * cx + t * t * sb.x,
    y: (1 - t) * (1 - t) * sa.y + 2 * (1 - t) * t * cy + t * t * sb.y,
  });
  return { d: `M${sa.x},${sa.y} Q${cx},${cy} ${sb.x},${sb.y}`, mid: at(0.5), at, angle: Math.atan2(sb.y - cy, sb.x - cx) };
}

function trim(x: number, y: number, tx: number, ty: number, r: number) {
  const dx = tx - x, dy = ty - y;
  const d = Math.hypot(dx, dy) || 1;
  return { x: x + (dx / d) * r, y: y + (dy / d) * r };
}

export function capLink(a: { x: number; y: number }, b: { x: number; y: number }, bend = 0.2): string {
  const dx = b.x - a.x, dy = b.y - a.y;
  const dist = Math.hypot(dx, dy) || 1;
  const cx = (a.x + b.x) / 2 - (dy / dist) * dist * bend;
  const cy = (a.y + b.y) / 2 + (dx / dist) * dist * bend;
  const sa = trim(a.x, a.y, cx, cy, 9), sb = trim(b.x, b.y, cx, cy, 11);
  return `M${sa.x},${sa.y} Q${cx},${cy} ${sb.x},${sb.y}`;
}

export function relationshipKey(r: Relationship) {
  return r.id;
}
