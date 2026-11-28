# Investigación de esquema: cómo guarda Sinapsis lo que sabe de un alumno

> Versión 4, tras las tres rondas del council. Fecha: 2026-11-28. Dueño de la decisión: Walter.
> Estado: **propuesta, no decidida**. Nada de esto está implementado en el repo.
> Archivos que son parte de la propuesta: `esquema.sql` (definición completa, carga en Postgres 17) y `prueba.sql` (61 comprobaciones y 80 intentos de romper las reglas, que deben fallar) y `prueba-concurrencia.sh` (dos carreras con conexiones simultáneas).
> Regla del repo respetada: se dice "SI" o "modelo", nunca las siglas prohibidas.

## 0. Historia de la revisión

| Revisor | Ronda 1 (versión 1) | Ronda 2 (versión 2) | Ronda 3 (versión 3) |
|---|---|---|---|
| Claude Opus 5.5 | 5/10 | 6/10 | 7/10, aprobado con correcciones |
| GPT-6.1 Sol | 5/10 | 6/10 | **8/10, aprobado** (sobre la versión 4; sus dos intentos sobre la 3 se interrumpieron) |
| GPT-6 Astra (segunda opinión, no cuenta para aprobar) | — | — | 7/10, aprobado con correcciones |

La versión 4 es la versión 3 con las correcciones que pidió la ronda 3. No cambia el modelo de datos ni el número de tablas.

### 0.0 Ronda 3: qué encontraron y qué se hizo

Opus y Astra aprobaron con correcciones y coincidieron en que ya ninguna toca el modelo: son SQL. Sol alcanzó a confirmar tres hallazgos antes de interrumpirse, y coinciden con los de ellos.

| Hallazgo de la ronda 3 | Quién | Qué se hizo en la versión 4 |
|---|---|---|
| Una tabla temporal con el nombre de una real engañaba a disparadores y funciones | Opus, Astra y Sol | La base ya no permite tablas temporales. Todas las funciones resuelven nombres en un orden fijo, con el esquema temporal al final. |
| Carrera: aplicar un instrumento mientras se le agrega un ejercicio lo dejaba sin predicción | Astra y Sol | Las dos operaciones toman el mismo candado del instrumento. Probado con dos conexiones. |
| Carrera: purgar un artefacto mientras una evaluación lo cita dejaba una evaluación publicada sin entradas | Astra, Opus y Sol | El manifiesto y la purga comparten un candado sobre el artefacto. Probado con dos conexiones. |
| La aplicación podía elegir el número que ordena correcciones y entregas | Astra y Sol | La secuencia la pone la base e ignora la que se le proponga. |
| La purga aceptaba cualquier motivo, y la cola de eliminación cualquier llave | Opus y Astra | "Sin dueño" y "sin consentimiento" se verifican contra los datos. Solo las funciones llenan la cola. |
| Se podía presentar una hoja vieja como respuesta de una decisión nueva | Opus | La entrega de una aplicación con decisión exige que la hoja se haya registrado después de que la maestra aceptó. La fecha de aceptación la pone la base. |
| Fechas hacia atrás decidían consentimiento y borrado | Opus y Astra | El consentimiento debe estar vigente al capturar **y** al atribuir. Un otorgamiento nuevo no cubre un periodo ya retirado. La salida de un grupo no se fecha antes de un audio grabado con la inscripción abierta. |
| El borrado dejaba el instrumento y el problema hechos a la medida del alumno ("Misión de Mateo") | Opus | El borrado se lleva los instrumentos, ejercicios y problemas generados solo para esa persona, y las hojas de esos instrumentos. |
| Una anulación de la maestra impedía promover para siempre una relectura correcta | Opus | La cobertura solo se exige para ejercicios cuya corrección vigente es de contenido. |
| La lista de errores de la vista seguía mostrando un error apoyado en una respuesta ya corregida | Astra, Opus y Sol | Aciertos y errores usan el mismo criterio de vigencia. |
| Una corrección equivocada de la maestra no se podía deshacer del todo | Astra | Una corrección puede decir "ilegible" u "omitida", y cualquier corrección se puede **retirar** con otro acto registrado. Es la decisión 12. |

Frases del documento que la ronda 3 marcó como exageradas, ya corregidas: que los disparadores detienen al dueño de la base, que todas las fechas las pone la base, que ningún identificador de persona vive fuera de una llave foránea, y que hay una fila de la vista por cada hoja con lectura oficial.

### 0.1 Ronda 2: qué encontraron y qué se hizo

Los dos dieron por bueno el diseño de fondo. Lo que reprobaron fue la frase "lo que la base puede hacer cumplir, lo hace cumplir": protegí las tablas de evidencia y dejé abiertas las de alrededor, y por ahí se podía reescribir la historia. Opus ejecutó diez ataques y Sol ocho; casi todos coinciden. La versión 3 no agrega tablas: cierra puertas.

| Hallazgo de la ronda 2 | Quién | Qué se hizo en la versión 3 |
|---|---|---|
| Se insertaba una lectura que ya nacía oficial, o se actualizaba directo; igual con la publicación de una evaluación | Opus y Sol | Nada nace resuelto (disparador al insertar). La lectura oficial y la publicación solo cambian dentro de su función. El rol de la aplicación no tiene permiso de actualizar esas tablas. |
| `TRUNCATE` vaciaba la evidencia y la variable de borrado la activaba cualquiera | Opus y Sol | Rol `sinapsis_app` sin permiso de borrar ni truncar. Disparadores de borrado y de truncado en **todas** las tablas. La variable sola no autoriza nada: está probado. |
| La procedencia se editaba: estado, modelo y commit de una ejecución | Opus y Sol | Una ejecución nace en curso y se cierra una sola vez. Sus demás columnas son de una sola escritura. |
| Una evaluación publicada seguía aceptando entradas y salidas, incluso de otro alumno | Opus y Sol | Una ejecución cerrada no admite resultados nuevos. El manifiesto valida que cada entrada sea de la persona evaluada y que cada corrección sea de esa observación, y guarda con qué entrega o corrección de hablante se atribuyó. |
| Problemas, ejercicios, aplicaciones y fotos se podían editar | Opus y Sol | Todos pasaron a "solo crece". Un instrumento aplicado con decisión no recibe ejercicios nuevos. |
| La predicción se esquivaba desligando y religando la aplicación; se aplicaba una decisión rechazada | Opus y Sol | La aplicación no se actualiza. La predicción solo se escribe con el diseño en curso, y solo se aplica una decisión cerrada, con predicción completa y **aceptada por la maestra**. Cada predicción lleva fecha puesta por la base. |
| Las fechas de registro las escribía la aplicación | Opus y Sol | La base pone las fechas de **registro** y de **resolución**. Siguen viniendo de la aplicación las que describen el mundo: cuándo se capturó una foto, cuándo ocurrió algo en el salón, desde cuándo vale un consentimiento firmado y las fechas de inscripción. |
| El consentimiento se eludía reasignando una aplicación, atribuyendo un turno o moviendo fechas | Opus y Sol | Aplicación e inscripción ya no se reescriben. Atribuir un turno exige consentimiento de audio. El retiro se fecha al registrarse. |
| Borrar a un alumno destruía la aplicación y la entrega de un compañero cuya decisión se apoyaba en él | Opus y Sol | Las decisiones de otros alumnos se conservan y solo pierden ese apoyo. Está probado con ese caso exacto. |
| Un juicio podía citar la evaluación de otra persona, y eso bloqueaba el borrado | Sol | Llave foránea compuesta: el juicio y la evaluación que cita son de la misma persona. |
| La vista de aciertos mostraba valoraciones viejas tras una corrección y duplicaba entre dominios | Sol | Un acierto cuenta solo si su valoración es del mismo dominio que la hoja y se hizo sobre la versión de la respuesta que hoy está vigente. Si no, el ejercicio sale como pendiente. |
| La vista pasaba de 1 de 2 a 0 de 2 al promover una relectura idéntica | Opus | Misma corrección: ahora muestra 2 pendientes, no 0 aciertos. Ver la decisión 10. |
| Cada evaluación era una ejecución, pero el prototipo evalúa a todo el grupo en una llamada | Opus | La evaluación tiene llave propia y apunta a su ejecución; una corrida puede evaluar a varios alumnos. |
| La retención era una columna sin efecto y no había cómo purgar | Opus | Función `purgar_artefacto` para retención vencida, falta de consentimiento o falta de dueño. |
| La corrección de la maestra se perdía si la relectura no encontraba el ejercicio | Opus | No se promueve una lectura que no cubra un ejercicio corregido. |
| El código impreso perdía contra una atribución posterior del lector | Opus | Prioridad: maestra, código impreso, lector. |

