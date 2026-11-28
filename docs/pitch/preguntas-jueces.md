# Preguntas difíciles de los jueces: 21 respuestas

> Para Aldo, Walter y Jorge. Cada pregunta tiene respuesta corta para decir en voz alta, el documento que la respalda y quién contesta. Cifras solo con marca (V) en `docs/`. Lo que no está construido se dice como diseño. Las 5 preguntas que ya estaban en [`docs/investigacion/README.md` §5](../investigacion/README.md) no se repiten aquí: este archivo las amplía (atribución por nombre → 18; grupo de 30 → 3; privacidad → 1; evidencia → 10; sin internet → 5).
>
> **Costos:** las cifras de costo salen de `docs/investigacion/10-costo-por-grupo.md` (todas (est.)). La pregunta 6 ya las trae; la 14 apunta a §6.3.

## Las 3 más peligrosas (ensayarlas primero)

1. **Pregunta 1, privacidad.** El audio de niños viaja a servidores de EE. UU.; la app aún no tiene aviso ni consentimiento; los términos de Gemini piden 18 años o más.
2. **Pregunta 10, evidencia.** Del producto completo no hay evidencia; solo de las piezas. No inflar.
3. **Pregunta 17, qué es real y qué es maqueta.** Imprimir, cola sin internet, consentimiento y seguimiento en el tiempo no existen. Decirlo antes de que lo descubran.

## Índice

| # | Tema | Contesta |
|---|---|---|
| 1 | Privacidad de menores y voz | Walter |
| 2 | Si el modelo califica mal | Walter |
| 3 | Grupos de 30 o más | Walter |
| 4 | Escuelas multigrado | Jorge |
| 5 | Sin internet | Walter |
| 6 | Costo | Walter |
| 7 | "Otra pantalla" | Aldo |
| 8 | Lenguas indígenas | Jorge |
| 9 | Por qué China | Jorge |
| 10 | Evidencia de que funciona | Jorge |
| 11 | No dar la respuesta al niño | Jorge |
| 12 | Universidad | Jorge |
| 13 | Mapa de brechas | Jorge |
| 14 | Modelo de negocio | Jorge |
| 15 | Cómo se escala | Walter |
| 16 | Qué hace distinto la SI | Walter |
| 17 | Real o maqueta | Aldo |
| 18 | Atribución por nombre | Walter |
| 19 | Etiquetar niños | Walter |
| 20 | Celulares y la SEP | Jorge |
| 21 | Por qué no se vio en vivo con el modelo | Walter |

---

### 1. «¿Cómo protegen a los niños si graban su voz y mandan datos a servidores en Estados Unidos?»
**Respuesta (2 líneas, para decir en voz alta):** El audio se procesa en memoria y no se guarda; no hay huella de voz ni cámaras, y un turno solo se atribuye si el maestro dijo el nombre del alumno. Todos los datos del demo son ficticios; para un piloto con niños reales pedimos aviso de privacidad, consentimiento firmado por el tutor, contrato con el proveedor y una llave de pago.
**Respaldo:** `docs/investigacion/03-contexto-mexico-legal-y-operativo.md` §1 (LGPDPPSO, transferencias fuera del país: arts. 58 a 63) y su lista de cambios para el piloto. Sin cifras.
**Contesta:** Walter (técnico); si preguntan por el lado legal, Jorge.
**Ojo:** No digas "cumplimos la ley": hoy la app no tiene aviso ni consentimiento. Verificado en el código: el audio viaja dentro de la petición a Gemini (`lib/gemini.ts`, `inlineData`) y no se escribe en disco en nuestro servidor; pero sí llega a Google, y con llave gratuita Google puede usarlo (doc 03). Decir "no lo guardamos nosotros", no "nadie más lo ve". Los términos de la API de Gemini piden 18 años o más: eso es pregunta para abogado, no algo resuelto.

