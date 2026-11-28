# Evidencia y estado del arte: voz, papel y misiones fuera de la pantalla

Investigación para Sinapsis (3° de primaria, fracciones, Chihuahua). Fecha de consulta: 2026-11-28.

**Nota de verificación.** Las fuentes marcadas con (V) se abrieron y se leyó su resumen o texto. Las marcadas con (B) se confirmaron por resultados de búsqueda, sin abrir el texto completo: sus cifras deben revisarse antes de citarlas en público.

## Resumen en 5 líneas

1. La retroalimentación automática sobre el habla del maestro mejora prácticas concretas (reconocer ideas del alumno, hablar menos), pero la evidencia viene de tutoría en línea y cursos virtuales, no de aulas de primaria presenciales.
2. La transcripción de voces infantiles en aulas ruidosas es mala (WER de 17% en condiciones limpias a 62% con ruido) y separar a cada niño por voz falla (DER de 34 a 45%); atribuir solo por nombre dicho es la decisión correcta, pero implica subregistro.
3. Los modelos multimodales califican bien aritmética manuscrita simple (98% de exactitud en un estudio) y mal clasifican la causa del error; el tipo de error debe ser una hipótesis que el maestro confirma.
4. Lo mejor respaldado: enseñar al nivel real del niño (TaRL, Mindspark) y retroalimentación específica; lo menos respaldado: tareas en primaria en general y personalización por intereses (efectos pequeños).
5. Los tutores generativos sin guardas dañan el aprendizaje (-17% en el examen sin acceso); con pistas diseñadas por el maestro el daño casi desaparece. Sinapsis no debe dar respuestas y el maestro firma.

---

## 1. Audio de clase para retroalimentar al maestro

**Qué está respaldado.** Demszky et al. probaron M-Powering Teachers, una herramienta de procesamiento de lenguaje que mide el "uptake" (cuánto retoma el maestro la idea del alumno). En un ensayo aleatorio con 1,136 instructores de un curso en línea de programación, mejoró el uptake 13%, con evidencia solo sugerente de mejor satisfacción y finalización de tareas [1]. En otro ensayo con 414 mentores de una plataforma de mentoría 1 a 1 para preparatoria, subió el uptake 10%, bajó el tiempo de habla del mentor 5% y mejoró la experiencia del alumno [2]. En un tercer ensayo (742 tutores de matemáticas de Cuemath, mayormente alumnos de primaria en 1 a 1), un "medidor de habla" subió la proporción de habla del alumno entre 13 y 14% [3] (B).

**Qué no está probado.** Los tres ensayos son en línea y en formato 1 a 1 o de curso virtual. Ninguno es un aula presencial de 30 niños con ruido. Los efectos son sobre conductas del maestro y experiencia del alumno; no medimos en estos estudios un efecto sobre calificaciones en pruebas.

**Marcos de análisis.** El conjunto TalkMoves tiene 567 transcripciones de clases de matemáticas K-12 anotadas a mano con 10 movimientos de habla (6 del maestro, 4 del alumno), con más de 174,000 turnos de maestro [4] (B). Un modelo ajustado sobre este conjunto alcanzó 0.76 de F1 macro [4] (B): hay un techo razonable de acuerdo, no perfecto.

**Riesgos.** La proporción de habla maestro/alumno es un indicador burdo: más habla del alumno no siempre es mejor. En el ensayo de Cuemath el beneficio en razonamiento apareció sobre todo cuando el alumno también veía el medidor [3] (B).

**Implicación para Sinapsis:** Conservar la retroalimentación al maestro sobre sus propias preguntas y su proporción de habla, como espejo y no como evaluación. Ajustar: mostrar solo 2 o 3 indicadores (preguntas abiertas, tiempo de espera, retoma de ideas) y nunca un puntaje del maestro frente a la dirección. Medir en piloto: cambio en proporción de habla y en número de preguntas abiertas entre semana 1 y semana 6, y si el maestro dice haber cambiado algo.

## 2. Transcripción y diarización en aulas con niños