Lo que **no** adopté en la ronda 2:

- **Sacar aciertos y total del manifiesto de la evaluación publicada (Opus).** Daría números estables tras una relectura, pero mostraría aciertos calculados sobre una lectura que ya no es la oficial. Preferí lo que pidió Sol: lo que no está valorado sobre la versión vigente aparece como pendiente. Es la decisión 10 y es tuya.
- **Exigir una predicción por cada hipótesis viva (Sol lo señaló como diferencia a aclarar).** La base exige al menos dos predicciones por problema y que una sea "ya lo entiende". Cuáles hipótesis están vivas lo decide el motor; la base no puede saberlo.

### 0.2 Ronda 1: qué encontraron y qué se hizo

Demostraron que la versión 1 no cumplía tres promesas: una sola definición de evidencia vigente, borrado completo y reconstrucción de lo que el sistema sabía en una fecha.

| Hallazgo de la ronda 1 | Quién | Qué se hizo |
|---|---|---|
| Tres mecanismos de reemplazo que chocaban; una relectura dejaba 21 observaciones vigentes | Opus, Sol y Beam | Un solo mecanismo: lectura oficial por artefacto, correcciones de la maestra en tabla aparte, y una función única `evidencia_al(t)`. Se eliminaron todas las columnas `reemplaza_a`. |
| No se podía reconstruir qué vio cada corrida del motor | Sol | Cada evaluación guarda un manifiesto con sus entradas exactas. Una sola evaluación publicada por alumno; un reanálisis convive sin publicarse solo. |
| Estados que cambiaban sin historia (hipótesis, decisión, consentimiento) | Opus y Sol | Se eliminó la tabla de hipótesis con estado. El juicio de la maestra es una tabla que solo crece. Las columnas que admiten cambio son de una sola escritura, y un disparador lo hace cumplir. |
| El borrado fallaba al reasignar una hoja y dejaba fugas | Opus y Sol | Función `borrar_persona` con solicitud resuelta, cola durable de objetos por eliminar y constancia. Los identificadores de persona solo viven en columnas con llave foránea. |
| "Sistema aparte" para el banco de pruebas era una bandera | Opus y Sol | Una base de datos es un sistema educativo. El banco vive en otra base. Se eliminó la tabla `sistema`. |
| El consentimiento era un valor mutable que la base no hacía cumplir | Opus y Sol | Tabla de consentimiento por alcance con fechas, versión del aviso y comprobante. La base rechaza la captura sin consentimiento. |
| La predicción se podía editar después de la respuesta y no estaba ligada al problema | Opus y Sol | Tabla de predicciones por problema y por hipótesis, congelada antes de aplicar. |
| Columnas redundantes que se contradecían | Opus y Sol | Se quitaron. Las correspondencias que quedan usan llaves foráneas compuestas. |
| El código impreso estaba en el instrumento, no en la copia del alumno | Opus | El código pasó a la aplicación. |
| El "¿por qué?" era ambiguo y los números del ejemplo no cuadraban | Opus y Sol | La evidencia de una estimación es acumulada. El peso tiene unidad definida y una prueba verifica que la creencia previa más los pesos reproduce la estimación. |
| La compatibilidad con las vistas de Jorge estaba sobreafirmada | Opus y Sol | Sección 9 reescrita campo por campo, con lo que no se reproduce dicho sin adornos. Una vista real, `v_revision_papel`, está probada. |
| Hoja de la maestra releída con otro número de ejercicios | Opus | El instrumento solo crece (se le agregan ejercicios, nunca se renumeran) y el total de una hoja es lo que la lectura oficial encontró. |
| Descarté el flujo de eventos por una razón equivocada | Opus y Sol | Corregido en la sección 6. |
| Aparté demasiado rápido el diagnóstico cognitivo | Sol | Corregido en la sección 5. |
| Descartar el audio de clase contradice una restricción del dueño | Sol | La versión 2 implementa conservarlo, con sus consecuencias. Mi desacuerdo queda como nota, no como solución. |


Sugerencias de la ronda 1 que no adopté; en la ronda 2 **los dos revisores estuvieron de acuerdo con las cuatro negativas**:

- Lectura oficial automática, la más reciente terminada (Opus). Se mantuvo la promoción explícita.
- Tabla de predicción independiente de la decisión (Opus). Se mantuvo una sola tabla.
- Observaciones como proyección regenerable de la salida del lector (Opus). Se guarda la salida completa, pero las observaciones siguen siendo filas.
- Diferir los pesos de evidencia (Sol). Se conservaron, con nulo permitido.

## 1. Resumen

Sinapsis sostiene **hipótesis sobre cómo piensa cada alumno** y elige el siguiente problema como un experimento. El esquema tiene que guardar eso sin mentir sobre de dónde salió cada cosa ni sobre qué se sabía en cada momento.

Recomiendo un **registro en dos niveles con evaluaciones completas** (propuesta B). Sus reglas:

1. **Hay tres clases de hecho primario y ninguna se edita.** El material capturado (foto, audio), el testimonio humano (lo que la maestra corrige o juzga) y los actos del sistema (qué evaluó y qué decidió).
2. **Evidencia vigente tiene una sola definición, y vive en la base.** Es lo que dice la lectura oficial de cada artefacto, con la última corrección de la maestra encima.
3. **El motor trabaja por evaluaciones que se cierran.** Cada una guarda qué entradas vio y qué concluyó. Publicar una es un acto explícito.
4. **La predicción se congela antes de aplicar el problema**, y la maestra acepta antes de que se aplique.
5. **La base hace cumplir sus reglas frente a la aplicación.** Permisos: el rol de la aplicación no puede borrar, truncar, crear tablas temporales ni actualizar salvo unas pocas columnas. Disparadores: validan cada inserción. Frente al **dueño** de la base los disparadores son solo una protección contra errores: quien tiene ese rol puede saltarlos a propósito.
6. **El núcleo es igual para todas las materias.** El contenido propio de cada una va en un sobre con tipo y versión, y la base rechaza tipos que no estén registrados.

