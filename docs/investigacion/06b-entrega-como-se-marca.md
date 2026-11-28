# 06b — Cómo se marca la entrega (`delivered`) y qué se sabe del pitch

Complemento de [`06-hackathon-reglas-y-rubrica.md`](06-hackathon-reglas-y-rubrica.md). Leído el 28-nov-2026 por la tarde (≈16:15 hora de Chihuahua). Solo lectura: no se creó cuenta, no se inició sesión, no se envió ningún formulario ni se hizo POST.

Marcas: **(V)** leído abierto en la fuente · **(B)** solo salió en un resultado de búsqueda · **(sin verificar)** no confirmado · **(est.)** inferencia nuestra.

## Respuesta corta

1. **No está publicado qué condición pone `delivered` en true.** Es un booleano que calcula el servidor; ningún código público lo define (V).
2. **No está publicada la duración del pitch de hoy.** Único antecedente: en la edición de abril "los mejores presentan en 2-3 minutos" (V).
3. **No hay agenda pública de 19:00 a 21:00, ni jueces, ni ronda de finalistas, ni premio en efectivo propio del track** (V, ausencia en todas las fuentes públicas revisadas).
4. **Lo único oficial es el cierre de las 19:00** (`codeFreezeAt` = `submissionsCloseAt` = 2026-11-29 01:00 UTC = 19:00 Chihuahua) (V).

## 1. La plataforma por dentro

Fuente de datos: `https://escuelitamaker.com/api/hackathons/super-intelligence-hackathon-chihuahua-2026/live` y bundles públicos de `escuelitamaker.com`.

- **`delivered` viene del servidor (V).** Cada elemento de `activity[]` trae `"delivered": false` (a las 22:15 UTC, los 39 equipos en `false`, incluido el nuestro). Ningún bundle de JavaScript contiene `delivered` como campo con lógica, ni `judge`, `score`, `rubric` o `pitch`. En el JSON de `/live` las claves son `hackathon`, `selection`, `challenges`, `counts`, `deadlines`, `phase`, `activity`, `version`; no hay claves de reglas de entrega, pitch, jueces ni finalistas.
- **La página del equipo muestra un checklist calculado en el servidor (V).** En `/_next/static/chunks/app/hackathons/[slug]/equipo/page-a0332ac84c467faf.js` aparecen los textos "Entrega completa", "Te falta:" (con una lista `missing` de etiquetas), "Completar entrega" / "Editar entrega" (enlaza a `/dashboard/projects?edit=<id>`, que pide sesión) y "Las entregas ya cerraron." cuando la entrega está bloqueada. La condición exacta de `complete` y el contenido de `missing` **no están en el bundle**: viven en la API del servidor, detrás de sesión.
- **Hipótesis (est.):** `delivered` es el mismo `complete` de ese checklist, o lo marca un organizador. No hay evidencia pública que decida entre las dos.
- **La página pública del evento** lee `/api/hackathons/public/list` y muestra `winners` (`place`, `prize`), `sponsorTracks` y un botón "Video Demo" ligado a `demoUrl` (V). Sugiere que existe un campo de URL de video por proyecto; que sea obligatorio o no, **no se sabe**.
- **Rutas GET probadas (V):** `/api/hackathons/public/list` y `/api/hackathons/<slug>/live` dan 200. `/api/hackathons/<slug>`, `/projects`, `/judges`, `/schedule`, `/agenda`, `/tracks`, `/winners` dan 404. En el sitio, `/agenda`, `/schedule`, `/judges`, `/prizes`, `/faq` y `/rules` también dan 404 (V). `/team/challenge` es POST y no se llamó.

### Estado de Sinapsis en `/live` (V, ≈16:15 hora local)

| Campo | Valor |
|---|---|
| `repo` | `aldobg953/basilisco` |
| `commitsDuringHack` | **19** (el doc 06 anota 5 a las 15:53: está desactualizado) |
| `delivered` | `false` |
| `phase` | `building` |

Cuidado: puede que `commitsDuringHack` solo cuente lo que ya está en `origin`. Si hay commits locales sin subir, no aparecen. Subir antes de las 19:00.

## 2. Canales del organizador

