# Plan del MVP de Sinapsis

Estado: **propuesta, sin aprobar** (30-dic-2026). Base revisada: `main` en `8f2aa12`.

## 1. Qué se entrega

Una maestra real entra con su cuenta, da de alta su grupo, sube fotos de hojas, corrige la lectura, ve el diagnóstico y baja el Word. Todo queda en la base; nada depende del navegador.

**Entra:** acceso, alta de grupo, alumnos y permisos, hojas, corrección, diagnóstico, misiones, planeación, Word y borrado de un alumno.
**Se oculta:** voz, universidad, rutina, semáforo, vistas de familia y chats del alumno. El código se queda; salen del menú y piden sesión.
**No entra:** cobro en línea, registro libre de escuelas (las damos de alta nosotros) y vistas nuevas para dirección.

`docs/alcance.md` dice hoy que el registro no entra. Si se aprueba este plan, se actualiza ese archivo primero.

## 2. Lo que ya existe y se reutiliza

| Pieza | Dónde | Falta |
|---|---|---|
| Hoja a observaciones por ejercicio | `lib/registro/captura.ts:65` | Conectarla a la pantalla |
| Corrección y cambio de dueño de una hoja | `lib/registro/escrituras.ts:26` y `:80` | Conectarlas a la pantalla |
| Evaluación publicada por alumno | `lib/registro/evaluar.ts:106` | Sacar al modelo de la transacción |
| Misión y planeación guardadas | `lib/registro/disenar.ts:93` y `:127` | Llamarlas desde `/api/analisis` |
| Consentimiento y borrado | `db/esquema.sql:55` y `:1041` | Rutas y pantalla |

## 3. Las tres PR abiertas

| PR | Hallazgo | Propuesta |
|---|---|---|
| 1 `back/cola-demo` | Lo suyo ya está en `main` | Cerrarla |
| 2 `back/pendientes` | Sirven `56d4e59` (contenido y PDA), `85eec0a` (sin hojas no hay cuadrante) y `7ecf53a` (turnos del profesor). `4a95946` sobra al dejar localStorage | Tomar los tres commits y cerrarla |
| 3 `composer/primaria` | Choca con el chat de primaria que ya está en `main`; es de Walter | Dejarla en pausa: fuera del MVP |

## 4. Riesgos hallados al planear

1. **Atribución equivocada.** `lib/registro/captura.ts:105` compara el nombre de pila y toma la primera coincidencia. Con dos Sofías, la hoja puede quedar con la niña equivocada. Con grupos reales el modelo devolverá un UUID, que ahí no se compara.
2. **Solo fracciones.** Un ejercicio de otro tema se guarda como texto y nunca se valora: la hoja saldría con 0 aciertos y todo pendiente. El MVP debe guardar el acierto que confirme la maestra.
3. **Permiso tardío.** La foto llega al modelo antes de saber de quién es. La pantalla mostrará antes de subir qué alumnos no tienen permiso. Riesgo que queda: que alguien suba esa hoja de todos modos.
4. **Datos en la planeación.** Es una decisión de grupo: si nombra alumnos, su nombre podría sobrevivir al borrado. La planeación no llevará nombres.
5. **Base expuesta.** Las 30 tablas no tienen RLS. Si el proveedor publica una API automática sobre la base, hay que apagarla y activar RLS antes de cargar datos.

## 5. Orden de trabajo

| Bloque | Hilos | Depende de |
|---|---|---|
| 1 | A Base y acceso · B Hojas y modelos · E Orden y pruebas | Aprobación del plan |
| 2 | C Acceso y grupo (pantallas) · D Ciclo de la maestra (pantallas) | A y B integrados |
| 3 | Coordinador: integración, 3 revisiones de seguridad y rendimiento, e2e en la Mac | C y D integrados |

- Rama de integración: `develop`, creada desde `main` (hoy no existe). Cada hilo abre su PR contra `develop`.
- Al cerrar cada bloque: PDF con capturas a 1440 px, adjunto a la PR y al chat.
- `main` y producción: solo con aprobación de Jorge.
- RAM medida el 30-dic: 17 GiB disponibles. La fórmula da 6; el tope es 4. Se usan 3 hilos y luego 2.

## 6. Contrato que comparten los hilos

```ts
// lib/sesion.ts (hilo A)
docenteActual(): Promise<{ id: string; nombre: string; escuelaId: string } | null>
exigeDocente(): Promise<{ id: string; nombre: string; escuelaId: string }>   // 401 sin_sesion
exigeGrupo(q: Q, docenteId: string, grupoId: string): Promise<void>          // 404 si no es suyo
```

