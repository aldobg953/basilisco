// Types mirror the snapshot JSON written by tools/atlas/atlas_engine.
// The UI only projects this data: nothing here is specific to any product's domains.

export type Status = "verified" | "implemented" | "in_progress" | "blocked" | "planned" | "deprecated" | "unknown";
export const STATUS_ORDER: Status[] = ["verified", "implemented", "in_progress", "blocked", "planned", "deprecated", "unknown"];

export interface Evidence {
  ref: string;
  kind: string;
  ok: boolean | null;
  label: string;
  file: string | null;
  line: number | null;
  summary?: string;
  layer?: string;
}

export interface Domain {
  id: string;
  name: string;
  kind: "core" | "supporting" | "foundation" | "discovered";
  summary: string;
  responsibility: string;
  glossary?: { term: string; meaning: string }[];
  declared: boolean;
  source: string | null;
  status_counts: Partial<Record<Status, number>>;
  structure: {
    modules: { module: string; path: string; layer: string }[];
    endpoints: string[];
    tables: string[];
    workers?: string[];
    loc: number;
  };
}

export interface TestRef {
  path: string;
  layer: string | null;
  ok: boolean;
  how: string;
  result?: "passed" | "failed" | "skipped";
}

export interface Capability {
  id: string;
  domain: string;
  name: string;
  summary: string;
  group: string;
  actors: string[];
  requires: string[];
  produces: string[];
  depends_on: string[];
  blocked_by: string[];
  blocking?: string[];
  completion?: string[];
  lifecycle: string;
  plan_source: string | null;
  status: Status;
  status_reason: string;
  evidence: Evidence[];
  sources?: Evidence[];
  tests: TestRef[];
  ladder: {
    code: "complete" | "partial" | "missing" | "none";
    unit_tests: boolean;
    integration_tests: boolean;
    executed: { passed: number; failed: number; skipped: number; source?: unknown } | null;
  };
  undeclared?: boolean;
}

export interface Rule {
  id: string;
  domain: string;
  title: string;
  condition: string;
  exceptions: string;
  outcome: string;
  capabilities: string[];
  domains: string[];
  certainty: "confirmed" | "inferred" | "planned" | "stale";
  declared_certainty: string;
  evidence: Evidence[];
}

export interface Explanation {
  kind: string;
  title: string;
  why: string;
  data: string;
  operations: string;
  failure: string;
  mode: string;
  lifecycle: string;
  certainty: "confirmed" | "unconfirmed" | "planned";
  evidence: Evidence[];
  source: string;
}

export interface Relationship {
  id: string;
  from: string;
  to: string;
  kinds: Record<string, number>;
  weight: number;
  evidence: { kind: string; file: string; line: number; detail: string }[];
  structural: boolean;
  explanations: Explanation[];
}

export interface FlowStep {
  index: number;
  domain: string;
  title: string;
  detail: string;
  kind: string;
  mode: string;
  branches: { when: string; outcome: string }[];
  evidence: Evidence[];
  grounded: boolean;
}

export interface Flow {
  id: string;
  domain: string;
  name: string;
  summary: string;
  trigger: string;
  capabilities: string[];
  nature: string;
  steps: FlowStep[];
  grounded_steps: number;
}

export interface Issue {
  severity: "warning" | "undeclared" | "info";
  subject: string;
  message: string;
}

export interface SnapshotMeta {
  id: string;
  /** Product name, copied from atlas.toml by the build. */
  product: string;
  sha: string;
  short: string;
  date: string;
  author: string;
  subject: string;
  kind: "commit" | "worktree";
  branch?: string;
  dirty?: boolean;
  label?: string | null;
  integrated: boolean;
  knowledge_mode: string;
  built_at: string;
  knowledge_hash: string;
  repo_url?: string | null;
  test_run: { sha: string; recorded_at: string; note: string; totals: Record<string, number> } | null;
}

export interface SystemPart {
  id: string;
  name: string;
  kind?: string;
  audience?: string;
  tech?: string;
  repo?: string;
  summary?: string;
  role?: string;
  evidence: Evidence[];
  endpoints: (Evidence & { how?: "rule" | "declared" })[];
}

export interface SystemDecl {
  source: string | null;
  backend: { name?: string; kind?: string; summary?: string };
  clients: SystemPart[];
  infrastructure: SystemPart[];
  internal?: Evidence[];
  unassigned?: string[];
}

