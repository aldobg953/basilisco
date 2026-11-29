# Entrega en la plataforma de Escuelita Maker

Textos listos para copiar y pegar en escuelitamaker.com → Hackathons → Super Intelligence Hackathon Chihuahua 2026 → proyecto del equipo Basilisco.

Última actualización: 2026-11-28. **Cierre de entregas y congelamiento de código: hoy a las 19:00 hora de Chihuahua** (`docs/investigacion/06` §1).

**Demo público:** https://sinapsis-green.vercel.app (corre en vivo con Claude y Gemini; hay datos de ejemplo de respaldo).

**Regla de honestidad.** Los textos describen lo que el código hace hoy (`app/`, `lib/`). Lo que es visión se dice como visión. Lo que corre en vivo con modelos (voz, papel, diagnóstico y Word) se dice así, y lo que usa datos de ejemplo o un guion sin modelo (la universidad, la práctica de primaria y el respaldo) también se dice así. Si una función nueva llega a `main` antes de las 19:00, se puede mover a "hoy". Si no llega, no se menciona como hecha.

---

## 1. Campos

### Repo de GitHub

```
https://github.com/aldobg953/basilisco
```

Confirmado con `git remote -v`.

### Título

```
Sinapsis
```

(Hoy dice "SInapsis", con errata.)

### Frase corta (elige una; las tres tienen 120 caracteres o menos)

1. `Un gimnasio para la mente: la clase en voz y papel entra, y sale lo que cada alumno necesita.` (93)
2. `El maestro graba la clase y fotografía las hojas; Sinapsis le dice quién entiende y quién solo lo parece.` (105)
3. `Voz y papel del aula → diagnóstico por alumno, misiones fuera de la pantalla y papeleo listo para firmar.` (105)

Recomendada: **la 2**. Dice qué hace y nombra lo que el maestro no alcanza a cruzar.

### Descripción

**Corta:**

```
Sinapsis es un gimnasio para la mente. El maestro graba su clase con el celular y toma foto de las hojas escritas a mano. Sinapsis cruza lo que cada alumno dijo con lo que escribió, propone un diagnóstico y una misión fuera de la pantalla, y deja la planeación y el reporte en Word para que el maestro los revise y los firme. El demo público corre en vivo con Claude y Gemini; quedan una clase y unas hojas de ejemplo de respaldo.
```

**Larga:**