| Ruta | Cuerpo | Respuesta | Hilo |
|---|---|---|---|
| `GET /api/registro/grupos` | — | `{ grupos: [{ id, nombre, grado, ciclo, alumnos }] }` | A |
| `POST /api/registro/grupos` | `{ nombre, grado, ciclo }` | `{ grupoId }` | A |
| `POST /api/registro/grupos/[grupoId]/alumnos` | `{ alumnos: [{ nombrePila, intereses }] }` | `{ alumnos: Alumno[] }` | A |
| `POST /api/registro/alumnos/[id]/consentimientos` | `{ alcance, comprobante, versionAviso }` | `{ consentimientoId }` | A |
| `DELETE /api/registro/alumnos/[id]` | `{ fundamento }` | `{ solicitudId }` | A |
| `POST /api/revision` | `FormData`: `grupoId`, `imagenes` | `{ hojas: HojaDetalle[] }` | B |
| `GET /api/registro/hojas/[artefactoId]` | — | `HojaDetalle` | B |
| `POST /api/analisis` | `{ grupoId }` | `Analisis`, ya guardado | B |
| `POST /api/papeleo` | `{ grupoId }` | `.docx` | B |

`HojaDetalle = { artefactoId, alumnoId | null, tema, aviso | null, ejercicios: [{ itemId, orden, enunciado, respuesta, estado, correcto: boolean | null, confianza }] }`

Corregir un ejercicio usa `POST /api/registro/correcciones`, que ya existe, con `contenido: { respuesta, correcto }`. Cambiar de alumno usa `POST /api/registro/entregas`.

## 7. Instrucciones para los sub-orquestadores

Van en inglés porque los hilos razonan en inglés. Modelo: Sonnet 5.5, esfuerzo medio; escriben los agentes Haiku 5.5.

### Reglas comunes (se pegan en cada hilo)

```text
You are a sub-orchestrator for the Sinapsis MVP. Repo: basilisco. Reason and report in English;
UI copy, docs, commits and identifiers stay in Mexican Spanish.
Read first: AGENTS.md, docs/mvp/plan.md, then only the files your brief names.

How you work
1. Rebase on origin/develop. Check what already exists before planning; do not redo it.
2. Solve all the logic yourself first. Your plan lists each file as path:line, the exact change,
   edge cases and the verification command.
3. Haiku agents write all the code, following the plan literally. If the plan does not fit the
   code or verification fails, they stop and report. You fix the plan. After two failures of the
   same plan, escalate to me with your diagnosis.
4. Minimum viable code. Reuse existing functions and components/ui. No new dependency unless
   your brief names it.
5. Touch only the paths your brief owns. If you need another path, message me.

Rules that break the build or the product if ignored
- Never write the two-letter names or the long name of the technology listed in AGENTS.md
  Rule #1, anywhere. Use "SI" or "modelo". Run that grep before each commit.
- No emojis. No student rankings. The model never decides a final grade.
- Next.js 16: read node_modules/next/dist/docs/ before using a Next API.
- Fictional data only. No secrets in code, commits, logs or command arguments.
- No servers, no Playwright, no lhci, no deploys, no previews.
  Allowed: tsc, lint, unit tests, and one disposable Postgres 17 container in podman that you
  remove at the end. Do not touch the existing tarjeto-* containers.

Delivery
- Small commits in Spanish, no attribution lines. Stage explicit paths. One PR against develop.
- Message me with t3_thread_send at each milestone, when blocked and when done. The final message
  lists: PR URL, what you verified with the command output, and what is partial or missing.
```

### Hilo A: base y acceso

```text
Goal: a real teacher has an account, and can only reach their own groups.
Owns: db/**, scripts/**, lib/sesion.ts, lib/registro/{db,ciclo,ruta,escrituras,lecturas,ids}.ts,
app/api/registro/** (except registro/hojas/**), lib/registro/contrato.ts, proxy.ts, .env.example.

1. Migrations. scripts/db.mjs skips loading when the schema exists (cargarEsquema). Add numbered
   files in db/migraciones/ and a table that records which ran. esquema.sql stays the baseline.
2. Schema: link docente to escuela and to the auth user (unique). Enable RLS on every table with
   a policy only for sinapsis_app, so no other role can read. Index the foreign keys that
   evidencia_al, v_revision_papel and the cascading deletes use; justify each with EXPLAIN.
3. lib/sesion.ts with the contract in section 6. Provider: the one approved by Jorge. Accounts are
   created by our script, never by open sign-up.
4. Every /api/registro route calls exigeDocente, then exigeGrupo for the group that owns the
   resource (group, student, artefact, decision, application). Someone else's id returns 404.
   Replace docenteDeGrupo (ciclo.ts:30) in its callers with the signed-in teacher, except in
   scripts/sembrar.ts. captura.ts belongs to thread B: agree on the parameter name docenteId.
5. New routes from section 6. Adding students rejects a repeated first name in the same group
   (accent and case insensitive) and says to add an initial. Deletion creates the
   solicitud_derechos row, resolves it and calls borrar_persona in one transaction.
6. evaluaciones/route.ts: call the model outside the transaction (compute, write prose, then insert).
   If evidence changed in between, recompute instead of publishing stale prose.
7. A script that empties the borrado_objeto queue through the storage interface.

Edge cases: expired session, teacher with no groups, teacher with two groups, student in two groups,
consent withdrawn after a sheet was read, id that is not a UUID.
Verify: npm run db:probar; a test in which teacher 2 requests every route with teacher 1's ids and
gets 404, and without a session gets 401; migration on an empty base and on a seeded one; tsc; lint.
```

