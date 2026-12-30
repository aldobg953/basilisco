# Sinapsis — reglas del proyecto (léelas antes de escribir código)

Hackathon "Super Intelligence" Chihuahua 2026, track **SI for the Real World** (Escuelita Maker). Equipo "Basilisco": Aldo, Walter, Jorge. **Congelamiento de código y entrega: 28-nov-2026, 19:00 hora de Chihuahua.**

**Sinapsis es un gimnasio para la mente.** Lo que pasa en el aula física (voz y papel) entra al sistema. Sale un diagnóstico por alumno (materia + metacognición), misiones fuera de la pantalla y el papeleo del maestro. El diseño se basa en el ciclo chino papel → datos → papel, sin su vigilancia.

**Alcance:** [`docs/alcance.md`](docs/alcance.md) decide qué entra al demo y qué queda como visión. Si algo choca con ese archivo, gana ese archivo. Investigación y datos con fuentes: [`docs/README.md`](docs/README.md).

---

## Rule #1 — forbidden word
NEVER write "AI", "IA" or "inteligencia artificial" anywhere: code, identifiers, UI, prompts, comments, commits, file names, docs, source titles, URLs. Use **"SI"** (Super Intelligence) or neutral words ("modelo", "motor"). Do not install the npm package `ai` (Vercel); use the vendor SDKs directly.
Check before every commit: `grep -rniE '\b(ai|ia)\b|inteligencia artificial|artificial intelligence' --exclude-dir={node_modules,.next,.git} .` must print nothing new.

## Rule #2 — no emojis: Material Symbols icons
NEVER use emojis in UI, button text, titles or copy. Always use `<Icono nombre="..." />` from `@/components/ui` (Material Symbols **Rounded**, Fill 0 · Weight 400 · Grade 0 · Optical size 24; the font is served from `app/fonts/`). Names at https://fonts.google.com/icons (e.g. `mic`, `print`, `flag`, `check`, `photo_camera`, `school`). Use `relleno` for active states and `etiqueta` when the icon stands alone.

## Rule #3 — visual style
- **Inter, never thin.** Use weights 400 (body and large titles), 500 (emphasis) and 600–800 (short labels, the "SI" of the logo). Never 100–300: `font-light`, `font-extralight` and `font-thin` are remapped to 400 in `globals.css`.
- **Subtle only.** No colored shadows and no strong shadows (max: black at 5–12 %, 1–2 px). No glows, no text-shadow.
- **ElevenLabs-like surfaces.** White background, gray `#f7f7f8` surfaces, 1 px lines `#e6e6e9`; color lives in images (tiles), not in pastel boxes with colored borders. Sinapsis blue `#2340c8` is the only strong accent. No purple. Reuse `@/components/ui` (see `/estilo`).
- CSS Modules don't work in this repo (turbopack rule in `next.config.ts`): use a plain CSS file with a unique class prefix.

## Rule #5 — one page header
Every page starts with `<EncabezadoPagina contexto titulo acciones />` from `@/components/ui`. No custom `<h1>` blocks, no per-page "← volver" links (the top bar `app/_componentes/BarraSuperior.tsx` shows breadcrumbs). Page actions go in `acciones`, on the right.

## Rule #4 — UI copy is for humans, not a spec
The screen shows what to do; it does not explain the product's principles. NEVER put in the UI:
- Disclaimers or design rationale: "Espejo privado para el maestro", "Sin rankings", "no contra otros alumnos", "Solo para el maestro", "el modelo no califica", "Guía para conversar, no un ranking". These are pitch/docs material.
- Meta-instructions about how to read the screen: "Orden alfabético", "Cada número se lee junto a…", "Toca un grupo para…".
- Subtitles that repeat the title, or "Datos ficticios" on every page (one place only: the sidebar footer).
Rules: titles of 1–4 words, one optional short line under a section only if it adds a fact (a date, a count). Labels name things ("Promedio del grupo 3"), they don't justify them. Privacy is shown by design (no ranking, no biometrics), not announced on each screen.