| Hallazgo | Cifra | Fuente |
|---|---|---|
| WER promedio de ASR en condiciones limpias vs. ruido fuerte (SNR de -9 a -4 dB) | 17% vs. 62% | [5] (B) |
| WER de voz infantil en preescolar con modelos clásicos (15 horas, 3 a 5 años) | 57.8% | [5] (B) |
| WER con clasificación previa de hablante y luego Whisper (preescolar, EE. UU.) | 12% adulto, 18% niño | [5] (B) |
| WER de voz infantil en un conjunto doméstico, según edad | 21% a 111% | [5] (B) |
| DER (error de diarización) en aula ruidosa con ECAPA-TDNN | cerca de 34% | [6] (B) |
| Distinguir maestro de niño | 69% de exactitud en un estudio; DER de 17% en otro | [6][7] (B) |
| DER separando a todos los hablantes | 45% | [7] (B) |

Los modelos de voz mejoran con el tamaño, y modelos entrenados con voz infantil (MyST: unas 240 horas de alumnos de 3° a 5°) rinden mejor que los generales [8] (B). Para español mexicano con niños de 8 y 9 años en aula no encontré un estudio verificado: es una laguna, no una garantía.

**Por qué atribuir por nombre es razonable.** Separar niños por voz tiene 34 a 45% de error [6][7] y exigiría huella de voz, que rompe nuestra promesa de privacidad. El maestro que dice "Mariana, ¿qué piensas?" da una etiqueta humana, explícita y sin biometría. Distinguir maestro de niño es más fácil [7], y eso basta para la proporción de habla del grupo.

**Dónde falla.** Los turnos de alumnos que el maestro no nombra (respuestas en coro, voces al fondo) no se atribuyen; el niño tímido o el que se sienta lejos se subregistra. El silencio en el registro no significa que el niño no entiende.

**Implicación para Sinapsis:** Conservar atribución por nombre. Ajustar: mostrar la confianza de cada turno, marcar "sin atribuir" en vez de adivinar, y dejar que el maestro corrija. Colocar el celular cerca del maestro, no al fondo. Medir en piloto: WER real en 10 clases transcritas a mano, porcentaje de turnos atribuidos correctamente y porcentaje de niños con menos de 3 turnos atribuidos por semana.

## 3. Calificar papel a mano y clasificar errores

**Calificación.** En un estudio con 288 respuestas manuscritas de aritmética de alumnos de secundaria básica en Ghana, el mejor modelo multimodal llegó a 98% de exactitud (kappa 0.95). Con 150 dibujos de alumnos el kappa bajó a cerca de 0.54, lejos del techo humano estimado de 0.85 [9] (B). En STEM universitario, un estudio halló que 87% de los errores del mejor modelo venían de fallas de transcripción, no de mala aplicación de la rúbrica [10] (B). Otro encontró fallas latentes en el contenido reconocido, y concluyó que no son fiables para calificación de alto impacto [11] (B).

**Clasificar el tipo de error.** Un conjunto de 1,720 muestras de alumnos de primaria y secundaria en China, con siete tipos de error, mostró que los modelos tienen dificultad para reconstruir el razonamiento del alumno [12] (B). Es decir: marcar "incorrecto" es mucho más fácil que decir "por qué".

**Gradescope.** El agrupamiento de respuestas similares es una idea probada de flujo de trabajo (el maestro califica un grupo de una vez), pero no encontré un estudio revisado por pares: las cifras de ahorro de tiempo son de reseñas y publicidad [13] (B). El agrupamiento requiere hojas de formato fijo.

**Taxonomía de errores en fracciones (con fuente).** El "sesgo del número entero" hace que el niño trate numerador y denominador como dos enteros independientes. Errores típicos: sumar numeradores y denominadores (1/2 + 1/3 = 2/5) y creer que un denominador más grande significa una fracción más grande. Este sesgo disminuye de 4° a 8° grado y es mayor en alumnos de bajo rendimiento [14] (B). Estos son los tipos que conviene codificar, además de errores de cálculo y de lectura de la letra.

