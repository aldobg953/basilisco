# Guion del demo de Sinapsis (equipo Basilisco)

> Hackathon Super Intelligence Chihuahua 2026 · track "SI for the Real World". Borrador del 28-nov-2026 para ensayar con cronómetro. Entrega y congelamiento: hoy 19:00, hora de Chihuahua.

**Qué corre el demo hoy.** El demo corre **en vivo** en la app publicada (https://sinapsis-green.vercel.app), con las llaves de Claude y Gemini cargadas: Claude lee las hojas (`/revision`, una hoja ~7 s) y Gemini procesa el audio de la clase (`/clase`, ~10 s). El diagnóstico completo (`/api/analisis`, Claude, 37–45 s) **no** se pulsa en el escenario. Si falla la red o un modelo, hay **datos de ejemplo** de respaldo: el botón "Usar clase de ejemplo" en `/clase`; el botón "Usar hojas de ejemplo" en `/revision`; y el diagnóstico de ejemplo que ya está guardado en el panel `/panel` (pestaña "Misiones"). Ninguna cifra del guion sale de un modelo en vivo.

**Qué duración usar.** El doc [06](../investigacion/06-hackathon-reglas-y-rubrica.md) dice que no hay rúbrica ni duración publicadas. En la edición anterior solo presentaron "los mejores", en 2 a 3 min. Por eso:

| Versión | Para qué | Dónde está |
|---|---|---|
| **Principal: 3:00** | Pitch en vivo. El bloque 3 usa datos de ejemplo guardados; el modelo en vivo se marca donde aplica | [Parte 1](#parte-1--guion-principal-de-300-en-vivo) |
| **Video demo: 60 s** | El campo "Video Demo" de la plataforma. Se ve sin el equipo presente | [Parte 2](#parte-2--guion-del-video-demo-60-s) |
| Extra: 5:00 | Solo si los organizadores dan más tiempo | [Parte 3](#parte-3--guion-extra-de-500) |
| Plan B y checklist | Antes de subir al escenario | [Parte 4](#parte-4--plan-b) y [Parte 5](#parte-5--checklist-de-10-puntos-antes-de-subir-al-escenario) |
| Anexo: clientes en papel | Fichas, expediente, grupo, Dirección/CTE y universidad. Fuera de los 3:00: para preguntas o video | [Parte 6](#parte-6--anexo-recorrido-por-los-clientes-en-papel) |

Preguntas de jueces: [`preguntas-jueces.md`](preguntas-jueces.md).

**Reglas del guion.** Cifras solo con marca (V) y fuente dicha en voz alta. Nunca la palabra prohibida (regla 1 de `AGENTS.md`): decir "SI" o "el modelo". Lo que no está construido se dice como "diseño" o "siguiente paso". Datos de alumnos 100 % ficticios.

## Antes de ensayar: 4 decisiones y 3 trampas

1. **Una sola máquina, un solo navegador.** El panel, `/clase` y `/revision` se hablan por `localStorage` (`lib/almacen.ts`). Un celular y una laptop **no** comparten datos. Todo el demo corre en la misma laptop. El celular solo sirve para mostrar el gesto de fotografiar una hoja (no se sube nada desde él en el demo).
2. **Quién hace qué en el escenario:** Aldo conduce los botones y narra el bloque de demo; Jorge narra el problema, la visión y el cierre; Walter cuida la laptop, el cronómetro y los respaldos. Ya no hay actores de voz: la clase es la de ejemplo.
3. **Cambio de cuadrante.** Los datos de ejemplo se **suman** a los de demo. Mateo (4/10 de demo) con una sola hoja 10/10 queda justo en 70 %; con **dos** hojas 10/10 queda en 80 % y pasa a "Participa y domina". Valentina (0 intervenciones) pasa con la clase de ejemplo. Camila no sube con una hoja buena (3/10 de demo): su hoja sirve para mostrar la lectura de errores. **Confirmar en el ensayo** qué hojas trae el botón de ejemplo y que el cambio ocurre.
4. **Trampas de honestidad.** (a) El botón "Imprimir" de la pestaña "Misiones" del panel (`app/panel/page.tsx`) llama a la impresión del navegador. No se ha probado el resultado impreso: la tarjeta de Mateo va impresa de antemano como respaldo. (b) El prompt de misiones (`app/api/analisis/route.ts`, línea 17) ya pide evidencia **en papel** y prohíbe pedir foto del alumno; verificar en el ensayo la misión que devuelve el modelo antes de citarla. (c) Los datos de ejemplo no llevan audio. La grabación en vivo de `/clase` sí envía el audio a Google en la petición; no se escribe en disco (`lib/gemini.ts`); Google puede usarlo con llave gratuita (doc [03](../investigacion/03-contexto-mexico-legal-y-operativo.md)). No decir "nadie más lo ve".

---

## Parte 1 · Guion principal de 3:00 (en vivo)

Suma: 20 + 15 + 70 + 25 + 25 + 25 = **180 s = 3:00**.

### Bloque 1 · 0:00–0:20 · Gancho con papel y el problema

| Tiempo | Quién | Dice | Se ve / objeto |
|---|---|---|---|
| 0:00–0:10 | Aldo | "Esta hoja es de Mateo. Es ficticia, pero el problema es real: lo que pasa en clase y en papel se pierde." | Aldo sostiene en alto una hoja de cuadros con fracciones escritas a mano, nombre "Mateo" arriba. Es utilería: esta hoja no se sube a `/revision`. |
| 0:10–0:20 | Jorge | "En 2018, en Chihuahua, casi 2 de cada 3 niños de sexto de primaria quedaron en el nivel insuficiente en matemáticas. Fuente: PLANEA 2018." | Jorge señala la hoja. Sin pantalla. |

### Bloque 2 · 0:20–0:35 · Qué es Sinapsis

| Tiempo | Quién | Dice | Se ve / objeto |
|---|---|---|---|
| 0:20–0:29 | Aldo | "Sinapsis es un gimnasio para la mente: entra lo que pasa en clase, en voz y en papel, y sale un diagnóstico, una misión y el papeleo." | Pantalla: portada `/`, con el titular "Prende la chispa en cada alumno". |
| 0:29–0:35 | Aldo | "Sin cámaras ni huella de voz. Si la maestra no dice un nombre, el turno queda como 'Alumno sin identificar'." | Pantalla sin cambios. |

### Bloque 3 · 0:35–1:45 · Demo con datos de ejemplo, sin llamadas al modelo (70 s)

Antes de subir (fuera del cronómetro): en la laptop, y en un solo navegador, `/clase`, `/revision` y el panel `/panel` abiertos en 3 pestañas, después de "Reiniciar demo". Cronómetro visible. No hacen falta micrófono, cámara ni fotos: las hojas y la clase de ejemplo ya están en la app.

Aviso: el bloque entero dura 70 s. No tiene margen para esperas; si algo tarda, se narra y se avanza (ver Parte 4).

#### 3a · 0:35–0:50 · La clase en `/clase`

| Tiempo | Quién | Dice | Se ve / objeto |
|---|---|---|---|
| 0:35–0:40 | Aldo | "Esto corre en vivo con el modelo; si falla la red, tenemos datos de ejemplo de respaldo." | Pantalla `/clase`. Sin tocar nada. **Esta frase se dice una sola vez en todo el guion principal.** Marca: desde aquí, el bloque 3 es de ejemplo. |
| 0:40–0:50 | Aldo | "Esta es la clase de ejemplo de la maestra. No usa micrófono y no se graba nada." | [Ejemplo] Clic en "Usar clase de ejemplo". Aparecen las tarjetas "Participaciones" y "Dudas del grupo". |

#### 3b · 0:50–1:00 · Por dentro (regla del nombre)

| Tiempo | Quién | Dice | Se ve / objeto |
|---|---|---|---|
| 0:50–1:00 | Aldo | "Un turno cuenta para un alumno solo si la maestra dijo su nombre. Si no, sale 'Alumno sin identificar'." | Señalar "Participaciones" (nombre · calidad · "frase textual"). [Confirmar en el ensayo que la clase de ejemplo trae al menos un turno con nombre.] |

#### 3c · 1:00–1:15 · Hojas de papel en `/revision`

| Tiempo | Quién | Dice | Se ve / objeto |
|---|---|---|---|
| 1:00–1:07 | Aldo | "Ahora el papel. Hojas de ejemplo, sin cámara." | [Ejemplo] Abrir `/revision` y tocar "Usar hojas de ejemplo". Trae 3 hojas (`app/revision/page.tsx`): dos de Mateo (9/10 y 10/10) y una de Camila (4/10). Las tarjetas aparecen de inmediato, sin modelo. |
| 1:07–1:12 | Aldo | "Cada hoja trae su lectura." | Tarjetas por hoja: nombre, aciertos sobre el total, tema y tipo de error [etiqueta exacta por verificar en el ensayo]. [En vivo, opcional y fuera de los 70 s: foto de una hoja y "Revisar 1 hoja", ~7 s, como en el bloque opcional de la Parte 2. No se usa en este bloque.] |
| 1:12–1:15 | Aldo | "El tipo de error es una hipótesis: la maestra la confirma, y puede decir 'no sé'." | Señalar el tipo de error de la tarjeta y el botón "Confirmar y guardar en el panel". |

#### 3d · 1:15–1:25 · Panel: cambio de cuadrante

| Tiempo | Quién | Dice | Se ve / objeto |
|---|---|---|---|
| 1:15–1:25 | Aldo | "Volvemos al panel. Con las hojas guardadas, Mateo y Valentina pasan a Participa y domina." | Panel `/panel`, pestaña "Tu grupo": tarjeta verde "Participa y domina" con Mateo y Valentina. Pie del panel: "N clase(s) escuchada(s), N hoja(s) revisada(s)". El flujo de arriba tiene cinco pasos: Escucha, Revisa, Decide, Envía, Firma. |

[Si no cambian, Aldo: "El sistema promedia con la historia del niño: sus hojas de antes cuentan. Miren la tarjeta de resultado." Mostrar la tarjeta de resultado de `/revision`. Explicar: Mateo tenía 40 % (4/10) de demo; con dos hojas de 10/10 su promedio por hojas llega a 80 %. Camila no sube con una sola hoja buena: es normal.]

#### 3e · 1:25–1:45 · Diagnóstico de ejemplo y Word

| Tiempo | Quién | Dice | Se ve / objeto |
|---|---|---|---|
| 1:25–1:30 | Aldo | "Este es el diagnóstico de ejemplo, con una misión por alumno y un plan de la semana. La maestra lo revisa antes de firmar." | Panel, pestaña "Misiones": el diagnóstico de ejemplo. **No pulsar "Actualizar" ni "Generar misiones" en el escenario**: llaman a Claude y tardan 37–45 s. Si se pulsan antes, fuera de cámara, revisar en el ensayo qué aviso aparece y ajustar esta frase. |
| 1:30–1:45 | Aldo | "Y el papeleo, en Word, listo para firmar." | Pestaña "Planeación", clic en "Descargar para firmar". Abrir el Word: título "Planeación didáctica y reporte de seguimiento"; línea en negritas "Borrador generado por Sinapsis con evidencia de clase y trabajos en papel. Revisar y firmar."; sección "3. Firma" con la línea de la maestra. |

[Si el Word no baja, abrir el .docx ya descargado en la laptop. Si Aldo se atora más de 10 s, Walter: "Es un borrador; la maestra lo revisa y firma."]

### Bloque 4 · 1:45–2:10 · La misión impresa (25 s)

[Clic en "Imprimir" (pestaña "Misiones") si la impresión sale bien en el ensayo. Si no, mostrar la tarjeta ya impresa. La tarjeta impresa es el respaldo en cualquier caso.]

| Tiempo | Quién | Dice | Se ve / objeto |
|---|---|---|---|
| 1:45–1:52 | Aldo | "Esta es la misión de Mateo. Sale de su diagnóstico y de lo que le gusta: fútbol y videojuegos." | Tarjeta impresa (texto copiado del diagnóstico de ejemplo). Señalar el título, "unos 15 minutos" en la cabecera y el recuadro "Mi evidencia" (vista de impresión, `app/panel/page.tsx`). |
| 1:52–2:00 | Aldo | "La hace en casa o en el patio, con lo que tiene. Es corta, con el tiempo que dice la tarjeta. Nadie le pide a mamá o papá que califique." | Señalar "unos 15 minutos" en la cabecera de la tarjeta. |
| 2:00–2:10 | Jorge | "La evidencia es una hoja de papel. Esa hoja regresa al salón y vuelve a entrar por `/revision`. Papel, datos, papel." | Mostrar el recuadro "Mi evidencia" de la tarjeta. |

### Bloque 5 · 2:10–2:35 · Visión (25 s)

Aviso para Jorge: en la app existen un prototipo de universidad (panel, tutoría, ruta de complemento y semáforo) y el diseño de primaria. Lo que **no** existe es la conexión con una institución real ni una escuela piloto. Decir "prototipo" o "diseño", nunca "funcionando en una escuela".

| Tiempo | Quién | Dice | Se ve / objeto |
|---|---|---|---|
| 2:10–2:17 | Jorge | "En universidad, el mismo gimnasio: una ruta de complemento y un semáforo de carreras, inspirados en modelos chinos: clases por pedido y tarjetas roja y amarilla." | Sin pantalla. Opcional: `/universidad` (ver Parte 6). |
| 2:17–2:25 | Jorge | "[Solo si el mapa de brechas está en la app antes de entregar; hoy no se encontró en `app/`.] Tenemos un mapa de brechas de Chihuahua. Es un prototipo de método, no un dato oficial." | Si no está, quitar esta frase. Si está, el aviso "prototipo" debe verse. |
| 2:25–2:35 | Jorge | "En primaria, la misma idea son misiones de oficios del lugar, fuera de la pantalla. Eso es diseño, no está construido." | Sin pantalla. |

### Bloque 6 · 2:35–3:00 · Cierre (25 s)

| Tiempo | Quién | Dice | Se ve / objeto |
|---|---|---|---|
| 2:35–2:43 | Aldo | "La regla de oro: la maestra revisa y firma. Sin biometría, sin rankings, y nunca le damos la respuesta al niño." | Línea de firma del Word (sección 3). |
| 2:43–2:52 | Aldo | "El reto Paperwork pide un documento lleno, listo para que un humano lo firme. Eso es este Word: un borrador que la maestra revisa y firma." | Word abierto. |
| 2:52–3:00 | Aldo | "Lo que pedimos: un grupo piloto de 8 semanas, con consentimiento de los tutores. Gracias." | Última línea del panel. |

### Objetos físicos que hay que llevar

| Objeto | Cantidad | Para qué | Notas |
|---|---|---|---|
| Hoja del gancho (Mateo, ficticia) | 1 | 0:00 | Utilería. No se sube a `/revision`. |
| Tarjeta de misión impresa de Mateo, con el texto copiado del diagnóstico de ejemplo y el recuadro "Mi evidencia" | 2 (original y copia) | 1:45 | El texto exacto se copia del panel de ejemplo; no está en este archivo. |
| Celular con cargador, `/clase` y `/revision` abiertos | 1 | Respaldo | Sin fotos en el demo. Sirve para el gesto de fotografiar, si se quiere, y para el video. |
| Laptop con el panel `/panel` abierto y el Word de ejemplo descargado | 1 | 1:30 (respaldo) | Plan B si el Word tarda. |
| Red de respaldo (hotspot del celular) | 1 | Todo el demo | La app publicada necesita conexión. Sin red, ver Parte 4. |
| Video de respaldo (USB o celular) | 1 | Plan B | Versión de la Parte 2. |
| Adaptador de pantalla o proyector | Según sala | Panel y Word a la vista | Confirmar con el coordinador. |
| Cronómetro visible | 1 | Control de tiempo | Sin él, el bloque 3 se alarga. |

---

## Parte 2 · Guion del video demo (60 s)

Video de 1 minuto para YouTube, sin equipo presente. Una sola voz en off (Aldo). Los rótulos van en español. Las llaves de modelo ya están cargadas y la app corre en vivo, pero el video usa los **botones de ejemplo** (`/clase`, `/revision`) y el diagnóstico de ejemplo del panel. Solo el bloque opcional en vivo llama a Claude (una hoja). El diagnóstico completo (`/api/analisis`, 37–45 s) no se graba. El video no usa micrófono ni cámara. Alumnos ficticios. Los tiempos suman **60 s**.

Latencias vistas en pruebas: revisión de una hoja ~7 s, clase ~10 s, diagnóstico completo ~37–45 s.

| Segundos | Pantalla / ruta | Acción en pantalla | Línea de voz (Aldo) |
|---|---|---|---|
| 0:00–0:03 | Utilería (sin pantalla) | Mano sostiene una hoja de cuadros escrita a mano, con "Mateo" arriba. | "Esta hoja es de Mateo, alumno ficticio." |
| 0:03–0:11 | Tarjeta de rótulo (sin app) | Pantalla completa: "PLANEA 6.º · 2018 · Chihuahua: 63.7 %" y "Fuente: PLANEA 2018". | "En 2018, casi 2 de cada 3 niños de sexto, en Chihuahua, quedaron en nivel insuficiente en matemáticas." |
| 0:11–0:20 | `/clase` (barra lateral "Clase") | [ejemplo] Clic en "Usar clase de ejemplo". Aparecen "Participaciones" y "Dudas del grupo". Señalar un turno con nombre y su frase. | "Clase de ejemplo. Un turno cuenta solo si la maestra dijo el nombre." |
| 0:20–0:27 | `/revision` (barra lateral "Revisión") | [ejemplo] Clic en "Usar hojas de ejemplo". Señalar el tipo de error de una tarjeta. Clic en "Confirmar y guardar en el panel" (cambia a "Guardado en el panel"). | "Hojas de ejemplo. El error es una hipótesis que la maestra confirma." |
| 0:27–0:33 | `/panel`, pestaña "Tu grupo", sección "Voz × Papel" | Cuatro mosaicos con cifra: "Rezago oculto", "Habla pero falla en papel", "Callado pero bien en papel", "Participa y domina". | "El panel cruza voz y papel, en cuatro cuadrantes." |
| 0:33–0:38 | `/panel`, pestaña "Misiones" | Carrusel de misiones (nombre y título de la misión). Se ve que el diagnóstico es de ejemplo. | "Misiones fuera de la pantalla, de unos 15 minutos." |
| 0:38–0:43 | `/panel`, pestaña "Planeación", y Word | Clic en "Descargar para firmar". Cambiar al .docx ya descargado: título "Planeación didáctica y reporte de seguimiento" y sección "3. Firma". | "El papeleo, en Word, listo para que la maestra firme." |
| 0:43–0:46 | `/fichas` (barra lateral "Fichas") | Título "Fichas de entrenamiento" y botón "Imprimir". Sin clic. | "Y fichas en papel para el alumno." |
| 0:46–0:50 | `/universidad` (barra lateral "Universidad") | Tarjetas "Alerta temprana" y "Semáforo de carreras". Datos fijos de ejemplo. Sin clic. | "En universidad, el mismo gimnasio, con datos de ejemplo." |
| 0:50–0:54 | `/rutina` (barra lateral "Rutina"), **visión** | Título "Tu rutina de hoy", chip "Visión universitaria" y "datos de ejemplo". | "Visión: la rutina del alumno, con datos de ejemplo." |
| 0:54–1:00 | Barra lateral (cualquier pantalla) | Logo de Sinapsis y pie de la barra lateral: "Datos ficticios para el demo". | "Sinapsis: un gimnasio para la mente. La maestra revisa y firma." |

Control: 3 + 8 + 9 + 7 + 6 + 5 + 5 + 3 + 4 + 4 + 6 = **60 s**. El `/demo` (recorrido) no entra: es solo el índice del recorrido.

**Bloque en vivo (opcional, reemplaza 0:20–0:27; no se suma).** Llama a Claude con una sola hoja (~7 s). No se confirma ni se guarda, para que el panel del bloque siguiente no cambie.
1. En `/revision`, clic en "Tomar o elegir fotos" y elegir la foto de una hoja ficticia (sin rostros ni nombres reales, con el nombre de un alumno del grupo legible).
2. Clic en "Revisar 1 hoja". Aparece "Leyendo hojas 1–1 de 1…". Cortar la espera en la edición.
3. Línea de voz: "Ahora el papel: una hoja ficticia, leída por el modelo." Señalar el tipo de error de una tarjeta.
4. Si la tarjeta dice "No se leyó el nombre: ¿de quién es?", elegir el alumno en el selector. **Por verificar en el ensayo:** qué nombre lee el modelo en la foto.

**Si el video pasa de 60 s, quitar en este orden:** (1) bloque 0:43–0:46 (`/fichas`); (2) la regla del nombre en 0:11–0:20 (dejar el clic y "Clase de ejemplo"); (3) bloque 0:33–0:38 (misiones). No quitar el Word, la tarjeta PLANEA ni `/revision`.

**Antes de grabar**
1. Una laptop y un solo navegador, 1920×1080, zoom del navegador al 125 %, notificaciones apagadas. Las llaves ya están cargadas; si `/revision` falla en el ensayo, usar el bloque de ejemplo.
2. En `/panel`, pulsar "Reiniciar demo" (pie del panel). Confirmar que la pestaña "Misiones" muestra el diagnóstico de ejemplo. No pulsar "Generar misiones" ni "Actualizar" (piden tiempo de 37–45 s).
3. En la pestaña "Planeación", pulsar "Descargar para firmar" una vez y dejar el .docx descargado abierto en otra ventana (respaldo).
4. Abrir una vez `/clase`, `/revision`, `/panel`, `/fichas`, `/universidad` y `/rutina` para que carguen antes de grabar.
5. Ensayar con cronómetro. Cada bloque dura 3 a 9 s; revisar que el texto se lea en el video final.

**Consejos de grabación**
1. Horizontal, 1920×1080 o más. Textos legibles (zoom).
2. Audio limpio: narración en un solo tomo, en cuarto sin eco, micrófono cercano. Sin música que tape la voz.
3. Papel real: la hoja en la mano es utilería, escrita a mano, con nombre ficticio. Sin rostros ni fotos de niños reales (regla 4 de `AGENTS.md`).
4. Subir como enlace no listado y poner el enlace en el campo "Video Demo". Confirmar que la plataforma lo guarda.
5. Probar el enlace en ventana privada y en el celular. Revisar que dure 60 s o menos, que se oiga la voz y que se lea el texto. Guardar una copia de respaldo.
---

## Parte 3 · Guion extra de 5:00

Cifras usadas: solo la de PLANEA 2018 (V) en el problema, y las de la sección 4 de `contexto.md` en los bloques (i), (ii) y (iii). Los números de Mateo, Valentina y Camila son **datos ficticios de demo** (`lib/demo.ts`), nunca evidencia. La frase del modelo en vivo ("Esto corre en vivo con el modelo…") va en la Parte 1 y no se repite aquí.

| Tiempo | Quién | Qué DICE | Qué se ve / objeto |
|---|---|---|---|
| 0:00–0:10 | Aldo | "Esta hoja es de un niño de tercero. Una respuesta está bien. La otra, ¿por qué se equivocó?" | Hoja real escrita a mano, nombre arriba (ficticio). Sin pantalla. |
| 0:10–0:20 | Aldo | "En 2018, en Chihuahua, 63.7 % de los alumnos de sexto de primaria estaba en nivel insuficiente en matemáticas. Casi 2 de cada 3." | Diapositiva con **63.7 %** y "PLANEA 6.º 2018, matemáticas, nivel I (insuficiente), Chihuahua". Pie: "Es el dato más reciente de primaria por estado." |
| 0:20–0:30 | Aldo | "Sinapsis es un gimnasio para la mente. Entra lo que pasa en el aula: voz y papel. Salen diagnóstico, misiones y el papeleo de la maestra, listo para firmar." | Portada `/`, con el titular "Prende la chispa en cada alumno". |
| 0:30–0:35 | Aldo | "Este es el panel de la maestra. Mtra. Carolina Domínguez, tercero B. El tema: fracciones." | Panel `/panel`: título "Hola, Carolina", contexto "Fracciones: medios, cuartos y octavos"; pestaña "Tu grupo", sección "Voz × Papel" en estado inicial. |
| 0:35–0:40 | Aldo | "Usamos la clase de ejemplo. No hay micrófono." | Clic en "Usar clase de ejemplo" en `/clase`. |
| 0:40–1:40 | Aldo | "Esto es lo que sale de una clase: un resumen, participaciones con su frase textual y dudas del grupo. Un turno cuenta solo si la maestra dijo el nombre." | Recorrer las tarjetas "Participaciones" (nombre · calidad · "frase textual") y "Dudas del grupo" de la clase de ejemplo. Sin actores de voz. |
| 1:40–1:45 | Aldo | "Ahora el papel: hojas de ejemplo, sin cámara." | "Usar hojas de ejemplo" en `/revision`. |
| 1:45–2:00 | Aldo | "Revisamos las hojas. Lo que sale es una hipótesis: la maestra la confirma, o dice 'no sé'." | Botón "Revisar N hojas". Tarjetas con los aciertos sobre el total y el tipo de error. [Confirmar en el ensayo las cifras de las hojas de ejemplo.] |
| 2:00–2:10 | Aldo | "Volvamos al panel. Mateo y Valentina ya están en 'Participa y domina'. El sistema promedia con toda la historia del niño." | Panel: Mateo y Valentina en la tarjeta verde "Participa y domina" (acción: "Retarlo con un nivel más"). |
| 2:10–2:15 | Aldo | "Y el papeleo, listo para firmar: la maestra lo revisa y firma." | Pestaña "Planeación", botón "Descargar para firmar". Abrir el .docx: título "Planeación didáctica y reporte de seguimiento"; línea "Borrador generado por Sinapsis con evidencia de clase y trabajos en papel. Revisar y firmar."; "3. Firma". |
| 2:15–2:55 | Walter | "Escuchar no basta. Mateo habla mucho: cuatro intervenciones en los datos de demo. En papel acierta 40 %. Valentina casi no habla, cero, y en papel acierta 90 %. Si solo escucháramos, nos equivocaríamos con los dos. Por eso cruzamos voz con papel: cuatro cuadrantes. Habla si tiene dos o más intervenciones. Bien en papel si su promedio llega a 70 %. Son datos ficticios de demo." | **(i) Por qué el cruce voz × papel.** Mostrar las cuatro tarjetas de "Voz × Papel". Los números de la explicación son los de la tabla 3b (estado inicial), no los del cambio del demo. |
| 2:55–3:35 | Jorge | "El audio se procesa en memoria y no se guarda. Sin huella de voz, sin cámaras. Un turno es de un alumno solo si la maestra dijo su nombre; si no, sale 'Alumno sin identificar'. El error que detecta el modelo es una hipótesis: la maestra la confirma, o dice 'no sé'. Nunca damos la respuesta: pistas y ejercicios parecidos. El diseño pide que el niño escriba primero la causa de su error. Hay evidencia: un tutor con modelo, sin guardas, bajó 17 % en el examen sin ayuda; con pistas del maestro, el daño casi desaparece. La metacognición suma +8 meses, según el EEF." | **(ii) Privacidad y pedagogía.** Sin imagen obligatoria. Fuentes en pie: "Bastani et al., PNAS 2025, preparatoria, Turquía (preprint)"; "EEF Teaching and Learning Toolkit: metacognición y autorregulación". Diseño, no en pantalla: "el niño escribe primero la causa". Si pasa de 40 s, quitar la última oración. |
| 3:35–3:50 | Aldo | "Esta es la misión de Mateo. Sale de la pantalla: con lo que le gusta, el fútbol y los videojuegos, y con evidencia en papel, no fotos del niño." | Tarjeta de misión **ya impresa** a partir del texto del panel de ejemplo (título, instrucciones y "Evidencia: …"). |
| 3:50–4:30 | Jorge | "¿Por qué no copiamos a China? Copiamos el ciclo: papel, datos, papel. No copiamos la vigilancia. Según la prensa, en una escuela de Hangzhou hubo cámaras que calificaban atención y emociones, y en una primaria de Zhejiang se suspendieron unas diademas de BrainCo. China también puso límites a la tarea: nada escrito en casa en primero y segundo, y un tope de tiempo para tercero a sexto. En Zhejiang no se publican notas ni rankings en primaria. Del producto todavía no hay evidencia; de las piezas, sí." | **(iii) Por qué China sin su vigilancia.** Fuentes en pie: "Hangzhou (2018) y BrainCo en Zhejiang (2019): según prensa"; "Doble reducción (双减): límites de tarea"; "Zhejiang (2022): sin notas ni rankings en primaria". |
| 4:30–4:50 | Jorge | "Lo mismo sirve en la universidad: una ruta de complemento y un semáforo de carreras. Es un prototipo de método, con datos ficticios, no un dato oficial." | `/universidad` con las tarjetas "Alerta temprana" y "Semáforo de carreras"; `/universidad/semaforo` con sus rótulos. Ver Parte 6. [El mapa de brechas no se encontró en `app/`: no abrirlo.] |
| 4:50–5:00 | Aldo | "Pedimos una escuela para un piloto, con aviso de privacidad y consentimiento de tutores. Somos Basilisco. Gracias." | Pantalla de cierre con el logo o el título en papel. |

**Suma:** 10 + 10 + 10 + 105 (demo) + 40 + 40 + 15 + 40 + 20 + 10 = **300 s = 5:00.**
El bloque de demo (0:30–2:15) suma 5 + 5 + 60 + 5 + 15 + 10 + 5 = 105 s. No tiene margen: si una respuesta tarda más de 10 s, se narra y se avanza.

**El guion principal de 3:00 es la Parte 1; esta tabla es otra versión, no un recorte de aquella.**

---

## Parte 4 · Plan B

**Regla:** si algo tarda más de 10 s, narrar y avanzar; nunca decir "ya casi".

**Orden de respaldo:**
1. **App publicada en vivo** (el demo principal): Claude y Gemini responden; el bloque 3 usa datos de ejemplo.
2. **Datos de ejemplo en la app**: los dos botones de ejemplo y el diagnóstico de ejemplo ya guardado (sin llamar al modelo; no pulsar "Generar misiones" ni "Actualizar").
3. **Video demo de 60 s** (el flujo completo, grabado con datos de ejemplo).
4. **Capturas impresas** de `docs/capturas/` (`panel-cuadrantes.png`, `revision-resultado.png`, `fichas.png`) y tarjeta de misión impresa.

| Si falla… | Haz esto | Quién lo dice/hace | Qué decir en voz alta |
|---|---|---|---|
| Sin red o el sitio no carga | Conectar la laptop al hotspot del celular (probado en checklist 9). Si no hay internet: video de respaldo y capturas. [Copia local con `npm run dev` o build de producción: no probada, verificar en ensayo.] | Walter conecta; Aldo conduce | "La red del lugar no responde; seguimos con la nuestra." Sin internet: "Les muestro el flujo grabado con los datos de ejemplo." |
| El botón "Usar clase de ejemplo" no carga resultados | Ir a la captura de `/clase` del ensayo o al video. No pulsar más de una vez. | Aldo | "Esta es la clase de ejemplo que cargamos en el ensayo de hoy." |
| El botón "Usar hojas de ejemplo" no carga o "Revisar" no responde | Mostrar las tarjetas de `/revision` de la captura. | Aldo | "Les muestro las tarjetas que generó el ensayo con las mismas hojas de ejemplo." |
| Alguien del público pide el diagnóstico nuevo | No pulsar "Generar misiones" en el escenario (37–45 s con Claude). Mostrar el diagnóstico de ejemplo guardado. | Aldo | "Generar uno nuevo con el modelo tarda de 37 a 45 segundos; les muestro el de ejemplo." |
| El panel no cambia de cuadrante | No insistir. Explicar que el sistema promedia con toda la historia del niño: los datos de demo ya traen 4 de 10 en Mateo, y con una sola hoja perfecta queda justo en 70 %. Mostrar la tarjeta de `/revision` y la captura del ensayo donde sí cambió. | Aldo explica; Jorge tiene la captura | "El sistema promedia con toda la historia del niño; esta captura es del ensayo donde sí cambió." |
| El Word no baja | Abrir el .docx ya descargado (en la laptop y en la USB). No descargar en vivo. | Walter | "Aquí está el Word que generó el ensayo; la maestra lo revisa y firma." |
| "Imprimir" (pestaña Misiones) no sale bien | Mostrar la tarjeta impresa. No intentar otra impresión en vivo. | Jorge | "Aquí está la misma tarjeta impresa." |
| Falla la proyección o el HDMI | Seguir desde el celular (misma pantalla) y mostrar en mano la tarjeta impresa. | Walter (espejo en celular); Aldo narra | "No tenemos la pantalla grande; lo sigo en el celular, y aquí tienen la misma tarjeta impresa." |
| Se acaba el tiempo | Recortar en este orden: bloque 5 (visión), luego la explicación de la regla del nombre (3b). Siempre conservar la misión impresa, el cierre y la petición. | Aldo decide con el reloj a la vista | "Lo dejo aquí; cierro con la misión en papel." |

---

### Qué se tiene que preparar HOY antes de las 19:00

Cada respaldo tiene que existir antes del congelamiento. Si después de grabar se cambia código, se regraban el video y las capturas en la versión final.

| Respaldo | Qué debe existir | Dueño | Cómo se comprueba |
|---|---|---|---|
| Video 60 s | Grabación del flujo completo con datos de ejemplo: clase, hojas, panel, Word | Aldo graba; Walter copia a USB y celular | Se reproduce completo en el celular sin internet. |
| Capturas | En `docs/capturas/`: `panel-cuadrantes.png` (panel), `panel-chat-maestra.png` (chat de la maestra), `revision-resultado.png` (tarjetas de `/revision`) y `fichas.png`. No hay captura de `/clase` ni del Word en esa carpeta: tomarlas en el ensayo | Aldo | Carpeta con las capturas abiertas. |
| .docx descargado | Word generado desde el ensayo con datos de ejemplo | Walter | Se abre en Word o LibreOffice. |
| Tarjeta de misión impresa | Tarjeta de Mateo impresa desde el texto del diagnóstico de ejemplo | Jorge imprime; Aldo revisa | Se ve bien en mano y se lee desde la primera fila. |
| Ensayo en la URL del escenario | Los botones de ejemplo, el diagnóstico de ejemplo, el Word y una revisión en vivo de una foto (~7 s) funcionan en https://sinapsis-green.vercel.app | Walter | "Reiniciar demo", luego `/clase` → `/revision` → `/panel` → Word, sin errores. |

## Parte 5 · Checklist de 10 puntos antes de subir al escenario

- [ ] **1.** La app publicada responde en vivo: una foto de prueba en `/revision` devuelve tarjetas (~7 s) y una clase de prueba con micrófono en `/clase` devuelve resultado (~10 s). Los respaldos "Usar clase de ejemplo", "Usar hojas de ejemplo" y el diagnóstico de ejemplo en la pestaña "Misiones" también aparecen. **(Walter)** Cómo: los tres caminos de respaldo cargan en el sitio publicado, con la laptop en red normal.
- [ ] **2.** Batería y cargador de la laptop y del celular; modo no molestar en ambos. **(Aldo)** Cómo: los dos equipos conectados al cargador y no molestar activo. Todo el demo corre en **una sola laptop y un solo navegador** (el celular no comparte datos con la laptop).
- [ ] **3.** El demo no pide micrófono ni cámara. **(Aldo)** Cómo: en `/clase`, "Usar clase de ejemplo" carga sin pedir permiso [verificar en ensayo].
- [ ] **4.** Audio en vivo (no bloquea el demo de ejemplo): una clase de prueba de 1 min grabada en `/clase` devuelve resultado (~10 s). La grabación ya usa 16 kbps (`app/clase/page.tsx`, `audioBitsPerSecond: 16000`); 1 min pesa ≈120 KB (16 kbps × 60 s), muy por debajo de 20 MB. **(Aldo)** Cómo: el resultado aparece y el audio de prueba queda muy por debajo del límite de 20 MB.
- [ ] **5.** Hojas: "Usar hojas de ejemplo" muestra tarjetas de inmediato (sin modelo) y "Confirmar y guardar en el panel" cambia el panel. Una foto de prueba con "Revisar 1 hoja" devuelve una tarjeta (~7 s). **(Aldo)** Cómo: las tarjetas aparecen, "Confirmar y guardar en el panel" cambia el panel y la foto de prueba responde.
- [ ] **6.** localStorage limpio: clic en "Reiniciar demo". **(Aldo)** Cómo: el panel muestra los 5 alumnos de la tabla 3b: Sofía en "Participa y domina"; Mateo en "Habla pero falla en papel"; Valentina en "Callado pero bien en papel"; Diego y Camila en "Rezago oculto".
- [ ] **7.** Ensayo completo con datos de ejemplo `/clase` → `/revision` → `/panel` → Word → misión impresa → visión → cierre, con cronómetro, al menos 2 veces. **(Aldo conduce; Jorge cronometra)** Cómo: el guion principal termina en 3:00; anotar qué bloque se alargó.
- [ ] **8.** Respaldos en USB y celular: video de 60 s, capturas, .docx, tarjeta de misión impresa. **(Jorge)** Cómo: abrir los cuatro sin internet.
- [ ] **9.** Red: hotspot del celular probado; el sitio abierto en las 3 pestañas (Panel, Clase, Revisión). **(Walter)** Cómo: las tres cargan con el hotspot activo.
- [ ] **10.** Repo en GitHub con el último commit antes de las 19:00; `npm run build` pasa; campos de la plataforma llenos; URL del video pegada; "entregado" confirmado con los organizadores (ver `docs/investigacion/06`). **(Jorge)** Cómo: último commit en `main` visible en GitHub y confirmación escrita de los organizadores.

### Utilería física
- 1 hoja escrita a mano, ficticia, de Mateo, para el gancho (no se sube).
- 1 tarjeta de misión impresa (Mateo).
- Hoja de papel para el título: "Sinapsis · Un gimnasio para la mente".
- Cinta adhesiva para pegar hojas o tarjetas en el atril.
- Plumón y una hoja en blanco por si hay que escribir algo en vivo.
- Multicontacto y cargadores.
- Celular con hotspot y una USB con los respaldos.

---

## Parte 6 · Anexo: recorrido por los clientes en papel

No entra en los 3:00. Sirve para preguntas de jueces, para el video (si queda margen) o para la versión de 5:00. Todo corre con datos ficticios. No pulsar botones que llaman al modelo. Los nombres de las rutas son los de la app; `/alumno/mateo` es el perfil de demo.

| Tiempo (aprox.) | Pantalla | Qué se muestra | Qué decir (si hace falta) |
|---|---|---|---|
| 0:00–0:15 | `/fichas` ("Fichas de entrenamiento") | Cinco tipos de hoja: "Ficha semanal", "Boleto de salida", "Dos rondas", "Práctica a la medida" y "Hoja para la familia". Botón "Imprimir". La "Práctica a la medida" da ejercicios parecidos al error y pistas, nunca la respuesta. La clave de respuestas nunca se imprime. | "El alumno escribe primero por qué cree que se equivocó. La hoja da pistas, no soluciones." |
| 0:15–0:30 | `/alumno/mateo` | Cada alumno contra sí mismo: su avance en papel al inicio y ahora, los errores que se van y su plan. Botón "Expediente para firmar". | "Cada niño se compara con su propio punto de partida, no con los demás." |
| 0:30–0:40 | `/alumno/mateo/expediente` | Expediente de progreso: hechos (por ejemplo, un error que dejó de aparecer o se repite), lo que escribió el alumno sobre su error y botón "Imprimir expediente". Las fotos se convierten en "Dibuja o escribe en el recuadro…". | "Es un borrador para que la maestra firme. No tiene foto del niño." |
| 0:40–0:55 | `/grupo` | Estadísticas del grupo: distribución por cuadrante; los nombres van en orden alfabético. Botón "Ver como Dirección". | "El grupo sin rankings: el orden alfabético no es un ranking." |
| 0:55–1:05 | `/grupo?vista=cte` (vista Dirección) | Título "Vista para Dirección". Distribución por cuadrante sin nombres. [La frase de apoyo "Datos agregados…" no aparece en el código: no citarla.] | "Para Dirección y CTE: datos sin nombres." |
| 1:05–1:15 | `/universidad` (panel) | Contexto "Cálculo I (Cálculo Diferencial), 1A" y título "Límites y derivadas"; tarjetas "Alerta temprana" y "Semáforo de carreras"; secciones "Voz × Papel", "Misiones" y "Planeación de la semana". Datos ficticios (pie de la barra lateral). | "Es el mismo gimnasio en universidad, con datos ficticios. Prototipo, no está en una institución real." |
| 1:15–1:25 | `/universidad/tutoria` | Alerta temprana: "Error frecuente (hipótesis)" con veces; sugerencias: preguntar en privado, pedir por escrito la explicación del último ejercicio que falló (puede decir "no sé"). | "La tutoría parte de una hipótesis, no de una calificación." |
| 1:25–1:35 | `/universidad/alumno/[id]` (un alumno de Cálculo I (Cálculo Diferencial)) | "Ruta de complemento" con opciones por carrera; enlace "Tutoría". | "Ruta de complemento: opciones por carrera, no un castigo." |
| 1:35–1:45 | `/universidad/semaforo` | "Semáforo de carreras" con sus rótulos: verde "Hay señal de demanda por cubrir"; amarillo "En equilibrio"; rojo "La oferta supera la demanda"; gris "Sin señal clara". Fuente: IMCO 2026 y ANUIES (est.). | "Rojo no quiere decir cerrar el programa. Es una señal, no un dato oficial." |
| Opcional, +0:10 | `/composer/universidad/paola` y `/composer/primaria/sofia` | El chat del alumno: la conversación devuelve tareas, avance y un ejercicio; el alumno contesta, marca qué tan seguro está y recibe solo "Bien" o "Casi". En primaria, la misma idea con atajos y una misión en papel. | "El alumno también conversa: la pantalla le da pistas, nunca la respuesta." |

---

## Notas para el equipo

1. **Tiempo de la demo en 3:00.** El bloque 3 dura 70 s y no depende de llamadas a modelos: usa la clase de ejemplo, las hojas de ejemplo y el diagnóstico de ejemplo. Las únicas esperas son la carga de los botones y el Word. Ensayar con cronómetro; si el reloj aprieta, recortar primero la visión (bloque 5) y no la misión impresa.
2. **Imprimir.** El botón "Imprimir" de la pestaña "Misiones" existe en el panel (`app/panel/page.tsx`), pero su impresión no está probada. La tarjeta va impresa de antemano como respaldo; se copia el texto del diagnóstico de ejemplo.
3. **Evidencia en papel.** El prompt de `app/api/analisis/route.ts` (línea 17) ya pide evidencia en papel y prohíbe pedir foto del alumno. Verificar en el ensayo que la misión de Mateo no pide foto. Es de Walter.
4. **Texto de la misión de Mateo.** No está escrito en este archivo: no inventarlo. Copiar el título y las instrucciones del panel de ejemplo.
5. **Petición final.** El piloto de 8 semanas con consentimiento de tutores es una propuesta del equipo (métricas en doc [02](../investigacion/02-evidencia-voz-papel-y-misiones.md), "Métricas para un piloto"). Confirmar con Aldo y Jorge que quieren pedir eso.
6. **Cifra del gancho.** PLANEA 2018 es el dato más reciente de 6.º de primaria por estado. Decir el año siempre ("en 2018"). Fuente: [`chihuahua/05`](../investigacion/chihuahua/05_resultados_diagnostico_docentes.md) §1.2 (V).
7. **Tope de tarea china.** El doc [05](../investigacion/05-china-ciclo-completo-primaria-y-universidad.md) §1.4 y `docs/pitch/cifras.md` #12: el límite es un promedio de 60 min al día de tarea escrita (todas las materias) en 3.º–6.º. Si se cita en el guion, decirlo así.
8. **"Reiniciar demo"** borra lo hecho en vivo. Usarlo antes de subir y después de cada ensayo.
9. **Pendientes encontrados al revisar `app/` (estado del código).** (a) El mapa de brechas (`mapa_brechas_chihuahua.html`) no se encontró en `app/` ni en `public/`; el guion lo marca. (b) El contenido exacto de la clase de ejemplo y de las hojas de ejemplo no se verificó desde el código: confirmar en el ensayo que traen un turno con nombre y las hojas que el cambio de cuadrante necesita. (c) El texto "Alumno sin identificar" en la clase de ejemplo no se verificó. (d) Las rutas `/fichas`, `/alumno/[id]/expediente`, `/grupo` (vista CTE), `/universidad` (panel, tutoría, alumno, semáforo) existen en el árbol; el Word no llama a ningún modelo.