## Commands
```bash
npm install
cp .env.example .env.local   # ANTHROPIC_API_KEY, GEMINI_API_KEY (optional: CLAUDE_MODEL, GEMINI_MODEL)
npm run dev                  # http://localhost:3000
npm run build                # required before pushing code
npm run lint
npm run db:levantar && npm run db:esquema && npm run db:sembrar   # registro en Postgres (db/README.md)
npm run db:probar            # prueba del esquema en una base desechable
npm run motor:probar         # pruebas del motor (sin base)
```
There are no tests. Verify by running `npm run build` and walking the flow: `/clase` → `/revision` → `/panel` → download the Word file.
Without keys the panel (`/panel`) still works on demo data (`lib/demo.ts`); the `/api/*` routes fail.
Production (https://sinapsis-green.vercel.app) has both keys and runs live; it uses `GEMINI_MODEL=gemini-3.6-flash` because `gemini-3.8-flash` returned 503 (high demand) on 28-nov. When testing locally, unset `ANTHROPIC_AUTH_TOKEN` and `ANTHROPIC_BASE_URL` first (agent harness vars, never used by the product).

## Code map
| Path | What it does |
|---|---|
| `app/page.tsx` | Root `/` re-exports the landing (`app/inicio/page.tsx`) |
| `app/panel/page.tsx` | Teacher panel at `/panel`: voice × paper quadrants, diagnosis, missions, Word download |
| `app/composer/**` + `app/api/composer/**` | Student chat: shared engine `_motor/`, university (live model, guion fallback) and primary (guided chips) |
| `app/clase/page.tsx` + `app/api/clase/route.ts` | Record the class (MediaRecorder) → Gemini → `SesionClase` |
| `app/revision/page.tsx` + `app/api/revision/route.ts` | Photos of handwritten sheets → Claude → `RevisionPapel[]` |
| `app/api/analisis/route.ts` | Diagnosis + mission per student + weekly plan (`Analisis`) |
| `app/api/papeleo/route.ts` | Builds the `.docx` (package `docx`) for the teacher to review and sign |
| `lib/tipos.ts` | **Shared contract**: Zod schemas = TS types + model output format |
| `lib/almacen.ts` | localStorage store + `calcularMetricas` (quadrants). Pages talk to each other ONLY through here |
| `lib/claude.ts` / `lib/gemini.ts` | Server-only model clients: `claudeJSON(schema, contenido, system)`, `geminiAudioJSON(schema, audio, instrucciones)` |
| `lib/grupo.ts` / `lib/demo.ts` | Fictional groups (`ALUMNOS` primaria, `GRUPO_UNI` universidad) and seed data |
| `lib/grupo-prompt.ts` | Picks the group for the prompts from `grupoId` (`primaria` default, `universidad`) |
| `app/universidad/**`, `app/rutina/` | University client (example data) and the "Tu rutina de hoy" vision screen |
| `db/` | Postgres schema (`esquema.sql`, source of truth), its tests, seed docs and client contracts (`db/README.md`) |
| `lib/registro/**` + `app/api/registro/**` | Evidence registry: data layer and routes; `contrato.ts` is the Zod contract for the new clients. 503 without `DATABASE_URL` |
| `lib/motor/**` | Pure TypeScript engine: fraction error simulators, exact estimation, next-problem designer (`node --test`) |
| `docs/` | Research, data and scope. **Read-only for coding agents** |

## Atlas (shared memory of the project)
`tools/atlas` explains what exists, what comes next and what is broken. It is not part of the app. Guide: `tools/atlas/README.md`.
- **Before changing code**, read the area: `python3 tools/atlas/atlas.py context <domain | file | problem | plan item>` (no argument: overview). If the code disagrees, the code wins: fix the declaration.
- **After a change in behavior**, update `tools/atlas/knowledge/`, run `python3 tools/atlas/atlas.py check --strict` and record it with `python3 tools/atlas/atlas.py iteration <slug>`.

## Ownership (do not step on each other in git)
| Who | Role | Files |
|---|---|---|
| **Walter** | Tech: system, data, models, and the "improvement" structure (how each student's progress is measured over time, gym-style) | `lib/**` (except `lib/grupo.ts`, `lib/demo.ts`), `app/api/**` |
| **Jorge** | Research, docs and scope (what goes into the demo vs. vision) | `docs/**`, `README.md`, `lib/grupo.ts`, `lib/demo.ts` |
| **Aldo** | Brand, identity, personality and product (look, voice, experience) | `app/**/page.tsx`, `app/layout.tsx`, `app/globals.css`, `public/**`, UI components |
| Shared — ask first | | `lib/tipos.ts`, `AGENTS.md` |

- Prompts in `app/api/**` belong to Walter; their **tone and personality** are Aldo's. Changing Sinapsis's voice → tell both.
- If your task needs someone else's file, ask the owner (or propose the diff) before touching it.

## Rules for coding agents
1. Stay inside the paths of the person you are working for. Shared files: propose the change, don't commit it unannounced.
2. Stage explicit paths only (`git add <paths>`); never `git add -A` / `git add .` — several agents share this tree. Small commits, `git pull --rebase` before every push, `npm run build` before pushing code.
3. Never invent figures. Any number shown in UI, prompts or pitch must come from `docs/` with its source; items marked "(sin verificar)", "(B)" or "(est.)" are not stated as fact.
4. Student data is always fictional. Never commit `.env.local` or real student photos/audio.
5. All UI text in Mexican Spanish. Keep identifiers in Spanish, consistent with the existing code.
6. Next.js 16 (see block below): read `node_modules/next/dist/docs/` before using a Next API; don't rely on memory.
7. Changing a schema in `lib/tipos.ts` breaks pages and prompts at once: update every consumer in the same change and tell the team.

## Product invariants (part of the pitch — do not break)
**Privacy**
- Audio is processed in memory and never stored.
- No voice fingerprint, cameras or biometrics. A turn is attributed to a student ONLY if the teacher said their name; otherwise "Alumno sin identificar".
- The teacher reviews and signs; the model never decides final grades.
- No student rankings or public scores, ever. Reports are a private mirror for the teacher.

**Pedagogy**
- Never hand the student the answer: hints and similar exercises only.
- The error type the model detects is a **hypothesis** for the teacher to confirm (allow "no sé").
- Metacognition: the student writes the cause of their error first ("yo creo que me equivoqué porque…"), before seeing the model's hypothesis.
- Missions happen off-screen (home, street, yard), use the student's interests, and ask for minimal evidence on paper — not photos of the child. Primary-school homework limits (China's 双减 rules, our reference): nothing written at home for 1st–2nd grade, on average ≤ 60 min **per day** of written homework (all subjects) for 3rd–6th — Sinapsis is stricter: one mission of ~15 min, no asking parents to grade.
- Curriculum vocabulary is NEM: *campo formativo*, *contenido*, *PDA* (Proceso de Desarrollo de Aprendizaje). Not "aprendizaje esperado" (2017 plan).

## Known technical limits (verified in `docs/investigacion/04`)
- Gemini inline request ≤ 20 MB; Gemini downsamples audio to 16 kbps → record at `audioBitsPerSecond: 16000` and keep live clips short.
- Claude images: ≤ 10 MB each, useful long side 2,576 px → downscale in the browser (JPEG ~0.8) before upload.
- Vercel request body ≤ 4.5 MB by default; route `maxDuration` is 120 s.
- localStorage mixes live data with demo seed data (see `docs/investigacion/04` §2.5).

## Glossary
- **Cuadrante**: voice × paper bucket per student — `domina`, `callado-bien`, `parece-que-entiende`, `rezago-oculto` (`lib/almacen.ts`).
- **Misión**: off-screen activity built on the student's interests; may connect to a local trade (*misiones de oficios*).
- **Papeleo**: weekly plan + per-student report in Word for the teacher to sign.
- **NEM / PDA / campo formativo**: Mexico's current curriculum (Nueva Escuela Mexicana) and its units.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