**Implicación para Sinapsis:** Conservar la calificación de hojas con ejercicios cerrados. Ajustar: usar una taxonomía fija y corta de 5 a 6 errores de fracciones (suma de numeradores y denominadores, denominador mayor = fracción mayor, comparar solo numeradores, ignorar el entero que se parte, error de cálculo, ilegible), con "no sé" como respuesta válida del modelo, y una señal de "revisa tú" cuando la letra sea dudosa. Medir en piloto: acuerdo (kappa) entre el modelo y 2 maestros sobre 150 hojas, por separado para calificación y para tipo de error.

## 4. Evaluación formativa y retroalimentación

La cifra famosa de Black y Wiliam (1998), efectos de 0.4 a 0.7 desviaciones estándar, viene de una revisión narrativa de unos 250 estudios, no de un metaanálisis agrupado [15] (B). El primer metaanálisis formal (Kingston y Nash, 2011), con 13 estudios K-12 que cumplían criterios, estimó 0.20 en promedio: 0.32 en lenguaje, 0.17 en matemáticas y 0.09 en ciencias; los programas con desarrollo profesional y los basados en computadora rindieron algo más (0.30 y 0.28) [16] (B). El EEF (Reino Unido) califica la retroalimentación en +6 meses de progreso, evidencia extensa y bajo costo; antes era +8 meses [17] (B). Funciona cuando se refiere a la tarea y a la estrategia, y el alumno actúa sobre ella.

**Lectura honesta.** En matemáticas el efecto formativo típico es modesto (0.17). Lo que importa es que el maestro y el niño usen la información; el dato por sí solo no sirve.

**Implicación para Sinapsis:** Conservar el ciclo "diagnóstico, acción, nueva revisión". Ajustar: no prometer efectos de 0.4 a 0.7; cada diagnóstico debe terminar en una acción concreta para el niño. Medir en piloto: porcentaje de diagnósticos que el maestro convierte en una acción en menos de una semana, y cambio en el tipo de error entre la primera y la tercera hoja.

## 5. Enseñar al nivel correcto y tutoría de bajo costo

- **TaRL (Pratham, J-PAL).** Seis RCT previos en India, Kenia y Ghana muestran efectos de 0.08 a 0.71 DE; los alumnos más bajos ganan más. Funciona cuando se evalúa, se agrupa por nivel y no por grado, se reevalúa y se protege tiempo dedicado. Un modelo en la escuela que seguía el currículo regular tuvo efecto nulo. Reagrupar por nivel en Kenia costó 0.29 USD por cada 0.10 DE adicional; reducir el tamaño del grupo por sí solo no ayudó [18] (V).
- **Mindspark, estudio piloto con lotería (Muralidharan, Singh y Ganimian).** Programa adaptativo después de clases en India: en 4.5 meses, 0.36 DE en matemáticas y 0.22 en hindi (efecto de la lotería); las ganancias absolutas fueron parecidas entre niveles y las relativas mucho mayores para los más rezagados, cuyo aprendizaje en el grupo control era casi cero [19] (V).
- **Tutoría por teléfono (Angrist et al., Botsuana).** Ensayo con unos 4,500 hogares durante el cierre por COVID: llamadas y mensajes de texto para apoyar a los padres, de bajo costo y escalable [20] (B). Un trabajo posterior de los autores reporta 0.12 DE y réplicas con otros 16,000 alumnos en cinco países [20] (B).

**Implicación para Sinapsis:** Esto es lo mejor respaldado para nuestro diseño. Conservar el diagnóstico por niño y el agrupamiento por nivel: el "rezago oculto" es justo el niño que TaRL busca. Ajustar: agrupar según la evidencia de papel (que es más confiable que la de voz) y proteger una hora semanal para el grupo. Medir en piloto: cuántos niños cambian de grupo y si el maestro realmente reagrupa.

## 6. Tareas fuera de la pantalla, familia e intereses