### 2. «¿Y si el modelo califica mal a un niño?»
**Respuesta (2 líneas, para decir en voz alta):** El modelo no pone calificaciones finales: propone y el maestro revisa y firma. El tipo de error es una hipótesis que el maestro confirma, con la opción "no sé"; marcar si está bien o mal es más confiable que explicar por qué falló, y por eso el piloto mide el acuerdo del modelo con dos maestros en 150 hojas.
**Respaldo:** `docs/investigacion/02-evidencia-voz-papel-y-misiones.md`, sección de calificación (estudios de escritura a mano y dibujos: resultados marcados (B), no se usan como cifra en el pitch) y la tabla "Métricas para un piloto" (acuerdo entre modelo y 2 maestros, semanas 1 a 3).
**Contesta:** Walter.
**Ojo:** No digas que el modelo "califica bien" a secas ni des un porcentaje de exactitud: esos números son (B). Hoy no existe la medición de acuerdo; es justo lo que mide el piloto.

### 3. «¿Esto aguanta un grupo de 30 o más?»
**Respuesta (2 líneas, para decir en voz alta):** No lo hemos probado con 30: el demo tiene 5 alumnos y un minuto de audio, y eso no expone los límites reales. Sabemos cuáles son: Gemini acepta 20 MB por petición y Vercel 4.5 MB; el plan es subir el audio por partes o con la Files API de Gemini, mandar las fotos en lotes chicos y probar con un piloto de 8 semanas.
**Respaldo:** `docs/investigacion/04-que-tenemos-y-que-falta.md` §4 «Límites técnicos verificados que afectan el demo» (V) y §6 «Lo que no sabíamos que no sabíamos», punto 3 («Lo que se ve en el escenario…», con el plan para escalar: audio por partes y lotes de fotos).
**Contesta:** Walter.
**Ojo:** Admítelo antes de que lo pregunten. No digas "escala a 30" hasta que se pruebe. Hoy el audio sale a 128 kbps: la corrección a 16 kbps está pendiente (Aldo); por eso el clip en vivo es corto.

### 4. «¿Y las escuelas multigrado?»
**Respuesta (2 líneas, para decir en voz alta):** En Chihuahua, en el ciclo 2021-22, hay 2,358 escuelas multigrado en educación básica, que son el 44 % de las de básica. Sinapsis todavía no está diseñado para atender varios grados en un mismo salón; lo que sí le sirve al maestro hoy es el diagnóstico por niño y el agrupamiento por nivel real, que es la idea de TaRL.
**Respaldo:** `docs/investigacion/chihuahua/05_resultados_diagnostico_docentes.md` §2 (Estrategia Estatal de Formación Continua 2023; cifras V). Para agrupamiento por nivel: `docs/investigacion/02-evidencia-voz-papel-y-misiones.md`, sección TaRL (sin cifra).
**Contesta:** Jorge.
**Ojo:** No digas que el sistema "ya atiende multigrado". Es visión y siguiente paso.

### 5. «¿Qué pasa sin internet?»
**Respuesta (2 líneas, para decir en voz alta):** Hoy no funciona: el análisis necesita conexión para llamar a los modelos, y solo el panel con datos de demo corre sin llaves. El diseño es una cola: se graba o fotografía en la escuela y se sube después, porque en Chihuahua hay escuelas sin internet; en los hogares, 79.7 % tiene internet (V), así que 1 de cada 5 no.
**Respaldo:** `docs/investigacion/03-contexto-mexico-legal-y-operativo.md` §1, punto 5 (escuelas sin internet; subir al llegar a casa) y su checklist (modo sin conexión, pendiente). Cifra de hogares: `docs/investigacion/chihuahua/05_resultados_diagnostico_docentes.md` §2.3 (ENDUTIH 2025, V).
**Contesta:** Walter.
**Ojo:** No digas "funciona sin conexión". La cola no existe en el código; es diseño.