**Qué puede cambiar después de escrito.** Solo esto: el nombre de pila y los intereses de una persona, y el contador de intentos de la cola de eliminación. Todo lo demás solo crece o tiene columnas que se fijan una vez (cerrar una ejecución, resolver una decisión, fechar una salida del grupo, retirar un consentimiento, resolver una solicitud) y no vuelven a cambiar.

Las otras propuestas son **A, estado del alumno**, y **C, grafo de afirmaciones** (sección 6).

Son 30 tablas, las mismas desde la versión 2.

## 2. Lo que respondiste y lo que implica

| Pregunta | Tu respuesta | Qué obliga en el esquema |
|---|---|---|
| Horizonte | Piloto de un grupo: una maestra, un grupo, 8 semanas | Volumen diminuto. Importan la claridad y la integridad, no el rendimiento. |
| Custodia | El expediente es del sistema educativo, de largo plazo | Una base de datos por sistema educativo. La persona pertenece a la base, no a la escuela ni al grupo. |
| Material crudo | Se guardan foto y audio | Artefacto con plazo de retención obligatorio, consentimiento por alcance y borrado explícito. |
| Generalidad | Núcleo general, con extensiones por materia según el área de la cognición | Sobre tipado con registro de arquetipos; catálogo de constructos agrupado por familia cognitiva. |

**Dos consecuencias de conservar el audio de clase.** La propuesta implementa tu decisión tal como la diste. Hacerlo bien tiene dos costos que la base hace cumplir, y conviene que los conozcas antes de aprobar:

1. **Un alumno sin consentimiento de audio impide grabar la clase de todo el grupo.** "No capturar" a un niño que está en el salón solo se cumple no grabando.
2. **Borrar a un alumno elimina completo el audio de cada clase donde estuvo**, con todo lo que se leyó de ese audio. Las evaluaciones de sus compañeros que dependían de esos turnos quedan invalidadas y hay que volver a correrlas.

3. **Retirar un consentimiento detiene capturas y atribuciones nuevas; no borra lo ya capturado.** Para eso está la solicitud de cancelación. El retiro se fecha en el momento en que se registra.

Además, la frase "el audio no se guarda" de las reglas del repo, el README y el guion del pitch deja de ser cierta y hay que cambiarla.

*Mi desacuerdo, que no es parte de la propuesta:* yo guardaría solo el audio de defensa individual y transcribiría y descartaría el de clase. Opus propone un punto medio: retención corta, de unos 30 días. El esquema soporta las tres políticas con la fecha de retención de cada artefacto.

**Custodia y derecho de borrado.** Que el expediente sea del sistema no elimina la cancelación que puede pedir el tutor, pero tampoco la vuelve automática: la ley contempla conservación, bloqueo e improcedencia. Por eso el borrado exige una solicitud con resolución registrada.

## 3. Qué tiene que poder contestar el almacén

Diseñé contra estas preguntas, no contra una lista de entidades:

1. **Motor:** toda la evidencia de un alumno en un tema, en el orden en que ocurrió, con qué tan segura fue cada lectura.
2. **Diseñador de experimentos:** qué hipótesis siguen vivas, qué problemas ya vio el alumno, qué predice cada hipótesis para un problema candidato.
3. **Composer de la maestra, "¿por qué?":** de una hipótesis a las observaciones que la apoyan y la contradicen, y de cada observación al recorte de la hoja o al turno de la transcripción.
4. **Composer, "¿qué cambió?":** la historia de una hipótesis en el tiempo y qué evidencia movió la estimación.
5. **Composer, "¿quién más?":** qué alumnos del grupo comparten una hipótesis.
6. **Vistas que Jorge ya construyó:** aciertos por hoja, tipos de error, línea de tiempo, calidad de voz, cuadrantes y las métricas de progreso "mi marca", "errores que se van" y "voz con calidad".
7. **Gimnasio:** desempeño sin SI, con SI, detección de errores sembrados y metacognición (causa escrita por el alumno, confianza antes de corregir).
8. **Auditoría:** qué lector produjo cada lectura, y cómo cambia la lectura de la misma hoja entre dos versiones del lector.
9. **Autoevaluación del sistema:** cuántas veces la respuesta del alumno fue la que el motor predijo.
10. **Borrado y consentimiento:** quitar a una persona; no capturar a quien no tiene consentimiento.

## 4. Casos difíciles

Estos son los casos que rompen un esquema ingenuo. Cada propuesta se evalúa contra ellos en la sección 7.

| # | Caso | Por qué es difícil |
|---|---|---|
| 1 | El lector lee mal la letra: confunde 3/8 con 3/3 | Si solo existe el puntaje, el error queda dentro del expediente para siempre y nadie lo ve. |
| 2 | El lector o el motor cambian en la semana 4 | La serie de 8 semanas deja de ser comparable. |
| 3 | Hoja sin nombre legible que la maestra asigna después | La evidencia existe antes que su dueño. |
| 4 | Turno de voz sin atribuir, o respuesta en coro | Evidencia del grupo que no es de ninguna persona. |
| 5 | La evidencia de una misión llega una semana tarde | Cuándo ocurrió y cuándo lo supimos son fechas distintas. |
| 6 | El error del alumno cambia de una semana a otra | Un diagnóstico guardado como etiqueta fija es falso a la semana. |
| 7 | Aparece un error que no está en el catálogo | Hay que agregarlo y volver a estimar sobre evidencia vieja. |
| 8 | Dos errores de concepto a la vez | Las hipótesis no son excluyentes. |
| 9 | La maestra rechaza una hipótesis que el motor tiene en 0.9 | Hay dos autoridades y el expediente debe mostrar a las dos. |
| 10 | Un tutor retira el consentimiento | Borrado dentro de un registro que solo crece; audio compartido. |
| 11 | Un ensayo de historia o una defensa oral | No hay simulador ejecutable; la valoración es por rúbrica. |
| 12 | Alumnos sembrados del banco de pruebas | Nunca deben mezclarse con alumnos reales. |
| 13 | La hoja es de la maestra, no generada por el sistema | El problema se conoce al leer la hoja, no antes. |
| 14 | El motor predijo una respuesta y el alumno dio otra | Solo se puede medir si la predicción se guardó antes. |

## 5. Arte previo

La verificación de fuentes la hizo GPT Sol como revisor independiente: abrió cada fuente primaria y marcó qué confirmaba, qué matizaba y qué no pudo abrir. Tres de mis afirmaciones de memoria salieron matizadas y las corregí aquí. Las referencias están en la sección 11.