- **Familia (Bedtime Math).** Ensayo aleatorio con 587 alumnos de primer grado en 22 escuelas de Chicago: historias numéricas cortas con los padres en casa elevaron el aprendizaje de matemáticas en el año frente a un grupo de lectura, sobre todo con padres ansiosos ante las matemáticas [21] (B). Hubo un comentario crítico sobre la interpretación de interacciones, y los autores respondieron [21] (B).
- **Intereses.** Walkington (2013), ensayo con 145 alumnos de álgebra, reporta efectos pequeños de personalizar problemas a intereses (d cercano a 0.30 según trabajos que lo citan; cifra sin verificar en el original) [22] (B). Con más cuidado: el efecto es de pequeño a mediano, y es mayor en los alumnos con dificultad.
- **Tareas en primaria.** Cooper, Robinson y Patall (2006): en primaria la tarea no se asoció con mejor logro (correlación no distinta de cero), mientras que en secundaria fue r = 0.20 [23] (B). Es evidencia correlacional.

**Riesgos.** Una misión que requiere materiales o tiempo del adulto amplía la brecha entre familias. Una misión mal explicada en español puede generar ansiedad en el padre. Si la "tarea" es larga o aburrida, la evidencia de Cooper dice que no ayuda en 3°.

**Implicación para Sinapsis:** Conservar misiones cortas, con un adulto, que usan materiales de casa. Ajustar: máximo 10 a 15 minutos, 2 a 3 por semana, con indicaciones para el adulto que no sabe fracciones; el interés del niño va en el contexto (receta, juego), no como adorno. Medir en piloto: porcentaje de misiones realizadas, quién las hizo con el niño, y si el tipo de error baja en las hojas siguientes.

## 7. Tutores conversacionales y dependencia

- **Turquía (Bastani et al., PNAS 2025).** Experimento de campo con casi mil alumnos de preparatoria. Con acceso a GPT-4 en la práctica las notas subieron 48% (versión estándar) y 127% (versión con guardas); al quitar el acceso, el grupo de la versión estándar rindió 17% peor que quienes nunca la usaron. Las guardas (pistas diseñadas por el maestro en vez de respuestas) mitigaron en gran parte el daño [24] (V).
- **Nigeria (Banco Mundial, 2025).** Ensayo en nueve escuelas públicas de Edo, con 12 sesiones de 90 minutos en seis semanas, alumnos en parejas y con supervisión del maestro; efecto de 0.31 DE en la evaluación global y 0.238 en inglés (0.23 en el resumen) [25] (V). No separa el efecto del tutor del paquete maestro más sesiones.
- **Ghana (Rori).** Tutor de matemáticas por WhatsApp para 3.º–8.º; 11 escuelas, 637 alumnos al inicio y 477 al cierre; 2 sesiones de 30 min por semana durante 8 meses. Efecto de 0.36 DE y costo de unos 5 USD por alumno. El preprint se titula "evaluación preliminar" [26] (V).

**Lección.** El mismo modelo ayuda o daña según el diseño: guiar sin dar respuestas, con el maestro en el ciclo.

**Implicación para Sinapsis:** Conservar la regla de no dar la respuesta final en las misiones y en cualquier retroalimentación al niño. Ajustar: pistas graduales y preguntas, no soluciones. Medir en piloto: en un examen corto sin ayuda, comparar niños con y sin acceso a las pistas.

## 8. Carga administrativa del docente

TALIS 2018 (OCDE): los docentes del mundo reportan 38.8 horas de trabajo a la semana, con 20.6 de enseñanza, 6.5 de planeación y 4.2 de calificación. México reporta 22.4 horas de clase por semana (9° de 49) y más tiempo de clase dedicado a tareas administrativas que el promedio; las tareas administrativas están entre las tres principales fuentes de estrés [27] (B). Una cifra más antigua (TALIS 2013, INEE) dice que los docentes mexicanos de primaria dedican unas 6 horas a planear, 4 a calificar y casi 3 a trabajo administrativo general; la fuente es un artículo de divulgación y debe verificarse [28] (B). Mexicanos Primero documenta, en forma cualitativa, que la carga administrativa no bajó con la Nueva Escuela Mexicana [29] (B). No encontré ensayos aleatorios que muestren que reducir el papeleo mejora la enseñanza; es una hipótesis plausible, no un hecho probado.

