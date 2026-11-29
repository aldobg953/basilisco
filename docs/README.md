# Documentación de Sinapsis

Carpeta de Jorge: investigación, alcance y material para el pitch. Quien programa la **lee**, pero no la edita: si encuentras un error, avísale a Jorge.

**Empieza por [`investigacion/README.md`](investigacion/README.md)**: índice y resumen de una página con lo que hay que cambiar antes del demo.

Los datos marcados como "(sin verificar)", "(B)" o "(est.)" no se usan en el pitch sin confirmarlos.

## Mapa

| Ruta | Qué hay | Quién escribe |
|---|---|---|
| `investigacion/01…04-*.md` + `investigacion/README.md` | China, evidencia (voz, papel, misiones), contexto legal y curricular de México y revisión del código | Hilo de investigación "China / contexto" |
| `investigacion/china-aula.md`, `investigacion/china-gobierno.md` | Tecnología en el aula y política educativa en China | Aldo (commit `e4a55a7`) |
| `investigacion/chihuahua/` | Planes oficiales SEP/NEM, modelos internacionales y evidencia, mercado laboral y brechas de Chihuahua, programas y rutas, resultados y diagnóstico | Hilo de investigación "Educación personalizada para Chihuahua" |
| `datos/` | CSV y JSON con fuentes (brechas, matrícula ANUIES, indicadores, PDA de la NEM, reactivos de diagnóstico…) y los scripts `.py` que los generan | Mismo hilo de Chihuahua |
| `alcance.md` | Qué entra al demo y qué queda como visión | Jorge (este hilo) |
| `investigacion/05…11-*.md` | 05 ciclo chino completo · 06 reglas y entrega del hackathon · 07 necesidades de México y competencias del alumno · 08 universidad en Chihuahua · 09 papeleo docente · 10 costo por grupo · 11 oficios de Chihuahua para misiones | Hilos de investigación coordinados por Jorge |
| `pitch/cifras.md` | Cifras para diapositivas y para responder preguntas, cada una con su fuente y marca; lista de las que no se usan y las contradicciones entre documentos | Hilos de pitch |
| `pitch/guion-demo.md` | Guion del demo: 3 min en vivo, video de 60 s, extra de 5 min, plan B y checklist antes de subir al escenario | Hilos de pitch |
| `pitch/preguntas-jueces.md` | 21 preguntas difíciles de los jueces, con respuesta corta para decir en voz alta, su respaldo en `docs/` y quién contesta | Hilos de pitch |
| `capturas/` | Capturas de pantalla del demo que usa el README (panel, revisión, fichas, chat), retomadas el 2026-11-28 en producción | Equipo |
| `composer-alumno.md` | Diseño del chat del alumno (universidad en vivo y primaria guiada): motor, pantallas y guion fijo. No se edita desde aquí | Walter (2026-11-28) |
| `refinamiento.md` | Pulido visual de la marca ya definida: tipografía, bordes, sombras y radios, con las primitivas de `components/ui/` y la guía viva en `/estilo` | Aldo (marca y UI, según `AGENTS.md`) |
| `diseno/` | Guía de diseño: `marca/` (concepto, tokens y referencias), `movimiento/` (flujos y demo de movimiento) y el estudio del chat universitario; entrada en `diseno/README.md` | Aldo (marca y UI, según `AGENTS.md`) |
| `entrega.md` | Textos campo por campo para la plataforma de Escuelita Maker y checklist de entrega | Hilo de entrega |
| `para-walter.md` | Cola de pendientes de back (`lib/**` y `app/api/**`) para Walter, con prioridad para el demo de hoy; se marca con ✅ y el hash al terminar | Jorge |

Este archivo (`docs/README.md`) y `AGENTS.md` los mantiene Jorge; los hilos de investigación no los editan.

## Reglas para quien escribe aquí

- Write only inside the paths assigned to you in the table above.
- Every figure has a source (URL + access date). If you did not open the source, mark it "(sin verificar)".
- Never use the project's forbidden words (see `AGENTS.md`, Rule #1), not even in file names, source titles, or URLs. Paraphrase the title and, if a URL contains the token, cite the redirect or the parent domain (see `investigacion/03`, source [7]).
- Do not copy raw downloads (PDFs) or drafts into the repo. Link to the original source instead.
- Commit only your own paths (`git add <your paths> && git commit -m "…" -- <your paths>`). Never `git add -A`. Run `git pull --rebase` before pushing.
- Documents in Mexican Spanish. Student data in the demo is always fictional.