```
Sinapsis es un gimnasio para la mente que empieza y termina en el aula física.

Qué hay hoy en la app (demo con un grupo ficticio de 3° de primaria, tema fracciones):
- Portada (/): presentación de Sinapsis, con accesos al panel y al demo.
- Panel del maestro (/panel): cuadrantes voz × papel (domina, callado pero bien, parece que entiende, rezago oculto), "para mañana", misiones fuera de la pantalla, un chat para pedir borradores (ficha, mensaje a la familia, planeación) que se editan antes de usarse, impresión y Word para firmar.
- Escuchar la clase (/clase): grabación en el navegador, transcripción, resumen, participaciones y dudas del grupo. Un turno se le atribuye a un alumno solo si el maestro dijo su nombre; si no, queda como "Alumno sin identificar". El audio no se guarda.
- Revisar hojas (/revision): fotos de hojas escritas a mano. El modelo propone aciertos y el tipo de error como hipótesis; el maestro confirma antes de guardar.
- Fichas en papel (/fichas): Ficha semanal, Boleto de salida, Dos rondas, Práctica a la medida y Hoja para la familia, listas para imprimir.
- Ficha del alumno (/alumno/[id]) y expediente imprimible (/alumno/[id]/expediente): progreso contra su propio punto de partida, hipótesis de error para confirmar, el espacio donde el alumno escribe primero por qué cree que se equivocó, y su plan de trabajo.
- Grupo (/grupo) y vista de Dirección / CTE (/grupo?vista=cte): datos agregados del grupo, sin nombres de alumnos y sin rankings.
- Universidad (/universidad), con datos ficticios fijos de Cálculo I (Cálculo Diferencial): panel, alerta temprana para tutoría (/universidad/tutoria), ficha de alumno con ruta de complemento, y semáforo de carreras para la institución (/universidad/semaforo).
- Chat del alumno (/composer/universidad y /composer/primaria): el alumno conversa y recibe tareas, avance y ejercicios con pistas; la revisión solo contesta "Bien" o "Casi" y el navegador no recibe la respuesta correcta en claro. Universidad corre en vivo con el modelo (con guion fijo si no hay llave); primaria es una práctica guiada con atajos, sin modelo.
- Papeleo: planeación de la semana y reporte por alumno en Word, marcados como borrador para la firma del maestro.
- Recorrido guiado del demo (/demo).

Qué corre en vivo y qué no:
- En vivo en el demo público (verificado en producción): el audio de la clase va a Gemini (`/clase`); las fotos de las hojas van a Claude (`/revision`); "Generar misiones" (y "Actualizar" cuando ya hay misiones) llama a Claude (`/api/analisis`); el Word se genera en el servidor (`/api/papeleo`).
- En vivo con Claude, según el código del repo (`/api/componer` y `/api/composer/universidad`; el chat de universidad responde en streaming): el chat de la maestra en `/panel` y el chat del alumno de universidad (`/composer/universidad/[alumnoId]`). Sin llave de modelo, el chat de universidad usa un guion fijo.
- Respaldo: "Usar clase de ejemplo" y "Usar hojas de ejemplo" cargan datos guardados sin llamar a ningún modelo, por si falla la red o el modelo (Gemini puede saturarse). "Ver un ejemplo" en el chat de la maestra arma un borrador sin conexión, solo cuando la llamada falla. Los datos de ejemplo están en `lib/demo.ts`, incluidos el diagnóstico y las misiones de ejemplo.
- Datos de ejemplo fijos, sin modelo: `/universidad` (con su tutoría, su semáforo y la ficha de alumno), `/rutina` (visión) y la práctica guiada de primaria (`/composer/primaria/[alumnoId]`), que corre con un guion en el navegador.

El maestro revisa y firma; el modelo nunca pone la calificación final. No hay rankings ni marcadores públicos. El audio se procesa en memoria y no se guarda.

Visión (no está en el demo): medir el avance de cada alumno en varias sesiones con un método validado, y llevar las misiones de oficios con adultos del barrio a la práctica real. Hoy hay misiones de oficios en los datos de ejemplo.

Infraestructura (no está en el demo): el registro de evidencia (Postgres) y el motor de fracciones existen en el repo, con pruebas, pero no están conectados al demo ni a producción; son visión.

Stack: Next.js, Claude (papel y redacción), Gemini (audio), Zod como contrato de datos y localStorage. La investigación con fuentes está en /docs del repo.
```

### Problema

**Corto:**

```
En primaria, el maestro no alcanza a saber qué entiende cada alumno. El que participa mucho puede fallar en papel y el callado puede ir bien, y nadie se entera a tiempo. Además, tiene que llenar a mano la planeación y los reportes.
```

**Largo:**

```
Un maestro de primaria en Chihuahua tiene un grupo completo y una sola cabeza. En clase oye a los que hablan; en papel ve lo que escribieron; casi nunca tiene tiempo de cruzar las dos cosas para cada alumno.

Por eso se le escapan dos casos. El alumno que participa y parece que entiende, pero en la hoja falla siempre en lo mismo. Y el alumno callado que sí entiende, pero nadie lo nota. Encima, el maestro llena a mano la planeación y los reportes. Y en el aula el aprendizaje sigue siendo de voz y papel, así que lo que no entra por ahí no llega a ninguna herramienta.
```

(Hoy el campo dice "Sistema educativo obsoleto al momento de publciarse", con errata. Se reemplaza completo.)

### Solución

**Corta:**

```
El maestro graba la clase y toma foto de las hojas. Sinapsis cruza la voz con el papel de cada alumno, propone un diagnóstico y una misión fuera de la pantalla con sus intereses, y entrega la planeación y el reporte en Word para que el maestro los firme. Sin biometría y sin rankings. El demo público corre en vivo con Claude y Gemini, con alumnos ficticios y datos de ejemplo de respaldo.
```

**Larga:**