**Implicación para Sinapsis:** Conservar la planeación y el reporte como borrador que el maestro edita y firma. Ajustar: medir el tiempo ahorrado en vez de suponerlo, y que el formato coincida con lo que la supervisión pide. Medir en piloto: minutos semanales de papeleo antes y después (reloj del maestro), y porcentaje del borrador que se conserva sin editar.

---

## Riesgos de diseño que la evidencia señala

- Subregistro de niños callados por la atribución por nombre; confundir "no atribuido" con "no participa".
- Errores de transcripción (hasta 62% de WER con ruido) que se convierten en diagnósticos falsos [5].
- Clasificación del tipo de error poco fiable [12]; el modelo suena seguro aunque no lo esté.
- Promesas de efecto infladas (0.4 a 0.7 contra 0.20 medido) [15][16].
- Efecto nulo si el sistema no cambia el uso del tiempo del maestro (caso TaRL en la escuela) [18].
- Dependencia: dar respuestas a los niños daña el aprendizaje sin ayuda [24].
- Desigualdad: familias sin tiempo, sin materiales o con padres que se sienten inseguros con las fracciones [21].
- Medir al maestro en lugar de ayudarlo: la retroalimentación funcionó como espejo, no como evaluación [1][2].
- Etiquetar a un niño ("rezago oculto") con evidencia de una sola clase y una hoja.

## Métricas para un piloto

| Qué medir | Cómo | Duración |
|---|---|---|
| Calidad de transcripción y atribución | Transcribir a mano 10 clases; calcular WER y % de turnos bien atribuidos | Semanas 1 a 2 |
| Acuerdo en calificación y tipo de error | 150 hojas calificadas por 2 maestros; kappa contra el modelo | Semanas 1 a 3 |
| Uso real | % de diagnósticos que el maestro abre y convierte en acción; % de borradores editados | Semanas 2 a 8 |
| Cambio en práctica del maestro | Proporción de habla y preguntas abiertas, semana 1 contra semana 6 | 6 semanas |
| Aprendizaje | Prueba corta de fracciones sin ayuda al inicio y al final, contra un grupo comparable (otra sección) | 8 semanas |
| Misiones | % realizadas, con quién, tiempo; encuesta de 3 preguntas a padres | 8 semanas |
| Carga del maestro | Minutos semanales de papeleo con y sin Sinapsis | 4 semanas de base y 4 con uso |
| Equidad | Revisar quién queda sin atribuir y quién no hace misiones, por niño | Todo el piloto |

Con un solo grupo de 25 a 30 niños el piloto sirve para viabilidad y calidad de datos, no para demostrar efecto en aprendizaje; hacen falta varias secciones.

## Lo que no sabíamos que no sabíamos

1. Un ASR con voz infantil se evalúa por edad: los niños más chicos tienen WER mucho mayor [5]. Nuestro 3° (8 a 9 años) cae en un rango intermedio, pero no hay datos verificados en español mexicano.
2. Calificar es fácil y explicar el error es difícil [9][12]: el valor diferencial de Sinapsis (el tipo de error) es justo la parte menos fiable.
3. Agrupar por nivel funciona solo si el tiempo se protege; sin cambio de horario el efecto es nulo [18]. Sinapsis necesita decir al maestro cuándo agrupar, no solo a quién.
4. El efecto de la retroalimentación sobre el habla es mayor cuando también la ve el alumno [3]; hay un posible diseño con el niño como participante.
5. El tutor que da pistas del maestro casi elimina el daño [24]: el maestro en el ciclo es una característica de seguridad.
6. La evidencia de tareas en casa en primaria es débil [23]; el apoyo de padres con estructura (Bedtime Math) es la excepción, no la regla [21].

## Fuentes

[1] Demszky, D., Liu, J., Hill, H., Jurafsky, D., Piech, C. "Can Automated Feedback Improve Teachers' Uptake of Student Ideas? Evidence From a Randomized Controlled Trial in a Large-Scale Online Course". https://doi.org/10.3102/01623737231169270 (consultado 2026-11-28; Educational Evaluation and Policy Analysis, 2024) (V, resumen)

