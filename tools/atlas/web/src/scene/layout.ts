// Positions for the 3D system view. Everything comes from the snapshot: domains become
// lanes along x, layers become floors along z (front: endpoints, back: database), and each
// client gets the endpoints Atlas assigned to it.

import type { Snapshot, SystemPart } from "../data";

export type Vec3 = [number, number, number];
type Endpoint = Snapshot["structure"]["endpoints"][number];
export type TraceNode = NonNullable<Endpoint["trace"]>["nodes"][number];

export type Floor = "endpoint" | "api" | "service" | "repository" | "database";
export const FLOOR_LABEL: Record<Floor, string> = {
  endpoint: "Endpoints",
  api: "Routers (API)",
  service: "Servicios y guards",
  repository: "Repositorios",
  database: "PostgreSQL",
};

export const CLIENT_COLOR: Record<string, string> = { mobile: "#0aa5a5", business: "#ff7a1a", admin: "#8f5ce0" };
export const UNASSIGNED = "#a8a8a8";
export const INTERNAL = "#5f5f5f";
export function clientColor(id: string | undefined): string {
  if (!id) return UNASSIGNED;
  if (CLIENT_COLOR[id]) return CLIENT_COLOR[id];
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return ["#d9467b", "#2f8f3a", "#3a63d8"][h % 3];
}

export interface Lane {
  id: string;
  name: string;
  x: number;
}

export interface Block {
  id: string; // module name
  lane: string;
  floor: Floor;
  kind: "router" | "service" | "guard" | "repository";
  pos: Vec3;
  height: number;
  label: string;
  path: string;
  doc: string;
  clients: string[];
}

export interface Port {
  key: string; // "METHOD /path"
  lane: string;
  pos: Vec3;
  endpoint: Endpoint;
  clients: string[];
  internal: boolean;
}

export interface TableSlot {
  table: string;
  lane: string;
  pos: Vec3;
  clients: string[];
}

export interface Device {
  part: SystemPart;
  pos: Vec3;
  kind: "phone" | "desktop";
  color: string;
}

export interface InfraSlot {
  part: SystemPart;
  pos: Vec3;
  modules: string[]; // module prefixes whose calls reach it
}

export interface Scene {
  lanes: Lane[];
  floors: { floor: Floor; z0: number; z1: number }[];
  blocks: Map<string, Block>;
  ports: Map<string, Port>;
  tables: Map<string, TableSlot>;
  devices: Device[];
  infra: InfraSlot[];
  width: number;
  endpointClients: Map<string, string[]>;
  hasTraces: boolean;
}

const LANE_W = 5.2;
const LANE_GAP = 1.2;
const COLS = 3;
const CELL = 1.6;
const PORT_COLS = 6;
const PORT_CELL = 0.8;
const FLOOR_GAP = 3.2;

const short = (module: string) =>
  (module.split(".").pop() ?? module).replace(/_(router|service|services|repository)$/, "");

export function endpointKey(e: { method: string; path: string }) {
  return `${e.method} ${e.path}`;
}