- **Luma** del evento (`https://luma.com/4kcmnyg7`) (V): horario "sábado 28 de noviembre, de 12:00 a 21:00"; "Super mentoría durante todo el evento"; "Trae Laptop, cargador y las herramientas de SI que uses". **No menciona** pitch, entrega, jueces ni agenda. Tiene botón "Contact the Host".
- **Premios** (V, mismo Luma; coincide con 06 §5): bolsa de $23,000 MXN "y sigue creciendo" — $10,000 efectivo (Equity Link), $10,000 en tarjetas de Amazon (Bambú Code / eleventa), $3,000 efectivo (Sin Azúcar); en especie, 3 meses de ElevenLabs Pro por integrante al equipo ganador, ElevenLabs Scale al mejor proyecto con ElevenLabs y caja de swag de Clerk al mejor con Clerk. **Ningún premio en efectivo está ligado al track "SI for the Real World"** en lo publicado; el track tiene a Escuelita Maker como patrocinador (V).
- **Redes (Instagram, Facebook, LinkedIn, X) y fundadores:** la búsqueda no devolvió publicaciones con reglas de entrega, agenda ni FAQ (B; los perfiles no se revisaron uno por uno).
- **Discord / WhatsApp:** no se abrieron, porque requieren unirse (regla de esta tarea).
- **Dato contradictorio (B):** un resultado de búsqueda de LinkedIn dice que los retos se cerraron el 20 de noviembre; choca con `selection.closed` de hoy a las 15:03 en `/live`. No se abrió; no tomarlo como regla.

## 3. Ediciones anteriores

- **SHDHACKATHON de abril** (`https://luma.com/m4z1p1sa`) (V):
  - "Todo se vale, lo único que importa es que hagas algo y lo presentes."
  - "Los mejores presentan en 2-3 minutos frente a la comunidad."
  - "A las 3:00 PM arranca el timer" y "A las 8:00 PM freeze a tu proyecto".
  - Sin formulario, plataforma, video, demo en vivo, jueces ni proceso de finalistas descritos.
  - Discrepancia de fecha: el texto de Luma dice "Sábado 11 de abril, 2025"; la nota del 06 dice 11-abr-2026 (B). Revisar cuál es.
- **SHDH CUU 019** (`https://luma.com/hurrl4sk`) (V): menciona un "primer examen público" de 15 proyectos seleccionados en escuelitamaker.com. Sin fechas, jueces ni premios.
- **Demo Day del programa de 12 semanas, agosto 2024** (V, [Tiempo](https://www.tiempo.com.mx/noticia/presentan_emprendimientos_en_programa_escuelita_maker/)): 14 proyectos presentados. Sin formato de pitch ni jurado.
- **Ganadores previos:** `winners` vacío en las 4 ediciones de la lista pública (V, solo se leyó la página 1 de 2). No hay datos de jueces ni premiación de ninguna edición.

## 4. Agenda de hoy

No hay agenda publicada (V). Lo que sí se sabe: evento 12:00–21:00; sede Mediateca Municipal de Chihuahua (B); cierre de código y entrega a las 19:00 (V). Entre 19:00 y 21:00 se asume pitch y premiación, pero **no está escrito en ninguna fuente pública** (sin verificar).

## Pendiente

- Qué condición exacta pone `delivered` en true y quién lo marca (botón del equipo, checklist completo, organizador).
- Si el video / `demoUrl` es obligatorio o solo opcional.
- Si `commitsDuringHack` cuenta solo commits subidos al remoto.
- Duración del pitch y de las preguntas, orden de presentación, demo en vivo o video.
- Si hay ronda de finalistas ("los mejores presentan" en abril sugiere que sí, sin verificar).
- Quién juzga el track "SI for the Real World" y si tiene premio propio.
- Hora de la premiación.

## Qué preguntarle al organizador en persona

1. ¿Qué hace que nuestro proyecto aparezca como `delivered`: lo marcamos nosotros con un botón, hay que completar un checklist (¿cuál?), o lo marcan ustedes?
2. ¿Hoy es obligatorio el video de demo (`demoUrl`) o basta con repo + presentación en vivo?
3. ¿Los commits cuentan solo si están en `origin` antes de las 19:00? ¿Se puede seguir editando la ficha del proyecto (descripción, video) después de las 19:00, o "Las entregas ya cerraron" bloquea todo?
4. ¿Hay pitch? ¿De cuántos minutos, con cuántos de preguntas? ¿En vivo o grabado? ¿Todos los equipos presentan o solo los "mejores" (finalistas)? ¿A qué hora nos toca?
5. ¿Quiénes juzgan el track "SI for the Real World" y con qué rúbrica? ¿Tiene premio propio o compite en la bolsa general?
6. ¿A qué hora es la premiación y cuándo se publica quién ganó?

Mientras no haya respuesta: asumir que **entregar = tener todo subido a `origin/main` y la ficha del proyecto completa en la plataforma antes de las 19:00** (sin verificar), y preparar un pitch de 2–3 minutos (antecedente de abril, V).
