// Positions for the 3D system view. Everything comes from the snapshot: domains become
// lanes along x, layers become floors along z (front: endpoints, back: database), and each
// client gets the endpoints Atlas assigned to it.

import type { Snapshot, SystemPart } from "../data";

export type Vec3 = [number, number, number];
type Endpoint = Snapshot["structure"]["endpoints"][number];
export type TraceNode = NonNullable<Endpoint["trace"]>["nodes"][number];

export type Floor = "page" | "endpoint" | "service" | "data" | "database";
export const FLOOR_LABEL: Record<Floor, string> = {
  page: "Pantallas",
  endpoint: "Endpoints",
  service: "Servicios",
  data: "Acceso a datos",
  database: "Base de datos",
};

export const CLIENT_COLOR: Record<string, string> = { maestra: "#2340c8", alumno: "#0e7490", familia: "#b4691f", visitante: "#6b7a8f" };
export const UNASSIGNED = "#a8a8a8";
export const INTERNAL = "#5f5f5f";
export function clientColor(id: string | undefined): string {
  if (!id) return UNASSIGNED;
  if (CLIENT_COLOR[id]) return CLIENT_COLOR[id];
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return ["#2f7d6d", "#a14a3d", "#5f7a2e"][h % 3];
}

export interface Lane {
  id: string;
  name: string;
  x: number;
}

export interface Block {
  id: string; // module id, or "page:<route>" for a screen
  lane: string;
  floor: Floor;
  kind: "page" | "service" | "data";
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
  pages: Page[];
  /** Name of the capability that cites each endpoint: a plain title for the person reading. */
  endpointCaps: Map<string, string>;
}

type Page = NonNullable<Snapshot["structure"]["pages"]>[number];

const LANE_W = 5.2;
const LANE_GAP = 1.2;
const COLS = 3;
const CELL = 1.6;
const PORT_COLS = 6;
const PORT_CELL = 0.8;
const FLOOR_GAP = 3.2;

/** The block id of a screen on the map. */
export const pageId = (route: string) => `page:${route}`;
const moduleOfFile = (file: string) => file.replace(/\.(tsx|ts|jsx|js|mjs)$/, "");

const short = (module: string) => {
  const parts = module.split("/");
  const leaf = parts[parts.length - 1];
  return ["route", "page", "index", "layout"].includes(leaf) && parts.length > 1 ? parts[parts.length - 2] : leaf;
};

export function endpointKey(e: { method: string; path: string }) {
  return `${e.method} ${e.path}`;
}

/** Infrastructure that holds the browser's own keys (pages read and write it). */
const isBrowserStore = (p: SystemPart) => p.id === "browser";