export function buildScene(snap: Snapshot): Scene {
  const k = snap.knowledge;
  const system = k.system;
  const endpoints = snap.structure.endpoints;

  // Which clients call each endpoint, and so which modules and tables each client reaches.
  const endpointClients = new Map<string, string[]>();
  for (const c of system?.clients ?? []) {
    for (const e of c.endpoints) {
      if (!e.ok) continue;
      endpointClients.set(e.label, [...(endpointClients.get(e.label) ?? []), c.id]);
    }
  }
  const internal = new Set((system?.internal ?? []).map((e) => e.label));
  const moduleClients = new Map<string, Set<string>>();
  const tableClients = new Map<string, Set<string>>();
  const traced = new Set<string>();
  for (const e of endpoints) {
    const clients = endpointClients.get(endpointKey(e)) ?? [];
    for (const n of e.trace?.nodes ?? []) {
      traced.add(n.module);
      for (const c of clients) (moduleClients.get(n.module) ?? moduleClients.set(n.module, new Set()).get(n.module)!).add(c);
      for (const t of n.tables) for (const c of clients) (tableClients.get(t) ?? tableClients.set(t, new Set()).get(t)!).add(c);
    }
  }

  // Modules drawn: routers with endpoints, and every service, guard and repository.
  const moduleDomain = new Map<string, string>();
  const loc = new Map((snap.structure.modules ?? []).map((m) => [m.module, m]));
  const routers = new Set(endpoints.map((e) => e.module));
  const drawn: { module: string; path: string; lane: string; kind: Block["kind"] }[] = [];
  for (const d of k.domains) {
    for (const m of d.structure.modules) {
      moduleDomain.set(m.module, d.id);
      const hub = m.path.endsWith("__init__.py") && !routers.has(m.module) && !traced.has(m.module);
      if (hub) continue;
      let kind: Block["kind"] | null = null;
      if (m.layer === "api" && routers.has(m.module)) kind = "router";
      else if (m.layer === "service") kind = "service";
      else if (m.layer === "repository") kind = "repository";
      else if (m.module.startsWith("app.core.guards") && traced.has(m.module)) kind = "guard";
      if (kind) drawn.push({ module: m.module, path: m.path, lane: d.id, kind });
    }
  }

  const tableDomain = new Map<string, string>();
  for (const d of k.domains) for (const t of d.structure.tables) tableDomain.set(t, d.id);

  // Lanes: domains with something drawn, core first, then by size.
  const weight = (id: string) => drawn.filter((x) => x.lane === id).length + snap.structure.tables.filter((t) => tableDomain.get(t.table) === id).length;
  const order: Record<string, number> = { core: 0, supporting: 1, discovered: 2, foundation: 3 };
  const laneDomains = k.domains
    .filter((d) => weight(d.id) > 0)
    .sort((a, b) => (order[a.kind] ?? 4) - (order[b.kind] ?? 4) || weight(b.id) - weight(a.id));
  const n = laneDomains.length;
  const width = n * LANE_W + (n - 1) * LANE_GAP;
  const lanes: Lane[] = laneDomains.map((d, i) => ({ id: d.id, name: d.name, x: -width / 2 + LANE_W / 2 + i * (LANE_W + LANE_GAP) }));
  const laneX = new Map(lanes.map((l) => [l.id, l.x]));

  // Floors from front (z large) to back; each deep enough for its fullest lane.
  const rowsFor = (count: number, cols: number) => Math.max(1, Math.ceil(count / cols));
  const epPerLane = (id: string) => endpoints.filter((e) => moduleDomain.get(e.module) === id).length;
  const kindPerLane = (id: string, kinds: Block["kind"][]) => drawn.filter((x) => x.lane === id && kinds.includes(x.kind)).length;
  const depth = {
    endpoint: Math.max(...lanes.map((l) => rowsFor(epPerLane(l.id), PORT_COLS))) * PORT_CELL + 1,
    api: Math.max(...lanes.map((l) => rowsFor(kindPerLane(l.id, ["router"]), COLS))) * CELL + 1,
    service: Math.max(...lanes.map((l) => rowsFor(kindPerLane(l.id, ["service", "guard"]), COLS))) * CELL + 1,
    repository: Math.max(...lanes.map((l) => rowsFor(kindPerLane(l.id, ["repository"]), COLS))) * CELL + 1,
    database: Math.max(...lanes.map((l) => rowsFor(snap.structure.tables.filter((t) => tableDomain.get(t.table) === l.id).length, COLS))) * CELL + 1.4,
  };
  const floors: Scene["floors"] = [];
  let z = 0;
  for (const f of ["endpoint", "api", "service", "repository", "database"] as Floor[]) {
    const gap = f === "database" ? FLOOR_GAP * 2 : FLOOR_GAP;
    if (floors.length) z -= gap;
    floors.push({ floor: f, z0: z, z1: z - depth[f] });
    z -= depth[f];
  }
  const floorZ = new Map(floors.map((f) => [f.floor, f]));
  const center = (floors[0].z0 + floors[floors.length - 1].z1) / 2;
  for (const f of floors) {
    f.z0 -= center;
    f.z1 -= center;
  }

  const grid = (lane: string, floor: Floor, i: number, cols: number, cell: number): Vec3 => {
    const f = floorZ.get(floor)!;
    const col = i % cols;
    const row = Math.floor(i / cols);
    return [laneX.get(lane)! + (col - (cols - 1) / 2) * cell, 0, f.z0 - 0.5 - cell / 2 - row * cell];
  };

  const ports = new Map<string, Port>();
  for (const l of lanes) {
    endpoints
      .filter((e) => moduleDomain.get(e.module) === l.id)
      .sort((a, b) => a.path.localeCompare(b.path) || a.method.localeCompare(b.method))
      .forEach((e, i) => {
        const key = endpointKey(e);
        ports.set(key, { key, lane: l.id, pos: grid(l.id, "endpoint", i, PORT_COLS, PORT_CELL), endpoint: e, clients: endpointClients.get(key) ?? [], internal: internal.has(key) });
      });
  }

  const blocks = new Map<string, Block>();
  const floorOf: Record<Block["kind"], Floor> = { router: "api", service: "service", guard: "service", repository: "repository" };
  for (const l of lanes) {
    for (const kinds of [["router"], ["guard", "service"], ["repository"]] as Block["kind"][][]) {
      drawn
        .filter((x) => x.lane === l.id && kinds.includes(x.kind))
        .sort((a, b) => kinds.indexOf(a.kind) - kinds.indexOf(b.kind) || short(a.module).localeCompare(short(b.module)))
        .forEach((x, i) => {
          const info = loc.get(x.module);
          const lines = info?.loc ?? 40;
          blocks.set(x.module, {
            id: x.module,
            lane: l.id,
            floor: floorOf[x.kind],
            kind: x.kind,
            pos: grid(l.id, floorOf[x.kind], i, COLS, CELL),
            height: 0.35 + Math.min(2.4, Math.log10(Math.max(10, lines)) - 0.6),
            label: short(x.module),
            path: x.path,
            doc: info?.doc ?? "",
            clients: [...(moduleClients.get(x.module) ?? [])].sort(),
          });
        });
    }
  }

  const tables = new Map<string, TableSlot>();
  for (const l of lanes) {
    snap.structure.tables
      .filter((t) => tableDomain.get(t.table) === l.id)
      .sort((a, b) => a.table.localeCompare(b.table))
      .forEach((t, i) => tables.set(t.table, { table: t.table, lane: l.id, pos: grid(l.id, "database", i, COLS, CELL), clients: [...(tableClients.get(t.table) ?? [])].sort() }));
  }

  const clients = system?.clients ?? [];
  const front = floors[0].z0 + 9;
  const devices: Device[] = clients.map((c, i) => ({
    part: c,
    pos: [(i - (clients.length - 1) / 2) * Math.min(14, width / Math.max(1, clients.length)), 2.2, front],
    kind: c.id === "mobile" || /flutter|móvil|mobile/i.test(`${c.tech} ${c.name}`) ? "phone" : "desktop",
    color: clientColor(c.id),
  }));

  // Infrastructure beside the floors that use it; the database is the back floor itself.
  const side = width / 2 + 5;
  const infraParts = (system?.infrastructure ?? []).filter((i) => i.kind !== "database");
  const zs = [floorZ.get("service")!, floorZ.get("repository")!, floorZ.get("api")!];
  const infra: InfraSlot[] = infraParts.map((part, i) => {
    const f = zs[i % zs.length];
    const files = part.evidence.map((e) => e.file).filter(Boolean) as string[];
    const modules = files.map((f) => f.replace(/^src\//, "").replace(/(\/__init__)?\.py$/, "").replaceAll("/", "."));
    return { part, pos: [i % 2 ? -side : side, 0, (f.z0 + f.z1) / 2 - (i >= 2 ? 3 : 0)], modules };
  });

  return { lanes, floors, blocks, ports, tables, devices, infra, width, endpointClients, hasTraces: endpoints.some((e) => e.trace) };
}

// ------------------------------------------------------------------ request simulation

export interface Step {
  kind: "request" | "guard" | "node" | "response";
  title: string;
  detail: string;
  from: Vec3;
  to: Vec3;
  node?: TraceNode;
  tables: string[];
  infra: string[];
}

const lift = (p: Vec3, y: number): Vec3 => [p[0], p[1] + y, p[2]];

/** The animated path of one request: client → endpoint → each traced function → back. */
export function simulate(scene: Scene, key: string, clientId: string | null): Step[] {
  const port = scene.ports.get(key);
  if (!port) return [];
  const ep = port.endpoint;
  const device = scene.devices.find((d) => d.part.id === clientId);
  const origin: Vec3 = device ? device.pos : [port.pos[0], 2, scene.floors[0].z0 + 9];
  const nodes = ep.trace?.nodes ?? [];
  const posOf = (n: TraceNode | undefined): Vec3 => {
    const b = n && scene.blocks.get(n.module);
    return b ? lift(b.pos, b.height + 0.3) : lift(port.pos, 0.4);
  };
  const steps: Step[] = [
    {
      kind: "request",
      title: `${device?.part.name ?? "Cliente sin asignar"} envía ${ep.method} ${ep.path}`,
      detail: ep.summary || "",
      from: origin,
      to: lift(port.pos, 0.4),
      tables: [],
      infra: [],
    },
  ];
  if (ep.dependencies.length) {
    steps.push({
      kind: "guard",
      title: `FastAPI resuelve dependencias: ${ep.dependencies.join(", ")}`,
      detail: "Autenticación, permisos y límites se comprueban antes de entrar al handler; si fallan, la respuesta es un error y no se ejecuta nada más.",
      from: lift(port.pos, 0.4),
      to: posOf(nodes[0]),
      tables: [],
      infra: [],
    });
  }
  nodes.forEach((n, i) => {
    const parent = n.parent == null ? undefined : nodes[n.parent];
    const infra = scene.infra.filter((s) => n.uses.some((u) => s.modules.some((m) => u === m || u.startsWith(m + ".") || m.startsWith(u)))).map((s) => s.part.id);
    steps.push({
      kind: "node",
      title: `${short(n.module)}.${n.qual}`,
      detail: n.doc || "",
      from: i === 0 ? lift(port.pos, 0.4) : posOf(parent),
      to: posOf(n),
      node: n,
      tables: n.tables,
      infra,
    });
  });
  steps.push({
    kind: "response",
    title: `Respuesta ${ep.status_code ?? 200} a ${device?.part.name ?? "el cliente"}`,
    detail: "El handler arma la respuesta con el esquema declarado y vuelve por el mismo endpoint.",
    from: posOf(nodes[0]),
    to: origin,
    tables: [],
    infra: [],
  });
  return steps;
}