### Hilo B: hojas y modelos

```text
Goal: a photo becomes a stored, correctable reading, and the diagnosis comes from stored evidence.
Owns: lib/claude.ts, lib/gemini.ts, lib/tipos.ts, lib/demo.ts, lib/grupo-prompt.ts,
lib/registro/{captura,almacen-objetos,evaluar,formular,disenar}.ts,
app/api/{revision,analisis,papeleo,clase,componer,composer}/**, app/api/registro/hojas/**.

1. Cherry-pick 56d4e59, 85eec0a and 7ecf53a from origin/back/pendientes. Keep authorship.
2. lib/grupo-prompt.ts reads the group, students and topic from the registry by UUID. Prompts receive
   student UUIDs. Attribution (captura.ts:105) matches by id first; by name only if exactly one
   enrolled student matches. Otherwise the sheet stays without an owner.
3. Reading: add correcto (true, false or null) per exercise. For fractions, the engine decides
   (lib/motor). For any other topic, correcto comes from the model and the teacher can change it.
   evaluar.ts stores it as an 'acierto' valuation with its own rubric name, so a non-fraction sheet
   does not show 0 correct. The teacher's correction always wins.
4. /api/revision: one sheet per transaction. The same photo (sha256) in the same group returns the
   existing sheet, not a new one. If storage or the base fails, return an error: never a reading
   that was not saved.
5. Private object storage behind AlmacenObjetos: guardar, leer (signed, short-lived) and borrar.
6. /api/analisis takes only { grupoId }. It reads evidence from the registry, saves each mission with
   proponerMision and the week with proponerPlaneacion. The weekly plan must not name students;
   reject and retry once if a first name appears. Missions ask for paper evidence, never photos:
   fix the description in lib/tipos.ts.
7. /api/papeleo builds the Word from the registry. Use "Contenido" and "PDA". Title each student's
   section "Seguimiento", not "Reporte de rezago".
8. All model routes: exigeDocente, Zod body, size and count limits, a per-teacher daily limit stored
   in the base (send thread A the migration you need), and a generic error to the client with the
   detail only in the server log.
9. Reading benchmark: a script that runs a folder of labelled sheets and prints accuracy per exercise
   and per name. Do not invent results. Without a key or real sheets, deliver the script and say so.

Edge cases: blurred photo, two sheets in one photo, blank sheet, no name, repeated name, student
without consent, 30 photos in a row, model timeout, model refusal.
Verify: npm run motor:probar; route tests with the model client replaced; one real call only if
ANTHROPIC_API_KEY works; open the .docx and check its text; tsc; lint.
```

### Hilo E: orden y pruebas

```text
Goal: the app shows only what is for sale, and every PR is checked.
Owns: app/_componentes/{Navegacion,BarraSuperior}.tsx, app/error.tsx, app/global-error.tsx,
app/loading.tsx, app/not-found.tsx, app/demo/**, app/inicio/**, app/privacidad/**, next.config.ts,
.github/workflows/**, eslint.config.mjs.

1. Menu: Panel, Revisión, Grupo, Fichas. Panel must be visible on a 390 px screen. Remove the rest
   from the menu without deleting their code.
2. The landing page stops linking to /demo as "Ver el demo". Its audio sentence
   (app/inicio/page.tsx:513) must match what the MVP does: no voice yet.
3. app/privacidad: a page with a draft notice based on docs/datos/privacidad_etica.md. Mark it as a
   draft pending a lawyer's review. Do not claim legal compliance.
4. error, global-error, loading and not-found pages, using components/ui.
5. Security headers in next.config.ts: CSP, frame-ancestors, nosniff, referrer policy and
   permissions policy. The camera must keep working on /revision.
6. GitHub Actions on each PR: npm ci, tsc (generate Next types first), lint, engine tests, db:probar
   with a Postgres 17 service, build, and the Rule #1 check on changed lines.

Keep Aldo's style: his tokens and components win. Edge cases: unknown route, unknown student,
JavaScript error in a client page.
Verify: npm run build, tsc, lint and the workflow green on your own PR.
```