### 6. «¿Cuánto cuesta por grupo?»
**Respuesta (2 líneas, para decir en voz alta):** Con el modelo de hoy, un grupo de 30 de primaria cuesta unos MXN 700 al mes con modelos y copias, unos 24 pesos por alumno; con la versión optimizada, unos MXN 236 al mes, unos 8 pesos por alumno (est.). No incluye celular, servidor, tiempo del maestro ni desarrollo, y no compramos hardware.
**Respaldo:** `docs/investigacion/10-costo-por-grupo.md` §1 (resumen), §6.3 (grupo de 30 con copias: MXN 707 y 236 al mes; por alumno: MXN 23.57 y 7.88) y la sección «Para el pitch» (frase para el pitch). Principio de "sin hardware propio": `docs/alcance.md` y el track en `docs/investigacion/06-hackathon-reglas-y-rubrica.md`.
**Contesta:** Walter.
**Ojo:** Di siempre "(est.)" y "por mes". No des la versión mínima (sin probar) ni el rango de Nigeria como si fuera el mismo programa (doc 10, sección «Para el pitch»). Si insisten en el desglose, explica cómo se calcula (llamadas por clase, por hoja y por análisis, doc 10 §2). La llave de pago para un piloto no está incluida en esta cifra.

### 7. «¿Por qué esto no es otra pantalla más?»
**Respuesta (2 líneas, para decir en voz alta):** El niño no usa pantalla: la pantalla es del maestro, para revisar y firmar. La misión se hace fuera de la pantalla, en casa o en la calle, y la evidencia vuelve en papel; por eso encaja con el track "SI for the Real World", que pide entender lo que pasa afuera del salón.
**Respaldo:** `docs/alcance.md`; `docs/investigacion/01-china-tecnologia-fuera-de-la-pantalla.md` (ciclo papel, datos, papel); `docs/investigacion/03-contexto-mexico-legal-y-operativo.md` §1, punto 4 (Acuerdo SEP 09/09/26: restringe el celular del alumno en primaria, no regula al maestro). Sin cifras.
**Contesta:** Aldo.
**Ojo:** Di "restringe", no "prohíbe", y no digas que el acuerdo regula al maestro. El prompt de misiones hoy pide comprobar "con una foto": la regla es evidencia en papel; si el juez mira la app, corrígelo antes.

### 8. «¿Qué pasa con las lenguas indígenas, por ejemplo el rarámuri?»
**Respuesta (2 líneas, para decir en voz alta):** Hoy Sinapsis trabaja solo en español, y el reporte debe decirlo así. En Chihuahua hablan lengua indígena 110,498 personas (3.1 %, V), y 10.7 % de ellas no habla español (V); el rarámuri es cerca de 79 % de esos hablantes (V). No prometemos cobertura: la ruta es sumar aliados y maestros bilingües que validen el lenguaje.
**Respaldo:** `docs/investigacion/chihuahua/05_resultados_diagnostico_docentes.md` §2.4 (Censo 2020, INEGI; 110,498 y 10.7 %) y `docs/investigacion/03-contexto-mexico-legal-y-operativo.md` (tabla de lengua indígena, rarámuri 79.0 %).
**Contesta:** Jorge.
**Ojo:** Cita solo las cifras del Censo 2020 de INEGI; no otras cifras de hablantes de rarámuri. "Cobertura: español" en el reporte todavía no está hecho.

### 9. «Su modelo es China, un país de vigilancia. ¿No es peligroso copiarlo?»
**Respuesta (2 líneas, para decir en voz alta):** Del modelo chino tomamos solo el ciclo papel, datos y papel, el maestro como nodo y los límites de tarea de la doble reducción. Descartamos lo que sí es vigilancia: cámaras, biometría y rankings; según prensa, las cámaras de Hangzhou (2018) y las diademas de BrainCo (2019) son justo lo que no hacemos.
**Respaldo:** `docs/investigacion/01-china-tecnologia-fuera-de-la-pantalla.md` §vigilancia (fuentes periodísticas; decir "según prensa"); `docs/investigacion/05-china-ciclo-completo-primaria-y-universidad.md` §1.4 (Zhejiang prohíbe publicar notas y rankings en primaria, V; límites de tarea, V); `docs/alcance.md`.
**Contesta:** Jorge.
**Ojo:** No digas que China es un buen ejemplo en general ni cites cifras de empresas chinas. Admite que el origen de los casos es prensa, no auditoría.

