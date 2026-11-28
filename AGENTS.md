# Sinapsis — reglas del proyecto (léelas antes de escribir código)

Hackathon "Super Intelligence", track **SI for the Real World** (Escuelita Maker). Equipo: Aldo, Walter, Jorge.
Producto: **Sinapsis, un gimnasio para la mente.** El aula física (voz + papel) entra; sale diagnóstico por alumno, misiones fuera de la pantalla y el papeleo del maestro.

## Regla #1 — palabra prohibida
NUNCA escribas "AI", "IA" ni "inteligencia artificial" en código, UI, textos, commits, nombres de archivo ni prompts. Usa **"SI"** (Super Intelligence) o palabras neutras ("modelo", "motor"). Esto incluye nombres de variables y paquetes: no instales el paquete npm `ai` (Vercel); usa los SDK directos.

## Regla #2 — cero emojis: íconos de Material Symbols
NUNCA uses emojis en la UI, textos de botones, títulos ni copy. Usa siempre `<Icono nombre="..." />` de `@/components/ui` (Material Symbols **Rounded**, Fill 0 · Weight 400 · Grade 0 · Optical size 24; la fuente se sirve desde `app/fonts/`). Nombres en https://fonts.google.com/icons (p. ej. `mic`, `print`, `flag`, `check`, `photo_camera`, `school`). Usa `relleno` para estados activos y `etiqueta` si el ícono va solo, sin texto.

## Contrato (no lo rompas)
- `lib/tipos.ts` es el contrato compartido (esquemas Zod = tipos + formato de salida de los modelos). Si necesitas cambiar un campo, avisa al equipo.
- `lib/almacen.ts` guarda todo en localStorage (`agregarSesion`, `agregarRevisiones`, `getSesiones`, `getRevisiones`, `calcularMetricas`). Las páginas se comunican SOLO por aquí.
- `lib/grupo.ts` tiene el grupo ficticio (5 alumnos con intereses). Datos ficticios siempre.

## Roles y quién es dueño de qué (para no pisarnos en git)
| Quién | Rol | Archivos |
|---|---|---|
| **Walter** | Técnico: sistema, datos, modelos y la estructura de "mejora" (cómo se mide el progreso de cada alumno en el tiempo, como en un gimnasio) | `lib/**` (excepto `lib/grupo.ts` y `lib/demo.ts`), `app/api/**` |
| **Jorge** | Investigación, documentación y alcance (qué entra al demo y qué queda como visión) | `docs/**`, `README.md`, `lib/grupo.ts`, `lib/demo.ts` (datos ficticios realistas) |
| **Aldo** | Branding, identidad, personalidad y producto (cómo se ve, cómo habla y qué hace la experiencia) | `app/**/page.tsx`, `app/layout.tsx`, `app/globals.css`, `public/**`, componentes de UI |
| Compartido (avisar antes) | | `lib/tipos.ts` (contrato), `AGENTS.md` |

- Los textos que dice la SI (prompts en `app/api/**`) son de Walter, pero el **tono y la personalidad** los define Aldo. Si cambias la voz de Sinapsis, avisa a los dos.
- Si tu tarea necesita un archivo de otro, pídeselo o avísale antes de tocarlo.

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