[2] Demszky, D., Liu, J. "M-Powering Teachers: Natural Language Processing Powered Feedback Improves 1:1 Instruction and Student Outcomes". https://doi.org/10.1145/3573051.3593379 (consultado 2026-11-28; ACM Learning at Scale (L@S), 2023) (V)

[3] Demszky, D., Wang, R., Geraghty, S., Yu, C. "Does Feedback on Talk Time Increase Student Engagement? Evidence from a Randomized Controlled Trial on a Math Tutoring Platform". https://doi.org/10.1145/3636555.3636924 (consultado 2026-11-28; LAK 2024) (B)

[4] Suresh, A., Jacobs, J., Harty, C., Perkoff, M., Martin, J., Sumner, T. "The TalkMoves Dataset: K-12 Mathematics Lesson Transcripts Annotated for Teacher and Student Discursive Moves". https://arxiv.org/abs/2204.09652 (consultado 2026-11-28; LREC, 2022) (B)

[5] Autores varios. "Automated Analysis of Naturalistic Recordings in Early Childhood: Applications, Challenges, and Opportunities". https://arxiv.org/abs/2509.18235 (consultado 2026-11-28; arXiv, 2025; revisión) (B)

[6] (autor no indicado). "Optimizing Speaker Diarization for the Classroom: Applications in Timing Student Speech and Distinguishing Teachers from Children". https://zenodo.org/records/14871875 (consultado 2026-11-28; Journal of Educational Data Mining) (B)

[7] (autor no indicado). "Multi-Stage Speaker Diarization for Noisy Classrooms". https://arxiv.org/abs/2505.10879 (consultado 2026-11-28; EDM, 2025) (B)

[8] Fan, R., Balaji Shankar, N., Alwan, A. "Benchmarking Children's ASR with Supervised and Self-supervised Speech Foundation Models". https://arxiv.org/abs/2406.10507 (consultado 2026-11-28; Interspeech, 2024) (B)

[9] arXiv. "Seeing the Big Picture: Evaluating Multimodal LLMs' Ability to Interpret and Grade Handwritten Student Work". https://arxiv.org/abs/2510.05538 (consultado 2026-11-28) (B)

[10] arXiv. "Automated Grading of Handwritten Mathematics Using Vision-Capable LLMs". https://arxiv.org/abs/2605.19043 (consultado 2026-11-28) (B)

[11] arXiv. "EDU-CIRCUIT-HW: Evaluating Multimodal Large Language Models on Real-World University-Level STEM Student Handwritten Solutions". https://arxiv.org/abs/2602.00095 (consultado 2026-11-28) (B)

[12] arXiv. "Can MLLMs Read Students' Minds? Unpacking Multimodal Error Analysis in Handwritten Math". https://arxiv.org/abs/2603.24961 (consultado 2026-11-28) (B)

[13] Turnitin. "Gradescope: calificación con agrupamiento de respuestas". https://in.turnitin.com/products/gradescope/ (consultado 2026-11-28; página de producto; ahorros de tiempo citados provienen de reseñas, no de estudios) (B)

[14] Braithwaite, D., Siegler, R. "Developmental changes in whole number bias". https://siegler.tc.columbia.edu/wp-content/uploads/2019/02/2018-BraithwaiteSiegler-DevChanges-fac.pdf (consultado 2026-11-28; Developmental Science, 2018) (B)

[15] Black, P., Wiliam, D. "Inside the Black Box: Raising Standards Through Classroom Assessment". https://www.michigan.gov/-/media/Project/Websites/mde/Year/2017/09/18/Inside_The_Black_Box_-_Black_and_William.pdf (consultado 2026-11-28; Phi Delta Kappan, 1998) (B)

[16] Kingston, N., Nash, B. "Formative Assessment: A Meta-Analysis and a Call for Research". https://eric.ed.gov/?id=EJ951173 (consultado 2026-11-28; Educational Measurement: Issues and Practice, 2011) (B)