### 10. «¿Hay evidencia de que funciona?»
**Respuesta (2 líneas, para decir en voz alta):** De las piezas, sí: la metacognición tiene +8 meses según el EEF (V), y dar pistas en vez de respuestas evita el daño que vio un estudio con tutor sin guardas (−17 % en el examen sin ayuda, V, resumen de preprint). Del producto completo todavía no: lo vamos a medir en un piloto de 8 semanas, y en China las cifras de resultados son de las empresas, sin estudios independientes.
**Respaldo:** `docs/investigacion/02-evidencia-voz-papel-y-misiones.md` (sección de misiones/tutor, Bastani et al.); `docs/investigacion/chihuahua/02_modelos_internacionales_y_evidencia.md` (EEF, copia en archive.org); tabla "Métricas para un piloto" en `docs/investigacion/02-evidencia-voz-papel-y-misiones.md`; `docs/investigacion/05-china-ciclo-completo-primaria-y-universidad.md` §3.2 y §4.
**Contesta:** Jorge.
**Ojo:** No prometas tamaños de efecto de Sinapsis. Los estudios son de otros contextos (preparatoria en Turquía, EEF en general) y el EEF advierte que la metacognición es difícil de lograr en la práctica.


### 11. «¿Por qué no le dan la respuesta al niño? Otros tutores sí.»
**Respuesta (2 líneas, para decir en voz alta):** En un estudio con casi mil alumnos de preparatoria en Turquía, el tutor que daba respuestas subió la práctica 48 %, pero en el examen sin ayuda los alumnos rindieron 17 % peor. Con pistas diseñadas por el maestro, ese daño casi desaparece, por eso Sinapsis da pistas y ejercicios parecidos, y el niño escribe primero la causa de su error.
**Respaldo:** `docs/investigacion/02-evidencia-voz-papel-y-misiones.md`, sección de tutores (Turquía, ref. [24]) — (V, resumen del preprint). Ver también `docs/investigacion/05-china-ciclo-completo-primaria-y-universidad.md` §3 «Metacognición: el alumno analiza su propio error», párrafo «Replicable en Chihuahua» (el alumno escribe primero su hipótesis de causa).
**Contesta:** Jorge
**Ojo:** Decir "casi desaparece", no "desaparece". No prometer que Sinapsis mejora calificaciones: del producto todavía no hay evidencia; se medirá en piloto con un examen corto sin ayuda.

### 12. «¿Y la universidad? Sinapsis parece de primaria.»
**Respuesta (2 líneas, para decir en voz alta):** No, el demo tiene primaria y universidad: la universidad corre con datos de ejemplo en Cálculo I (Cálculo Diferencial), sin institución piloto. Lo que sí podemos transferir de China es el botón anónimo de "no entendí" y una pregunta por bloque; en universidad el segundo pilar sería una ruta de complemento y un semáforo de carreras.
**Respaldo:** `docs/alcance.md` (fila de niveles y pilar 2 en universidad; pendientes); `docs/investigacion/05-china-ciclo-completo-primaria-y-universidad.md` §2.1 (Rain Classroom) y su lista de lo replicable. Sin cifras.
**Contesta:** Jorge
**Ojo:** No decir que ya funciona en universidad con una institución. Las pantallas de universidad usan datos de ejemplo; sin piloto no hay resultados.

### 13. «El mapa de brechas, ¿es un dato oficial?»
**Respuesta (2 líneas, para decir en voz alta):** No. Es un prototipo de metodología. El índice usa un stock estatal de profesionistas estimado, porque IMCO no publica datos por entidad y no hay vacantes por carrera.
**Respaldo:** `docs/investigacion/chihuahua/00_resumen_ejecutivo.md` §3 (advertencia sobre carreras que cambian de clasificación) y §8 (limitaciones del índice). Sin cifras (est.).
**Contesta:** Jorge
**Ojo:** No decir que "sobran" ni "faltan" carreras. Ingeniería industrial, electrónica y aeronáutica cambian según el supuesto. No citar salarios.

### 14. «¿Cuál es el modelo de negocio y quién paga?»
**Respuesta (2 líneas, para decir en voz alta):** Todavía no hay modelo validado. Hipótesis: la escuela o la secretaría estatal paga, y el maestro es quien lo usa; el padre no paga ni califica, y antes de cobrar proponemos un piloto que mida cuánto papeleo ahorra.
**Respaldo:** `docs/investigacion/03-contexto-mexico-legal-y-operativo.md` §1 (escuela pública = sujeto obligado; quién es responsable). Costo por alumno (est., solo modelos y copias): `docs/investigacion/10-costo-por-grupo.md` §6.3 (ver doc 10, sección «Para el pitch»).
**Contesta:** Jorge
**Ojo:** Decir "hipótesis" y "piloto", no "modelo". El costo de doc 10 es costo variable, no precio de venta: no des precio ni horas ahorradas. Si citas el costo por alumno, di que es estimado (est.).

