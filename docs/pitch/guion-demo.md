# Guion del demo de Sinapsis (equipo Basilisco)

> Hackathon Super Intelligence Chihuahua 2026 · track "SI for the Real World". Borrador del 28-nov-2026 para ensayar con cronómetro. Entrega y congelamiento: hoy 19:00, hora de Chihuahua.

**Qué duración usar.** El doc [06](../investigacion/06-hackathon-reglas-y-rubrica.md) dice que no hay rúbrica ni duración publicadas. En la edición anterior solo presentaron "los mejores", en 2 a 3 min. Por eso:

| Versión | Para qué | Dónde está |
|---|---|---|
| **Principal: 3:00** | Pitch en vivo | [Parte 1](#parte-1--guion-principal-de-300-en-vivo) |
| **Video demo: 60–90 s** | El campo "Video Demo" de la plataforma. Se ve sin el equipo presente | [Parte 2](#parte-2--guion-del-video-demo-60-90-s) |
| Extra: 5:00 | Solo si los organizadores dan más tiempo | [Parte 3](#parte-3--guion-extra-de-500) |
| Plan B y checklist | Antes de subir al escenario | [Parte 4](#parte-4--plan-b) y [Parte 5](#parte-5--checklist-de-10-puntos-antes-de-subir-al-escenario) |

Preguntas de jueces: [`preguntas-jueces.md`](preguntas-jueces.md).

**Reglas del guion.** Cifras solo con marca (V) y fuente dicha en voz alta. Nunca la palabra prohibida (regla 1 de `AGENTS.md`): decir "SI" o "el modelo". Lo que no está construido se dice como "diseño" o "siguiente paso". Datos de alumnos 100 % ficticios.

## Antes de ensayar: 4 decisiones y 3 trampas

1. **Una sola máquina, un solo navegador.** El panel, `/clase` y `/revision` se hablan por `localStorage` (`lib/almacen.ts`). Un celular y una laptop **no** comparten datos. Todo el demo corre en la misma laptop. El celular solo se usa para mostrar el gesto de fotografiar una hoja y para el video; las fotos ya reducidas se suben desde la laptop.
2. **Quién hace qué en la clase:** Jorge hace de maestra (Mtra. Laura Domínguez); Walter contesta como Valentina y como Mateo (2 o 3 turnos de Valentina con su nombre dicho); Aldo conduce los botones.
3. **Cambio de cuadrante.** Los datos en vivo se **suman** a los de demo. Mateo (4/10 de demo) con una sola hoja 10/10 queda justo en 70 %; con **dos** hojas 10/10 queda en 80 % y pasa a "Participa y domina". Valentina (0 intervenciones) pasa si la maestra la nombra y responde 2 o 3 veces. Camila no sube con una hoja buena (3/10 de demo): su hoja sirve para mostrar la lectura de errores.
4. **Trampas de honestidad.** (a) No existe el botón "Imprimir misiones": la tarjeta va impresa de antemano con el texto que sale del panel. (b) El prompt de misiones hoy pide comprobar "con una foto"; el invariante del producto es evidencia **en papel**: Walter debe corregirlo o hay que decir "evidencia en papel" y mostrar la tarjeta. (c) "El audio se procesa y se descarta" es cierto en nuestro código (el audio viaja en la petición y no se escribe en disco: `lib/gemini.ts`), pero llega a Google; con llave gratuita Google puede usarlo (doc [03](../investigacion/03-contexto-mexico-legal-y-operativo.md)). Con datos ficticios no hay problema; no decir "nadie más lo ve".

---

## Parte 1 · Guion principal de 3:00 (en vivo)

### Bloque 1 · 0:00–0:20 · Gancho con papel y el problema

| Tiempo | Quién | Dice | Se ve / objeto |
|---|---|---|---|
| 0:00–0:10 | Aldo | "Esta hoja es de Mateo. Es ficticia, pero el problema es real: lo que pasa en clase y en papel se pierde." | Aldo sostiene en alto una hoja de cuadros con fracciones escritas a mano, nombre "Mateo" arriba. Esta hoja NO se sube a `/revision`. |
| 0:10–0:20 | Jorge | "En 2018, en Chihuahua, casi 2 de cada 3 niños de sexto de primaria quedaron en el nivel insuficiente en matemáticas. Fuente: PLANEA 2018." | Jorge señala la hoja. Sin pantalla. |

### Bloque 2 · 0:20–0:35 · Qué es Sinapsis

| Tiempo | Quién | Dice | Se ve / objeto |
|---|---|---|---|
| 0:20–0:29 | Aldo | "Sinapsis es un gimnasio para la mente: entra lo que pasa en clase, en voz y en papel, y sale un diagnóstico, una misión y el papeleo." | Pantalla: barra superior "Sinapsis · Un gimnasio para la mente". |
| 0:29–0:35 | Aldo | "Sin cámaras ni huella de voz. Si la maestra no dice un nombre, el turno queda como 'Alumno sin identificar'." | Pantalla sin cambios. |

### Bloque 3 · 0:35–1:50 · Demo en vivo (75 s)

Antes de subir (fuera del cronómetro): en la laptop, y en un solo navegador, `/clase`, `/revision` y el panel `/` abiertos en 3 pestañas, después de "Reiniciar demo"; las 3 hojas escritas y sus fotos ya reducidas en una carpeta; cronómetro visible. El celular solo se usa para mostrar el gesto de fotografiar.

Aviso: el bloque entero dura 75 s. Un clip de 1 minuto no cabe junto con el análisis, las fotos y el Word. Ver "Notas para el equipo" al final, punto 1.

#### 3a · 0:35–0:58 · Grabar la clase en `/clase`

| Tiempo | Quién | Dice | Se ve / objeto |
|---|---|---|---|
| 0:35–0:38 | Aldo | "Aquí la maestra da clase. Lo que se dice se procesa y el audio se descarta." | Laptop en `/clase` (mismo navegador que el panel). Toca "● Empezar clase" (el botón pasa a "■ Terminar clase", rojo y pulsante). Texto en pantalla: "El audio se procesa y se descarta. Sin huella de voz: los turnos se atribuyen por el nombre que dice el maestro." |
| 0:38–0:58 | Jorge (de maestra, Mtra. Laura Domínguez, ficticia) y Walter (Valentina y Mateo) | "Valentina, ¿qué es más grande, un medio o un cuarto? ¿Y por qué?" · "Mateo, dijiste que el denominador más grande da la fracción más grande. ¿Así es?" | Clip de ~20 s con 3 turnos. Walter responde como Valentina dos veces (la maestra dice "Valentina" cada vez) y como Mateo una vez. Si el modelo cuenta menos de 2 intervenciones, Valentina no cambia: ver la línea de rescate de 3d. |

[Si el celular tarda más de 10 s: "Lo que dice la maestra se procesa en memoria; por eso tarda un poco y no se guarda nada."]

#### 3b · 0:58–1:16 · Análisis de la clase

| Tiempo | Quién | Dice | Se ve / objeto |
|---|---|---|---|
| 0:58–1:02 | Aldo | "Terminamos. Ahora el modelo escucha." | Toca "■ Terminar clase". Pantalla: "Analizando la clase…". |
| 1:02–1:10 | Walter | "Por dentro: el audio va a memoria, el modelo saca quién habló y la frase textual. Si no hay nombre, no se atribuye." | Cuando aparece, señalar la tarjeta "Participaciones" (nombre · calidad · "frase textual"). |
| 1:10–1:16 | Aldo | "Ahí están Valentina y Mateo, con su frase. También el resumen y las dudas del grupo." | Tarjetas "Resumen", "Participaciones", "Dudas del grupo". |

[Si "Analizando la clase…" pasa de 10 s, Walter: "El modelo escucha el clip completo y ordena las participaciones; tarda unos segundos. Mientras, el audio no se guarda."]

#### 3c · 1:16–1:29 · Hojas de papel en `/revision`

| Tiempo | Quién | Dice | Se ve / objeto |
|---|---|---|---|
| 1:16–1:21 | Aldo | "Ahora el papel. Tres hojas escritas a mano: dos de Mateo y una de Camila." | Aldo toma una foto con el celular para que se vea el gesto; luego abre `/revision` en la laptop, toca el selector de archivos y elige las 3 fotos ya reducidas. |
| 1:21–1:24 | Aldo | "Revisar tres hojas." | Botón "Revisar 3 hoja(s)". |
| 1:24–1:29 | Walter | "Por dentro: lee cada hoja por separado. El tipo de error es una hipótesis: la maestra la confirma, y puede decir 'no sé'." | Tarjetas por hoja: nombre, "aciertos/total", tema y "Tipo: descripción". |

[Si "Revisar" tarda más de 10 s, Walter: "Lee cada hoja por separado. Lo que sale es una pista para la maestra, no una calificación."]

#### 3d · 1:29–1:33 · Panel: cambio de cuadrante

| Tiempo | Quién | Dice | Se ve / objeto |
|---|---|---|---|
| 1:29–1:33 | Aldo | "Volvemos al panel. Mateo, que hizo su misión de la semana pasada, y Valentina ya están en Participa y domina." | Panel `/`: tarjeta verde "Participa y domina" con Mateo y Valentina. Contador: "N clase(s) escuchada(s) · N hoja(s) revisada(s)". |

[Si no cambian, Aldo: "El sistema promedia con la historia del niño: sus hojas de antes cuentan. Miren la tarjeta de resultado." Mostrar la tarjeta de resultado de `/revision`. Explicar: Mateo tenía 40 % (4/10) de demo; con dos hojas de 10/10 su promedio por hojas llega a 80 %. Camila no sube con una sola hoja buena: es normal.]

#### 3e · 1:33–1:50 · Diagnóstico, misiones y Word

| Tiempo | Quién | Dice | Se ve / objeto |
|---|---|---|---|
| 1:33–1:36 | Aldo | "Ahora el diagnóstico y las misiones de cada alumno." | Toca "Generar diagnóstico y misiones". Pantalla: "Analizando…". |
| 1:36–1:40 | Walter | "Por dentro: arma un diagnóstico y una misión por alumno, y un plan de la semana. La maestra revisa antes de firmar." | Panel: sección "Misiones fuera de la pantalla". |
| 1:40–1:50 | Aldo | "Y el papeleo, en Word, listo para firmar." | Toca "📝 Descargar planeación + reporte (Word)". Abrir el Word: título "Planeación didáctica y reporte de seguimiento"; línea en negritas "Borrador generado por Sinapsis con evidencia de clase y trabajos en papel. Revisar y firmar."; sección "3. Firma" con la línea de la maestra. |

[Si "Analizando…" pasa de 10 s, Walter: "Está armando un diagnóstico y una misión por cada alumno. Lo que llega a la maestra es un borrador." Si el Word no baja, abrir el Word de ensayo ya descargado.]

### Bloque 4 · 1:50–2:15 · La misión impresa

[Si el botón Imprimir existe, clic. Si no, mostrar la tarjeta ya impresa. No decir que el botón existe: hoy no está construido.]

| Tiempo | Quién | Dice | Se ve / objeto |
|---|---|---|---|
| 1:50–1:57 | Aldo | "Esta es la misión de Mateo. Sale de su diagnóstico y de lo que le gusta: futbol y videojuegos." | Tarjeta impresa (texto copiado del panel). Señalar "🎯 [título de la misión]" y el recuadro "Evidencia: en papel". |
| 1:57–2:05 | Aldo | "La hace en casa o en el patio, con lo que tiene. Es corta y tiene tope de tiempo, como en la regla china de doble reducción. Nadie le pide a mamá o papá que califique." | Señalar el tiempo sugerido en la tarjeta (copiado del panel). |
| 2:05–2:15 | Jorge | "La evidencia es una hoja de papel. Esa hoja regresa al salón y vuelve a entrar por `/revision`. Papel, datos, papel." | Mostrar el recuadro de evidencia en la tarjeta. Opcional: la pantalla de `/revision`. |

### Bloque 5 · 2:15–2:40 · Visión (universidad y primaria)

Aviso para Jorge: esto es visión, no está construido. Decir "diseño" o "siguiente paso".

| Tiempo | Quién | Dice | Se ve / objeto |
|---|---|---|---|
| 2:15–2:22 | Jorge | "En universidad, la idea es una ruta de complemento y un semáforo de carreras, inspirados en modelos chinos: clases por pedido y tarjetas roja y amarilla." | Sin pantalla, o diagrama simple de la ruta. |
| 2:22–2:30 | Jorge | "Tenemos un mapa de brechas de Chihuahua. Es un prototipo de método, no un dato oficial." | Solo se dice; no se abre el mapa (decisión pendiente en `docs/alcance.md`: pantalla con aviso, solo en el pitch o no entra). Si Jorge decide abrirlo, el aviso "prototipo" debe verse. |
| 2:30–2:40 | Jorge | "En primaria, la misma idea son misiones de oficios del lugar, fuera de la pantalla. Todo esto es diseño, no está construido." | Sin pantalla. |

### Bloque 6 · 2:40–3:00 · Cierre

| Tiempo | Quién | Dice | Se ve / objeto |
|---|---|---|---|
| 2:40–2:48 | Aldo | "La regla de oro: la maestra revisa y firma. Sin biometría, sin rankings, y nunca le damos la respuesta al niño." | Línea de firma del Word (sección 3). |
| 2:48–2:55 | Aldo | "El reto Paperwork pide un documento lleno, listo para que un humano lo firme. Eso es este Word: un borrador que la maestra revisa y firma." | Word abierto. |
| 2:55–3:00 | Aldo | "Lo que pedimos: un grupo piloto de 8 semanas, con consentimiento de los tutores. Gracias." | Última línea del panel. |

### Objetos físicos que hay que llevar

| Objeto | Cantidad | Para qué | Notas |
|---|---|---|---|
| Hoja del gancho (Mateo, ficticia, con errores) | 1 | 0:00 | No se sube a `/revision`. |
| Hojas escritas a mano: 2 de Mateo (perfectas), 1 de Camila (con errores), nombre arriba, letra clara | 3 | 1:16 | Llevar las fotos ya reducidas: en el navegador todavía no se reducen. |
| Tarjeta de misión impresa de Mateo, con el texto copiado del panel y el recuadro "Evidencia: en papel" | 2 (original y copia) | 1:50 | El texto exacto se copia después de generar en el panel; no está en `contexto.md`. |
| Celular con cargador, `/clase` y `/revision` abiertos | 1 | 0:35–1:40 | "Reiniciar demo" antes de subir. |
| Laptop con el panel `/` abierto y el Word de ensayo descargado | 1 | 1:33 (respaldo) | Plan B si el Word tarda. |
| Datos del celular o red de respaldo | 1 | Todo el demo | Todo lo que llama al modelo necesita conexión. |
| Video de respaldo (USB o celular) | 1 | Plan B | Versión de la Parte 2. |
| Adaptador de pantalla o proyector | Según sala | Panel y Word a la vista | Confirmar con el coordinador. |
| Cronómetro visible | 1 | Control de tiempo | Sin él, el bloque 3 se alarga. |

---

## Parte 2 · Guion del video demo (60–90 s)

Voz en off: un solo narrador, Aldo. Sin pedir interacción. Todo se graba en un solo flujo. Los rótulos van en español.

| Seg. | Voz en off (Aldo) | Se graba en pantalla / celular | Rótulo en pantalla |
|---|---|---|---|
| 0–6 | "Esta hoja es de Mateo. Es ficticia." | Mano sostiene una hoja de cuadros escrita a mano, sin cara ni nombre real. | "Datos 100 % ficticios" |
| 6–14 | "En 2018, en Chihuahua, casi 2 de cada 3 niños de sexto de primaria quedaron en el nivel insuficiente en matemáticas." | Tarjeta con la cifra, en pantalla completa. | "PLANEA 6.º · 2018 · Chihuahua: 63.7 %" · "Fuente: PLANEA 2018" |
| 14–22 | "Sinapsis es un gimnasio para la mente. Entra lo que pasa en clase, en voz y en papel." | Barra superior del panel: "Sinapsis · Un gimnasio para la mente". | "Un gimnasio para la mente" |
| 22–34 | "La maestra da clase. El audio se procesa y se descarta." | `/clase`: "● Empezar clase" → "■ Terminar clase" → resultados. Texto "El audio se procesa y se descarta" visible. | "Audio en memoria · sin huella de voz" |
| 34–44 | "Un turno se atribuye solo si la maestra dijo el nombre." | Tarjeta "Participaciones" con la frase textual. | "Sin nombre dicho: Alumno sin identificar" |
| 44–54 | "Luego, las hojas de papel. El modelo lee aciertos y errores." | `/revision`: tres fotos, "Revisar 3 hoja(s)", tarjetas "aciertos/total". | "Papel → datos" |
| 54–62 | "El panel cambia de cuadrante. El error es una hipótesis: la maestra la confirma." | Panel `/`: Mateo y Valentina en "Participa y domina". | "Hipótesis para confirmar" |
| 62–72 | "Cada alumno sale con una misión fuera de la pantalla, con lo que le gusta." | Tarjeta impresa de Mateo, con el recuadro "Evidencia: en papel". | "Misión fuera de la pantalla · evidencia en papel" |
| 72–82 | "El papeleo llega en Word, con un borrador para que la maestra lo revise y firme." | Word: título, línea "Revisar y firmar", sección "3. Firma". | "Borrador para firmar" |
| 82–88 | "Sin cámaras, sin biometría y sin rankings. Nunca le damos la respuesta al niño." | Panel `/` con la barra superior visible. | "Sin cámaras · sin biometría · sin rankings" |
| 88–90 | (sin voz) | Pantalla final. | "Sinapsis · Un gimnasio para la mente" |

Duración total: 90 s como máximo. Si el narrador habla rápido, cortar el bloque de 62–72 s.

### 5 consejos de grabación

1. **Resolución:** grabar en horizontal, 1920×1080 o más. Captura de pantalla del celular con zoom para que se lean los textos.
2. **Audio limpio:** narración en un solo tomo, en cuarto sin eco y con micrófono de solapa o cercano. Sin música que tape la voz.
3. **Papel real:** hojas escritas a mano de verdad, con nombres ficticios. Sin rostros ni fotos de niños reales (regla 4 de `AGENTS.md`). La clase la dan adultos del equipo.
4. **Subir sin listar:** enlace no listado, no público. Poner el enlace en el campo "Video Demo" y confirmar que la plataforma lo guarda.
5. **Probar el enlace:** abrirlo en ventana privada y desde el celular, sin sesión. Revisar que dure 90 s o menos, que se oiga la voz y que se vea el texto. Guardar una copia de respaldo.

---

## Parte 3 · Guion extra de 5:00

Cifras usadas: solo la de PLANEA 2018 (V) en el problema, y las de la sección 4 de `contexto.md` en los bloques (i), (ii) y (iii). Los números de Mateo, Valentina y Camila son **datos ficticios de demo** (`lib/demo.ts`), nunca evidencia.

| Tiempo | Quién | Qué DICE | Qué se ve / objeto |
|---|---|---|---|
| 0:00–0:10 | Aldo | "Esta hoja es de un niño de tercero. Una respuesta está bien. La otra, ¿por qué se equivocó?" | Hoja real escrita a mano, nombre arriba (ficticio). Sin pantalla. |
| 0:10–0:20 | Aldo | "En 2018, en Chihuahua, 63.7 % de los alumnos de sexto de primaria estaba en nivel insuficiente en matemáticas. Casi 2 de cada 3." | Diapositiva con **63.7 %** y "PLANEA 6.º 2018, matemáticas, nivel I (insuficiente), Chihuahua". Pie: "Es el dato más reciente de primaria por estado." |
| 0:20–0:30 | Aldo | "Sinapsis es un gimnasio para la mente. Entra lo que pasa en el aula: voz y papel. Salen diagnóstico, misiones y el papeleo de la maestra, listo para firmar." | Barra superior: "Sinapsis · Un gimnasio para la mente". |
| 0:30–0:35 | Aldo | "Este es el panel de la maestra. Mtra. Laura Domínguez, tercero B. El tema: fracciones." | Panel `/`: "Mtra. Laura Domínguez · Grupo 3° B"; "Fracciones: medios, cuartos y octavos"; sección "Voz × Papel" en estado inicial. |
| 0:35–0:40 | Aldo | "Vamos a grabar una clase de un minuto. Sin cámara y sin huella de voz." | Pulsar "🎙 Clase" → "● Empezar clase". Texto: "El audio se procesa y se descarta. Sin huella de voz: los turnos se atribuyen por el nombre que dice el maestro." |
| 0:40–1:40 | Jorge (maestra) y Walter (Valentina) | Clase en voz alta, 60 s. La maestra nombra a Valentina y responde a Walter: "Valentina, ¿un cuarto es más grande o más chico que un medio? … Muy bien, Valentina. ¿Cómo lo sabes?" y luego: "Mateo, ¿por qué 1/4 es más chico que 1/2 si el 4 es más grande?" | Nada en pantalla: el público oye la clase. Valentina debe tener 2 o 3 turnos con su nombre dicho. |
| 1:40–1:45 | Aldo | "Terminamos la clase. El modelo la lee." | Pulsar "■ Terminar clase" → "Analizando la clase…" → tarjetas "Resumen", "Participaciones" (nombre · calidad · "frase textual") y "Dudas del grupo". |
| 1:45–2:00 | Aldo | "Ahora las hojas. Dos de Mateo, una de Camila. Las fotografiamos y el modelo las lee." | Selector "📄 Revisar hojas en papel" (abre cámara del celular). Botón "Revisar 3 hoja(s)". Tarjetas con "aciertos/total" (10/10 en las de Mateo; Camila con errores "Tipo: descripción"). |
| 2:00–2:10 | Aldo | "Volvamos al panel. Mateo y Valentina ya están en 'Participa y domina'. El sistema promedia con toda la historia del niño." | Panel: Mateo y Valentina en la tarjeta verde "Participa y domina" (acción: "Retarlo con un nivel más"). |
| 2:10–2:15 | Aldo | "Y el papeleo, listo para firmar: la maestra lo revisa y firma." | Botón negro "📝 Descargar planeación + reporte (Word)". Abrir el .docx: título "Planeación didáctica y reporte de seguimiento"; línea "Borrador generado por Sinapsis con evidencia de clase y trabajos en papel. Revisar y firmar."; "3. Firma". |
| 2:15–2:55 | Walter | "Escuchar no basta. Mateo habla mucho: cuatro intervenciones en los datos de demo. En papel acierta 40 %. Valentina casi no habla, cero, y en papel acierta 90 %. Si solo escucháramos, nos equivocaríamos con los dos. Por eso cruzamos voz con papel: cuatro cuadrantes. Habla si tiene dos o más intervenciones. Bien en papel si su promedio llega a 70 %. Son datos ficticios de demo." | **(i) Por qué el cruce voz × papel.** Mostrar las cuatro tarjetas de "Voz × Papel". Los números de la explicación son los de la tabla 3b (estado inicial), no los del cambio del demo. |
| 2:55–3:35 | Jorge | "El audio se procesa en memoria y no se guarda. Sin huella de voz, sin cámaras. Un turno es de un alumno solo si la maestra dijo su nombre; si no, sale 'Alumno sin identificar'. El error que detecta el modelo es una hipótesis: la maestra la confirma, o dice 'no sé'. Nunca damos la respuesta: pistas y ejercicios parecidos. El diseño pide que el niño escriba primero la causa de su error. Hay evidencia: un tutor con modelo, sin guardas, bajó 17 % en el examen sin ayuda; con pistas del maestro, el daño casi desaparece. La metacognición suma +8 meses, según el EEF." | **(ii) Privacidad y pedagogía.** Sin imagen obligatoria. Fuentes en pie: "Bastani et al., PNAS 2025, preparatoria, Turquía (preprint)"; "EEF Teaching and Learning Toolkit: metacognición y autorregulación". Diseño, no en pantalla: "el niño escribe primero la causa". Si pasa de 40 s, quitar la última oración. |
| 3:35–3:50 | Aldo | "Esta es la misión de Mateo. Sale de la pantalla: con lo que le gusta, el fútbol y los videojuegos, y con evidencia en papel, no fotos del niño." | Tarjeta de misión **ya impresa** a partir del texto del panel (título, instrucciones y "Evidencia: …"). No hay botón de imprimir todavía. |
| 3:50–4:30 | Jorge | "¿Por qué no copiamos a China? Copiamos el ciclo: papel, datos, papel. No copiamos la vigilancia. Según la prensa, en una escuela de Hangzhou hubo cámaras que calificaban atención y emociones, y en una primaria de Zhejiang se suspendieron unas diademas de BrainCo. China también puso límites a la tarea: nada escrito en casa en primero y segundo, y un tope de tiempo para tercero a sexto. En Zhejiang no se publican notas ni rankings en primaria. Del producto todavía no hay evidencia; de las piezas, sí." | **(iii) Por qué China sin su vigilancia.** Fuentes en pie: "Hangzhou (2018) y BrainCo en Zhejiang (2019): según prensa"; "Doble reducción (双减): límites de tarea"; "Zhejiang (2022): sin notas ni rankings en primaria". |
| 4:30–4:50 | Jorge | "Lo mismo sirve en la universidad: una ruta de complemento y un semáforo de carreras. Este mapa de brechas de Chihuahua es un prototipo de método, no un dato oficial." | Mapa de brechas (`mapa_brechas_chihuahua.html`) con aviso de prototipo. **Requisito:** el aviso debe verse; si no está, decirlo en voz alta. |
| 4:50–5:00 | Aldo | "Pedimos una escuela para un piloto, con aviso de privacidad y consentimiento de tutores. Somos Basilisco. Gracias." | Pantalla de cierre con el logo o el título en papel. |

**Suma:** 10 + 10 + 10 + 105 (demo) + 40 + 40 + 15 + 40 + 20 + 10 = **300 s = 5:00.**
El bloque de demo (0:30–2:15) suma 5 + 5 + 60 + 5 + 15 + 10 + 5 = 105 s. No tiene margen: si una respuesta del modelo tarda más de 10 s, se narra y se avanza.

**El guion principal de 3:00 es la Parte 1; esta tabla es otra versión, no un recorte de aquella.**

---

## Parte 4 · Plan B

**Regla:** si algo tarda más de 10 s, narrar y avanzar; nunca decir "ya casi".

**Orden de respaldo:**
1. **En vivo** (todo el flujo).
2. **Panel con datos de demo + resultados pre-cargados** (sesión de clase procesada, tarjetas de `/revision`, diagnóstico y misiones generados en el ensayo de hoy).
3. **Video demo de 60–90 s** (el flujo completo, grabado hoy).
4. **Capturas impresas** y tarjeta de misión impresa.

| Si falla… | Haz esto | Quién lo dice/hace | Qué decir en voz alta |
|---|---|---|---|
| Sin red o Wi-Fi del lugar | Conectar la laptop al hotspot del celular (probado en checklist 9). Si tampoco hay internet: quedarse en el panel local con datos de demo. Solo el panel funciona sin conexión; los modelos no. | Walter conecta; Aldo conduce | "La red del lugar no responde; seguimos con la nuestra." Sin internet: "Sin conexión, les muestro el panel con los datos de demo." |
| Falla la API de Gemini (la clase no se procesa en `/clase`) | Abrir el **perfil de navegador B** (o una ventana de otro navegador) donde quedó cargado el ensayo con la clase ya procesada, y mostrar su transcripción. El perfil A es el limpio del escenario; **no pulsar "Reiniciar demo" en el B**: borra el ensayo. | Walter deja la sesión lista; Aldo muestra | "El modelo de voz no respondió; esta es la clase del ensayo de hoy, con el mismo proceso." |
| Falla la API de Claude (hojas o diagnóstico) | Hojas: mostrar las tarjetas de `/revision` del ensayo (capturas). Diagnóstico: mostrar el panel con datos de demo (Sofía, Mateo, Valentina, Diego, Camila) y las capturas del diagnóstico y las misiones. | Aldo | "El motor de lectura de hojas no respondió; les muestro lo que generó el ensayo con los mismos datos." |
| Falla el micrófono | Pasar al video de la clase de 60–90 s grabado de antemano (con transcripción). No insistir con el micrófono más de 10 s. | Walter | "El micrófono no tomó la voz; esta es la grabación de la clase del ensayo." |
| Falla la cámara o la foto (no abre el selector o la foto no sube) | Usar las 3 fotos ya reducidas, guardadas en la laptop y en el celular. Si no suben: la tarjeta de resultado de `/revision` del ensayo. | Aldo; Walter prepara los archivos | "La cámara del celular no abrió; usamos las fotos que preparamos antes." |
| El panel no cambia de cuadrante | No insistir. Explicar que el sistema promedia con toda la historia del niño: los datos de demo ya traen 4 de 10 en Mateo, y con una sola hoja perfecta queda justo en 70 %. Mostrar la tarjeta de `/revision` con 10/10 y la captura del ensayo donde sí cambió. | Aldo explica; Jorge tiene la captura | "El sistema promedia con toda la historia del niño; esta hoja es 10 de 10, y esta captura es del ensayo donde sí cambió." |
| El Word no baja | Abrir el .docx ya descargado (en la laptop y en la USB). No descargar en vivo. | Walter | "Aquí está el Word que generó el ensayo; la maestra lo revisa y firma." |
| Falla la proyección o el HDMI | Seguir desde el celular (misma pantalla) y mostrar en mano la tarjeta impresa. | Walter (espejo en celular); Aldo narra | "No tenemos la pantalla grande; lo sigo en el celular, y aquí tienen la misma tarjeta impresa." |
| Se acaba el tiempo | Recortar en este orden: (iii) China, luego (ii) privacidad, luego (i) cruce, luego las fotos del demo. Siempre conservar la misión impresa y la petición. | Aldo decide con el reloj a la vista | "Lo dejo aquí; cierro con la misión en papel." |

---

### Qué se tiene que preparar HOY antes de las 19:00

Cada respaldo tiene que existir antes del congelamiento. Si después de grabar se cambia código, se regraban el video y las capturas en la versión final.

| Respaldo | Qué debe existir | Dueño | Cómo se comprueba |
|---|---|---|---|
| Video 60–90 s | Grabación del flujo completo: clase, 3 hojas, panel, Word | Aldo graba; Walter copia a USB y celular | Se reproduce completo en el celular sin internet. |
| Capturas | Panel con diagnóstico y misiones; resultado de `/clase`; tarjetas de `/revision`; Word | Aldo | Carpeta con las capturas abiertas. |
| .docx descargado | Word con Mateo y Valentina en "Participa y domina" | Walter | Se abre en Word o LibreOffice. |
| Tarjeta de misión impresa | Tarjeta de Mateo impresa desde el texto del panel | Jorge imprime; Aldo revisa | Se ve bien en mano y se lee desde la primera fila. |
| Sesión de clase procesada | Ensayo completo cargado en un **segundo perfil de navegador** (B). El perfil A del escenario queda limpio con "Reiniciar demo" (respaldo 2) | Walter | El perfil B muestra la sesión y las hojas en el panel sin volver a llamar al modelo. |
| Fotos reducidas | 3 fotos de hojas reducidas (JPEG ~0.8, lado largo ~2,576 px, según `docs/investigacion/04`) | Aldo | Suben a `/revision` en la URL que se vaya a usar en el escenario. |

## Parte 5 · Checklist de 10 puntos antes de subir al escenario

- [ ] **1.** Llaves `ANTHROPIC_API_KEY` y `GEMINI_API_KEY` en `.env.local` (no se suben al repo) y probadas. **(Walter)** Cómo: "Generar diagnóstico" responde en el panel y una clase de prueba de 10 s devuelve resumen en `/clase`.
- [ ] **2.** Batería y cargador de la laptop y del celular; modo no molestar en ambos. **(Aldo)** Cómo: los dos equipos conectados al cargador y no molestar activo. Todo el demo corre en **una sola laptop y un solo navegador** (el celular no comparte datos con la laptop).
- [ ] **3.** Micrófono: permiso del navegador concedido. **(Aldo)** Cómo: en `/clase`, "Empezar clase" pide permiso y "Terminar clase" muestra "Analizando la clase…".
- [ ] **4.** Audio de 1 minuto en vivo (hoy se graba al bitrate por defecto, ≈128 kbps; la corrección a 16 kbps está pendiente). **(Aldo)** Cómo: una clase de prueba de 1 min devuelve resultado; a 128 kbps, 1 min pesa ≈1 MB (cálculo: 128 kbps × 60 s), muy por debajo de 20 MB.
- [ ] **5.** Fotos de hojas reducidas o probadas; hojas escritas a mano con letra clara y nombre arriba. **(Aldo)** Cómo: subir 3 fotos en la misma URL que se usará en el escenario y `/revision` devuelve 3 tarjetas. Si es Vercel, la suma de la petición queda bajo 4.5 MB; si es localhost, ese límite no aplica.
- [ ] **6.** localStorage limpio: clic en "Reiniciar demo". **(Aldo)** Cómo: el panel muestra los 5 alumnos de la tabla 3b: Sofía en "Participa y domina"; Mateo en "Habla, pero falla en papel"; Valentina en "Callado, pero bien en papel"; Diego y Camila en "Rezago oculto".
- [ ] **7.** Ensayo completo `/clase` → `/revision` → `/` → Word, con cronómetro, al menos 2 veces. **(Aldo conduce; Jorge cronometra)** Cómo: el bloque de demo termina en 2:15 o antes y el guion completo en 5:00; anotar qué bloque se alargó.
- [ ] **8.** Respaldos en USB y celular: video 60–90 s, capturas, .docx, tarjeta de misión impresa. **(Jorge)** Cómo: abrir los cuatro sin internet.
- [ ] **9.** Red: hotspot del celular probado; el sitio abierto en las 3 pestañas (Panel, Clase, Revisión). **(Walter)** Cómo: las tres cargan con el hotspot activo.
- [ ] **10.** Repo en GitHub con el último commit antes de las 19:00; `npm run build` pasa; campos de la plataforma llenos; URL del video pegada; "entregado" confirmado con los organizadores (ver `docs/investigacion/06`). **(Jorge)** Cómo: último commit en `main` visible en GitHub y confirmación escrita de los organizadores.

### Utilería física
- 3 hojas escritas a mano, ficticias: 2 de Mateo con respuestas correctas y 1 de Camila con errores; nombre arriba.
- 1 tarjeta de misión impresa (Mateo).
- Hoja de papel para el título: "Sinapsis · Un gimnasio para la mente".
- Cinta adhesiva para pegar hojas o tarjetas en el atril.
- Plumón y una hoja en blanco por si hay que escribir algo en vivo.
- Multicontacto y cargadores.
- Celular con hotspot y una USB con los respaldos.


---

## Notas para el equipo

1. **Tiempo de la demo en 3:00.** El bloque 3 dura 75 s y supone que cada llamada a los modelos responde rápido. Son tres llamadas (clase, hojas, diagnóstico). Si cada una tarda más de 10 s, el guion se pasa. Ensayar con cronómetro; usar los textos entre corchetes para hablar mientras espera; y si el reloj aprieta, recortar primero la visión (bloque 5) y no la misión impresa.
2. **Imprimir.** El botón "Imprimir misiones" no existe (doc [04](../investigacion/04-que-tenemos-y-que-falta.md) §2). La tarjeta va impresa de antemano: se copia el texto de la misión del panel después de generar. Si el botón se entrega antes de las 19:00, cambiar a "clic en Imprimir".
3. **Evidencia en papel.** El prompt de `app/api/analisis/route.ts` pide comprobar la misión "con una foto"; la regla es evidencia en papel (AGENTS.md). Es de Walter; avisarle.
4. **Texto de la misión de Mateo.** No está escrito en este archivo: no inventarlo. Copiar el título y las instrucciones del panel.
5. **Petición final.** El piloto de 8 semanas con consentimiento de tutores es una propuesta del equipo (métricas en doc [02](../investigacion/02-evidencia-voz-papel-y-misiones.md), "Métricas para un piloto"). Confirmar con Aldo y Jorge que quieren pedir eso.
6. **Cifra del gancho.** PLANEA 2018 es el dato más reciente de 6.º de primaria por estado. Decir el año siempre ("en 2018"). Fuente: [`chihuahua/05`](../investigacion/chihuahua/05_resultados_diagnostico_docentes.md) §1.2 (V).
7. **Tope de tarea china.** El doc [05](../investigacion/05-china-ciclo-completo-primaria-y-universidad.md) §1.4 dice que el límite de 60 minutos es un promedio de tiempo de realización del conjunto de tareas escritas, y no deja claro si es diario o semanal. Por eso el guion no dice el número.
8. **"Reiniciar demo"** borra lo hecho en vivo. Usarlo antes de subir y después de cada ensayo.