| Tradición | Qué aporta | Qué le falta o qué matiz tiene | Estado |
|---|---|---|---|
| Diseño centrado en evidencia (Mislevy, Almond y Lukas, 2003) [1] | Tres modelos centrales: alumno, evidencia y tarea. El modelo de evidencia tiene dos partes separadas: evaluar el producto de trabajo y actualizar estadísticamente lo que se cree del alumno. Las variables observables son productos de trabajo ya valorados. Es el esqueleto de la propuesta B: artefacto, observación, valoración y estimación. | Es un marco para diseñar evaluaciones, no un esquema de almacenamiento. Aporta además una advertencia que cambió el diseño: el mismo producto no sostiene la misma inferencia si se hizo solo o con ayuda. Las condiciones de la tarea son parte de la evidencia. | Confirmado |
| Rastreo de conocimiento bayesiano (Corbett y Anderson, 1995) [2] | Una probabilidad de haber aprendido cada regla, con parámetros de descuido y de adivinanza. Es la base de la propuesta A. | No dice qué idea equivocada tiene el alumno. | Núcleo confirmado; el detalle de los parámetros solo se vio en resultados de búsqueda |
| Procedimientos con error ejecutables (Brown y Burton, 1978; Brown y VanLehn, 1980) [3][4] | Los errores de aritmética se modelan como procedimientos que se ejecutan, y con ellos se generan pruebas de diagnóstico. Es el antecedente directo de nuestros alumnos simulados. | Yo afirmé que los errores de un alumno son inestables. Es más débil que eso: en 1980 se describía como evidencia anecdótica, y el mismo artículo documenta alumnos con el mismo error meses después. Una fuente secundaria reporta 12 de 32 alumnos que cambiaron de error en dos días. Conclusión prudente: un diagnóstico se fecha y no se trata como rasgo permanente, pero tampoco se asume que cambia. | Matizado |
| Diagnóstico cognitivo y matriz Q [5] | Una matriz que relaciona cada problema con los atributos que exige, y modelos que usan las respuestas incorrectas para inferir el perfil del alumno. Que un fallo aislado sea ambiguo es justo la razón para modelar muchas observaciones con probabilidad. | En la ronda 1 lo aparté demasiado rápido. La relación entre problema y atributos es lo que permite distinguir "error superado" de "no se volvió a examinar": un error solo deja de verse si hubo problemas donde se habría notado. En el esquema eso es la evidencia que contradice una estimación. | Matizado; corregido tras la ronda 1 |
| Diagnóstico cognitivo de errores de concepto y pruebas adaptativas de diagnóstico | Opus citó de memoria modelos que representan errores de concepto como clases latentes (Bradshaw y Templin, 2014) y pruebas adaptativas que eligen el ítem que más discrimina entre clases (Xu, Chang y Douglas, 2003; Cheng, 2009). Serían el antecedente directo del diseñador de experimentos. | Nadie abrió estas fuentes. No sostienen ninguna decisión de este documento hasta verificarse. | Por verificar |
| DataShop de Carnegie Mellon [6] | Guarda transacciones del tutor y las agrega por paso y por problema. Permite adjuntar varios modelos de componentes de conocimiento al mismo registro y compararlos por ajuste. Es el precedente de "evidencia fija, interpretación reemplazable". | Lo documentado son niveles de análisis, no su esquema interno. Advierte dos trampas: registros duplicados entre muestras y marcas de tiempo iguales que no dan el orden real. | Confirmado |
| xAPI y Caliper [7][8] | Estándares para intercambiar actividad educativa: actor, verbo, objeto. | Decir "solo eventos" es demasiado restrictivo: xAPI tiene autoridad, referencias entre declaraciones y extensiones, y distingue cuándo pasó algo de cuándo se guardó. Pero ninguno define en su núcleo una hipótesis diagnóstica con alternativas, confianza y evidencia a favor y en contra. | Matizado |
| Expediente clínico: FHIR y openEHR [9][10] | FHIR separa observación de condición. La condición tiene seis estados de verificación: sin confirmar, provisional, diferencial, confirmada, refutada y registrada por error. openEHR separa un modelo de referencia estable de arquetipos por dominio. | openEHR desacopla el contenido clínico del software, pero no garantiza que una implementación nunca migre. Es de otro dominio: se toma el patrón, no el estándar. | Confirmado, con ese matiz |
| Procedencia y tiempo: PROV del W3C y modelado bitemporal [11][12] | Entidad, actividad y agente; "derivado de" y "generado por". Tiempo en que el hecho era válido contra tiempo en que constaba en la base. | La procedencia describe quién produjo qué; no certifica que sea verdad. | Confirmado |
| Sistemas adaptativos reales [13][14][15] | ASSISTments publica su bitácora y advierte que un problema con varias habilidades genera filas duplicadas que distorsionan el historial. ALEKS representa la competencia como un conjunto estructurado con dependencias, no como probabilidades sueltas. Los modelos de alumno abiertos representan por separado lo que cree el sistema y lo que cree el alumno, y negocian el desacuerdo. | Ninguno publica su esquema de producción. | Confirmado |
| Catálogos de errores y selección adaptativa [16][17][18] | El concurso MAP de 2025 codifica errores de fracciones por ítem. Eedi publica un grafo de errores conceptuales. El paquete mirtCAT guarda, por cada selección, los candidatos válidos, el criterio y la puntuación de cada candidato. | Son etiquetas de un banco de pruebas o estructuras de ejecución, no una ontología ni un estándar. | Confirmado; el archivo del grafo de Eedi no se abrió |

**Lo que la verificación de fuentes cambió en el diseño (antes de la ronda 1).**

1. **Las condiciones de la tarea son evidencia.** La aplicación ahora registra dónde se hizo y si fue individual, colaborativa o con ayuda de un adulto. Una misión hecha en casa con ayuda no pesa igual que una hoja hecha sola en el salón.
2. **"El crudo es la verdad y todo lo demás es reemplazable" era demasiado fuerte.** Hay tres clases de hecho primario, no una: el material capturado, el testimonio humano (lo que la maestra sabe y no está en ninguna hoja) y los actos del propio sistema (qué creía y qué decidió en ese momento). Releer una foto con un modelo nuevo produce una interpretación nueva; no reconstruye lo que el sistema sabía cuando eligió la actividad. Por eso lo reemplazado nunca se borra y toda decisión queda anclada a un corte de evidencia.
3. **La retención no puede ser indefinida.** La ley exige necesidad y plazos de conservación. La fecha de retención de cada artefacto pasa a ser obligatoria.
4. **Un problema puede tocar varios constructos sin duplicar filas.** La relación entre estimaciones y observaciones es de muchos a muchos precisamente para no caer en la trampa que ASSISTments documenta.
5. **El catálogo de constructos va a necesitar relaciones** (prerrequisito, excluyente) como en ALEKS y en el grafo de Eedi. Queda reservado, sin construir en el piloto.

**Correcciones a la lectura legal del equipo.** La revisión encontró dos errores en la investigación 03 de Jorge: vaciar el almacenamiento del navegador no resuelve por completo los derechos de acceso, rectificación, cancelación y oposición; y no toda salida internacional de datos exige consentimiento, porque la ley exceptúa las remisiones entre responsable y encargado. La cancelación sí aplica al expediente de un menor por medio de su representante, pero admite impedimentos legales y plazos de conservación. Nada de esto es asesoría legal.


**Lo que la ronda 1 corrigió en mis fundamentos.**

1. **Descarté el flujo de eventos por una razón equivocada.** Dije que no servía porque el lector no es determinista. Ese patrón sí lo maneja: guarda la respuesta externa como un evento más y la reproduce. La razón correcta para no usarlo es de tamaño: con miles de filas y tres personas, tablas con llaves foráneas dan más garantías con menos piezas.
2. **xAPI ya distingue cuándo pasó algo de cuándo se guardó, y anula declaraciones con otra que las referencia.** Es el mismo principio que ahora usa la lectura oficial.
3. **FHIR guarda el estado clínico con historia**, no lo sobreescribe. La versión 1 copió el estado y olvidó la historia.

## 6. Las tres propuestas

### Propuesta A. Estado del alumno

**Idea.** La verdad es el estado actual: por cada alumno y cada constructo, una probabilidad.

**La versión justa de A**, que la ronda 1 me reclamó no haber presentado: estado actual, más el crudo conservado, más fotos fechadas del estado, más decisiones con predicción. Unas siete tablas.

