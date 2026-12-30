// The system lens: the product drawn as domains (columns) and layers (rows),
// from screens down to the database that holds every table.
// Everything here is derived from the snapshot; nothing is specific to any product.

import type { Snapshot } from "./data";

export type Layer = "page" | "component" | "api" | "service" | "data" | "contract" | "core" | "script";
type Endpoint = Snapshot["structure"]["endpoints"][number];
type Table = Snapshot["structure"]["tables"][number];

export const LAYER_LABEL: Record<string, string> = {
  page: "Pantallas",
  component: "Componentes",
  api: "Endpoints",
  service: "Servicios",
  data: "Acceso a datos",
  contract: "Contratos",
  core: "Núcleo",
  script: "Scripts",
};

export interface ModuleInfo {
  module: string;
  path: string;
  doc: string;
  loc: number;
  layer: Layer;
  domain: string;
  imports: string[];
  importedBy: string[];
}

export interface SystemModel {
  modules: Map<string, ModuleInfo>;
  endpointsByModule: Map<string, Endpoint[]>;
  tablesByModule: Map<string, Table[]>;
  tableDomain: Map<string, string>;
  tables: Map<string, Table>;
  hasImports: boolean;
}

export function buildSystem(snap: Snapshot): SystemModel {
  const modules = new Map<string, ModuleInfo>();
  const nodes = new Map((snap.structure.modules ?? []).map((m) => [m.module, m]));
  for (const d of snap.knowledge.domains) {
    for (const m of d.structure.modules) {
      const node = nodes.get(m.module);
      modules.set(m.module, {
        module: m.module,
        path: m.path,
        doc: node?.doc ?? "",
        loc: node?.loc ?? 0,
        layer: (m.layer as Layer) ?? "core",
        domain: d.id,
        imports: node?.imports ?? [],
        importedBy: [],
      });
    }
  }
  for (const m of modules.values()) for (const t of m.imports) modules.get(t)?.importedBy.push(m.module);
  const endpointsByModule = new Map<string, Endpoint[]>();
  for (const e of snap.structure.endpoints) (endpointsByModule.get(e.module) ?? endpointsByModule.set(e.module, []).get(e.module)!).push(e);
  const tablesByModule = new Map<string, Table[]>();
  for (const t of snap.structure.tables) (tablesByModule.get(t.module) ?? tablesByModule.set(t.module, []).get(t.module)!).push(t);
  const tableDomain = new Map<string, string>();
  for (const d of snap.knowledge.domains) for (const t of d.structure.tables) tableDomain.set(t, d.id);
  return {
    modules,
    endpointsByModule,
    tablesByModule,
    tableDomain,
    tables: new Map(snap.structure.tables.map((t) => [t.table, t])),
    hasImports: !!snap.structure.modules,
  };
}

/** Short, readable name for a module: lib/registro/captura -> captura; app/api/clase/route -> clase. */
export function shortName(m: ModuleInfo): string {
  const parts = m.module.split("/");
  const leaf = parts[parts.length - 1];
  return ["route", "page", "index", "layout"].includes(leaf) && parts.length > 1 ? parts[parts.length - 2] : leaf;
}

export function endpointKey(e: { method: string; path: string }) {
  return `${e.method} ${e.path}`;
}