export function buildScene(snap: Snapshot): Scene {
  const k = snap.knowledge;
  const system = k.system;
  const endpoints = snap.structure.endpoints;
  const pages = (snap.structure.pages ?? []).filter((p) => p.kind === "page");

  // Which clients call each endpoint, and so which modules and tables each client reaches.
  const endpointClients = new Map<string, string[]>();
  for (const c of system?.clients ?? []) {
    for (const e of c.endpoints) {
      if (!e.ok) continue;
      endpointClients.set(e.label, [...(endpointClients.get(e.label) ?? []), c.id]);
    }
  }
  const endpointCaps = new Map<string, string>();
  for (const c of k.capabilities) for (const e of c.evidence) if (e.kind === "endpoint" && !endpointCaps.has(e.label)) endpointCaps.set(e.label, c.name);
  const internal = new Set((system?.internal ?? []).map((e) => e.label));
  const moduleClients = new Map<string, Set<string>>();
  const tableClients = new Map<string, Set<string>>();
  for (const e of endpoints) {
    const clients = endpointClients.get(endpointKey(e)) ?? [];
    for (const n of e.trace?.nodes ?? []) {
      for (const c of clients) (moduleClients.get(n.module) ?? moduleClients.set(n.module, new Set()).get(n.module)!).add(c);
      for (const t of n.tables) for (const c of clients) (tableClients.get(t) ?? tableClients.set(t, new Set()).get(t)!).add(c);
    }
  }

  // Modules drawn: every service and data-access module, and one block per screen.
  const moduleDomain = new Map<string, string>();
  const loc = new Map((snap.structure.modules ?? []).map((m) => [m.module, m]));
  const drawn: { id: string; module: string; path: string; lane: string; kind: Block["kind"] }[] = [];
  for (const d of k.domains) {
    for (const m of d.structure.modules) {
      moduleDomain.set(m.module, d.id);
      if (m.layer === "service" || m.layer === "data") drawn.push({ id: m.module, module: m.module, path: m.path, lane: d.id, kind: m.layer });
    }
  }
  const pageLane = (p: Page) => moduleDomain.get(moduleOfFile(p.file)) ?? "";

  const tableDomain = new Map<string, string>();
  for (const d of k.domains) for (const t of d.structure.tables) tableDomain.set(t, d.id);
  const tableNames = (snap.database?.tables.map((t) => t.name) ?? snap.structure.tables.map((t) => t.table)).sort();

  // Lanes: domains with something drawn, core first, then by size.
  const weight = (id: string) => drawn.filter((x) => x.lane === id).length + tableNames.filter((t) => tableDomain.get(t) === id).length + pages.filter((p) => pageLane(p) === id).length + endpoints.filter((e) => moduleDomain.get(e.module) === id).length;
  const order: Record<string, number> = { core: 0, supporting: 1, discovered: 2, foundation: 3 };
  const laneDomains = k.domains
    .filter((d) => weight(d.id) > 0)
    .sort((a, b) => (order[a.kind] ?? 4) - (order[b.kind] ?? 4) || weight(b.id) - weight(a.id));
  const n = Math.max(1, laneDomains.length);
  const width = n * LANE_W + (n - 1) * LANE_GAP;
  const lanes: Lane[] = laneDomains.map((d, i) => ({ id: d.id, name: d.name, x: -width / 2 + LANE_W / 2 + i * (LANE_W + LANE_GAP) }));
  const laneX = new Map(lanes.map((l) => [l.id, l.x]));
  // What no domain owns lands in the last lane, so nothing is silently dropped.
  const fallback = lanes[lanes.length - 1]?.id ?? "";
  const laneOf = (id: string | undefined) => (id && laneX.has(id) ? id : fallback);

  // Floors from front (z large) to back; each deep enough for its fullest lane.
  const rowsFor = (count: number, cols: number) => Math.max(1, Math.ceil(count / cols));
  const mostIn = (count: (id: string) => number, cols: number) => Math.max(1, ...lanes.map((l) => rowsFor(count(l.id), cols)));
  const depth = {
    page: mostIn((id) => pages.filter((p) => laneOf(pageLane(p)) === id).length, COLS) * CELL + 1,
    endpoint: mostIn((id) => endpoints.filter((e) => laneOf(moduleDomain.get(e.module)) === id).length, PORT_COLS) * PORT_CELL + 1,
    service: mostIn((id) => drawn.filter((x) => x.lane === id && x.kind === "service").length, COLS) * CELL + 1,
    data: mostIn((id) => drawn.filter((x) => x.lane === id && x.kind === "data").length, COLS) * CELL + 1,
    database: mostIn((id) => tableNames.filter((t) => laneOf(tableDomain.get(t)) === id).length, COLS) * CELL + 1.4,
  };
  const floors: Scene["floors"] = [];
  let z = 0;
  for (const f of ["page", "endpoint", "service", "data", "database"] as Floor[]) {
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
    return [(laneX.get(lane) ?? 0) + (col - (cols - 1) / 2) * cell, 0, f.z0 - 0.5 - cell / 2 - row * cell];
  };

  const ports = new Map<string, Port>();
  for (const l of lanes) {
    endpoints
      .filter((e) => laneOf(moduleDomain.get(e.module)) === l.id)
      .sort((a, b) => a.path.localeCompare(b.path) || a.method.localeCompare(b.method))
      .forEach((e, i) => {
        const key = endpointKey(e);
        ports.set(key, { key, lane: l.id, pos: grid(l.id, "endpoint", i, PORT_COLS, PORT_CELL), endpoint: e, clients: endpointClients.get(key) ?? [], internal: internal.has(key) });
      });
  }

  const blocks = new Map<string, Block>();
  const height = (lines: number) => 0.35 + Math.min(2.4, Math.log10(Math.max(10, lines)) - 0.6);
  for (const l of lanes) {
    for (const kind of ["service", "data"] as const) {
      drawn
        .filter((x) => x.lane === l.id && x.kind === kind)
        .sort((a, b) => short(a.module).localeCompare(short(b.module)))
        .forEach((x, i) => {
          const info = loc.get(x.module);
          blocks.set(x.id, {
            id: x.id,
            lane: l.id,
            floor: kind,
            kind,
            pos: grid(l.id, kind, i, COLS, CELL),
            height: height(info?.loc ?? 40),
            label: short(x.module),
            path: x.path,
            doc: info?.doc ?? "",
            clients: [...(moduleClients.get(x.module) ?? [])].sort(),
          });
        });
    }
    pages
      .filter((p) => laneOf(pageLane(p)) === l.id)
      .sort((a, b) => a.route.localeCompare(b.route))
      .forEach((p, i) => {
        const clients = new Set<string>();
        for (const c of p.calls) for (const id of endpointClients.get(`${c.method} ${c.path}`) ?? []) clients.add(id);
        // The client's declared pages count too, even when the page calls nothing.
        for (const c of system?.clients ?? []) if (c.evidence.some((e) => e.ok && e.ref === `page:${p.route}`)) clients.add(c.id);
        blocks.set(pageId(p.route), {
          id: pageId(p.route),
          lane: l.id,
          floor: "page",
          kind: "page",
          pos: grid(l.id, "page", i, COLS, CELL),
          height: height(loc.get(moduleOfFile(p.file))?.loc ?? 40),
          label: p.route,
          path: p.file,
          doc: loc.get(moduleOfFile(p.file))?.doc ?? "",
          clients: [...clients].sort(),
        });
      });
  }

  const tables = new Map<string, TableSlot>();
  for (const l of lanes) {
    tableNames
      .filter((t) => laneOf(tableDomain.get(t)) === l.id)
      .forEach((t, i) => tables.set(t, { table: t, lane: l.id, pos: grid(l.id, "database", i, COLS, CELL), clients: [...(tableClients.get(t) ?? [])].sort() }));
  }

  const clients = system?.clients ?? [];
  const front = floors[0].z0 + 9;
  const devices: Device[] = clients.map((c, i) => ({
    part: c,
    pos: [(i - (clients.length - 1) / 2) * Math.min(14, width / Math.max(1, clients.length)), 2.2, front],
    kind: /móvil|mobile|celular|teléfono/i.test(`${c.tech} ${c.name}`) ? "phone" : "desktop",
    color: clientColor(c.id),
  }));

  // Infrastructure at the sides: models and object storage on the right, browser storage on the left.
  // The database is the back floor itself.
  const side = width / 2 + 5;
  const infraParts = (system?.infrastructure ?? []).filter((i) => i.kind !== "database");
  const count = { left: 0, right: 0 };
  // Spread along the whole depth so their (long) labels never overlap.
  const total = { left: infraParts.filter(isBrowserStore).length, right: infraParts.filter((p) => !isBrowserStore(p)).length };
  const zTop = floors[0].z0 - 1, zBottom = floorZ.get("data")!.z1;
  const infra: InfraSlot[] = infraParts.map((part) => {
    const left = isBrowserStore(part);
    const i = left ? count.left++ : count.right++;
    const n = left ? total.left : total.right;
    return { part, pos: [left ? -side : side, 0, zTop + ((zBottom - zTop) * (i + 0.5)) / n] };
  });

  return { lanes, floors, blocks, ports, tables, devices, infra, width, endpointClients, hasTraces: endpoints.some((e) => e.trace), pages, endpointCaps };
}