**A favor.** Pocas tablas, lecturas inmediatas, es lo que hacen los sistemas adaptativos clásicos.

**En contra, incluso en su versión justa.** Funde la lectura de la hoja con el juicio sobre ella. El riesgo principal del piloto es que el lector lea mal la letra de un niño, y con A ese error queda dentro del estado sin dejar rastro de qué se leyó. Tampoco puede decir qué evidencia sostiene una estimación.

### Propuesta B. Registro en dos niveles con evaluaciones completas (recomendada)

**Idea.** Crudo que no se edita; lecturas con autor, una oficial por artefacto; correcciones de la maestra aparte; evaluaciones que guardan sus entradas y sus salidas; decisiones con predicción congelada. Núcleo relacional fijo y contenido por materia en un sobre tipado. Detalle en la sección 8.

**A favor.** La base hace cumplir sus propias reglas. Cada afirmación en pantalla cita su evidencia. La maestra y el motor conviven sin que uno borre al otro. El sistema se puede refutar. Se reconstruye qué se sabía en cualquier fecha.

**En contra.** Son 30 tablas. La aplicación tiene que conectarse con un rol restringido y usar las funciones de la base (`promover_lectura`, `publicar_evaluacion`, `purgar_artefacto`, `borrar_persona`) para todo lo que no sea insertar. Releer cuesta llamadas al modelo. Las páginas de Jorge necesitan cambios (sección 9).

**De dónde sale el diseño.** Sol propuso una cuarta opción: evidencia versionada y evaluaciones completas por ejecución, con el estado actual como proyección. Opus propuso otra: la lectura como documento, con correcciones en tabla aparte y reemplazo solo a nivel lectura. El diseño actual es B con las dos ideas adentro.

### Propuesta C. Grafo de afirmaciones

**Idea.** Una sola forma para todo: alguien afirma algo sobre algo, con confianza, fechas y de qué se deriva.

**A favor.** Es la más general, y la procedencia es uniforme. Atribución, corrección y derivación son, en el fondo, relaciones entre afirmaciones.

**En contra.** Un grafo puede tener tipos y restricciones, así que "sin integridad" no es inevitable, como reclamó Sol. Pero todo ese trabajo se traslada a validadores y a consultas de recorrido que el equipo tendría que escribir. Para tres personas y ocho semanas no compensa.

### Variante descartada: flujo único de eventos

Es viable y resuelve el no determinismo guardando las respuestas del modelo como eventos. Se descarta por tamaño, no por incapacidad (sección 5).

## 7. Comparación contra los casos difíciles

La columna de B dice qué prueba lo respalda. La prueba corre todo el ciclo con el rol de la aplicación.

| # | Caso | A (versión justa) | B | Prueba en `prueba.sql` |
|---|---|---|---|---|
| 1 | Error de lectura | No se ve | Corrección de la maestra anclada al ejercicio | "la corrección de la maestra se aplica" |
| 2 | Cambia el lector | Estado no comparable | Relectura candidata, promoción explícita; la corrección sobrevive, y no se promueve una relectura que no cubra un ejercicio corregido | "sobrevive a la relectura que volvió a leer mal" y "no cubre un ejercicio que la maestra corrigió" |
| 3 | Hoja sin dueño | Se pierde | Observaciones vigentes sin persona; la entrega asigna; gana la maestra, luego el código impreso, luego el lector | "la maestra reasigna a Camila y gana" |
| 4 | Voz sin atribuir | No cabe | Turno con rol de hablante; la maestra atribuye o anula | "la maestra atribuye el turno a Camila" |
| 5 | Evidencia tardía | Estado fuera de orden | Fechas de registro puestas por la base; el manifiesto fija qué vio cada evaluación | "en el corte anterior la hoja era de Mateo" y "la fecha de registro la pone la base" |
| 6 | Error inestable | Fotos del estado | Una estimación por evaluación; la serie es la historia | Representado; sin prueba propia |
| 7 | Error fuera de catálogo | Fila nueva sin historia | Constructo nuevo o revisión nueva; reanálisis | Representado; el reanálisis está probado |
| 8 | Dos errores a la vez | Sí | Probabilidades marginales, no suman uno | Representado |
| 9 | Maestra contra motor | Gana el último | Juicio y estimación conviven | "el juicio de la maestra no borra la estimación" |
| 10 | Borrado y consentimiento | Fácil | Captura y atribución exigen consentimiento; borrado por función; de terceros solo se pierde, a propósito, el audio de clase compartido y las evaluaciones que dependían de él, que quedan invalidadas | Bloques "consentimiento", "audio de clase" y "borrado de una persona" |
| 11 | Humanidades | Parcial | Mismo núcleo; valoración con rúbrica versionada | Representado; sin materia de ejemplo |
| 12 | Alumnos sembrados | Bandera | Otra base de datos | No aplica: no hay cómo cruzarlos |
| 13 | Hoja de la maestra | Sí | Problema con origen "leído"; los ejercicios no se renumeran ni se editan; la hoja puede crecer | "una hoja de la maestra sí puede crecer" |
| 14 | Predicción contra respuesta | Posible | Predicción cerrada, completa y aceptada antes de aplicar | Bloque "predicción antes que respuesta" |

**Lo que B no resuelve y queda dicho:**

- **Correcciones en audio tras una nueva transcripción.** En hojas la corrección se ancla al ejercicio. En audio se ancla a un turno de una lectura concreta, porque otra transcripción corta los turnos distinto. Si se promueve una nueva, esas correcciones dejan de aplicarse y la aplicación debe pedirle a la maestra que las revise.
- **Lo que la maestra no puede deshacer directamente, y su salida.** Un rechazo hecho por error: se diseña otra decisión. Una lectura promovida por error: se vuelve a cargar la anterior en una ejecución nueva y se promueve. Un ejercicio que el lector no vio: la corrección de la maestra no aparece hasta que una relectura lo traiga.
- **Un solo rol técnico.** La aplicación puede crear una solicitud de cancelación, resolverla ella misma y borrar. Separar quién pide de quién resuelve requiere permisos por usuario, que están reservados.
- **La constancia de un borrado conserva el identificador interno de la persona borrada** (sin nombre ni contenido), fuera de una llave foránea, a propósito. Las llaves de los objetos en la cola de eliminación deben ser opacas: no deben llevar nombres.
- **La llamada de análisis del prototipo hace dos cosas a la vez**, evaluar y proponer misiones. Aquí son dos ejecuciones de tipos distintos, así que su resultado se guarda en dos partes.
- **Capturar no es atribuir.** La foto de una hoja existe antes de saber de quién es. La base impide atribuirla a quien no tiene consentimiento, pero la foto ya se tomó: hay que purgarla con `purgar_artefacto`. Que eso ocurra es flujo de la aplicación.
- **La retención no se aplica sola.** `purgar_artefacto` existe y verifica la fecha, pero alguien tiene que llamarla.
- **Nombres dentro de texto libre.** Los identificadores de persona solo viven en columnas con llave foránea, con una excepción deliberada (la constancia de una solicitud de derechos, que sobrevive al borrado), pero un **nombre** puede quedar en la salida cruda del lector (el nombre que leyó en una hoja que luego se reasignó), en la razón de una decisión o en una formulación que mencione a un compañero. La base no puede verificarlo. Regla para la aplicación: la formulación de una persona no nombra a otras, y los parámetros de una ejecución no llevan datos personales.
- **El resultado de comparar predicción con respuesta** es una valoración de la evaluación siguiente. Decidir que dos respuestas "son la misma" es trabajo del evaluador.
- **Que la causa del error la escribió el alumno antes de ver la corrección.** Se puede guardar; que haya ocurrido en ese orden es flujo del salón.
- **Relaciones entre constructos**, **bitácora de accesos** y **permisos por usuario**: reservados. Para el piloto hay un solo rol técnico.