```
Sinapsis toma lo que ya pasa en el aula (voz y papel) y lo convierte en algo útil para el maestro, sin pedirle que cambie su clase.

- Entra la voz: el celular graba la clase. Un modelo de audio (Gemini) identifica temas, dudas y participaciones. Solo atribuye un turno si el maestro dijo el nombre del alumno. (El demo público la graba en vivo; hay una clase de ejemplo de respaldo.)
- Entra el papel: fotos de las hojas a mano. El modelo (Claude) cuenta aciertos y describe el tipo de error como hipótesis para el maestro, no como veredicto.
- Sale un mapa voz × papel: quién domina, quién va bien callado, quién parece que entiende y quién tiene rezago oculto.
- Sale una misión por alumno, fuera de la pantalla y con sus intereses (por ejemplo, dinosaurios, futbol o planetas).
- Sale el papeleo: planeación semanal y reporte por alumno en Word, como borrador para que el maestro lo revise y lo firme.
- Entra la conversación: el maestro pide borradores al chat del panel y los edita antes de usarlos. El alumno practica en su chat: en universidad conversa con el modelo en vivo; en primaria es una práctica guiada, sin modelo.

Privacidad desde el diseño: el audio se procesa en memoria y no se guarda; no hay huella de voz, cámaras ni biometría; no hay rankings; el maestro decide. El demo usa solo datos ficticios.

El diseño toma del sistema chino el ciclo papel → datos → papel y el maestro como centro, y deja fuera su vigilancia. Siguiente paso: que el alumno explique su propio error antes de ver la hipótesis del modelo. La metacognición suma +8 meses de progreso según el Teaching and Learning Toolkit de la Education Endowment Foundation (355 estudios); el propio EEF advierte que es difícil de lograr en la práctica.
```

Fuente de la cifra: `docs/investigacion/chihuahua/02_modelos_internacionales_y_evidencia.md`, línea 99 (marca (V)). Si no quieren cifras en la plataforma, borren la última frase.

### URL

```
https://sinapsis-green.vercel.app
```

Si el despliegue deja de responder antes de las 19:00, pon el repo como respaldo:

```
https://github.com/aldobg953/basilisco
```

### URL de demo

```
https://sinapsis-green.vercel.app
```

La página pública la muestra como botón "Video Demo" (`06` §1). Si hay video listo antes de las 19:00 (por ejemplo YouTube sin listar o Loom), ese link va aquí en su lugar; si no, se queda la URL de Vercel.

### Tracks de sponsors

No declarar ninguno. El track *SI for the Real World* ya está registrado; no lo cambies. Hoy no usamos Lovable, ElevenLabs ni Clerk. Declararlo solo si de verdad entra al demo (`06` §8, fila 8).

### Capturas para la galería

Están en `docs/capturas/` y se pueden subir a la galería de la plataforma (fotos del demo, Aldo):

- `inicio-hero.png`: portada (`/`).
- `panel-cuadrantes.png`: panel del maestro con los cuatro cuadrantes voz × papel.
- `panel-chat-maestra.png`: chat de la maestra en el panel.
- `revision-resultado.png`: revisión de hojas en papel.
- `fichas.png`: fichas en papel para imprimir.
- `composer-universidad-inicio.png`: chat del alumno de universidad, pantalla de inicio.
- `composer-universidad-menu.png`: chat del alumno de universidad, menú.
- `composer-universidad-tareas.png`: chat del alumno de universidad, tareas.
- `composer-primaria-sofia.png`: práctica guiada de primaria (Sofía).
- `universidad-panel.png`: panel de universidad con datos de ejemplo.

---

## 2. Checklist para quedar "entregado"

Orden sugerido. Lo que no esté en GitHub a las 19:00 probablemente no cuente (`06` §1).

**Antes de las 18:30**

- [ ] `npm run build` sin errores.
- [ ] Revisar la palabra prohibida: correr el grep de la sección "Rule #1" de `AGENTS.md`. No debe imprimir nada nuevo. Hay hits conocidos que no son nuestros: el nombre del paquete del SDK (`package.json`, `lib/claude.ts`) y los textos de `docs/investigacion/china-*.md`.
- [ ] `git pull --rebase` y `git push` a `main` (hay commits locales sin subir).
- [ ] Confirmar en GitHub que se ven `README.md` y `docs/`.
- [ ] Abrir https://sinapsis-green.vercel.app (portada) y recorrer el demo en vivo: `/clase` (grabar, o "Usar clase de ejemplo" si falla la red) → `/revision` (foto, o "Usar hojas de ejemplo") → `/panel` → descargar el Word.
- [ ] Probar el chat de la maestra en `/panel`: pedir una ficha y revisar el borrador (en vivo con Claude). Respondió en vivo en producción el 2026-11-28, al tomar las capturas.
- [ ] Probar el chat de universidad en `/composer/universidad/paola` (respuesta en vivo con la llave; sin llave, guion fijo). Respondió en producción el 2026-11-28, al tomar las capturas.
- [ ] Probar la práctica de primaria en `/composer/primaria/sofia` (sin modelo). Sin verificar.