export interface EndpointTrace {
  nodes: {
    module: string;
    qual: string;
    layer: string;
    file: string;
    line: number;
    doc: string;
    depth: number;
    parent: number | null;
    tables: string[];
    uses: string[];
  }[];
  truncated: boolean;
}

export interface ModuleNode {
  module: string;
  path: string;
  doc: string;
  loc: number;
  imports: string[];
}

export interface DbTable {
  name: string;
  kind: "table" | "view";
  zone: string;
  at: [number, number];
  title: string;
  purpose: string;
  rows: Record<string, string | number | boolean>[];
  columns: { name: string; type: string; nullable: boolean; default: string | null; origin: string }[];
  pk: string[];
  uniques: string[][];
  checks: { name: string; sql: string }[];
  rls: boolean;
  policies: { name: string; sql: string; origin: string }[];
  triggers: { name: string; when: string; event: string; function: string; args: string[]; origin: string }[];
  grants: Record<string, Record<string, true | string[]>>;
  changes: string[];
  /** Only while an option is on the map. */
  state?: "nueva" | "cambia" | "decidida";
}
export interface DbLink {
  id: string;
  kind: "fk" | "reads";
  /** Only in a proposal: who would watch this link. */
  guard?: "llave" | "trigger";
  proposed?: boolean;
  from: string;
  to: string;
  columns?: string[];
  target_columns?: string[];
  on_delete?: string | null;
  origin: string;
  meaning?: string;
}
export interface DbEndpoint { id: string; summary: string; origin: string; tables: Record<string, { mode: "R" | "W" | "RW"; via: string[] }> }
export interface DbTour { id: string; title: string; summary: string; steps: { title: string; tables: string[]; text: string }[] }
type Row = Record<string, string | number | boolean>;
export interface DbOption {
  id: string; title: string; how: string; pros: string; cons: string; cost: string; today: string; conflicts: string;
  tables?: { name: string; zone: string; at: [number, number]; title: string; purpose: string; pk: string[]; columns: [string, string][]; rows: Row[] }[];
  changes?: Record<string, { before: string; after: string; why: string; rows?: Row[] }>;
  links?: { from: string; to: string; columns: string; guard: "llave" | "trigger"; meaning: string }[];
  trigger_links?: string[];
  steps: { short: string; text: string; tables: string[]; notes?: Record<string, string>; rejected?: string[]; rows?: { table: string; title?: string; rows: Row[] }[]; guard?: { kind: string; text: string } }[];
}
export interface DbDecision { id: string; title: string; problem: string; source: string; note: string; situations: string[]; options: DbOption[]; /** Only the chosen option is kept. */ decided?: boolean; /** Decided decision whose tables it is drawn on. */ base?: string }
/** Schema 5+: the database as the migrations leave it, plus knowledge/database.toml. */
export interface Database {
  owners: Record<string, { title: string; color: string }>;
  zones: { id: string; title: string; color: string; summary: string }[];
  tables: DbTable[];
  links: DbLink[];
  endpoints: DbEndpoint[];
  tours: DbTour[];
  proposed?: { decisions: DbDecision[]; zones: Database["zones"]; owners: Database["owners"]; roadmap: { title: string; items: { id: string; title: string; covers: string; state: "decidida" | "ahora" | "falta" }[] }[] };
  columns: Record<string, string>;
  types: Record<string, string>;
  roles: Record<string, string>;
  functions: Record<string, string>;
}

export type PlanState = "done" | "doing" | "next" | "undecided" | "dropped";
export interface PlanItem {
  id: string; title: string; summary: string; goal: string; state: PlanState; order: number;
  domains: string[]; capabilities: string[]; depends_on: string[]; blocked_by: string[];
  decision: string | null; problems: string[]; done_when: string[];
  before: string; after: string; example: string;
  /** Lives in an unmerged branch or PR. */
  provisional: boolean;
  sources: Evidence[]; blocking: string[];
}
export interface PlanDecision {
  id: string; title: string; problem: string; state: "open" | "decided"; choice: string | null;
  reason: string; consequences: string; sources: Evidence[];
  /** The same example cases for every option. */
  cases: string[];
  options: { id: string; title: string; how: string; pros: string; cons: string; cost: string; recommended: boolean; answers: string[] }[];
}
export type ProblemType = "error" | "security" | "performance" | "accessibility" | "data" | "debt" | "missing-test" | "contradiction";
export type Severity = "critical" | "high" | "medium" | "low";
export type ProblemState = "open" | "decided" | "doing" | "resolved" | "discarded";
export interface Problem {
  id: string; title: string; summary: string; type: ProblemType;
  severity: Severity; severity_reason: string;
  affects: string; example: string; certainty: "verified" | "suspected"; verified_how: string;
  domains: string[]; capabilities: string[]; evidence: Evidence[];
  solution: string; decision: string | null; plan: string[]; check: string;
  state: ProblemState; state_reason: string;
  resolved_commit: string | null; resolved_check: string | null;
}
export interface Permission { id: string; action: string; who: string; enforced: "yes" | "no" | "partial"; how: string; evidence: Evidence[] }