### 15. «¿Cómo escala esto a una secretaría o a todo el estado?»
**Respuesta (2 líneas, para decir en voz alta):** Técnicamente: el audio largo se sube por partes o con la Files API de Gemini, las fotos en lotes chicos, y los datos pasan de localStorage a una base por grupo. Legalmente, una secretaría debe hacer una evaluación de impacto (LGPDPPSO, arts. 68–69) y firmar contrato y aviso; en Chihuahua hay 2,358 escuelas multigrado, 44 % de las de básica (ciclo 2021-22).
**Respaldo:** `docs/investigacion/04-que-tenemos-y-que-falta.md` (§2 «Para un piloto real», punto 10: persistencia; §4 límites técnicos); `docs/investigacion/03-contexto-mexico-legal-y-operativo.md` (evaluación de impacto); `docs/investigacion/chihuahua/05_resultados_diagnostico_docentes.md` §2 (multigrado) — (V).
**Contesta:** Walter
**Ojo:** No dar cifras de efecto de tutorías al escalar. El dato de tamaño de efecto de `chihuahua/00` §5 no está en la sección 4 de este contexto. Decir solo que el efecto suele bajar al escalar y por eso se mide en cada escuela.

### 16. «¿Qué hace la SI aquí que no haga una hoja de cálculo o un formato?»
**Respuesta (2 líneas, para decir en voz alta):** Lee la letra a mano de muchas hojas, anota el tipo de error, cruza lo que cada alumno dijo en voz con su papel, y redacta una misión con los intereses del niño y un Word listo para revisar y firmar. No decide calificaciones, no da respuestas y no identifica a nadie por la voz.
**Respaldo:** `docs/investigacion/02-evidencia-voz-papel-y-misiones.md`, sección de calificación por modelo — (B): la aritmética a mano sale bien; decir "por qué" falló el niño es mucho menos fiable. `docs/investigacion/04-que-tenemos-y-que-falta.md` §1 (qué hay hoy).
**Contesta:** Walter
**Ojo:** No decir que la SI entiende el razonamiento del niño. Admitir que la lectura de errores es hipótesis que confirma el maestro, con opción "no sé".

### 17. «¿Qué es real y qué es maqueta en su demo?»
**Respuesta (2 líneas, para decir en voz alta):** Es real: grabar la clase, transcribir, leer las hojas, cruzar voz con papel, generar el diagnóstico y el Word; los alumnos son ficticios. Falta, y es diseño: imprimir misiones desde un botón, cola para cuando no hay internet, consentimiento, editar el diagnóstico y ver el progreso en el tiempo.
**Respaldo:** `docs/investigacion/04-que-tenemos-y-que-falta.md` §1 y §2; `docs/investigacion/06-hackathon-reglas-y-rubrica.md` §1 (commits contados durante el hack: `commitsDuringHack`) — (V).
**Contesta:** Aldo
**Ojo:** Decir que el demo usa 5 alumnos y audio corto, no un salón real. Los datos en vivo se suman a los de demo, y el audio aún no baja a 16 kbps. El primer commit es de las 15:18 de hoy (`git log` y doc 06 §4), así que todo el código es del hack (el hack empezó a las 12:00).

### 18. «Si el maestro no dice el nombre, ¿no pierden la mitad de los datos?»
**Respuesta (2 líneas, para decir en voz alta):** El turno queda como "Alumno sin identificar"; no se le carga a nadie. Separar voces por biometría falla mucho (34–45 % de error, (B)), y eso sería vigilancia; el costo es subregistro, y el piloto medirá qué porcentaje de turnos quedó atribuido.
**Respaldo:** `docs/investigacion/README.md` §5 (pregunta de jueces sobre atribución); `docs/investigacion/02-evidencia-voz-papel-y-misiones.md` (diarización, 34–45 % — (B)).
**Contesta:** Walter
**Ojo:** No decir "no perdemos datos": hay subregistro y lo decimos. El porcentaje 34–45 % es (B); decirlo como estimación del documento, no como hecho.

