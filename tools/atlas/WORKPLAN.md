# Atlas work plan (temporary, deleted before delivery)

Read `BRIEF.md` (the user's full assignment, in Spanish) first. It wins over this file.
The reference engine from HG (commit 2778cd1) is already copied here, unchanged.

Decisions taken by the user: DESTINO is this repo, base is `main` (8f2aa12), the Atlas lives in
this repo, and three app config files exclude `tools/` (already done by the coordinator).
The repo is public until its owner makes it private. NOBODY pushes. No PR. Local commits only.

## 1. Rules for every thread

- Reason and report in English. Inside `tools/atlas`, code, identifiers and commits are in English.
  Everything the Atlas shows (UI, TOML text, README, `context` output) is in plain Mexican Spanish,
  with correct spelling and accents and no emojis.
- AGENTS.md Rule #1 applies everywhere: never write the forbidden two-letter names or the long name
  of the technology. Use "SI", "modelo" or "motor". (Upstream URLs in package-lock.json are exempt.)
- You are the sub-orchestrator: you solve all the logic and write a plan with `path:line`, the exact
  change, edge cases and the verification command. Haiku agents (Agent tool, model haiku) write the
  code literally from it. If the plan does not fit or verification fails they stop and report; you
  fix the plan. After two failures of the same plan, escalate to the coordinator.
- Recycle first. Adjust the reference; create a piece only if none fits, and say why. Minimum code.
  Delete reference code that no longer applies (Python/SQLAlchemy/FastAPI readers).
- Touch only the paths you own. Need another path or a contract change: message the coordinator.
- Never read, print or store secrets or `.env*` files (except `.env.example`). Names of variables only.
- No app servers, browsers, deploys or production requests. No processes left behind. /tmp is RAM:
  use your worktree for anything large.
- Small commits, no attribution lines, explicit paths in `git add`.
- Message the coordinator with t3_thread_send at each milestone (one line), when blocked, and when
  done. The final message lists the branch, commits, verification commands with their real output,
  and what is partial or missing. Do not claim anything you did not run.

## 2. Ownership

| Thread | Branch | Owns |
|---|---|---|
| engine | `piece/atlas-engine` | `tools/atlas/atlas.toml`, `atlas.py`, `atlas_engine/**`, `extract/**`, `knowledge/iterations/_TEMPLATE.toml.txt` |
| knowledge | `piece/atlas-knowledge` | `tools/atlas/knowledge/**` (except the template) |
| web | `piece/atlas-web` | `tools/atlas/web/**` |
| coordinator | `piece/atlas` | integration, README, AGENTS.md, app config, history, final verification |

## 3. Shared contract

### 3.1 Identifiers

- **Module id**: repo-relative path without extension, with `/`: `lib/registro/captura`,
  `app/api/revision/route`, `app/panel/page`. `index.ts` keeps its name (`lib/motor/index`).
- **Symbol**: `symbol:lib/registro/captura:registrarHoja` (`Class.method` for methods). Exported and
  top-level functions, components, hooks, classes and constants all count.
- **Endpoint**: `endpoint:POST /api/registro/grupos/{grupoId}/hojas`. Next's `[x]` becomes `{x}`.
- **Page**: `page:/alumno/{id}`. **Table or view**: `table:hoja_x`. **SQL function**: `function:borrar_persona`.
- **Env variable**: `env:DATABASE_URL`. **Browser key**: `storage:sinapsis:sesiones`.
- **Other**: `file:path:LINE`, `doc:docs/alcance.md#heading words`, `test:lib/motor/estimar.test.ts::test name`,
  `pr:#2`, `issue:#1`, `commit:8f2aa12`, `decision:<plan id>`. `file:` accepts any tracked file and
  fails if the line is beyond its end. `commit:` is checked with git.
- `owns` in a domain is a list of path prefixes: `lib/registro`, `app/api/registro`; `x!` = only that module.
- Domain ids: `sheets` Hojas, `class` Clase (voz), `panel` Panel y papeleo, `groups` Grupo y alumnos,
  `registry` Registro de evidencia, `engine` Motor de fracciones, `families` Familias y fichas,
  `student-chat` Chat del alumno, `university` Universidad, `showcase` Presentación, `platform` Plataforma.

### 3.2 `atlas.toml` (the only place for names, paths, ref and port)

`name = "Sinapsis"`, `port = 8777`, `refs = ["origin/develop", "origin/main", "main"]`,
`code = ["app", "components", "lib", "scripts"]`, `pages = "app"`, `schema = ["db/esquema.sql"]`,
`docs = ["docs", "db", "README.md", "AGENTS.md"]`, `tests = [...]`, and `[layers]` mapping path patterns to layers.
The build copies `name` to `meta.product`; the web never hardcodes it. Vite reads the port from here.

### 3.3 Snapshot

Same shape as the reference (`web/src/data.ts` is the type of record) with these changes. `schema = 6`.

- `layer` is one of `page | component | api | service | data | contract | core | script`.
  `service` = server/domain logic; `data` = code that touches SQL, storage or browser storage.
- `structure.endpoints[]` adds `validates: string[]` (Zod schemas used on the input), `services: string[]`
  (ids of infrastructure reached, e.g. `claude`), `max_duration`. `dependencies` lists access checks; today it is
  always empty, and that is a finding, not a bug.
- `structure.pages[]` adds `client: boolean`, `layout: string | null`, `storage: string[]`, `components: string[]`,
  and `kind` is `page | layout | not-found | loading | error`. Shared layouts are not counted as pages.
- `structure.env[]`: `{ name, uses: [{ file, line }], documented: boolean }` (names only).
- `structure.storage[]`: `{ key, uses: [{ file, line, mode: "R"|"W"|"RW" }] }` for localStorage keys.
- `structure.schemas[]`: `{ name, module, file, line, fields: [{ name, type }], used_by: string[] }` for Zod.
- `structure.warnings[]`: `{ file, line, message }`: whatever a reader could not understand.
- `structure.markers[]`: `{ file, line, text }` for TODO/FIXME comments (a clue, never a problem by itself).
- `structure.totals` adds `pages`, `components`, `schemas`, `env`, `functions`, `triggers`, `warnings`.
- `meta.product: string`.
- `knowledge.plan`: `{ items: PlanItem[], decisions: PlanDecision[] }`; `knowledge.problems: Problem[]`;
  `knowledge.glossary: { term, meaning, evidence }[]`; `knowledge.permissions: Permission[]`;
  `knowledge.product: { purpose, users: [{ name, need }] }`.

```ts
type PlanState = "done" | "doing" | "next" | "undecided" | "dropped";
interface PlanItem {
  id: string; title: string; summary: string; goal: string; state: PlanState; order: number;
  domains: string[]; capabilities: string[]; depends_on: string[]; blocked_by: string[];
  decision: string | null; problems: string[]; done_when: string[];
  before: string; after: string; example: string;
  provisional: boolean;               // lives in an unmerged branch or PR
  sources: Evidence[]; blocking: string[];   // computed
}
interface PlanDecision {
  id: string; title: string; problem: string; state: "open" | "decided"; choice: string | null;
  reason: string; consequences: string; sources: Evidence[];
  cases: string[];                    // the same example cases for every option
  options: { id: string; title: string; how: string; pros: string; cons: string; cost: string;
             recommended: boolean; answers: string[] }[];   // one answer per case
}
interface Problem {
  id: string; title: string; summary: string;
  type: "error" | "security" | "performance" | "accessibility" | "data" | "debt" | "missing-test" | "contradiction";
  severity: "critical" | "high" | "medium" | "low"; severity_reason: string;
  affects: string; example: string; certainty: "verified" | "suspected"; verified_how: string;
  domains: string[]; capabilities: string[]; evidence: Evidence[];
  solution: string; decision: string | null; plan: string[]; check: string;
  state: "open" | "decided" | "doing" | "resolved" | "discarded"; state_reason: string;
  resolved_commit: string | null; resolved_check: string | null;
}
interface Permission { id: string; action: string; who: string; enforced: "yes" | "no" | "partial"; how: string; evidence: Evidence[] }
```

Files: `knowledge/product.toml` (`[product]`, `[[users]]`, `[[glossary]]`, `[[permissions]]`),
`knowledge/plan.toml` (`[[items]]`, `[[decisions]]`), `knowledge/problems.toml` (`[[problems]]`).
TOML keys equal the field names; `sources`/`evidence` are lists of refs. `database.toml` and `proposed.toml`
keep the reference format, without the `hg.` schema. `database.toml` may omit examples per column only if
`[columns]` explains that column.

`check --strict` also fails when: a plan item or problem has no source/evidence, an id it links does not
exist, a decision's options do not answer every case, a problem is `resolved` without an existing commit
and a check, a page or endpoint is cited by no capability, or a module has no owner. SQL-reader and
TS-reader warnings are listed but fail strict only if they are not acknowledged in `atlas.toml`
(`[[acknowledged]] file, contains, reason`).

## 4. Thread briefs

### engine

Goal: `build`, `history`, `branch`, `diff`, `check`, `context`, `iteration` and `serve` work on this repo.

1. `atlas.toml` plus one config loader. Remove every tie listed in BRIEF section 4 and any other you find.
2. `extract/extract.mjs`: a Node script that parses with the TypeScript 5.9.3 compiler API
   (`ts.createSourceFile`; add a type checker only if imports cannot be resolved without it) and prints
   JSON. It resolves `typescript` from `tools/atlas/web/node_modules` (the web thread pins 5.9.3 there; run
   `npm --prefix tools/atlas/web i -D typescript@5.9.3` locally if missing, but do not commit web files).
   Never import from the app's node_modules. A clear error if it is not installed.
   It must read: imports (`@/` alias, relative, re-exports, dynamic), symbols, calls, JSX component use,
   route handlers and `maxDuration`, pages, layouts, not-found, `"use client"`, server actions and
   proxy/middleware if they ever appear, `fetch` calls with literal or template URLs matched to endpoints,
   Zod schemas and their fields, `process.env.X`, localStorage keys through constants, SQL text in strings
   and templates (table reads and writes, SQL functions called), Node tests (`test`, `it`, `describe`).
3. Replace `extract.py` and `dbaccess.py` with this; keep trace, but follow TypeScript calls:
   handler -> wrapper callbacks (`registro(() => ...)`, `transaccion((c) => ...)`) -> service -> SQL.
4. `dbschema.py`: read lower-case Postgres in `db/esquema.sql` with no schema prefix: tables, views,
   functions (with language, definer, reads, writes), static triggers, indexes, inline and composite foreign
   keys (`references escuela` means its primary key), checks, uniques, grants, RLS, and later
   `alter table`. `do $$ ... $$` blocks that build statements dynamically are warnings that say what they do.
   Expected today: 30 tables, 2 views, 28 functions, 43 static triggers, 4 unique indexes, RLS on none.
5. Statuses: keep the rules exactly. Only layers in INTEGRATION_LAYERS can verify. This repo has no
   integration tests of the app: `lib/motor/*.test.ts` are unit tests and `db/prueba.sql` is a schema test that
   verifies no app capability. Ingest JUnit from Node's reporter (`node --test --test-reporter=junit`).
6. Plan, problems, product and permissions: load, resolve, validate, and render in `context`:
   overview, domain, capability, flow, problem, plan item, decision, file path, unknown id (with suggestions,
   exit code 1).
7. `serve`: port from config; the watcher follows the configured paths. History reads the parser from
   the current checkout, never from the old revision.
8. Tests in `tools/atlas/atlas_engine/tests` with the standard library: a tiny fixture repo covering a
   route, a page, an aliased import, a wrapped callback, SQL in a template, composite foreign key,
   an undeclared route and a renamed symbol (both must fail strict).
Expected totals to prove, with an independent count: 26 pages, 23 endpoints (9 GET, 14 POST).
Until the knowledge branch lands, test with a minimal local declaration you do not commit.
Commit the config and extractor early and tell the coordinator, so the knowledge thread can use `check`.

### knowledge

Goal: a person who does not program understands what exists, what comes next and what is broken.

1. Start with ONE complete domain (`sheets`) as the quality sample and message the coordinator. Keep going
   without waiting.
2. Then the other domains, `system.toml` (clients: maestra, alumno, familia, visitante; infrastructure: Postgres,
   almacén de objetos, Claude, Gemini, navegador, Vercel), `database.toml` for all 30 tables and 2 views,
   `product.toml`, `plan.toml`, `problems.toml`. Use `proposed.toml` only if a database decision needs drawing.
3. Read the code for every claim. A description says what the code does today, in one plain sentence
   first. Cases the code does not cover go in `completion`. The registry is built and tested but production has
   no database; the UI runs on localStorage and sample data. Say so where it matters.
4. Plan sources: `docs/alcance.md`, `docs/para-walter.md`, `docs/investigacion/04-que-tenemos-y-que-falta.md`,
   `docs/datos/privacidad_etica.md`, `docs/mvp/plan.md`, PRs #1, #2, #3 (read them with `gh pr view/diff`).
   `docs/mvp/plan.md` is NOT approved: its items are `undecided`, and customer and provider are open
   decisions, each option with the same amount of detail. Work in PRs is `provisional`.
   Decided items come from `docs/alcance.md`. Do not turn research ideas into plans.
5. Problems: start from `docs/mvp/auditoria-2026-12-30.md`. Re-check each finding in the code yourself.
   `verified` only if the code (or a safe local command you ran) proves it: write how in `verified_how`.
   What only the earlier audit saw in production or in a browser is `suspected`, citing that document.
   Merge duplicates, link each one to its plan item. Add new ones you prove while reading.
   Security entries describe the risk and the fix, not instructions to exploit it.
6. Flows: at least the full sheet cycle, class recording, diagnosis and missions, Word, registry capture and
   correction, evaluation, university chat, primary guided practice. Include validation, errors and edges.
7. Rules come from AGENTS.md invariants, the SQL and the code, with exceptions. If the code breaks a rule,
   that is a `contradiction` problem. Permissions: today nobody signs in; say it plainly.
8. Record one iteration for this work with `atlas.py iteration`.
All examples are fictional and say so. Merge `piece/atlas-engine` into your branch when the coordinator tells you,
then `check --strict` must pass.

### web

Goal: the interface in BRIEF section 7, working on the contract above.

1. Pin `typescript` to 5.9.3 exactly in `web/package.json`; `typecheck` and `build` must pass.
2. Remove every tie to HG: names, colors, texts, fonts. Take the product name from `meta.product`. Visual identity
   from this repo: read `app/globals.css`, `docs/diseno/` and AGENTS.md Rule #3 (Inter, white and `#f7f7f8`
   surfaces, `#e6e6e9` lines, blue `#2340c8` as the only strong accent, no purple, weights 400-800). Self-contained:
   no Google Fonts request at run time. Icons: inline SVG or shapes, no icon font, no emojis.