## 8. La propuesta B en detalle

La definición completa está en `esquema.sql`. Aquí va lo que hay que entender para juzgarla.

### 8.1 Las capas

```
ORGANIZACIÓN   escuela → grupo ← inscripción → persona ← consentimiento      docente
CATÁLOGO       arquetipo        constructo (por revisión, inmutable)
TAREA          problema → instrumento → instrumento_item        aplicación a una persona
CRUDO          artefacto
LECTURA        ejecución → lectura (una oficial) → observación
TESTIMONIO     entrega (de quién es)   corrección (qué dice en realidad)   juicio_docente
EVALUACIÓN     ejecución → evaluación por persona → manifiesto → valoración, estimación → evidencia
ACCIÓN         ejecución → decisión → predicción → aplicación → nuevas observaciones
DERECHOS       solicitud_derechos    borrado_objeto
```

### 8.2 Evidencia vigente: una sola definición

`evidencia_al(t)` devuelve la evidencia vigente en el momento `t`. La vista `evidencia_vigente` es la misma función evaluada en el instante actual.

1. De cada artefacto se toma su **lectura oficial** en `t`. Hay a lo más una, y sus periodos no se traslapan, porque solo `promover_lectura` los escribe.
2. Una relectura nace **candidata**. Se promueve solo si su ejecución terminó bien, si nunca fue oficial y si cubre los ejercicios cuya corrección vigente es de contenido. Un ejercicio anulado por la maestra no tiene que aparecer.
3. Solo cuentan las observaciones **ya registradas** en `t`. La fecha de registro la pone la base.
4. Encima se aplica la **última corrección de la maestra que no haya sido retirada**: decir qué hay en realidad y en qué estado (leída, ilegible u omitida), cambiar el hablante o anular. Retirar una corrección es otro acto registrado: vuelve a valer la corrección anterior que no esté retirada y, si no hay ninguna, lo que dice el lector. Si se retira una anulación después de haber promovido una lectura que ya no trae ese ejercicio, no reaparece evidencia hasta que una relectura lo vuelva a traer.
5. La **persona** sale de la entrega vigente del artefacto (gana la de la maestra, luego el código impreso, luego el lector) o del hablante del turno si es audio de clase.

Corregir de quién es una hoja y corregir qué dice son actos separados.

### 8.3 Ejecuciones y evaluaciones

**Una ejecución es una corrida** de lectura, de evaluación o de diseño. Nace en curso, recibe sus resultados y se cierra una vez, como terminada o fallida. Cerrada, no admite ningún resultado más. Registra por separado el modelo, la versión del prompt y el commit del código, y nada de eso cambia.

**Una evaluación es lo que una corrida concluyó sobre una persona en un dominio.** Una misma corrida puede evaluar a todo el grupo, como hace hoy la llamada de análisis del prototipo.

- **Manifiesto.** Lista qué observaciones entraron, con qué corrección de contenido aplicada y con qué entrega o corrección de hablante se resolvió de quién eran, y qué juicios de la maestra. La base rechaza una entrada que no sea de la persona evaluada **según la atribución que el propio manifiesto cita**, o una corrección que no sea de esa observación. No exige que esa atribución siga siendo la vigente: un reanálisis puede citar a propósito el estado de un corte anterior. Una evaluación puede dejar fuera evidencia a propósito; lo que no puede es citar lo que no le corresponde.
- **Salidas.** Valoraciones, estimaciones por constructo, la evidencia de cada estimación y la formulación en prosa. Solo pueden referirse a observaciones de su manifiesto.
- **Publicación.** A lo más una publicada por persona y dominio. Solo se publica una evaluación cerrada y no invalidada.

**El "¿por qué?".** La evidencia de una estimación es acumulada: todas las observaciones del manifiesto que fueron oportunidad de ver ese error, cada una marcada como que apoya o contradice. Una que contradice es un problema donde el error se habría notado y no apareció; es lo que distingue "superado" de "no se volvió a examinar". Con el motor exacto, el peso es el logaritmo natural de la razón de verosimilitud y el logit de la estimación es el logit de la creencia previa más la suma de los pesos. La prueba lo verifica **en el ejemplo**; no es una garantía para cualquier motor, y por eso el peso admite nulo.

**La hipótesis no es una tabla.** Su identidad es el par persona y constructo. Su historia es la serie de estimaciones. Su estado de verificación es el último juicio de la maestra.

### 8.4 Decisiones y predicciones

Una decisión de siguiente problema apunta al instrumento que propone y a las evaluaciones en que se apoyó. Por cada problema guarda, por hipótesis, qué respondería el alumno y cuánto se creía en esa hipótesis.

La hoja que responde a una decisión tiene que haberse registrado después de que la maestra la aceptó; una hoja anterior no puede presentarse como su respuesta.

Para aplicarla, la base exige cuatro cosas: que la corrida de diseño esté cerrada (así ya no admite predicciones), que cada problema tenga al menos dos predicciones y una sea la de "ya lo entiende", que la maestra la haya aceptado, y que la aplicación sea de la misma persona y el mismo instrumento. Después de aplicada, el instrumento no recibe ejercicios nuevos, y ni la aplicación ni la predicción ni el problema se pueden editar.

### 8.5 Reglas que la base hace cumplir

| Regla | Mecanismo |
|---|---|
| La aplicación no borra, no trunca, no crea tablas temporales y solo actualiza las columnas que cierran algo | Permisos del rol `sinapsis_app` |
| Las funciones y los disparadores no se dejan engañar por objetos con el mismo nombre | Ruta de búsqueda fija en todas las funciones |
| Agregar un ejercicio y aplicar un instrumento no se cruzan; purgar un artefacto y citarlo en un manifiesto tampoco | Candados compartidos, probados con dos conexiones |
| El orden entre correcciones y entre entregas lo pone la base | Secuencia asignada por disparador |
| Nada se borra fuera de las funciones de purga y borrado; nada se trunca | Disparadores en todas las tablas |
| Catálogo, problemas, instrumentos, aplicaciones, artefactos, observaciones, entregas, correcciones, juicios, manifiestos, valoraciones, estimaciones y predicciones no se actualizan | Disparador en cada una |
| Lo que se fija después se escribe una sola vez | Disparador `una_sola_escritura` |
| Nada nace ya resuelto, y las fechas de registro las pone la base | Disparador `al_nacer` |
| Una ejecución cerrada no admite resultados; cada resultado cuelga de una ejecución del tipo correcto | Disparadores con bloqueo, para que no haya carrera entre insertar y cerrar |
| La lectura oficial y la publicación solo cambian dentro de su función | Disparador y permisos |
| A lo más una lectura oficial por artefacto y una evaluación publicada por persona y dominio | Índices únicos parciales |
| Correspondencias entre filas (ejercicio e instrumento, valoración y manifiesto, juicio y evaluación, aplicación y decisión) | Llaves foráneas compuestas |
| El manifiesto solo cita lo que corresponde a la persona evaluada | Disparador |
| Predicción cerrada, completa y aceptada antes de aplicar | Disparadores |
| Sin consentimiento vigente al capturar y al atribuir no se graba la clase, no se atribuye una hoja ni un turno | Disparadores |
| Una purga solo procede si su motivo es cierto; la cola de eliminación solo la llenan las funciones | Función y permisos |
| Tipos de contenido desconocidos se rechazan | Llave foránea al registro de arquetipos |

