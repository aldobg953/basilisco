# Documentación de Sinapsis

Carpeta de Jorge: investigación, alcance y material para el pitch. Quien programa la **lee**, pero no la edita: si encuentras un error, avísale a Jorge.

**Empieza por [`investigacion/README.md`](investigacion/README.md)**: índice y resumen de una página con lo que hay que cambiar antes del demo.

Los datos marcados como "no verificado", "(sin verificar)", "(B)" o "(est.)" no se usan en el pitch sin confirmarlos.

## Mapa

| Ruta | Qué hay | Quién escribe |
|---|---|---|
| `investigacion/01…04-*.md` + `investigacion/README.md` | China, evidencia (voz, papel, misiones), contexto legal y curricular de México y revisión del código | Hilo de investigación "China / contexto" |
| `investigacion/china-aula.md`, `investigacion/china-gobierno.md` | Tecnología en el aula y política educativa en China | Aldo (commit `e4a55a7`) |
| `investigacion/chihuahua/` | Planes oficiales SEP/NEM, modelos internacionales y evidencia, mercado laboral y brechas de Chihuahua, programas y rutas, resultados y diagnóstico | Hilo de investigación "Educación personalizada para Chihuahua" |
| `datos/` | CSV y JSON con fuentes (brechas, matrícula ANUIES, indicadores, PDA de la NEM, reactivos de diagnóstico…) y los scripts `.py` que los generan | Mismo hilo de Chihuahua |
| `alcance.md` | Qué entra al demo y qué queda como visión | Jorge (este hilo) |
| `investigacion/05…11-*.md` | 05 ciclo chino completo · 06 reglas y entrega del hackathon · 07 necesidades de México y competencias del alumno · 08 universidad en Chihuahua · 09 papeleo docente · 10 costo por grupo · 11 oficios de Chihuahua para misiones | Hilos de investigación coordinados por Jorge |
| `pitch/` | `guion-demo.md` (3 min, video de 60–90 s, plan B), `preguntas-jueces.md` (20 preguntas), `cifras.md` (cifras verificadas y las que no se usan) | Hilos de pitch |
| `entrega.md` | Textos campo por campo para la plataforma de Escuelita Maker y checklist de entrega | Hilo de entrega |

Este archivo (`docs/README.md`) y `AGENTS.md` los mantiene Jorge; los hilos de investigación no los editan.

## Reglas para quien escribe aquí

- Write only inside the paths assigned to you in the table above.
- Every figure has a source (URL + access date). If you did not open the source, mark it "(sin verificar)".
- Never use the project's forbidden words (see `AGENTS.md`, Rule #1), not even in file names, source titles, or URLs. Paraphrase the title and, if a URL contains the token, cite the redirect or the parent domain (see `investigacion/03`, source [7]).
- Do not copy raw downloads (PDFs) or drafts into the repo. Link to the original source instead.
- Commit only your own paths (`git add <your paths> && git commit -m "…" -- <your paths>`). Never `git add -A`. Run `git pull --rebase` before pushing.
- Documents in Mexican Spanish. Student data in the demo is always fictional.