export interface Snapshot {
  database?: Database;
  schema: number;
  meta: SnapshotMeta;
  structure: {
    endpoints: { method: string; path: string; module: string; function: string; file: string; line: number; summary: string; dependencies: string[]; validates: string[]; services: string[]; max_duration?: number | null; calls?: string[]; status_code?: number | null; trace?: EndpointTrace }[];
    tables: { table: string; class: string; module: string; path: string; line: number; doc: string; kind?: string; columns: string[]; foreign_keys: { column: string; target: string; target_table: string; ondelete: string | null }[] }[];
    tests: { path: string; layer: string; count: number }[];
    worker_tasks?: { module: string; function: string; line: number; doc: string }[];
    // Schema 2+: modules with their app imports. Older snapshots lack it.
    modules?: ModuleNode[];
    pages?: { route: string; kind: "page" | "layout" | "not-found" | "loading" | "error"; file: string; client: boolean; layout: string | null; storage: string[]; components: string[]; calls: { method: string; path: string; file: string; line: number }[] }[];
    env?: { name: string; uses: { file: string; line: number }[]; documented: boolean }[];
    storage?: { key: string; uses: { file: string; line: number; mode: "R" | "W" | "RW" }[] }[];
    schemas?: { name: string; module: string; file: string; line: number; fields: { name: string; type: string }[]; used_by: string[] }[];
    warnings?: { file: string; line: number; message: string }[];
    /** Display names of the infrastructure ids an endpoint can reach ("postgres" -> "PostgreSQL"). */
    service_names?: Record<string, string>;
    markers?: { file: string; line: number; text: string }[];
    totals: Record<string, number>;
  };
  knowledge: {
    domains: Domain[];
    capabilities: Capability[];
    rules: Rule[];
    relationships: Relationship[];
    flows: Flow[];
    issues: Issue[];
    status_criteria: Record<Status, string>;
    system?: SystemDecl;
    plan?: { items: PlanItem[]; decisions: PlanDecision[] };
    problems?: Problem[];
    glossary?: { term: string; meaning: string; evidence: Evidence[] }[];
    permissions?: Permission[];
    product?: { purpose: string; users: { name: string; need: string }[] };
  };
}

export interface Diff {
  from: string;
  to: string;
  domains: { added: string[]; removed: string[]; changed: string[] };
  capabilities: { added: string[]; removed: string[]; status_changed: { id: string; from: Status; to: Status }[] };
  rules: { added: string[]; removed: string[]; certainty_changed: { id: string; from: string; to: string }[] };
  flows: { added: string[]; removed: string[] };
  relationships: { added: string[]; removed: string[]; changed: { id: string; from: number; to: number }[] };
  endpoints: { added: string[]; removed: string[] };
  tables: { added: string[]; removed: string[] };
  tests: { files_added: string[]; files_removed: string[]; functions_delta: number };
  /** Added in schema 6; older engine diffs may lack them. */
  pages?: { added: string[]; removed: string[] };
  plan?: { added: string[]; removed: string[]; state_changed: { id: string; from: PlanState; to: PlanState }[] };
  problems?: { added: string[]; removed: string[]; state_changed: { id: string; from: ProblemState; to: ProblemState }[] };
  empty: boolean;
}

export interface IndexEntry extends SnapshotMeta {
  file: string;
  status_counts: Partial<Record<Status, number>>;
  totals: Record<string, number>;
  diff_from_previous: Diff | null;
}

export interface Iteration {
  id: string;
  agent?: string;
  date?: string;
  goal?: string;
  branch?: string;
  pr?: string;
  domains?: string[];
  capabilities?: { id: string; change?: string; note?: string }[];
  rules?: string[];
  relationships?: string[];
  evidence?: string[];
  verification?: { command: string; result: string; summary?: string }[];
  pending?: string[];
  file: string;
  state: "integrated" | "provisional" | "declared";
  commit_checks: { sha: string; exists: boolean; integrated: boolean }[];
  claim_checks: { claim: string; ok: boolean; note?: string }[];
}

