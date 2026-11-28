# Qué tenemos, qué falta y qué no sabíamos que nos faltaba

> Revisión del repo al commit `ce642cb` (28-nov-2026) contra el reto "SI for the Real World" y contra el pitch original de Sinapsis. Dueños según los roles nuevos de `AGENTS.md` (commit `e4a55a7`): Walter tiene `lib/**` y `app/api/**`, Aldo las páginas (`app/**/page.tsx`), Jorge `docs/**` y los datos ficticios (`lib/grupo.ts`, `lib/demo.ts`). `lib/tipos.ts` es compartido: avisar antes de cambiarlo.

## Resumen en 5 líneas

1. El ciclo **aula → datos** ya funciona: voz (`/clase`), papel (`/revision`), cruce voz × papel y misiones (`/`), y papeleo en Word.
2. Lo que falta es el ciclo **datos → aula**. Las misiones y el diagnóstico solo existen en la pantalla del maestro. No hay nada que se imprima o se lleve a casa, ni algo que regrese al salón como evidencia.
3. Hay dos límites técnicos verificados que pueden tumbar el demo en vivo: el **tamaño del audio** de una clase y el **tamaño de las fotos** del celular.
4. La lógica de cuadrantes tiene huecos: marca como "rezago oculto" a quien no tiene hojas y no usa la calidad de lo que el alumno dijo. Además, los datos en vivo se mezclan con los del demo.
5. El pitch original promete tres pilares (alumno, mercado laboral, evidencia del sistema). El código solo cubre el primero. Hay que decidir qué se dice en el escenario.

---

## 1. Lo que ya tenemos

| Pieza | Dónde | Estado | Comentario |
|---|---|---|---|
| Grabar la clase con el celular | `app/clase/page.tsx`, `app/api/clase/route.ts`, `lib/gemini.ts` | Funciona | Graba con `MediaRecorder`, manda todo el audio de una vez a Gemini y regresa `SesionClase`. |
| Atribución sin biometría | prompt en `app/api/clase/route.ts` | Funciona | Solo atribuye si el maestro dice el nombre. Es un buen argumento de privacidad. |
| Revisar hojas a mano | `app/revision/page.tsx`, `app/api/revision/route.ts` | Funciona | Varias fotos en una sola petición a Claude. Regresa aciertos, total y tipo de error. |
| Cruce voz × papel | `lib/almacen.ts` → `calcularMetricas` | Funciona, con huecos | Ver sección 3. |
| Diagnóstico + misión por alumno + planeación | `app/api/analisis/route.ts` | Funciona | La misión ya pide actividades fuera de la pantalla y con los intereses del niño. |
| Papeleo en Word | `app/api/papeleo/route.ts` | Funciona | Incluye planeación, reporte por alumno y línea de firma. |
| Datos de arranque del demo | `lib/demo.ts` | Funciona | Cada alumno cae en un cuadrante distinto. |
| Privacidad por diseño | `AGENTS.md`, prompts | Parcial | El audio no se guarda y no hay huella de voz. Faltan el aviso de privacidad, el consentimiento y una revisión de los términos de las APIs (ver `03-contexto-mexico-legal-y-operativo.md`). |

---

## 2. Lo que falta (por prioridad)

### Para el demo (hoy)

1. **Cerrar el ciclo fuera de la pantalla.** Este es el punto que más pesa para el track. Hoy la misión se queda en el panel. Propuesta mínima, sin hardware:
   - Un botón **"Imprimir misiones"** que genere una hoja tamaño carta con una tarjeta recortable por alumno: título, instrucciones con sus intereses y un recuadro para que el niño **dibuje o escriba su evidencia en papel**.
   - Al día siguiente, el maestro fotografía esa misma hoja en `/revision`. El papel vuelve a entrar al sistema y el ciclo se cierra: **papel → datos → papel → datos**. Es el mismo patrón de los cuadernillos de error personalizados de China (ver `01-china-tecnologia-fuera-de-la-pantalla.md`).
   - Para la familia, un botón **"Enviar por WhatsApp"** (enlace `https://wa.me/?text=...`) con el texto de la misión. WhatsApp es la red con más presencia activa en México: 91 % de los usuarios de internet [1]. No hay que instalar nada.