3. Home (new default lens `home`): one screen with three columns: what exists, what comes next, what is broken.
   Counts and the few items that matter, each linking to its detail.
4. New lenses `plan` and `problems`, reusing Panel, StatusGlyph, chips and MapView pieces. Plan: columns done, doing,
   next, undecided, with dependencies and blocks visible, and open decisions compared side by side with equal detail.
   Problems: filters by severity, type, domain and state kept in the URL; each one links to its place on the map and to
   the work that will solve it. Provisional work is marked.
5. System scene: floors become screens, endpoints, services, data access, database; infrastructure at the sides
   (models, browser storage, object storage). Simulate both a request and a navigation (a page and what it calls).
   A 2D text alternative of the route is always readable. Lazy-load three.js. If WebGL is missing, show the 2D
   alternative.
6. Data lens: tables, plus browser keys and Zod contracts with where each comes from.
7. Global search over everything, legend, breadcrumbs, Esc goes back, hash links restore the exact view including
   filters. Status by color AND shape or text. Keyboard use, visible focus, AA contrast, prefers-reduced-motion.
   Must be readable at 1440 px and at 390 px (list first on phones; no horizontal page scroll).
8. Build against a small hand-written fixture snapshot that follows the contract (`web/fixtures/`, clearly fictional, not
   shipped in the build and removed before delivery). Do not open a browser: the coordinator does it on the Mac.
Explain each element in one plain sentence before technical data. No empty views: if a list is empty, say why.