### Hilo C: acceso y grupo (bloque 2)

```text
Goal: from the first login to a group ready for its first sheet, without help.
Owns: app/entrar/**, app/grupo/**, app/alumno/**, lib/grupo.ts, app/_lib/progreso.ts.

1. /entrar: email and password, clear errors, return to the page they came from.
2. /grupo without groups: a create form. With groups: list, add students by pasting a list of first
   names, interests, and written-work consent per student (reference to the signed form).
3. /grupo and /alumno/[id] read the registry. An unknown or foreign id shows not-found with a real 404.
4. One definition of the group average for both pages (today they show 53 % and 60 %).
5. Delete a student: confirm by typing the first name, and say exactly what is deleted.
6. Remove lib/grupo.ts constants from these pages. The demo group lives only in scripts/sembrar.ts.

Edge cases: 40 students, repeated first name, empty group, student without consent, 390 px screen.
Verify: tsc, lint, tests for the average and for parsing the pasted list.
```

### Hilo D: ciclo de la maestra (bloque 2)

```text
Goal: photo, correction, diagnosis and Word, all from the registry.
Owns: app/revision/**, app/panel/**, app/fichas/**, app/_componentes/** (except Navegacion and
BarraSuperior), app/_lib/** (except progreso.ts), lib/almacen.ts.

1. /revision: before uploading, show which students lack consent. After reading, show the photo next to
   its exercises. The teacher can change the answer, right or wrong, and the student. Each change
   is saved at once; a second click never duplicates a sheet (today: 10, 13, 16).
2. If an upload fails, keep the photos and offer a retry for the failed ones only.
3. /panel reads evaluations, missions and the weekly plan from the registry. Without evidence, show
   the next step instead of sample data. Remove "Reiniciar demo".
4. The teacher confirms, rejects or answers "no sé" to each hypothesis (juicios route), and edits
   missions and the weekly plan. An edit is a new decision; history stays.
5. Without voice, do not show voice-by-paper quadrants: show paper results and hypotheses.
6. The "Firma" step is done when the Word has been downloaded for the current week.
7. Delete lib/almacen.ts and the sample data path once no visible page imports them. Hidden pages that
   still need them stay as they are: list them in your report.
8. Fix overflow on /fichas and the severe contrast failures on Misiones and /revision.

Edge cases: sheet without an owner, unreadable exercise, analysis out of date after a correction, two
tabs open, slow network, 390 px screen.
Verify: tsc, lint, tests for state changes in the correction flow.
```

## 8. Cuándo está terminado

- [ ] Una cuenta nueva completa el flujo en producción sin ayuda, con datos ficticios.
- [ ] Otra maestra no ve ni cambia nada de ese grupo, y sin sesión no responde ninguna ruta de datos ni de modelos.
- [ ] Borrar un alumno elimina sus datos y sus fotos.
- [ ] Hay una medición real de cuántos ejercicios lee bien el modelo, con hojas etiquetadas.
- [ ] Tres revisiones de seguridad y rendimiento sin hallazgos graves abiertos.
- [ ] e2e en la Mac en verde y Word revisado.

Antes de usar datos de niños reales también hacen falta la revisión legal del aviso, el contrato con la escuela y los permisos firmados. Eso no lo resuelve el código.

## 9. Decisiones que espera este plan

Planteadas a Jorge el 30-dic-2026. Siguen abiertas. Los costos salen de `docs/investigacion/10-costo-por-grupo.md` y son estimados. El precio, la región y las condiciones de los proveedores no se han revisado.

**Primer cliente**

| Opción | A favor | En contra |
|---|---|---|
| A. Primaria privada (recomendada) | El motor de fracciones y las hojas ya son de primaria | Requiere permiso de los tutores; unos MXN 23.57 por alumno al mes |
| B. Universidad | Unos MXN 10.95 por alumno al mes; normalmente firma el propio alumno | No hay motor de Cálculo ni hojas cargadas |

**Base, fotos y acceso**

| Opción | A favor | En contra |
|---|---|---|
| A. Supabase (recomendada) | Base, fotos y acceso en un solo proveedor | Hay que cerrar su API pública; más dependencia de un proveedor |
| B. Neon y almacén aparte | Solo Postgres, sin API que cerrar; piezas fáciles de cambiar | Dos proveedores, y hay que construir el acceso |