2. **Hoja de práctica personalizada imprimible.** El pitch dice "genera en vivo material y ejercicios a su medida", y hoy el sistema solo genera misiones. Bastaría un segundo botón que produzca de 4 a 6 ejercicios por alumno, dirigidos a su tipo de error (por ejemplo, a Mateo: comparar fracciones con distinto denominador), en un `.docx` o una página imprimible.
3. **Reducir las fotos en el navegador antes de subirlas.** Ver la sección 4. Dueño: Aldo (`app/revision/page.tsx`).
4. **Bajar el bitrate del audio y limitar la duración en el demo.** Ver la sección 4. Dueño: Aldo (`app/clase/page.tsx`).
5. **Modo "en vivo" separado del demo.** Hoy `agregarSesion` y `agregarRevisiones` **suman** los datos nuevos a los del demo, porque `leer()` regresa los datos del demo cuando localStorage está vacío. Si Mateo saca 8/10 en vivo, su promedio queda en 60 % (4/10 del demo y 8/10), debajo del umbral de 70 %, y no cambia de cuadrante en el escenario. Opciones: un botón "Empezar grupo en vivo" que arranque vacío, o dar más peso a la evidencia más reciente. Dueños: Walter (`lib/almacen.ts`) y Jorge (`lib/demo.ts`).

### Para el pitch

6. **Mostrar qué tan seguro está el sistema.** Cuántos turnos quedaron como "Alumno sin identificar" y cuántas hojas quedaron como `desconocido`. Hoy esas hojas se guardan pero no aparecen en ningún cuadrante, y la UI muestra el texto "desconocido". El maestro debería poder asignarlas a mano.
7. **Que el maestro edite antes de firmar.** El principio es "el maestro revisa y firma", pero el diagnóstico y la misión no se pueden editar en la app antes de bajar el Word. Basta con hacer editable el texto de cada tarjeta.
8. **Terminología NEM.** El esquema `AnalisisSchema.planeacion` usa `aprendizajeEsperado`, término del plan 2017 (Aprendizajes Clave). La Nueva Escuela Mexicana trabaja con **Contenidos** y **Procesos de Desarrollo de Aprendizaje (PDA)**. Un juez que sea maestro lo va a notar. El cambio toca `lib/tipos.ts` (compartido) y los prompts y el Word de Walter (`app/api/analisis`, `app/api/papeleo`). El detalle está en `03-contexto-mexico-legal-y-operativo.md`.

### Para un piloto real

9. **Seguimiento en el tiempo.** Hoy no hay forma de saber si la misión funcionó: no se registra si se completó ni se compara la hoja siguiente contra la anterior. Ese es el inicio del pilar 3 ("lo que funciona, con evidencia") y de la "estructura de mejora" que ahora le toca a Walter.
10. **Persistencia y varios dispositivos.** localStorage vive en un solo navegador. Un piloto necesita datos por grupo, respaldo y borrado al cierre del ciclo escolar.
11. **Consentimiento y aviso de privacidad** para madres, padres o tutores, y revisar el nivel de servicio de cada API (gratuito o de pago), porque cambia cómo se pueden usar los datos. El detalle está en `03-contexto-mexico-legal-y-operativo.md`.

---

## 3. Huecos en la lógica de cuadrantes (`lib/almacen.ts`, dueño: Walter)

| Hueco | Qué pasa hoy | Propuesta |
|---|---|---|
| Alumno sin hojas | `desempenoPapel` es `null`, se trata como `0`, y si además habla poco cae en **"Rezago oculto: atención urgente"**. Es una falsa alarma. | Agregar un estado "sin datos suficientes" o excluirlo de los cuadrantes. |
| "Habla" = cantidad, no calidad | `habla = intervenciones >= 2`. `calidadOral` se calcula pero no se usa. "Parece que entiende" debería significar "habla con seguridad pero falla en papel". | Usar `calidadOral` (por ejemplo, `>= 0.5`) junto con la cantidad. |
| El umbral crece con las sesiones | Las intervenciones se suman en todas las sesiones, así que con más clases todos terminan "hablando". | Normalizar: intervenciones por sesión. |
| Promedios sin fecha | Una hoja de hace un mes pesa igual que la de hoy. | Ponderar por fecha o usar solo las últimas N. |
| Atribuir solo por nombre | Es defendible en privacidad, pero en México muchos maestros dicen "a ver, tú" o señalan. La cobertura real puede ser baja. | Medir el porcentaje de turnos identificados y sugerir al maestro el hábito de decir el nombre. Es una conducta medible y entrenable. |