export interface AtlasIndex {
  schema: number;
  generated_at: string;
  integration_ref: string;
  snapshots: IndexEntry[];
  latest: string | null;
  iterations: Iteration[];
}

const cache = new Map<string, Promise<Snapshot>>();

const REBUILD = "Vuelve a generarlo con: python3 tools/atlas/atlas.py build";

/** Reads a JSON file and turns a missing file or an HTML fallback page into a clear message. */
async function readJson<T>(url: string, what: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try { res = await fetch(url, init); } catch { throw new Error(`No se pudo leer ${what}: no hay conexión con el servidor del Atlas. ${REBUILD}`); }
  if (!res.ok) throw new Error(`No se encontró ${what} (error ${res.status}). ${REBUILD}`);
  try { return await res.json(); } catch { throw new Error(`${what[0].toUpperCase()}${what.slice(1)} no es un archivo válido. ${REBUILD}`); }
}

export function loadIndex(): Promise<AtlasIndex> {
  return readJson("/data/index.json", "el índice de versiones", { cache: "no-store" });
}

export function loadSnapshot(entry: IndexEntry): Promise<Snapshot> {
  const key = `${entry.id}:${entry.built_at}`;
  if (!cache.has(key)) {
    const p = readJson<Snapshot>(`/data/${entry.file}`, `la versión ${entry.short || entry.id}`);
    cache.set(key, p);
    p.catch(() => cache.delete(key)); // a failure must not be remembered
  }
  return cache.get(key)!;
}