[17] Education Endowment Foundation. "Teaching and Learning Toolkit: Feedback". https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/feedback (consultado 2026-11-28; 2025; la página no abrió, cifra por búsqueda) (B)

[18] J-PAL. "Tailoring instruction to students' learning levels to increase learning". https://www.povertyactionlab.org/policy-insight/tailoring-instruction-students-learning-levels-increase-learning (consultado 2026-11-28; Policy Insight) (V)

[19] Muralidharan, K., Singh, A., Ganimian, A. "Disrupting Education? Experimental Evidence on Technology-Aided Instruction in India". https://www.nber.org/papers/w22923 (consultado 2026-11-28; NBER WP 22923 / American Economic Review, 2019) (V)

[20] Angrist, N., Bergman, P., Matsheng, M. "Experimental evidence on learning using low-tech when school is out". https://doi.org/10.1038/s41562-022-01381-z (consultado 2026-11-28; Nature Human Behaviour, 2022) (B; la cifra de 0.12 DE y las réplicas vienen de un resumen de búsqueda)

[21] Berkowitz, T., Schaeffer, M., Maloney, E., Peterson, L., Gregor, C., Levine, S., Beilock, S. "Math at home adds up to achievement in school". https://doi.org/10.1126/science.aac7427 (consultado 2026-11-28; Science, 2015) (B)

[22] Walkington, C. "Using learning technologies to personalize instruction to student interests: The impact of relevant contexts on performance and learning outcomes". https://doi.org/10.1007/s40593-018-0168-1 (consultado 2026-11-28; Journal of Educational Psychology, 2013. Citado en: Walkington, C., Bernacki, M. "Personalizing Algebra to Students' Individual Interests in an Intelligent Tutoring System: Moderators of Impact") (B; cifra d sin verificar en el original)

[23] Cooper, H., Robinson, J., Patall, E. "Does Homework Improve Academic Achievement? A Synthesis of Research, 1987-2003". https://doi.org/10.3102/00346543076001001 (consultado 2026-11-28; Review of Educational Research, 2006) (B)

[24] Bastani, H., Bastani, O., Sungu, A., Ge, H., Kabakcı, Ö., Mariman, R. "Estudio de campo sobre tutores generativos sin guardas y aprendizaje en matemáticas de preparatoria (Turquía)". https://doi.org/10.1073/pnas.2422633122 (consultado 2026-11-28; PNAS, 2025) (V, resumen del preprint de los autores)

[25] De Simone, M., Tiberti, F., Barron Rodriguez, M., Manolio, F., Mosuro, W., Dikoru, E. "Evaluación de un tutor generativo en Edo, Nigeria". https://openknowledge.worldbank.org/entities/publication/15e1ff08-15ae-4f7a-b2a8-d146e6c113ee/full (consultado 2026-11-28; Banco Mundial, Policy Research Working Paper 11125, 2025) (B)

[26] Henkel, O., Horne-Robinson, H., Kozhakhmetova, N., Lee, A. "Evaluación preliminar de Rori, tutor de matemáticas por WhatsApp, Ghana". https://arxiv.org/abs/2402.09809 (consultado 2026-11-28; arXiv, 2024) (V, resumen)

[27] OCDE. "TALIS 2018: Education GPS, México, Teachers and teaching conditions". https://gpseducation.oecd.org/CountryProfile?primaryCountry=MEX&treshold=10&topic=TA (consultado 2026-11-28) (B)

[28] Educación Futura. "El trabajo invisible (y no remunerado) de los maestros mexicanos: planeación, evaluación y otras actividades". https://www.educacionfutura.org/el-trabajo-invisible-y-no-remunerado-de-los-maestros-mexicanos-planeacion-evaluacion-y-otras-actividades/ (consultado 2026-11-28; fuente secundaria) (B; sin verificar contra INEE)

[29] Mexicanos Primero. "Voces desde el aula: la Nueva Escuela Mexicana en la experiencia docente". https://mexicanosprimero.org/pdf/investigaciones/VocesEnElAula-MP.pdf (consultado 2026-11-28) (B)