Para comprobar que la prueba detecta regresiones, en la versión 3 se quitaron cuatro protecciones de una en una y la prueba falló las cuatro veces.

### 8.6 El segundo nivel: arquetipos por materia

El núcleo no sabe qué es una fracción. Sabe que hay una observación de tipo `respuesta_escrita` versión 1. El esquema Zod de ese tipo vive en el código, como el contrato actual del repo; la base solo registra que existe y rechaza lo que no.

Una materia nueva se agrega con arquetipos de problema y de observación, constructos en el catálogo y evaluadores. El simulador ejecutable de un error es un campo opcional del constructo. Para el piloto solo se construyen los de fracciones; el núcleo general se queda sin evaluadores de otras materias.

### 8.7 Un ejemplo completo

Hoja de Mateo del 27 de noviembre (datos ficticios del repo).

1. La maestra fotografía la hoja: un **artefacto**.
2. Se abre una **ejecución** de lectura. Produce una **lectura** candidata con la salida completa del modelo y una **observación** por ejercicio. Se cierra y se promueve a oficial.
3. La lectura propone que la hoja es de Mateo: una **entrega**.
4. La maestra ve que en el ejercicio 7 el lector leyó mal y lo corrige: una **corrección** anclada al ejercicio.
5. Se abre una ejecución de evaluación para el grupo. Para Mateo crea una **evaluación** cuyo manifiesto lista los ejercicios de la hoja y su turno oral de ese día ("Un cuarto es más grande porque cuatro es más que dos").
6. Para "denominador mayor es fracción mayor" la creencia previa era 0.10. La evidencia: ejercicio 4 con peso +1.9, otro ejercicio de comparación con +1.7, el turno oral con +1.2 y un ejercicio donde el error se habría notado y no apareció, con −0.8. La suma lleva la estimación a 0.86.
7. La ejecución se cierra, la evaluación se **publica** y la maestra la ve.
8. Una ejecución de diseño crea una **decisión**: "ordena de menor a mayor 1/3, 1/5 y 1/2", con sus **predicciones**: bajo "denominador mayor" escribirá 1/2, 1/3, 1/5; bajo "compara numeradores" dirá que son iguales; si ya lo entiende, 1/5, 1/3, 1/2. Se cierra.
9. La maestra **acepta**. Se registra la **aplicación** a Mateo y se imprime la hoja con su código.
10. Vuelve la hoja. La evaluación siguiente compara la respuesta con las predicciones.
11. La maestra dice "sí, lo platiqué con él y es eso": un **juicio**, que entra al manifiesto de la evaluación siguiente.

### 8.8 Purga y borrado

`purgar_artefacto` elimina una foto o un audio con todo lo que se leyó de él, por retención vencida, falta de consentimiento o falta de dueño, y verifica que el motivo sea cierto. Guarda la llave del objeto en la cola antes de perderla e invalida las evaluaciones que lo usaron.

`borrar_persona` exige una solicitud de cancelación resuelta como procedente. En una sola transacción:

1. Purga los artefactos de la persona: los que son suyos hoy, los audios de clase de un grupo donde estaba inscrita ese día, cualquiera donde aparezca como hablante y las hojas de instrumentos hechos solo para ella.
2. Borra las decisiones de grupo apoyadas en sus evaluaciones, que se regeneran.
3. Borra a la persona; la base arrastra lo suyo. Las decisiones de otros alumnos se conservan y solo pierden el apoyo en la evaluación borrada. También se van los instrumentos, ejercicios y problemas que se generaron solo para ella, porque suelen llevar su nombre y sus intereses.
4. Marca la solicitud como ejecutada. Queda como constancia, sin contenido.

Las ejecuciones se conservan: no llevan datos personales y pueden ser de todo el grupo.

### 8.9 Qué se usa en el piloto y qué queda reservado

Todas las tablas se usan desde el primer día salvo `escuela`, `docente` y `grupo_docente`, que tendrán una sola fila. Quedan reservados, sin construir: relaciones entre constructos, bitácora de accesos, permisos por usuario, agregados para la autoridad educativa, evaluadores de otras materias y un proceso que purgue solo por retención.

## 9. Compatibilidad con lo que Jorge ya construyó

Sus páginas **no** siguen funcionando sin cambios. Esto es lo real:

| Forma actual | Qué se reproduce | Qué cambia o falta |
|---|---|---|
| `RevisionPapel` | La vista `v_revision_papel` da `id`, `fecha`, `alumnoId`, `tema`, `aciertos`, `total` y `errores`, y está probada, incluida una hoja sin dueño (`alumnoId` nulo en lugar del texto "desconocido"). | Aparece una fila por hoja que tenga al menos una respuesta vigente. Hay tres columnas nuevas: omitidos, ilegibles y **pendientes**. Un ejercicio está pendiente si su valoración no se hizo sobre la versión de la respuesta que hoy está vigente; pasa tras una corrección de la maestra y tras promover una relectura, hasta que se vuelve a evaluar. El panel debe tratar "pendiente" como "sin dato", no como error. La lista de errores usa el mismo criterio: un error apoyado en una respuesta que ya cambió deja de listarse hasta la siguiente evaluación. Cada error trae la categoría corta que el panel ya usa y además el código del constructo. |
| `SesionClase` | Los turnos son observaciones ordenadas, con rol de hablante. La calidad de cada turno es una valoración. | Temas, resumen y dudas del grupo necesitan tres arquetipos de observación de grupo que hay que definir. La transcripción se arma concatenando turnos. La regla para agregar calidad por alumno y sesión hay que escribirla. No hay vista escrita. |
| `Analisis.reportes` | El diagnóstico es la formulación de la evaluación publicada; la misión es una decisión con su instrumento. Una sola corrida puede producir los reportes de todo el grupo, como la llamada actual. | No hay vista escrita. |
| `Analisis.planeacion` | Es una decisión de grupo de clase "planeación". | No hay vista escrita. |
| Cuadrantes de voz y papel | Se calculan con los aciertos de la vista y los turnos atribuidos. | No hay vista escrita, y hay que decidir qué hace un cuadrante con ejercicios pendientes. |
| Métrica "errores que se van" | — | **Mide otra cosa.** Hoy compara qué tipos de error aparecen en las últimas hojas. Con estimaciones se podría decir "se le dio oportunidad de cometerlo y ya no lo comete". Cambiarla es decisión de producto de Jorge. |
| `lib/almacen.ts` | — | Hoy es síncrono y lee del navegador. Leer de Postgres obliga a carga asíncrona o a una copia local. Las firmas no se conservan. |

Solo una de estas proyecciones está escrita y probada. Las demás son trabajo por hacer, no trabajo hecho.

## 10. Decisiones que siguen siendo tuyas