// ------------------------------------------------------------------ simulation

export interface Step {
  kind: "open" | "request" | "guard" | "node" | "response";
  title: string;
  detail: string;
  from: Vec3;
  to: Vec3;
  node?: TraceNode;
  /** Endpoint key the step enters, so the map can light it. */
  port?: string;
  tables: string[];
  infra: string[];
}

const lift = (p: Vec3, y: number): Vec3 => [p[0], p[1] + y, p[2]];
const MAX_CALLS = 6;

/** The animated path of one request: client (or screen) -> endpoint -> each traced function -> back. */
export function simulate(scene: Scene, key: string, clientId: string | null, from?: { pos: Vec3; name: string }): Step[] {
  const port = scene.ports.get(key);
  if (!port) return [];
  const ep = port.endpoint;
  const device = scene.devices.find((d) => d.part.id === clientId);
  const origin: Vec3 = from ? from.pos : device ? device.pos : [port.pos[0], 2, scene.floors[0].z0 + 9];
  const who = from ? from.name : device?.part.name ?? "Cliente sin asignar";
  const nodes = ep.trace?.nodes ?? [];
  const posOf = (n: TraceNode | undefined): Vec3 => {
    const b = n && scene.blocks.get(n.module);
    return b ? lift(b.pos, b.height + 0.3) : lift(port.pos, 0.4);
  };
  const noAccess = ep.dependencies.length ? "" : " Sin comprobación de acceso reconocida en el código.";
  const steps: Step[] = [
    {
      kind: "request",
      title: `${who} envía ${ep.method} ${ep.path}`,
      detail: [scene.endpointCaps.get(key), ep.summary && `Detalle técnico: ${ep.summary}`, noAccess.trim()].filter(Boolean).join(". ").replace(/\.\./g, "."),
      from: origin,
      to: lift(port.pos, 0.4),
      port: key,
      tables: [],
      infra: [],
    },
  ];
  if (ep.dependencies.length) {
    steps.push({
      kind: "guard",
      title: `Comprobaciones de acceso: ${ep.dependencies.join(", ")}`,
      detail: "Se revisan antes de entrar al handler; si fallan, la respuesta es un error y no se ejecuta nada más.",
      from: lift(port.pos, 0.4),
      to: posOf(nodes[0]),
      tables: [],
      infra: [],
    });
  }
  nodes.forEach((n, i) => {
    const parent = n.parent == null ? undefined : nodes[n.parent];
    steps.push({
      kind: "node",
      title: `${short(n.module)}.${n.qual}`,
      detail: n.doc || "",
      from: i === 0 ? lift(port.pos, 0.4) : posOf(parent),
      to: posOf(n),
      node: n,
      tables: n.tables,
      // The endpoint's services are known per endpoint, not per function: they light up with its handler.
      infra: i === 0 ? ep.services : [],
    });
  });
  steps.push({
    kind: "response",
    title: `Respuesta ${ep.status_code ?? 200} a ${who}`,
    detail: "El handler arma la respuesta y vuelve por el mismo endpoint.",
    from: posOf(nodes[0]),
    to: origin,
    tables: [],
    infra: [],
  });
  return steps;
}