---

## 4. Límites técnicos verificados que afectan el demo

| Límite | Valor | Fuente | Qué implica |
|---|---|---|---|
| Petición en línea a Gemini (audio dentro del JSON) | **20 MB en total**. Para algo mayor hay que usar la Files API. | [2] | `lib/gemini.ts` manda el audio en línea (`inlineData`). |
| Formato de audio | `audio/webm` sí está soportado. Gemini baja el audio a **16 kbps** y a un solo canal. | [2] | Grabar a más de 16–32 kbps no mejora nada y solo hace más pesado el archivo. |
| Costo del audio | 32 tokens por segundo (1 min = 1,920 tokens). Máximo 9.5 h por petición. | [2] | Una clase de 50 min son unos 96,000 tokens: cabe sin problema. |
| Bitrate por defecto de `MediaRecorder` en Chrome | Alrededor de **128 kbps** Opus, unos 58 MB por hora (lo reportan desarrolladores; no es un dato oficial). | [3] | Con el código actual, unos 20 min de clase ya rebasan el límite de Gemini. |
| Cuerpo de la petición en Vercel Functions | **4.5 MB** por defecto. 20 MiB en beta pública, solo en planes Pro/Enterprise. | [4] | Si se despliega en Vercel: unos 4–5 min de audio a 128 kbps, o 2–3 fotos de celular sin comprimir, y la petición falla con `413 FUNCTION_PAYLOAD_TOO_LARGE`. |
| Duración máxima de función en Vercel | Hobby: 300 s. | [4] | `maxDuration = 120` ya cabe. Ojo: Claude con varias fotos y `effort: "medium"` puede tardar. |
| Imagen en la API de Claude | Máximo 10 MB por imagen (base64) y 8000×8000 px. Si hay más de 20 imágenes, cada una debe medir 3,000 px o menos por lado. | [5] | Las fotos de celular modernas pueden pasar de 10 MB en base64. |
| Resolución útil para Claude | Modelos 4.7 y posteriores: lado largo de **2,576 px**. Si la imagen es más grande, se reduce de todos modos. | [5] | Reducir en el navegador a 2,576 px y JPEG con calidad de unos 0.8 no pierde información y deja cada foto en unos cientos de KB. |

**Acciones concretas:**

- **Aldo (`app/clase/page.tsx`):** `new MediaRecorder(stream, { audioBitsPerSecond: 16000 })`. A 16 kbps, 50 min son unos 6 MB: cabe en Gemini, pero no en Vercel Hobby. Para el demo en vivo conviene una clase corta (1–3 min) o correr local con `next dev`. Para un piloto, subir el audio por partes o usar la Files API de Gemini.
- **Aldo (`app/revision/page.tsx`):** reducir cada foto con un `<canvas>` a 2,576 px de lado largo y JPEG 0.8 antes de armar el `FormData`, y mandar las hojas en lotes chicos (por ejemplo, de 3 en 3) para no rebasar los 4.5 MB.

---

## 5. Huecos entre el pitch original y el producto

El pitch original (que también se está investigando en otro hilo) tenía tres pilares. El producto actual es más chico y más concreto: un gimnasio para la mente en primaria.

