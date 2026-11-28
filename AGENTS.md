# Sinapsis — reglas del proyecto (léelas antes de escribir código)

Hackathon "Super Intelligence", track **SI for the Real World** (Escuelita Maker). Equipo: Aldo, Walter, Jorge.
Producto: **Sinapsis, un gimnasio para la mente.** El aula física (voz + papel) entra; sale diagnóstico por alumno, misiones fuera de la pantalla y el papeleo del maestro.

## Regla #1 — palabra prohibida
NUNCA escribas "AI", "IA" ni "inteligencia artificial" en código, UI, textos, commits, nombres de archivo ni prompts. Usa **"SI"** (Super Intelligence) o palabras neutras ("modelo", "motor"). Esto incluye nombres de variables y paquetes: no instales el paquete npm `ai` (Vercel); usa los SDK directos.

## Contrato (no lo rompas)
- `lib/tipos.ts` es el contrato compartido (esquemas Zod = tipos + formato de salida de los modelos). Si necesitas cambiar un campo, avisa al equipo.
- `lib/almacen.ts` guarda todo en localStorage (`agregarSesion`, `agregarRevisiones`, `getSesiones`, `getRevisiones`, `calcularMetricas`). Las páginas se comunican SOLO por aquí.
- `lib/grupo.ts` tiene el grupo ficticio (5 alumnos con intereses). Datos ficticios siempre.

## Quién es dueño de qué (para no pisarnos en git)
| Dueño | Archivos |
|---|---|
| Walter | `app/clase/**`, `app/api/clase/**`, `lib/gemini.ts` |
| Jorge | `app/revision/**`, `app/api/revision/**` |
| Aldo | `app/page.tsx`, `app/api/analisis/**`, `app/api/papeleo/**`, `lib/almacen.ts`, `lib/demo.ts` |
| Compartido (avisar antes) | `lib/tipos.ts`, `lib/grupo.ts`, `lib/claude.ts`, `app/layout.tsx` |

## Modelos
- **Claude** (`lib/claude.ts` → `claudeJSON(schema, contenido, system)`): leer fotos de hojas y redactar análisis y papeleo. Modelo por defecto `claude-opus-5-5`.
- **Gemini** (`lib/gemini.ts` → `geminiAudioJSON(schema, audio, instrucciones)`): audio de la clase (Claude no recibe audio).
- Llaves en `.env.local` (ver `.env.example`). Nunca subas `.env.local`.

## Privacidad (es parte del pitch, no la rompas)
- El audio se procesa en memoria y no se guarda.
- Sin huella de voz ni biometría: un turno se atribuye a un alumno SOLO si el maestro dijo su nombre.
- El maestro revisa y firma; la SI no decide calificaciones finales.

## Flujo de trabajo
- Commits chicos y `git pull --rebase` seguido. Corre `npm run build` antes de hacer push.
- Todo el texto de la UI en español de México.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