/** A navigation: the person opens a screen, and the screen makes each of its calls. */
export function simulatePage(scene: Scene, route: string, clientId: string | null): Step[] {
  const page = scene.pages.find((p) => p.route === route);
  const block = scene.blocks.get(pageId(route));
  if (!page || !block) return [];
  const device = scene.devices.find((d) => d.part.id === clientId);
  const at = lift(block.pos, block.height + 0.3);
  const browser = scene.infra.find((s) => isBrowserStore(s.part));
  const steps: Step[] = [
    {
      kind: "open",
      title: `${device?.part.name ?? "Una persona"} abre ${route}`,
      detail: page.storage.length ? `La pantalla lee o guarda en el navegador: ${page.storage.join(", ")}.` : "",
      from: device ? device.pos : [block.pos[0], 2, scene.floors[0].z0 + 9],
      to: at,
      tables: [],
      infra: page.storage.length && browser ? [browser.part.id] : [],
    },
  ];
  const calls = page.calls.slice(0, MAX_CALLS);
  for (const c of calls) {
    const key = `${c.method} ${c.path}`;
    const part = simulate(scene, key, clientId, { pos: at, name: route });
    if (part.length) steps.push(...part);
    else steps.push({ kind: "request", title: `${route} llama a ${key}`, detail: "No se encontró ese endpoint en el código.", from: at, to: at, tables: [], infra: [] });
  }
  if (page.calls.length > MAX_CALLS) {
    steps.push({ kind: "response", title: `Y ${page.calls.length - MAX_CALLS} llamadas más`, detail: "Se muestran las primeras para que el recorrido siga legible.", from: at, to: at, tables: [], infra: [] });
  }
  if (!page.calls.length) {
    steps.push({ kind: "response", title: "No llama al servidor", detail: "Trabaja con datos del navegador o con contenido propio.", from: at, to: at, tables: [], infra: [] });
  }
  return steps;
}