### 19. «El cuadrante "rezago oculto" ¿no etiqueta y estigmatiza a niños?»
**Respuesta (2 líneas, para decir en voz alta):** Es un espejo privado para el maestro, no un ranking ni un puntaje público: son umbrales sobre el propio trabajo del niño, no comparación con sus compañeros. El cuadrante sugiere una acción; y en China, Zhejiang prohíbe publicar notas y rankings en primaria.
**Respaldo:** `docs/investigacion/05-china-ciclo-completo-primaria-y-universidad.md` §1.4 (Zhejiang, V). `docs/investigacion/04-que-tenemos-y-que-falta.md` §3 (tabla "Alumno sin hojas").
**Contesta:** Walter
**Ojo:** Admitir el error: hoy un alumno sin hojas cae en "rezago oculto" por falta de datos (ya está en la lista de correcciones). Admitir también que el nombre del cuadrante y "Atención urgente" suenan a etiqueta; se pueden cambiar.

### 20. «La SEP restringió los celulares en las escuelas. ¿Cómo graban la clase?»
**Respuesta (2 líneas, para decir en voz alta):** El acuerdo de la SEP (DOF 22-sep-2026, vigente desde el 3-nov-2026) restringe el celular de los alumnos durante toda la jornada; no regula al maestro ni prohíbe grabar. Por eso la grabación se programa en la planeación con fin pedagógico, se avisa a la comunidad, el audio no se guarda y el alumno nunca usa su celular.
**Respaldo:** `docs/investigacion/03-contexto-mexico-legal-y-operativo.md`, sección del Acuerdo 09/09/26 (art. 2 y decálogo) y nota sobre Chihuahua (prensa, 22-oct-2026). No es asesoría legal.
**Contesta:** Jorge
**Ojo:** No decir "es legal". Chihuahua aún no publica lineamientos estatales (según prensa); confirmar con la supervisión de zona antes del piloto.

### 21. «¿Por qué no lo vimos en vivo con el modelo?»
**Respuesta (2 líneas, para decir en voz alta):** Porque el sitio público no tiene llaves de modelo ni depende de internet: la captura en vivo (grabar la clase, fotografiar hojas y generar el análisis) está construida y corre con llaves de Claude y Gemini, pero para el demo usamos una clase de ejemplo, hojas de ejemplo y un diagnóstico guardado, así que nada se cae si falla la conexión. Lo que se ve en pantalla es el flujo real con datos de ejemplo y alumnos ficticios.
**Respaldo:** `AGENTS.md` (sección de comandos: sin llaves el panel corre con datos de `lib/demo.ts`); rutas `app/api/clase`, `app/api/revision` y `app/api/analisis`, que necesitan llaves; botones "Usar una clase de ejemplo" (`app/clase/page.tsx`) y "Usar hojas de ejemplo" (`app/revision/page.tsx`). Sin cifras.
**Contesta:** Walter (técnico); el recorrido del demo lo cuenta Aldo.
**Ojo:** No digas que el demo público "grabó en vivo" ni que el modelo analizó la clase del momento: esas llamadas no ocurren en el sitio sin llaves. Si preguntan por el corte sin internet, remite a la pregunta 5. No digas que se probó con un salón real: son 5 alumnos ficticios y un audio corto.

---

## Preguntas que salen de la rúbrica
- La rúbrica no está publicada (`docs/investigacion/06-hackathon-reglas-y-rubrica.md` §2): no hay criterios ni pesos; decirlo tal cual.
- Señales de facto y dónde se responden: demo que funcione y código hecho durante el hack → 17; problema concreto y local (Chihuahua) → 4, 8 y 13; que salga de la pantalla → 7 y 11; usar herramientas aliadas (ElevenLabs, Clerk) → no las usamos: decirlo si preguntan; valor de Paperwork → 16.
- Video demo: ninguna pregunta de 11 a 20 la cubre; se resuelve en la grabación misma.