| Pilar del pitch | ¿Está en el código? | Recomendación |
|---|---|---|
| 1. Aprendizaje personalizado (diagnóstico + material a la medida) | Sí: diagnóstico y misiones. Faltan los ejercicios imprimibles. | Es el corazón del demo. Completar con la hoja de práctica (sección 2, punto 2). |
| 2. Vocación con rumbo (mercado laboral, carreras que faltan en Chihuahua) | No | Para primaria no aplica directamente. Opción: una diapositiva de "a futuro" en la que las misiones usen oficios reales de Chihuahua (manufactura, aeroespacial, campo) como contexto. Así se conecta con la economía de la ciudad sin construir el mapa de brechas. |
| 3. Lo que funciona, con evidencia (comparar métodos, retroalimentar docentes) | No | El dato semilla ya existe: misión asignada → hoja siguiente. Un tablero mínimo diría: "los alumnos que hicieron la misión de comparar fracciones mejoraron X puntos". Se puede mostrar con datos ficticios en el demo. |

**Decisión pendiente para el equipo:** ¿el pitch presenta los tres pilares (con 2 y 3 como visión) o solo el gimnasio para la mente? Mezclarlos sin aclararlo puede confundir a los jueces.

---

## 6. Lo que no sabíamos que no sabíamos

1. **La evidencia de las misiones no debería ser una foto del niño.** Pedir "una foto" de una actividad en casa produce imágenes de menores y de su hogar, que son datos personales que no queremos procesar. Es mejor que la evidencia sea **en papel** (un dibujo, una tabla, una receta con fracciones) que el niño trae al salón y el maestro fotografía junto con las demás hojas.
2. **Las misiones necesitan materiales que toda casa tenga.** Si una misión requiere pizza, báscula o impresora, deja fuera a las familias con menos recursos. Hay que pedirle al modelo explícitamente que use objetos comunes (tortillas, hojas, cuerda, frijoles) y nada que cueste dinero.
3. **Lo que se ve en el escenario no es lo mismo que lo que pasa en un salón.** Un aula real tiene 30 o más alumnos, ruido y clases de 50 minutos. El demo con 5 alumnos y 1 minuto de audio no expone los límites de la sección 4. Conviene decirlo antes de que lo pregunten, junto con el plan para escalar (audio por partes, lotes de fotos).
4. **El modelo puede equivocarse al calificar, y el maestro necesita ver por qué.** Hoy el sistema regresa "aciertos/total" sin mostrar qué respuesta leyó en la hoja. Si guardara la respuesta leída por ejercicio, el maestro podría detectar errores de lectura de letra en segundos.
5. **Primero va el hábito del maestro, luego la tecnología.** La atribución por nombre depende de que el maestro diga nombres. Eso también es una buena práctica docente (preguntas dirigidas, repartir la palabra), así que Sinapsis puede venderlo como retroalimentación: "esta semana le diste la palabra a 3 de 5 alumnos".
6. **El idioma.** Chihuahua tiene población rarámuri y de otras lenguas indígenas. La transcripción y las misiones solo en español dejan fuera a una parte del estado (detalle en `03-contexto-mexico-legal-y-operativo.md`).

---

## Fuentes

[1] Asociación de Internet MX. "Estudio de Hábitos de los Usuarios de Internet en México 2026", reportado por gnr.lat, 2026. https://gnr.lat/tecnologia/presenta-aimx-su-estudio-de-habitos-de-los-usuarios-de-internet-en-mexico-2026/ (consultado 2026-11-28). Edición 2024 (WhatsApp 96 %): https://marketing4ecommerce.mx/perfil-de-internautas-en-mexico-poblacion-ingresa-a-internet-aimx/ (consultado 2026-11-28).

[2] Google. "Audio understanding", documentación de Gemini API (sitio de desarrolladores de Google, sección *Audio*). Se omite la URL por la regla de nombres del proyecto; se encuentra buscando "Gemini API audio understanding" (consultado 2026-11-28).

[3] Reportes de desarrolladores sobre el bitrate por defecto de `MediaRecorder` en Chrome (no es un dato oficial): https://github.com/apron-chat/apron-web/pull/96 y https://github.com/marcocrotti69/Diariz/pull/6 ; opción `audioBitsPerSecond` en MDN: https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder/MediaRecorder (consultado 2026-11-28).

[4] Vercel. "Vercel Functions Limits", actualizado el 24-ago-2026. https://vercel.com/docs/functions/limitations (consultado 2026-11-28).

[5] Anthropic. "Vision", documentación de la plataforma Claude. https://platform.claude.com/docs/en/build-with-claude/vision (consultado 2026-11-28).
