# Entrega en la plataforma de Escuelita Maker

Textos listos para copiar y pegar en escuelitamaker.com → Hackathons → Super Intelligence Hackathon Chihuahua 2026 → proyecto del equipo Basilisco.

Última actualización: 2026-11-28. **Cierre de entregas y congelamiento de código: hoy a las 19:00 hora de Chihuahua** (`docs/investigacion/06` §1).

**Regla de honestidad.** Los textos describen lo que el código hace hoy (`app/`, `lib/`). Lo que es visión se dice como visión. Si una función nueva (por ejemplo, imprimir misiones) llega a `main` antes de las 19:00, se puede mover a "hoy". Si no llega, no se menciona como hecha.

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
Sinapsis es un gimnasio para la mente. El maestro graba su clase con el celular y toma foto de las hojas escritas a mano. Sinapsis cruza lo que cada alumno dijo con lo que escribió, propone un diagnóstico y una misión fuera de la pantalla, y deja la planeación y el reporte en Word para que el maestro los revise y los firme.
```

**Larga:**

```
Sinapsis es un gimnasio para la mente que empieza y termina en el aula física.

Cómo funciona hoy (demo con un grupo ficticio de 3° de primaria, tema fracciones):
1. Voz: el maestro graba la clase en el navegador del celular. Un modelo de audio (Gemini) saca los temas, las dudas del grupo y quién participó. Un turno se le atribuye a un alumno solo si el maestro dijo su nombre; si no, queda como "Alumno sin identificar". Sin huella de voz.
2. Papel: el maestro toma foto de las hojas escritas a mano. Claude lee el nombre, cuenta aciertos y describe el tipo de error.
3. Voz × Papel: el panel pone a cada alumno en un cuadrante: domina, callado pero bien, parece que entiende y rezago oculto.
4. Diagnóstico y misiones: Claude escribe un diagnóstico por alumno y una misión para hacer fuera de la pantalla (casa, cocina, patio) con sus intereses: dinosaurios, futbol, planetas…
5. Papeleo: se descarga un Word con la planeación de la semana y el reporte por alumno, marcado como borrador, con espacio para la firma del maestro.

El maestro revisa y firma; el modelo nunca pone la calificación final. No hay rankings ni marcadores públicos. El audio se procesa en memoria y no se guarda.

Visión (no está en el demo): que el alumno escriba primero por qué cree que se equivocó (metacognición), medir su avance en varias sesiones, imprimir las misiones para que vuelvan al papel, misiones de oficios con adultos del barrio y una versión para universidad.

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
El maestro graba la clase y toma foto de las hojas. Sinapsis cruza la voz con el papel de cada alumno, propone un diagnóstico y una misión fuera de la pantalla con sus intereses, y entrega la planeación y el reporte en Word para que el maestro los firme. Sin biometría y sin rankings.
```

**Larga:**

```
Sinapsis toma lo que ya pasa en el aula (voz y papel) y lo convierte en algo útil para el maestro, sin pedirle que cambie su clase.

- Entra la voz: el celular graba la clase. Un modelo de audio identifica temas, dudas y participaciones. Solo atribuye un turno si el maestro dijo el nombre del alumno.
- Entra el papel: fotos de las hojas a mano. El modelo cuenta aciertos y describe el tipo de error como hipótesis para el maestro, no como veredicto.
- Sale un mapa voz × papel: quién domina, quién va bien callado, quién parece que entiende y quién tiene rezago oculto.
- Sale una misión por alumno, fuera de la pantalla y con sus intereses (ej. repartir una pizza en cuartos con su familia).
- Sale el papeleo: planeación semanal y reporte por alumno en Word, como borrador para que el maestro lo revise y lo firme.

Privacidad desde el diseño: el audio se procesa en memoria y no se guarda; no hay huella de voz, cámaras ni biometría; no hay rankings; el maestro decide. El demo usa solo datos ficticios.