| # | Decisión | Opciones | Recomiendo | Council |
|---|---|---|---|---|
| 1 | Propuesta de fondo | A · B · C | **B** | Ambos: el diseño de fondo es el correcto |
| 2 | Contenido por materia | Sobre tipado con registro · tablas por materia | **Sobre tipado con registro en la base** | De acuerdo ambos |
| 3 | Lectura oficial | Promoción explícita · la más reciente terminada | **Promoción explícita** | De acuerdo ambos en la ronda 2 |
| 4 | Audio de clase | Conservar · retención corta · transcribir y descartar | Implementado: **conservar**, por tu instrucción. Yo descartaría. | Opus: retención de unos 30 días. Sol: conservar conforme a la restricción |
| 5 | Acierto | Valoración de una evaluación · columna en la observación | **Valoración** | De acuerdo ambos |
| 6 | Modelar al docente | Sí · no | **No** | De acuerdo ambos |
| 7 | Alumnos sembrados | Otra base de datos · bandera | **Otra base** | Ambos pidieron otra base |
| 8 | Peso de la evidencia | Conservarlo con unidad definida · diferirlo | **Conservarlo**, con nulo permitido | De acuerdo ambos en la ronda 2 |
| 9 | Qué significa "error superado" | Regla sobre la serie de estimaciones | Sin recomendación: es decisión de producto con Jorge | Sol: no introducir estados sin criterio observable |
| 10 | Qué muestra el panel entre una relectura o corrección y la siguiente evaluación | Ejercicios pendientes · números de la última evaluación publicada | **Pendientes**, y que la aplicación evalúe de nuevo al promover o corregir | Sol: pendientes. Opus: números del manifiesto publicado |
| 11 | Aceptación de la maestra antes de aplicar una decisión | Obligatoria en la base · solo en la aplicación | **Obligatoria en la base**: es la regla "la maestra revisa y firma" del repo | Opus lo pidió condicionado a que producto lo confirme |

| 12 | Deshacer una corrección de la maestra | Retirarla con otro acto registrado, y poder corregir a "ilegible" u "omitida" · solo corregir encima | **Retirar y corregir el estado.** Es un caso ordinario del salón | Astra lo pidió; Opus pidió al menos documentar las salidas |
| 13 | Programa oficial (contenido y PDA de la Nueva Escuela Mexicana), a raíz del PR 2 de Jorge | Texto dentro de la planeación del grupo · catálogo del currículo ligado a problemas y constructos | **Texto en la planeación** durante el piloto; el catálogo queda reservado | No se revisó en el council |

El proveedor de Postgres no es parte de esta decisión. Antes de elegirlo hay que comparar región, retención y operación; fotos y voz de menores guardadas fuera de México son una transferencia que necesita contrato.

## 11. Qué haría falsa esta recomendación

- Si la aplicación se conecta como dueña de la base y no con el rol `sinapsis_app`, desaparece la capa de permisos y los disparadores dejan de ser una garantía.
- Si el sobre de contenido se llena de variantes con campos opcionales para todo, la generalidad se vuelve desorden.
- Si nunca se relee evidencia ni se reanaliza durante el piloto, parte de la maquinaria no se usó y habría que revisar si valió.
- Si el lector resulta tan poco fiable que la maestra corrige la mayoría de las lecturas, el problema es de percepción y ningún esquema lo salva.
- Releer con el mismo lector hace comparable la **lectura**, no las tareas: dos hojas de distinta dificultad siguen sin ser comparables.

## 12. Fuentes

Verificadas por GPT Sol el 2026-11-28. "Abierta" significa que se leyó la fuente; lo demás se indica.

1. Mislevy, Almond y Lukas, *A Brief Introduction to Evidence-Centered Design*, 2003. https://doi.org/10.1002/j.2333-8504.2003.tb01908.x · Resumen del marco en SRI/PADI, 2005 (abierta): https://www.padi.sri.com/downloads/aera/2005/symposium1/papers/HaynieFloatPencil.pdf · Sobre el mismo producto con distinta atribución: https://files.eric.ed.gov/fulltext/ED483027.pdf
2. Corbett y Anderson, *Knowledge tracing*, 1995 (resumen abierto): https://link.springer.com/article/10.1007/BF01099821
3. Brown y Burton, *Diagnostic models for procedural bugs in basic mathematical skills*, 1978 (abierta): https://onlinelibrary.wiley.com/doi/10.1207/s15516709cog0202_4
4. Brown y VanLehn, *Repair Theory*, 1980, §3.7 (abierta): https://onlinelibrary.wiley.com/doi/pdfdirect/10.1207/s15516709cog0404_3 · Dallaway, 1994, p. 72, fuente secundaria (abierta): https://www.sussex.ac.uk/informatics/cogslib/reports/csrp/csrp306.pdf
5. Artículo metodológico sobre DINA y la matriz Q con ejemplo de fracciones (abierta): https://pmc.ncbi.nlm.nih.gov/articles/PMC5978611/
6. DataShop, glosario y formatos de exportación (abiertas): https://yellowstone.andrew.cmu.edu/help?datasetId=5&page=terms · https://datashop.dev.datashop.org/help?page=export · https://datashop.dev.datashop.org/help?page=modelValues
7. Especificación de xAPI (abierta): https://github.com/adlnet/xAPI-Spec/blob/master/xAPI-Data.md?plain=1
8. Caliper 1.2 (abierta): https://www.imsglobal.org/spec/caliper/v1p2/
9. FHIR R5: estados de verificación de la condición, Observation y Provenance (abiertas): https://www.hl7.org/fhir/valueset-condition-ver-status.html · https://www.hl7.org/fhir/observation.html · https://www.hl7.org/fhir/provenance.html
10. openEHR, especificación de arquetipos (abierta): https://specifications.openehr.org/releases/AM/latest/Overview.html
11. W3C PROV-DM (abierta): https://www.w3.org/TR/prov-dm/
12. Fowler, *Bitemporal History*, *Event Sourcing* y *Retroactive Event* (abiertas): https://martinfowler.com/articles/bitemporal-history.html · https://martinfowler.com/eaaDev/EventSourcing.html · https://martinfowler.com/eaaDev/RetroactiveEvent.html
13. ASSISTments, cómo interpretar sus datos (abierta): https://sites.google.com/site/assistmentsdata/an-explanation-on-how-to-interpret-our-data-sets
14. ALEKS, investigación de base (abierta): https://www.aleks.com/about_aleks/research_behind
15. Bull, *Negotiated learner modelling*, 2016 (abierta): https://pure-oai.bham.ac.uk/ws/portalfiles/portal/56790376/Bull_Negotiated_learner_modelling_to_maintain_today_s_learner_models_Research_and_Practice_in_Technology.pdf
16. MAP 2025, artículo del banco de explicaciones con códigos de error (abierta): https://aclanthology.org/2025.aimecon-wip.3.pdf
17. Eedi, catálogo de datos y concursos (descripción abierta; el archivo del grafo no): https://www.eedi.com/data-and-competitions · Eedi en NeurIPS 2020: https://proceedings.mlr.press/v133/wang21a/wang21a.pdf
18. mirtCAT, manual del paquete (abierta): https://cran.r-project.org/web/packages/mirtCAT/refman/mirtCAT.html
19. Ley General de Protección de Datos Personales en Posesión de Sujetos Obligados, arts. 17 a 19, 37, 40, 43, 49 y 65 (abierta): https://www.diputados.gob.mx/LeyesBiblio/pdf/LGPDPPSO.pdf
20. Microsoft y AWS sobre el patrón de registro de eventos y sus fallos (abiertas): https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing · https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/event-sourcing-pattern.html