**Despliegue en Vercel (ya existe: https://sinapsis-green.vercel.app)**

- [x] Llaves cargadas en Vercel: `ANTHROPIC_API_KEY` y `GEMINI_API_KEY` (de `.env.example`; opcionales `CLAUDE_MODEL` y `GEMINI_MODEL`). Verificado en producción a las 17:10. Nunca subir `.env.local`.
- [ ] Límites de Vercel (`docs/investigacion/04` §4), para las rutas en vivo:
  - El cuerpo de la petición es de **4.5 MB** en el plan Hobby. Si se rebasa, falla con `413 FUNCTION_PAYLOAD_TOO_LARGE`.
  - **Audio:** `/clase` graba a 16 kbps; caben clips de **1 a 3 min** para el demo.
  - **Fotos:** la reducción en el navegador (lado largo 2,576 px) está en el código; conviene subir **1 o 2 hojas por vez**.
  - Duración: Hobby permite 300 s; las rutas usan `maxDuration = 120`, así que caben.
- [ ] Los datos viven en el `localStorage` del navegador: cada navegador ve primero los datos de demo precargados (`lib/demo.ts`); lo que se grabe en vivo queda solo en ese navegador.
- [ ] Si el demo público no abre, correrlo local con `npm run dev` (sin llaves, el panel corre con los datos de ejemplo; para las rutas en vivo hacen falta las llaves en `.env.local`) y dejar la URL de Vercel en el campo.

**Video demo (60–90 s)**

La página pública de cada proyecto tiene un botón "Video Demo" (`06` §1). Si hay video, la URL de demo apunta al video.

- [ ] Guion: grabar la clase (o "Usar clase de ejemplo") → fotografiar hojas (o "Usar hojas de ejemplo") → panel voz × papel → misión de un alumno → Word con la firma. Abrir con el papel, no con la pantalla. Decir que corre en vivo con Claude y Gemini, y que los botones de ejemplo son el respaldo.
- [ ] Subir sin listar (YouTube o Loom) y pegar el link en "URL de demo", si da tiempo.

**En la plataforma (quien tenga la sesión)**

- [ ] Título: `Sinapsis`.
- [ ] Frase corta, descripción, problema y solución: pegar las versiones de §1 (la errata "publciarse" desaparece al reemplazar el problema).
- [ ] URL y URL de demo.
- [ ] Logo, portada y galería (fotos del demo) (Aldo), si da tiempo.
- [ ] Buscar el botón para marcar el proyecto como entregado. **No está publicado cómo se marca `delivered`** (`06` §1): si no hay botón, preguntar a los organizadores (Escuelita Maker) antes de las 19:00.
- [ ] Preguntar si hay premio en efectivo para el track Real World (`06` §5).
- [ ] Recargar la página pública del proyecto y confirmar que se ven todos los campos.

**Pitch (si somos finalistas)**

- No hay rúbrica publicada (`06` §2). El pitch dura **2–3 min** según la edición anterior de la misma comunidad (`06` §1); la duración de hoy no está confirmada.
- [ ] Guion de 2 min y uno de 30 s. Abrir con la hoja de papel física, cerrar con la privacidad (sin biometría, el maestro firma).
- [ ] Contar solo lo que el demo hace hoy: corre en vivo con Claude y Gemini, con alumnos ficticios; la universidad usa datos de ejemplo. La visión (progreso validado en varias sesiones) va en una frase.
- [ ] Llevar el video demo abierto y el demo local listo por si falla la red.

**Después de las 19:00**

- [ ] No subir cambios que se vayan a presentar como parte del proyecto.