El diseño toma del sistema chino el ciclo papel → datos → papel y el maestro como centro, y deja fuera su vigilancia. Siguiente paso: que el alumno explique su propio error antes de ver la hipótesis del modelo. La metacognición suma +8 meses de progreso según el Teaching and Learning Toolkit de la Education Endowment Foundation (355 estudios); el propio EEF advierte que es difícil de lograr en la práctica.
```

Fuente de la cifra: `docs/investigacion/chihuahua/02_modelos_internacionales_y_evidencia.md`, línea 99 (marcada VERIFICADO). Si no quieren cifras en la plataforma, borren la última frase.

### URL

La URL del despliegue (ver §2). Si no da tiempo de desplegar, pon el repo:

```
https://github.com/aldobg953/basilisco
```

### URL de demo

El link del **video** (la página pública la muestra como botón "Video Demo", `06` §1). Ejemplo: YouTube sin listar o Loom. Si no hay video a tiempo, pon la URL de Vercel.

### Tracks de sponsors

No declarar ninguno. El track *SI for the Real World* ya está registrado; no lo cambies. Hoy no usamos Lovable, ElevenLabs ni Clerk. Declararlo solo si de verdad entra al demo (`06` §8, fila 8).

---

## 2. Checklist para quedar "entregado"

Orden sugerido. Lo que no esté en GitHub a las 19:00 probablemente no cuente (`06` §1).

**Antes de las 18:30**

- [ ] `npm run build` sin errores.
- [ ] Revisar la palabra prohibida: correr el grep de la sección "Rule #1" de `AGENTS.md`. No debe imprimir nada nuevo. Hay hits conocidos que no son nuestros: el nombre del paquete del SDK (`package.json`, `lib/claude.ts`) y los textos de `docs/investigacion/china-*.md`.
- [ ] `git pull --rebase` y `git push` a `main` (hay commits locales sin subir).
- [ ] Confirmar en GitHub que se ven `README.md` y `docs/`.

**Despliegue en Vercel (para la URL)**

- [ ] vercel.com → Add New → Project → importar `aldobg953/basilisco`. Framework: Next.js (lo detecta solo).
- [ ] Environment Variables: `ANTHROPIC_API_KEY` y `GEMINI_API_KEY` (de `.env.example`; opcionales `CLAUDE_MODEL` y `GEMINI_MODEL`). Nunca subir `.env.local`.
- [ ] Deploy. Abrir la URL y probar `/` → `/clase` → `/revision` → `/` → descargar el Word.
- [ ] Límites de Vercel (`docs/investigacion/04` §4):
  - El cuerpo de la petición es de **4.5 MB** en el plan Hobby. Si se rebasa, falla con `413 FUNCTION_PAYLOAD_TOO_LARGE`.
  - **Audio:** hoy `/clase` graba con el bitrate por defecto del navegador (unos 128 kbps en Chrome, dato no oficial), así que caben **unos 4–5 min**. En el demo graba **clips de 1–3 min**.
  - **Fotos:** hoy no se reducen en el navegador. Sube **1 o 2 hojas por vez**, o fotos de baja resolución.
  - Duración: Hobby permite 300 s; las rutas usan `maxDuration = 120`, así que caben.
  - Los datos viven en el `localStorage` del navegador: cada navegador ve primero los datos de demo precargados (`lib/demo.ts`); lo que se grabe en vivo queda solo en ese navegador.
- [ ] Si Vercel falla, el demo en vivo se corre local con `npm run dev` y la URL se queda con el repo.

**Video demo (60–90 s)**

La página pública de cada proyecto tiene un botón "Video Demo" (`06` §1), así que la URL de demo es para un video.

- [ ] Guion: grabar 1 min de clase → foto de una hoja → panel voz × papel → misión de un alumno → Word con la firma. Abrir con el papel, no con la pantalla.
- [ ] Subir sin listar (YouTube o Loom) y pegar el link en "URL de demo".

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
- [ ] Contar solo lo que el demo hace hoy. La visión (metacognición, progreso, universidad) va en una frase.
- [ ] Llevar el video demo abierto y el demo local listo por si falla la red.

**Después de las 19:00**

- [ ] No subir cambios que se vayan a presentar como parte del proyecto.