// Client-side diff so any two snapshots can be compared, not only neighbours.
export function diffSnapshots(a: Snapshot, b: Snapshot): Diff {
  const ids = <T extends { id: string }>(xs: T[]) => new Set(xs.map((x) => x.id));
  const added = (sa: Set<string>, sb: Set<string>) => [...sb].filter((x) => !sa.has(x)).sort();
  const removed = (sa: Set<string>, sb: Set<string>) => [...sa].filter((x) => !sb.has(x)).sort();
  const ka = a.knowledge, kb = b.knowledge;
  // If only one side has a recorded test run, "verified" vs "implemented" reflects the run, not the code.
  const oneSidedRun = !!a.meta.test_run !== !!b.meta.test_run;
  const st = (s: Status) => (oneSidedRun && s === "verified" ? "implemented" : s);
  const da = ids(ka.domains), db = ids(kb.domains);
  const ca = new Map(ka.capabilities.map((c) => [c.id, c])), cb = new Map(kb.capabilities.map((c) => [c.id, c]));
  const ra = new Map(ka.rules.map((r) => [r.id, r])), rb = new Map(kb.rules.map((r) => [r.id, r]));
  const rela = new Map(ka.relationships.filter((r) => r.structural).map((r) => [r.id, r]));
  const relb = new Map(kb.relationships.filter((r) => r.structural).map((r) => [r.id, r]));
  const ea = new Set(a.structure.endpoints.map((e) => `${e.method} ${e.path}`));
  const eb = new Set(b.structure.endpoints.map((e) => `${e.method} ${e.path}`));
  const ta = new Set(a.structure.tables.map((t) => t.table)), tb = new Set(b.structure.tables.map((t) => t.table));
  const fa = new Map(a.structure.tests.map((t) => [t.path, t.count])), fb = new Map(b.structure.tests.map((t) => [t.path, t.count]));
  const sum = (m: Map<string, number>) => [...m.values()].reduce((x, y) => x + y, 0);
  const capsOf = (k: Snapshot["knowledge"], d: string) =>
    JSON.stringify(k.capabilities.filter((c) => c.domain === d).map((c) => [c.id, st(c.status)]).sort());
  const modsOf = (k: Snapshot["knowledge"], d: string) =>
    JSON.stringify((k.domains.find((x) => x.id === d)?.structure.modules ?? []).map((m) => m.module).sort());
  const d: Diff = {
    from: a.meta.id,
    to: b.meta.id,
    domains: {
      added: added(da, db),
      removed: removed(da, db),
      changed: [...da].filter((x) => db.has(x) && (capsOf(ka, x) !== capsOf(kb, x) || modsOf(ka, x) !== modsOf(kb, x))).sort(),
    },
    capabilities: {
      added: added(new Set(ca.keys()), new Set(cb.keys())),
      removed: removed(new Set(ca.keys()), new Set(cb.keys())),
      status_changed: [...ca.keys()]
        .filter((k) => cb.has(k) && st(ca.get(k)!.status) !== st(cb.get(k)!.status))
        .map((k) => ({ id: k, from: ca.get(k)!.status, to: cb.get(k)!.status })),
    },
    rules: {
      added: added(new Set(ra.keys()), new Set(rb.keys())),
      removed: removed(new Set(ra.keys()), new Set(rb.keys())),
      certainty_changed: [...ra.keys()]
        .filter((k) => rb.has(k) && ra.get(k)!.certainty !== rb.get(k)!.certainty)
        .map((k) => ({ id: k, from: ra.get(k)!.certainty, to: rb.get(k)!.certainty })),
    },
    flows: { added: added(ids(ka.flows), ids(kb.flows)), removed: removed(ids(ka.flows), ids(kb.flows)) },
    relationships: {
      added: added(new Set(rela.keys()), new Set(relb.keys())),
      removed: removed(new Set(rela.keys()), new Set(relb.keys())),
      changed: [...rela.keys()]
        .filter((k) => relb.has(k) && JSON.stringify(rela.get(k)!.kinds) !== JSON.stringify(relb.get(k)!.kinds))
        .map((k) => ({ id: k, from: rela.get(k)!.weight, to: relb.get(k)!.weight })),
    },
    endpoints: { added: added(ea, eb), removed: removed(ea, eb) },
    tables: { added: added(ta, tb), removed: removed(ta, tb) },
    tests: {
      files_added: added(new Set(fa.keys()), new Set(fb.keys())),
      files_removed: removed(new Set(fa.keys()), new Set(fb.keys())),
      functions_delta: sum(fb) - sum(fa),
    },
    empty: false,
  };
  const pa = new Set((a.structure.pages ?? []).filter((p) => p.kind === "page").map((p) => p.route));
  const pb = new Set((b.structure.pages ?? []).filter((p) => p.kind === "page").map((p) => p.route));
  d.pages = { added: added(pa, pb), removed: removed(pa, pb) };
  const mapOf = <T extends { id: string; state: string }>(xs: T[] | undefined) => new Map((xs ?? []).map((x) => [x.id, x.state]));
  const changed = <S extends string>(ma: Map<string, string>, mb: Map<string, string>) =>
    [...ma.keys()].filter((k) => mb.has(k) && ma.get(k) !== mb.get(k)).map((k) => ({ id: k, from: ma.get(k) as S, to: mb.get(k) as S }));
  const pla = mapOf(ka.plan?.items), plb = mapOf(kb.plan?.items), pra = mapOf(ka.problems), prb = mapOf(kb.problems);
  d.plan = { added: added(new Set(pla.keys()), new Set(plb.keys())), removed: removed(new Set(pla.keys()), new Set(plb.keys())), state_changed: changed<PlanState>(pla, plb) };
  d.problems = { added: added(new Set(pra.keys()), new Set(prb.keys())), removed: removed(new Set(pra.keys()), new Set(prb.keys())), state_changed: changed<ProblemState>(pra, prb) };
  d.empty =
    !d.domains.added.length && !d.domains.removed.length && !d.domains.changed.length &&
    !d.capabilities.added.length && !d.capabilities.removed.length && !d.capabilities.status_changed.length &&
    !d.rules.added.length && !d.rules.removed.length && !d.relationships.added.length && !d.relationships.removed.length &&
    !d.relationships.changed.length && !d.endpoints.added.length && !d.endpoints.removed.length &&
    !d.tables.added.length && !d.tables.removed.length && d.tests.functions_delta === 0 &&
    !d.pages.added.length && !d.pages.removed.length && !d.plan.added.length && !d.plan.removed.length && !d.plan.state_changed.length &&
    !d.problems.added.length && !d.problems.removed.length && !d.problems.state_changed.length;
  return d;
}

export function evidenceUrl(meta: SnapshotMeta | undefined, ev: { file: string | null; line: number | null }): string | null {
  if (!meta?.repo_url || !ev.file) return null;
  const ref = meta.kind === "worktree" ? meta.branch || meta.sha : meta.sha;
  return `${meta.repo_url}/blob/${ref}/${ev.file}${ev.line ? `#L${ev.line}` : ""}`;
}

/** A date that may be missing or invalid (provisional records have no commit). */
export function fmtDate(s: string | undefined): string {
  const t = s ? new Date(s) : null;
  return t && !Number.isNaN(t.getTime()) ? t.toLocaleString("es") : "sin fecha";
}

/** "1 módulo" / "2 módulos": the count with its word in the right number. */
export function pl(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}
