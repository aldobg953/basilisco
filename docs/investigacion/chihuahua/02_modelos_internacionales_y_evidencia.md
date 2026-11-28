# 02. Modelos internacionales, marcos de habilidades del futuro y evidencia

**Fecha de corte:** 2026-11-28. **Estado:** completo en secciones A, B, D, E y F; sección C con huecos explícitos (ver "Pendiente").

**Convención de estados (se usa en todo el documento):**
- **VERIFICADO** = la cifra o definición se leyó en el documento primario (PDF, página oficial, abstract del editor vía Crossref/ERIC, o copia en archive.org de la página oficial).
- **SECUNDARIO** = tomada de un resumen, nota de prensa o sitio de terceros; no se abrió el original.
- **NO VERIFICADO** = no se pudo confirmar; se indica por qué.
- **SIN EVALUACIÓN INDEPENDIENTE** = el modelo solo tiene cifras autorreportadas.

**Archivos relacionados:**
- [`datos/evidencia_intervenciones.csv`](../../datos/evidencia_intervenciones.csv): 76 filas con tamaño de efecto, diseño, fuente y URL.
- [`datos/taxonomia_habilidades.json`](../../datos/taxonomia_habilidades.json): 20 habilidades con definición, marco de origen con URL, instrumento de diagnóstico, indicadores por nivel y actividad de ejemplo.
- [`datos/modelos_paises.csv`](../../datos/modelos_paises.csv): 43 filas de modelos nacionales y escolares con qué tomar para Chihuahua.
- Los borradores de respaldo y las descargas no se incluyen en el repo; cada fila de los datos cita su URL de origen.

---

## Resumen ejecutivo

1. **La SI generativa funciona como tutor solo con guardas pedagógicas.** En un RCT con casi 1,000 alumnos de bachillerato, el acceso libre a GPT-4 subió 48% el desempeño en la práctica, pero redujo 17% la calificación en el examen sin SI. Con pistas diseñadas por el docente y sin dar la respuesta ("GPT Tutor"), el daño desapareció (Bastani et al., 2025, PNAS; VERIFICADO en la versión del autor). El tutor del proyecto debe dar pistas, exigir explicación y medir el aprendizaje *sin* SI.
2. **Los resultados más sólidos de SI tutora vienen de pedagogía clara más supervisión humana, y los efectos son moderados:**
   - Nigeria: 0.31 SD en el puntaje total y 0.238 SD en inglés tras 6 semanas con supervisión docente, a ~USD 48 por alumno (Banco Mundial, WPS 11125; VERIFICADO).
   - Tutor CoPilot: +4 pp de dominio (62%→66%) con una SI que apoya al tutor humano, ~USD 20 por tutor al año (VERIFICADO).
   - Khanmigo en 18 escuelas de Tennessee: +1.3 percentiles por trimestre, 0.049 SD (tabla) a 0.06–0.08 SD por año (abstract); efecto pequeño y positivo, no transformador (Oreopoulos y Low, 2026; VERIFICADO; sin revisión por pares).
3. **La personalización algorítmica por sí sola no basta.** Teach to One no tuvo efecto significativo. Cognitive Tutor tardó dos años en mostrar ~0.20 SD y el WWC lo califica de "efectos mixtos" en álgebra (+4 percentiles) y "sin efectos discernibles" en logro general (+2).
4. **Los efectos caen al escalar.** En tutoría, de 0.55 SD con menos de 100 alumnos a 0.14 SD con 1,000 o más (Kraft, Schueler y Falken, 2024; VERIFICADO). Hay que evaluar con RCT desde el piloto.
5. **Pilar 3 (docentes):** el coaching tiene evidencia sólida (0.49 SD en práctica docente, 0.18 SD en aprendizaje; Kraft, Blazar y Hogan, 2018). La retroalimentación es una de las estrategias de mayor impacto: +6 meses en el EEF (155 estudios); la estimación de Hattie bajó de d=0.79 (2007) a d=0.48 (2020). Agrupar por nivel real (TaRL) logra 0.08 a 0.71 SD.
6. **Pilar 2 (orientación):** informar sobre ingresos y empleo cambia decisiones a bajo costo, pero con efectos pequeños (ver sección E). El marco de buena orientación más usado, los 8 Gatsby Benchmarks, tiene asociaciones modestas con resultados: NEET confirmado OR 0.92 (p=0.206), no significativo.
7. **Contexto de México:** en PISA 2022, 66% del alumnado mexicano está bajo el nivel 2 en matemáticas y 47% en lectura. En pensamiento creativo, México obtiene 29/60 frente a 33 de la OCDE (VERIFICADO). En resolución computacional de PISA 2025, 453 frente a 500 (VERIFICADO). Para el WEF, 40% de las habilidades centrales de México cambiarán a 2030 (VERIFICADO).

---

## A. Marcos de competencias "superhumanas" (VERIFICADO en fuente primaria)

### A1. OCDE: Learning Compass 2030, PISA 2022 Creative Thinking y PISA 2025 LDW

| Marco | Dato verificado | Fuente y URL |
|---|---|---|
| Competencias transformadoras | Tres: **crear nuevo valor** ("capacidad de innovar y actuar de forma emprendedora tomando acciones informadas y responsables"), **reconciliar tensiones y dilemas** ("tomar en cuenta las numerosas interconexiones entre ideas, lógicas y posiciones aparentemente contradictorias") y **asumir responsabilidad** ("reflexionar y evaluar las propias acciones a la luz de la experiencia, las metas personales y sociales y lo que está bien o mal") | OCDE (2019), *Transformative Competencies for 2030*, pp. 5-7. https://www.oecd.org/content/dam/oecd/en/about/projects/edu/education-2040/concept-notes/Transformative_Competencies_for_2030_concept_note.pdf |
| Ciclo AAR | Anticipación-Acción-Reflexión: "proceso de aprendizaje iterativo en el que los estudiantes mejoran continuamente su pensamiento y actúan de forma intencional y responsable"; tres fases | OCDE (2019), *Anticipation-Action-Reflection Cycle for 2030*. https://www.oecd.org/content/dam/oecd/en/publications/reports/2019/05/oecd-future-of-education-and-skills-2030-anticipation-action-reflection-cycle-for-2030_8b098156/39105d40-en.pdf |
| Agencia y co-agencia | Agencia estudiantil = "capacidad de fijar una meta, reflexionar y actuar de forma responsable para generar cambio"; la co-agencia vincula a estudiantes, docentes, familias y comunidad | OCDE (2019), *Student Agency for 2030*. https://www.oecd.org/content/dam/oecd/en/about/projects/edu/education-2040/concept-notes/Student_Agency_for_2030_concept_note.pdf |
| Fundamentos | Cognitivos (literacy y numeracy, sobre los que se construyen la alfabetización digital y de datos); salud física, mental y bienestar; social y emocional, incluida la ética | OCDE (2019), *Core Foundations for 2030*. https://www.oecd.org/content/dam/oecd/en/about/projects/edu/education-2040/concept-notes/Core_Foundations_for_2030_concept_note.pdf |
| PISA 2022 Pensamiento Creativo | Definición: "capacidad de generar, evaluar y mejorar ideas para producir soluciones originales y eficaces, avanzar el conocimiento y crear expresiones de imaginación de impacto". Cuatro dominios: expresión escrita, expresión visual, resolución creativa de problemas sociales y científicos. Participaron 64 países y economías | OCDE (2024), *PISA 2022 Results Vol. III*, factsheet México. https://doi.org/10.1787/765ee8c2-en |
| México en pensamiento creativo | **29/60** (OCDE 33; significativamente menor); alto desempeño **14%** (OCDE 27%); bajo nivel 3: 30% (OCDE 22%); 59% cree que su creatividad no puede cambiar mucho (OCDE 54%); 77% dice que su docente le da tiempo para soluciones creativas (OCDE 63%). La posición exacta de México en el ranking no se pudo extraer (NO VERIFICADO) | Factsheet México, pp. 1-8 |
| PISA 2025 Learning in the Digital World (LDW) | Definición: "capacidad de participar en un proceso iterativo y autorregulado de construcción de conocimiento y resolución de problemas usando herramientas y prácticas computacionales". Dos componentes: aprendizaje autorregulado y prácticas computacionales/de indagación científica; dos unidades de 30 minutos con artefactos ejecutables | OCDE (2026), *PISA 2025 Assessment and Analytical Framework*. https://www.oecd.org/content/dam/oecd/en/publications/reports/2026/05/pisa-2025-assessment-and-analytical-framework_3abce6d6/86c36975-en.pdf |
| México en PISA 2025 LDW | México participa; **453** en resolución computacional de problemas (OCDE **500**). El Vol. I ya está publicado (2026) y los datos públicos se liberaron el 8-sep-2026 | OCDE (2026), *PISA 2025 Results Vol. I*. https://www.oecd.org/content/dam/oecd/en/publications/reports/2026/09/pisa-2025-results-volume-i_5265bfb1/73451bc5-en.pdf |
| México en PISA 2022 (base) | Matemáticas 395, lectura 415, ciencias 410. Bajo nivel 2: 66%, 47% y 51% (cálculo sobre el country note). En PISA 2025 México obtuvo 388, 408 y 414 (diferencias −7, −7 y +4 respecto de 2022) | Country note México. https://www.oecd.org/content/dam/oecd/en/publications/reports/2023/11/pisa-2022-results-volume-i-and-ii-country-notes_2fca04b9/mexico_515c0d35/519eaf88-en.pdf |
| SSES (habilidades socioemocionales) | Cohortes de 10 y 15 años; cinco dominios: desempeño en tareas, regulación emocional, colaboración, apertura mental, relación con otros. La participación de México y la edición 2023 no se confirmaron | OCDE (2021), *SSES Technical Report*. https://www.oecd.org/content/dam/oecd/en/about/programmes/edu/survey-on-social-and-emotional-skills/Technical%20Report%20SSES.pdf |

Notas: (1) PISA 2025 no incluye un dominio "Media & SI Literacy" (NO VERIFICADO; el marco no lo contiene). (2) Los promedios OCDE de 2022 (472, 476, 485) solo se confirmaron en un fragmento de buscador (SECUNDARIO).

### A2. WEF Future of Jobs 2025 (VERIFICADO en el PDF oficial)

Fuente: WEF (2025), *Future of Jobs Report 2025*. https://www3.weforum.org/docs/WEF_Future_of_Jobs_Report_2025.pdf. Más de 1,000 empleadores, más de 14 millones de trabajadores, 22 industrias y 55 economías (pp. 5, 9).

- **Empleos 2025-2030:** 170 millones creados (14% del actual), 92 millones desplazados (8%) y 78 millones netos (pp. 5, 18).
- **Cambio de habilidades:** 39% de las habilidades centrales cambiarán a 2030, frente a 44% en 2023 y 57% en 2020 (pp. 6, 34). México: **40%** (p. 170).
- **Brecha y capacitación:** 63% de empleadores ve la brecha de habilidades como principal barrera; 85% planea capacitar (pp. 6, 49, 52). Por cada 100 trabajadores, 59 necesitarán capacitación; 11 difícilmente la recibirán (p. 6).
- **Habilidades centrales más citadas (% de empleadores, p. 35):**

  | # | Habilidad | % |
  |---|---|---|
  | 1 | Pensamiento analítico | 69 |
  | 2 | Resiliencia, flexibilidad y agilidad | 67 |
  | 3 | Liderazgo e influencia social | 61 |
  | 4 | Pensamiento creativo | 57 |
  | 5 | Motivación y autoconocimiento | 52 |
  | 6 | Alfabetización tecnológica | 51 |
  | 7 | Empatía y escucha activa | 50 |
  | 8 | Curiosidad y aprendizaje continuo | 50 |
  | 9 | Gestión de talento | 47 |
  | 10 | Orientación al servicio y atención al cliente | 47 |

- **Habilidades de más rápido crecimiento a 2030 (puntos netos, p. 37):** SI y big data (87), redes y ciberseguridad (70), alfabetización tecnológica (68), pensamiento creativo (66), resiliencia/flexibilidad/agilidad (66), curiosidad y aprendizaje continuo (61), liderazgo e influencia social (58), gestión de talento (58), pensamiento analítico (55), cuidado del medio ambiente (53). En descenso: destreza manual, resistencia y precisión (−24); lectura, escritura y matemáticas (−4). El −4 es una medida relativa de importancia entre empleadores, no indica que los fundamentos sean prescindibles (PISA muestra que son el cuello de botella en México).
- **Empleos de mayor crecimiento (en %):** especialistas en big data, ingenieros fintech, especialistas en SI y aprendizaje automático, desarrolladores de software, especialistas en seguridad. **Mayor decrecimiento:** empleados postales, cajeros bancarios, capturistas de datos, cajeros, asistentes administrativos (p. 19). Los valores numéricos están en gráficos (NO VERIFICADO).
- **México (p. 76):** 95% de empleadores espera que la SI transforme sus operaciones; empleos de mayor crecimiento: analistas de seguridad de la información y especialistas en big data; habilidades en ascenso: SI y big data, pensamiento creativo, resiliencia (73%), cuidado ambiental (69%). Población en edad de trabajar: 78.5 millones; rotación estructural 16% (p. 170).
- Una edición 2026 del informe no pudo confirmarse (fuentes contradictorias; la página del WEF dio 403).

### A3. UNESCO y OCDE/UE: alfabetización en SI

| Marco | Estructura verificada | Fuente |
|---|---|---|
| UNESCO, *SI competency framework for students* (2024; ISBN 978-92-3-100709-5) | **12 competencias** = 4 dimensiones × 3 niveles. Dimensiones: mentalidad centrada en el ser humano; ética de la SI; técnicas y aplicaciones de SI; diseño de sistemas de SI. Niveles: Understand, Apply, Create. Ejemplos: agencia humana → responsabilidad humana → ciudadanía en la era de la SI; fundamentos de SI → habilidades de aplicación → creación de herramientas de SI | https://doi.org/10.54675/JKJB9835 (copia íntegra del PDF; unesdoc dio 403) |
| UNESCO, *SI competency framework for teachers* (2024; ISBN 978-92-3-100707-1) | **5 dimensiones × 3 niveles = 15 bloques**: mentalidad centrada en el ser humano; ética de la SI; fundamentos y aplicaciones de SI; pedagogía de la SI; SI para el desarrollo profesional. Niveles: Acquire, Deepen, Create | https://doi.org/10.54675/ZJTE2084 (copia íntegra) |
| UNESCO, *Guía para la SI generativa en educación e investigación* (2023) | Edad mínima recomendada: "The minimum threshold should be 13 years of age" para uso independiente (no vinculante); validación ética estricta antes de adoptar aplicaciones ("ethics-by-design") | https://unesco.org.uk/site/assets/files/10375/guidance_for_generative_ai_in_education_and_research.pdf (copia íntegra; unesdoc bloqueado) |
| OCDE/Comisión Europea, *Empowering Learners for the Age of SI: An SI Literacy Framework for Primary and Secondary Education* (2026) | **4 dominios y 19 competencias**: Engage with SI (7), Create with SI (4), Manage SI (4), Shape SI (4). Aprobado por la PISA Governing Board el 8-abr-2026. Ejemplos: "evaluar si las salidas de la SI deben aceptarse, revisarse o rechazarse"; "monitorear y evaluar el uso de SI a lo largo de un proceso de resolución de problemas" | https://doi.org/10.1787/65cd27d4-en |

No se confirmó una actualización 2025/2026 de los marcos UNESCO ni el mes exacto de su publicación (septiembre u octubre de 2024).

### A4. CASEL, funciones ejecutivas, metacognición, pensamiento computacional, competencia digital y mapeo ocupacional

- **CASEL (VERIFICADO en casel.org):** cinco competencias: autoconciencia, autogestión, conciencia social, habilidades de relación y toma de decisiones responsable. https://casel.org/fundamentals-of-sel/what-is-the-casel-framework/. La página no indica versión; "actualización 2020" y "revisión 2025" NO VERIFICADAS.
  - **Evidencia:** Durlak et al. (2011), *Child Development* 82(1):405-432: 213 programas, 270,034 estudiantes y +11 puntos percentiles en logro (VERIFICADO en el abstract; el d=0.57 NO se encontró). Taylor et al. (2017), *Child Development* 88(4):1156-1171: 82 intervenciones y 97,406 estudiantes, seguimiento de 6 meses a 18 años (VERIFICADO en el abstract; el 0.23 NO se encontró).
  - **Instrumento:** DESSA (72 ítems; DESSA-Mini 8 ítems; SECUNDARIO), no clínico.
- **Funciones ejecutivas (VERIFICADO):** Harvard Center on the Developing Child, Working Paper 11 (feb. 2011): memoria de trabajo, control inhibitorio y flexibilidad cognitiva. https://developingchild.harvard.edu/wp-content/uploads/2024/10/How-Early-Experiences-Shape-the-Development-of-Executive-Function.pdf.
  - **Instrumentos:** HTKS (Ponitz et al. 2009, *Developmental Psychology* 45(3):605-619; edades 3.5 a 8 años, SECUNDARIO) y DCCS (Zelazo 2006, *Nature Protocols* 1:297-301). La cita "Ponitz 2008, ECRQ 24:141-158" no existe.
  - **Entrenamiento:** Diamond y Lee (2011), *Science* 333:959-964, SECUNDARIO.
- **Metacognición (VERIFICADO en la copia archive.org del EEF):** +8 meses, 355 estudios, costo muy bajo (actualización mayo 2025). El EEF advierte que el impacto es difícil de lograr en la práctica. https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/metacognition-and-self-regulation. Instrumento: MAI (Schraw y Dennison 1994; 52 ítems; diseñado para adultos; VERIFICADO en ERIC EJ498462).
- **Pensamiento computacional:**
  - Bebras (VERIFICADO en el sitio oficial): gratuito, 45 minutos y seis categorías de 6 a 18 años (la edición 2026 ya cerró). https://bebraschallenge.org/.
  - Scherer, Siddiq y Sánchez Viveros (2019), *Journal of Educational Psychology* 111(5):764-792: g=0.49 de transferencia (SECUNDARIO).
- **Competencia digital (VERIFICADO en el PDF del JRC vía Wayback):**
  - DigComp 2.2 (JRC128415, 2022): 5 áreas, 21 competencias, 8 niveles y más de 250 ejemplos nuevos con etiquetas de SI y datos.
  - DigComp 3.0 (JRC144121, 2025): 5 áreas, 21 competencias, 4 niveles y 362 enunciados. https://publications.jrc.ec.europa.eu/repository/handle/JRC144121.
- **Pensamiento crítico:** Abrami et al. (2015), *Review of Educational Research* 85(2):275-314: g+=0.30 (SECUNDARIO). Los rangos de edad de Cornell y Watson-Glaser están en conflicto entre fuentes (NO VERIFICADO).
- **Mapeo habilidades → ocupaciones:**
  - O*NET 31.0, licencia CC BY 4.0 y Content Model de 6 áreas (VERIFICADO). https://www.onetcenter.org/database.html.
  - ESCO v1.2.1 (10-dic-2025), 28 idiomas, descarga CSV/JSON-LD/RDF y API (VERIFICADO). La licencia y los totales exactos no se confirmaron.
  - SINCO 2019 de INEGI: 9 divisiones, 52 grupos principales, 163 subgrupos y 490 grupos unitarios (VERIFICADO). https://www.snieg.mx/DocumentacionPortal/Normatividad/vigente/sinco_2019.pdf. No se encontró tabla SINCO–CIUO-08 (NO VERIFICADO).

### A5. Taxonomía de 20 habilidades

El detalle (definición, marco de origen con URL, instrumento de diagnóstico, indicadores por nivel y actividad de ejemplo) está en [`datos/taxonomia_habilidades.json`](../../datos/taxonomia_habilidades.json). Las definiciones y los marcos se apoyan en las fuentes anteriores (VERIFICADO salvo nota). **Los indicadores por nivel, los instrumentos propuestos sin ficha y las actividades son propuestas de diseño del equipo, no descriptores oficiales de los marcos.**

| ID | Habilidad | Marco principal (estado) |
|---|---|---|
| H01 | Lectoescritura y comprensión | OCDE Core Foundations; PISA lectura (VERIFICADO) |
| H02 | Razonamiento matemático (numeracy) | OCDE Core Foundations; PISA matemáticas (VERIFICADO) |
| H03 | Metacognición y autorregulación | EEF +8 meses; PISA 2025 LDW; AAR (VERIFICADO) |
| H04 | Funciones ejecutivas | Harvard WP11 (VERIFICADO) |
| H05 | Pensamiento crítico y evaluación de información (incluida la de SI) | WEF 69%; OCDE/UE AILit (VERIFICADO); Abrami (SECUNDARIO) |
| H06 | Pensamiento creativo | PISA 2022 Vol. III; WEF 57% (VERIFICADO) |
| H07 | Pensamiento computacional | PISA 2025 LDW; Bebras (VERIFICADO); Scherer (SECUNDARIO) |
| H08 | Alfabetización en SI | UNESCO 2024; OCDE/UE 2026 (VERIFICADO) |
| H09 | Alfabetización digital y de datos | DigComp 2.2/3.0 (VERIFICADO) |
| H10 | Autoconciencia y autogestión emocional | CASEL; SSES (VERIFICADO) |
| H11 | Conciencia social, empatía y relaciones | CASEL; SSES; WEF 50% (VERIFICADO) |
| H12 | Colaboración y comunicación | Co-agencia OCDE; WEF (VERIFICADO) |
| H13 | Toma de decisiones responsable y ética | CASEL; OCDE "asumir responsabilidad"; UNESCO (VERIFICADO) |
| H14 | Resiliencia, flexibilidad y agilidad | WEF 67%, 73% en México (VERIFICADO) |
| H15 | Curiosidad y aprendizaje continuo | WEF 50%; SSES (VERIFICADO) |
| H16 | Liderazgo e influencia social | WEF 61% (VERIFICADO) |
| H17 | Autoconocimiento y gestión de carrera (pilar 2) | WEF 52%; Hastings et al. 2015; IMCO (VERIFICADO) |
| H18 | Agencia y creación de valor | OCDE Agencia y "crear nuevo valor" (VERIFICADO) |
| H19 | Pensamiento sistémico: reconciliar tensiones | OCDE Compass 2030 (VERIFICADO) |
| H20 | Ciudadanía, sostenibilidad y responsabilidad con el entorno | WEF cuidado ambiental (53 neto; 69% en México); UNESCO (VERIFICADO) |

**Principio de diagnóstico con evidencia:** medir siempre el desempeño **sin SI** además del desempeño con SI, porque pueden ir en direcciones opuestas (Bastani et al., 2025; Fan et al., 2025, sección F).

---

## B. Aprendizaje personalizado, mastery y tutores con SI

### B1. Ciencia del aprendizaje (base del motor del tutor)

- **Técnicas de estudio (VERIFICADO):** de 10 técnicas, utilidad **alta**: práctica de recuperación y práctica distribuida; **moderada**: interrogación elaborativa, autoexplicación e intercalado; **baja**: resumir, subrayar, mnemotecnia de palabra clave, imágenes para el texto y releer. Dunlosky, Rawson, Marsh, Nathan y Willingham (2013), *Psychological Science in the Public Interest* 14(1):4-58. https://journals.sagepub.com/doi/abs/10.1177/1529100612453266
- **Práctica de recuperación:** las pruebas de práctica producen más aprendizaje que releer y que otras condiciones (VERIFICADO en el abstract). Adesope, Trevisan y Sundararajan (2017), *Review of Educational Research* 87(3):659-701, DOI 10.3102/0034654316689306. **El g global de 0.61 NO se encontró en ninguna fuente y no debe citarse.**
- **Práctica distribuida (VERIFICADO):** Cepeda et al. (2006), *Psychological Bulletin* 132(3):354-380: 317 experimentos de 184 artículos y 839 evaluaciones; el intervalo óptimo crece con el intervalo de retención. Cepeda et al. (2008), *Psychological Science* 19(11):1095-1102: con más de 1,350 participantes, el intervalo óptimo va de ~20-40% del tiempo de retención (retención de 1 semana) a ~5-10% (retención de 1 año). https://www.yorku.ca/ncepeda/publications/CPVWR2006.pdf
- **Intercalado:** g=0.42 global y 0.34 en matemáticas; con listas de palabras conviene practicar en bloque (g=−0.39); funciona mejor con categorías parecidas. Brunmair y Richter (2019), *Psychological Bulletin* 145(11):1029-1052, doi:10.1037/bul0000209.
- **Falla productiva:** intentar resolver antes de recibir instrucción: g=0.36 (IC 95% 0.20-0.51; 53 estudios, 166 comparaciones; VERIFICADO en el abstract). Sinha y Kapur (2021), *Review of Educational Research* 91(5):761-798. En grados 2 a 5 la tendencia es contraria (el g=−0.09 no está verificado).
- **Bloom 2-sigma:** ~2.0 SD con tutoría 1:1 más mastery, a partir de dos tesis con unidades de 3 semanas y pruebas propias; **nunca replicado a esa magnitud** (VanLehn 2011 halló 0.79 para tutoría humana). Bloom (1984), *Educational Researcher* 13(6):4-16 (citado vía fuente secundaria). Las críticas de Slavin (1987) y von Hippel (2025) NO se verificaron en primaria.
- **Mastery learning (VERIFICADO):** efecto medio de 0.52 SD sobre exámenes (EE 0.033) en 108 evaluaciones controladas (103 con tamaño de efecto). Kulik, Kulik y Bangert-Drowns (1990), *Review of Educational Research* 60(2):265-299. EEF: +5 meses (80 estudios).
- **Tutoría humana PreK-12 (VERIFICADO en el abstract):** 0.288 SD (EE 0.029) en la versión publicada; 0.37 SD en la versión NBER de 2020. Mayor efecto con docentes y paraprofesionales, grados tempranos y 3 o más sesiones por semana. Nickow, Oreopoulos y Quan (2024), *AERJ* 61(1):74-107, DOI 10.3102/00028312231208687; NBER WP 27476.
- **Tutoría a escala (VERIFICADO):** 0.55 SD con menos de 100 alumnos, 0.32 con 100-399, 0.25 con 400-999 y 0.14 con 1,000 o más; en la muestra preferida, 0.21→0.16 SD. Los efectos a escala son entre un tercio y la mitad del agregado. El paquete que mejor resiste incluye sesiones presenciales en horario escolar, razón ≤3:1, ≥3 sesiones por semana, ≥15 horas y currículo provisto. Kraft, Schueler y Falken (2024), EdWorkingPaper 24-1031. https://edworkingpapers.com/ai24-1031. El número de RCT es contradictorio dentro del mismo PDF (282 en el abstract; 265 en el cuerpo).

### B2. Sistemas tutoriales inteligentes (ITS) y plataformas

- **VanLehn (2011)**, *Educational Psychologist* 46(4):197-221. https://eric.ed.gov/?id=EJ946764

  | Tipo de tutoría | Efecto (d) |
  |---|---|
  | ITS paso a paso (step-based) | 0.76 |
  | Tutor humano | 0.79 |
  | Basado en respuesta final (answer-based) | 0.31 |

  **Implicación:** el tutor debe dar retroalimentación en cada paso del razonamiento, no solo a la respuesta final.
- **Kulik y Fletcher (2016):** mediana de 0.66 SD en 50 evaluaciones; efectos menores con pruebas estandarizadas y en K-12. *Review of Educational Research* 86(1):42-78. https://eric.ed.gov/?id=EJ1090502
- **ASSISTments (Maine):** g=0.18 en general; 0.29 en alumnos con bajo nivel previo y 0.12 en alto nivel; ~2,850 alumnos de 7º grado y ~14 horas al año. Roschelle, Feng, Murphy y Mason (2016), *AERA Open* 2(4). https://www.sri.com/wp-content/uploads/2021/12/2332858416673968.pdf. Réplica en Carolina del Norte: g=0.10 (WestEd, 2024).
- **Cognitive Tutor Algebra I:** sin efecto el año 1 y ~0.20 SD el año 2 en bachillerato. Pane, Griffin, McCaffrey y Karam (2014), *EEPA* 36(2):127-144. https://www.rand.org/pubs/external_publications/EP50410.html. **WWC (2016, VERIFICADO):** álgebra "efectos mixtos" (+4 percentiles; rango −7 a +19; 5 estudios y 12,182 alumnos); logro general "sin efectos discernibles" (+2). https://ies.ed.gov/ncee/wwc/Docs/InterventionReports/wwc_cognitivetutor_062116.pdf
- **Teach to One / School of One:** sin efecto significativo ni en el RCT de Rockoff (2015) ni en la evaluación de CPRE (2019). https://www.edweek.org/policy-politics/teach-to-one-personalized-learning-model-has-no-effect-on-students-math-scores-federal-evaluation-finds/2019/02
- **Plan Ceibal PAM (Uruguay):** +0.2 SD en matemática, mayor en alumnos de menor nivel socioeconómico; casi la mitad de los alumnos de 3º a 6º la usaba en 2016 (VERIFICADO en la página institucional). Perera y Aboal (2019), CINVE WP 2019-007. https://cinve.org.uy/en/the-impact-of-a-mathematics-computer%E2%80%90assisted-learning-platform-on-students-mathematics-test-scores/
- **Rori (Ghana, WhatsApp):** d=0.36 en matemáticas tras 8 meses (11 escuelas; 477 alumnos al cierre), ~USD 5 por estudiante (VERIFICADO en el PDF; preprint de 2024). Henkel et al., arXiv:2402.09809.
- **Khan Academy:**
  - Usarlo 30 min o más por semana se *asocia* con ~20% más de crecimiento en MAP; estudio del proveedor, solo ~9% alcanzó la dosis. https://blog.khanacademy.org/?p=18194
  - Diferencias en diferencias: 0.26 SD (EDM 2022).
- **Khanmigo (VERIFICADO en el PDF; sin revisión por pares):** Oreopoulos y Low (2026), EdWorkingPaper 26-1551 / NBER WP 35620, RCT por clúster en 18 escuelas medias de Tennessee (53 clústeres; 6,902 observaciones alumno-trimestre; cursos 2024-25 y 2025-26). Efecto de intención de tratar: +1.3 percentiles nacionales por trimestre; 0.049 SD (tabla) y 0.06 a 0.08 SD por año (texto); 0.14 SD con un año completo de participación activa. 96% lo usó al menos una vez y la mediana de uso fue ~1/3 de los días de práctica. https://edworkingpapers.com/ai26-1551. Según los umbrales de Kraft (2020; 0.05 a <0.20 = mediano), es un efecto mediano.
- **Alpha School ("2 Hour Learning") — SIN EVALUACIÓN INDEPENDIENTE:** sus cifras de crecimiento en MAP son autorreportadas, sin grupo control y con críticas sobre la métrica usada. Datos internos publicados por el NYT y reportados por Fortune (14-nov-2026) indican que solo 42% alcanzó la meta de 2x en matemáticas y lectura (SECUNDARIO). La colegiatura de ~USD 40,000 es SECUNDARIA. **No usar como evidencia.** https://www.theargumentmag.com/p/why-parents-love-a-school-with-bogus
- **Synthesis y Ad Astra:** sin evaluación independiente; la afirmación "mejor que 99.99%" es de la empresa y no tiene datos publicados (SECUNDARIO).

### B3. Tutores con SI generativa (2024-2026)

| Estudio | Diseño | Resultado | Lección de diseño |
|---|---|---|---|
| Banco Mundial, Edo (Nigeria); De Simone et al. (2025), WPS 11125 | RCT; 9 escuelas; 12 sesiones de 90 min en 6 semanas; 657 tratados y 671 control asignados; 759 con evaluación final | **0.31 SD** puntaje total; **0.238 SD** inglés; 0.206 SD examen del trimestre; 0.309 SD habilidades de SI; ~USD 48 por alumno. Mayor efecto en mujeres, en alumnos con mejor desempeño previo y de SES alto | La supervisión docente y los prompts para razonar importan; no beneficia más a los rezagados. https://documents.worldbank.org/curated/en/099548105192529324/pdf/IDU-c09f40d8-9ff8-42dc-b315-591157499be7.pdf |
| Kestin et al. (2025), *Sci. Rep.* 15:17458 | RCT cruzado, N=194, física en Harvard | 0.63 SD (regresión lineal); 0.73 a 1.3 SD (cuantílica) | Siete principios pedagógicos; la prueba fue inmediata (sin retención). https://www.nature.com/articles/s41598-025-97652-6 |
| Bastani et al. (2025), *PNAS* 122, e2422633122 | RCT, casi 1,000 alumnos de bachillerato (Turquía según la versión publicada) | GPT Base +48% en práctica y −17% en el examen sin SI (β=−0.054, p<0.05); GPT Tutor +127% en práctica y examen sin diferencia (β=−0.004) | **Sin guardas daña el aprendizaje.** https://hamsabastani.github.io/education_llm.pdf |
| Tutor CoPilot (Wang, Ribeiro, Robinson, Loeb, Demszky) | RCT por tutor; 783 tutores, 1,013 estudiantes, 4,136 sesiones | +4 pp de dominio (62%→66%; EE 0.015; p Romano-Wolf 0.010); +9 pp con tutores de baja calificación; ~USD 20 por tutor al año | La SI que apoya al humano es barata y mejora la pedagogía (~10% más preguntas de explicación). arXiv:2410.03017 (preprint) |
| LearnLM + Eedi (Google, 2025) | RCT exploratorio; N=165; 5 escuelas del Reino Unido | Transferencia 66.2% vs 60.7% con tutor humano (ATE +5.5 pp; intervalo creíble −1.4 a +12.4); 74.4% de borradores aprobados sin edición | SI supervisada por humanos. arXiv:2512.23633 |
| Eedi, segundo RCT (comunicado oct-2026) | 1,179 alumnos; 10 escuelas; 4 brazos | SI ≈ contenido estático en Star Maths; 94.7% de borradores aprobados sin cambios. Sin IC ni p publicados | https://www.eedi.com/news (comunicado, no revisión por pares) |
| Khanmigo (Tennessee) | RCT por clúster; 18 escuelas | 0.06–0.08 SD por año (texto); 0.049 SD (tabla) | Ver B2 |

No se encontró ningún RCT de SI tutora en escuelas de América Latina en 2025-2026 (NO VERIFICADO); el caso latinoamericano más cercano de plataforma adaptativa es PAM (Uruguay).

---

## C. Sistemas nacionales de referencia

El detalle por componente está en [`datos/modelos_paises.csv`](../../datos/modelos_paises.csv) (43 filas).

### C1. Finlandia
- **Qué es:** currículo nacional básico 2014 (vigente desde 2016) con 7 competencias transversales (*laaja-alainen osaaminen*): pensar y aprender a aprender; competencia cultural, interacción y expresión; cuidado de sí mismo y vida cotidiana; multialfabetización; competencia TIC; habilidades para el trabajo y emprendimiento; participación, incidencia y construcción de un futuro sostenible. VERIFICADO en el PDF finlandés de la OPH. https://www.oph.fi/sites/default/files/documents/perusopetuksen_opetussuunnitelman_perusteet_2014.pdf
- **Módulos multidisciplinarios:** cada escuela debe organizar al menos uno por año (folleto FNBE 2016, VERIFICADO). El folleto no usa el término "aprendizaje por fenómenos".
- **Resultados:** entre 2012 y 2022 el puntaje medio cayó más de 20 puntos en matemáticas, lectura y ciencias, y los alumnos bajo nivel 2 subieron 13 pp en matemáticas y 10 pp en lectura y ciencias (OCDE, factsheet, VERIFICADO). Los puntajes exactos (519 en 2012; 484 en 2022) son SECUNDARIOS.
- **Restricción de celulares:** ley aprobada en abril de 2025 y vigente desde agosto de 2025; el Ministerio debe evaluar efectos a fines de 2026 (SECUNDARIO; texto de la ley no abierto).
- **Qué tomar:** competencias transversales explícitas y un proyecto interdisciplinario anual; advertencia: un marco de competencias no garantiza resultados.

### C2. Singapur
- **21CC (VERIFICADO, MOE, actualizado 6-ene-2026):** 6 valores (respeto, responsabilidad, resiliencia, integridad, cuidado, armonía); 5 competencias socioemocionales; 3 emergentes (pensamiento crítico, adaptativo e inventivo; comunicación, colaboración y habilidades de información; alfabetización cívica, global e intercultural). https://www.moe.gov.sg/education-in-sg/21st-century-competencies
- **SkillsFuture Credit (Mid-Career):** S$4,000 para mayores de 40 desde el 1-may-2024; más de 36,000 ciudadanos y más de S$24 millones en reclamos en el primer año (VERIFICADO en respuesta parlamentaria del MOE, 25-sep-2025). https://www.moe.gov.sg/news/parliamentary-replies/20250925-career-impact-of-skillsfuture-credits-mid-career-training-allowance-and-level-up-programme
- **No verificados:** crédito inicial de S$500 (la página oficial no devolvió texto); 38 sectores del Skills Framework (SECUNDARIO); ratio actual de consejeros ECG (meta histórica de 1 por cada 5 escuelas secundarias, SECUNDARIO); Learning for Life; cifras de uso del Adaptive Learning System del SLS; PISA 2022 de Singapur (575/543/561, SECUNDARIO).
- **Qué tomar:** crédito individual con cifras de uso públicas; marco de valores y competencias por capas; adaptación acotada por asignatura.

### C3. Estonia
- **TI-Hüpe (programa estonio) (TI-Hüpe):** lanzado en feb-2025; ~5,000 docentes de media superior con ChatGPT desde ago-2025 y ~20,000 estudiantes desde ene-2026; 93 escuelas en la formación introductoria y utilidad de 4.02/5; proveedores OpenAI y Google. **Anthropic no aparece en el informe oficial.** Presupuesto: NO VERIFICADO. El informe anuncia una investigación de impacto, sin resultados independientes (VERIFICADO). https://tihupe.ee/
- **ProgeTiiger, Estrategia 2021-2035 y PISA 2022 de Estonia:** NO VERIFICADOS.
- **Qué tomar:** informe anual con metas, dos proveedores en paralelo, evaluación de impacto desde el inicio.

### C4. Corea del Sur
- Piloto de libros de texto con SI en el primer semestre de 2025 (inglés y matemáticas en 3º y 4º de primaria; inglés, matemáticas e informática en secundaria y bachillerato). El 4-ago-2025 la Asamblea Nacional los degradó de "libro de texto" a "material educativo", y perdieron su base legal y financiera; había ~800 mil millones de wones en riesgo. https://www.koreaherald.com/article/10546695
- SECUNDARIO: 3,849-3,870 escuelas (~32%) los eligieron al inicio; auditoría de dic-2025 (1.4093 billones de wones 2023-2025; 8.1% de estudiantes los usó ≥10 días); litigio de editoriales (jun-2026) y nuevo piloto previsto para 1S 2027. No hay cifras de adopción 2026 en fuente primaria (NO VERIFICADO).
- **Qué tomar:** no desplegar de arriba abajo sin piloto evaluado, respaldo legal y aceptación docente.

### C5. Alemania, Suiza y la formación dual en México
- **Alemania (VERIFICADO, BIBB Datenreport 2025):** 486,700 contratos de formación nuevos en 2024; 18.8% de las empresas forma aprendices (año 2023). https://www.bibb.de/dienst/publikationen/download/20621
- **Desempleo juvenil 15-24 (OIT, vía API del Banco Mundial; VERIFICADO):** Alemania 6.6% (2024), Suiza 8.2%, México 5.8%. Con definición distinta, no es comparable con ENOE.
- **Suiza:** "aprox. dos tercios" de los jóvenes eligen FP y ~250 profesiones (SECUNDARIO, SBFI 2025); % de empresas formadoras NO VERIFICADO.
- **BOP (Alemania):** análisis de potencial en 7º y jornadas de taller en 8º (SECUNDARIO; Richtlinie 2022 no revisada).
- **MMFD en Chihuahua:** la matrícula dual de Conalep pasó de 17 (2024) a 253 (2025) según El Diario de Chihuahua; otro reporte habla de ~200 (SECUNDARIO; confirmar con Conalep). No hay evaluación del MMFD (NO VERIFICADO). https://eldiariodechihuahua.mx/local/2025/oct/10/crece-31-matricula-en-conalep-chihuahua-738571.html

### C6. Reino Unido: Gatsby Benchmarks
- **Los 8 benchmarks (VERIFICADO, revisión 2024 "Good Career Guidance: The Next 10 Years"):** (1) programa estable de orientación; (2) aprender de la información sobre carreras y mercado laboral; (3) atender las necesidades de cada alumno; (4) vincular el currículo con las carreras; (5) encuentros con empleadores y empleados; (6) experiencias en centros de trabajo; (7) encuentros con educación superior y técnica; (8) orientación personal. Más de 4,700 escuelas, colegios y proveedores los usan. https://www.gatsbybenchmarks.org.uk/
- **Evidencia:**
  - CEC (2021), cohorte 2017/18: un benchmark adicional se asocia con +1.5% en odds de educación o empleo sostenido; para NEET confirmado, OR 0.92 (p=0.206, no significativo); de 0 a 100% de benchmarks, la proporción sin educación/empleo baja de 7.2% a 6.5%. https://www.careersandenterprise.co.uk/sites/cweb/files/zt0bgoa0/1488_destinations_report_v4.pdf. **Se descarta el "1.1 pp menos NEET por benchmark" que circuló: no está en la fuente.**
  - Mann et al. (2012), n=986: NEET 26.1% sin contactos con empleadores y 4.3% con 4 o más (correlacional; ≈83.5% menos). El "86%" no se sostiene. https://www.educationandemployers.org/wp-content/uploads/2014/06/media_release_neets_-_02.02.2012_final.pdf
  - Evaluación del piloto en el Noreste (16 escuelas, 2016-2019, Univ. de Derby): se puede avanzar en los 8 benchmarks en 2 años; no cuantifica NEET.
- **Qué tomar:** lista de verificación de 8 criterios y medición propia; no prometer reducción de NEET.

### C7. Australia
- *Marco australiano para la SI generativa en escuelas* (2023): 6 principios (enseñanza y aprendizaje; bienestar humano y social; transparencia; equidad; rendición de cuentas; privacidad, seguridad y protección) y 25 declaraciones guía (VERIFICADO en copia del PDF). https://www.education.gov.au/
- Siete capacidades generales del Currículo Australiano (SECUNDARIO; ACARA no leído); *Blueprint for Career Development* y *Future Ready* (SECUNDARIO).

### C8. Estados Unidos y redes escolares
- **P-TECH (IBM):**
  - MDRC, lotería en Nueva York (7 escuelas, VERIFICADO): +5 pp en título asociado a 7 años (hombres 13% vs 3%); doble inscripción 46% vs 20%; +38 pp en internados; sin diferencia significativa en graduación a 4 años. https://www.mdrc.org/work/publications/p-tech-9-14-pathways-success
  - Texas (MDRC, 2026): 34,941 alumnos en 65 escuelas; título asociado a 5 años 15% vs 2%; credencial 20% vs 4%; graduación 86.8% vs 73.3%; ingresos del año 6 +USD 2,045. **Diseño no aleatorio**: no citar como efecto causal. https://www.mdrc.org/sites/default/files/P-TECH_in_Texas_2026.pdf
- **Knowledge in Action (aprendizaje por proyectos en AP):** RCT con 74 escuelas; año 1 +4 pp en calificación calificatoria (35.1% vs 31.1%; ES 0.264; n=3,645) y +7.6 pp entre quienes presentaron el examen (VERIFICADO). Financiado por Lucas Education Research. https://files.eric.ed.gov/fulltext/ED616435.pdf
- **Big Picture Learning / The Met, High Tech High, Minerva, École 42:** sin evaluación independiente verificada. Las cifras de The Met (96% de graduación, 98% de admisión postsecundaria en la cohorte inaugural) son autorreportadas. Admisión de Minerva ≈3.04% en otoño de 2024 (SECUNDARIO); 42 Network "más de 50 campus en más de 30 países" (sitio oficial); campus en México NO VERIFICADO. No se encontró evaluación de High Tech High (el RCT de la literatura es de Knowledge in Action).

### C9. América Latina
- **Uruguay (Plan Ceibal):** PAM +0.2 SD (ver B2); el efecto de las laptops en Uruguay NO VERIFICADO (Cristia et al. 2017 es de Perú).
- **Brasil (Ceará/Sobral, PAIC 2007):** 18% de la cuota estatal del ICMS se reparte según desempeño educativo (Ley 14.023/2007); Sobral obtuvo 9.1 en el IDEB de 5º grado en 2017 y Ceará tuvo el mayor aumento nacional del IDEB 2005-2017 (VERIFICADO, Banco Mundial). https://documents1.worldbank.org/curated/en/281071593675958517/pdf/The-State-of-Ceara-in-Brazil-is-a-Role-Model-for-Reducing-Learning-Poverty.pdf
- **Colombia:** Ser Pilo Paga elevó 56.5% a 86.5% la inscripción inmediata y 46% la diversidad en universidades privadas de alta calidad (VERIFICADO; AEJ: Economic Policy 2020, DOI 10.1257/pol.20180131); graduación NO VERIFICADA. SENA y Jóvenes en Acción: cifras de Attanasio et al. (2017) no coinciden entre fuentes (SECUNDARIO).
- **Chile:** Mi Futuro y educación técnico-profesional: ver sección E (24% de la matrícula media, no ~40%; SECUNDARIO).

---

## D. Evidencia de "qué funciona" para el pilar 3

### D1. EEF Teaching and Learning Toolkit (VERIFICADO en copia archive.org del 2026-11-07; el sitio vivo dio 403)

Base: https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/ (agregar el slug de cada estrategia). El costo es una categoría del EEF.

| Estrategia | Meses adicionales | Costo | Estudios | Actualización |
|---|---|---|---|---|
| Metacognición y autorregulación | +8 | muy bajo | 355 | may-2025 |
| Comprensión lectora | +7 | muy bajo | 184 | oct-2025 |
| Feedback | +6 | muy bajo | 155 | jun-2021 |
| Tutoría entre pares | +6 | muy bajo | 145 | may-2025 |
| Tutoría individual | +5 | moderado (15 h subsidiadas: £167-£180) | 123 | jul-2021 |
| Aprendizaje por dominio (mastery) | +5 | muy bajo | 80 | sep-2021 |
| Aprendizaje colaborativo | +5 | muy bajo | 111 | jul-2021 |
| Tareas para casa | +5 | muy bajo | 43 | ago-2021 |
| Fonética | +5 | muy bajo (SECUNDARIO) | 228 | oct-2025 |
| Tutoría en grupos pequeños | +4 | bajo | 62 | jul-2021 |
| Asistentes de enseñanza | +4 | moderado | 65 | jun-2021 |
| Aprendizaje socioemocional | +3 | muy bajo | 119 | may-2025 |
| Tamaño de clase | +1 | muy alto | 63 | oct-2025 |
| Agrupamiento por habilidad (setting/streaming) | 0 | muy bajo | 58 | jul-2021 |
| Intervenciones de aspiraciones | sin cifra ("impacto poco claro") | muy bajo | n.d. | oct-2025 |

No se pudieron confirmar: tecnología digital (~+4 meses según una fuente secundaria), aprendizaje basado en proyectos o problemas, desarrollo profesional, repetir curso y aprendizaje inicial de matemáticas (las páginas dieron 404 en archive.org).

### D2. Hattie, Visible Learning y críticas
- **Feedback (VERIFICADO):** d=0.79 en 196 estudios y 6,972 tamaños de efecto (Hattie y Timperley, 2007, *Review of Educational Research* 77(1):81-112, DOI 10.3102/003465430298487). La revisión de Wisniewski, Zierer y Hattie (2020, *Frontiers in Psychology*) da **d=0.48** (IC 0.44-0.51; 435 estudios; N>61,000). Usar 0.48. https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2019.03087/full
- **Visible Learning: The Sequel (2023):** más de 2,100 meta-análisis (SECUNDARIO, 4 fuentes). El número de influencias, el top 10 con d y las cifras de eficacia colectiva docente (1.57) y de expectativas del alumno (1.33) NO se verificaron (MetaX carga por JavaScript).
- **Críticas metodológicas (SECUNDARIO; no se leyeron los textos):** Bergeron y Rivard (2017), *McGill Journal of Education* 52(1):237-246 ("pseudociencia con datos reales", desde la perspectiva de un estadístico; https://mje.mcgill.ca/article/view/9475); Simpson (2017), "The misdirection of public policy", *Journal of Education Policy* (la cita "Educational Research 59(4)" que circuló no está verificada); Wecker, Vogel y Hetmanek (2017), *Zeitschrift für Erziehungswissenschaft*. Slavin (2018) no se encontró.
- **Interpretación de efectos (VERIFICADO en la versión de trabajo):** Kraft (2020), *Educational Researcher* 49(4):241-253, DOI 10.3102/0013189X20912798, propone para estudios causales con pruebas estandarizadas: <0.05 pequeño; 0.05 a <0.20 mediano; ≥0.20 grande; los cortes de Cohen (0.2/0.5/0.8) son demasiado exigentes para intervenciones reales. Los umbrales no aparecen en el abstract publicado.
- **Otros resultados verificados:** Freeman et al. (2014), PNAS: aprendizaje activo en STEM +0.47 SD en exámenes (225 artículos; reprobación 34%→22%; el OR=1.95 no se encontró). Kingston y Nash (2011): evaluación formativa d=0.20 en 13 estudios (SECUNDARIO). Black y Wiliam (1998): 0.4 a 0.7 (SECUNDARIO; texto no leído).

### D3. What Works Clearinghouse (VERIFICADO)
- **Reading Recovery (2013):** efectos positivos en lectura general, +27 percentiles (rango +19 a +38; 3 estudios y 227 alumnos). https://ies.ed.gov/ncee/wwc/Docs/InterventionReports/wwc_readrecovery_071613.pdf
- **Saxon Math (2017):** efectos mixtos, +8 percentiles (5 estudios; 8,855 alumnos).
- **Cognitive Tutor (2016):** ver B2.
- **Guías de práctica:** *Foundational Skills to Support Reading* (NCEE 2016-4008): evidencia **fuerte** en segmentar sonidos y relacionarlos con letras y en decodificación; *Teaching Strategies for Improving Algebra Knowledge* (NCEE 2015-4010): Minimal/Minimal/Moderate, **ninguna fuerte**; *Developing Effective Fractions Instruction* (NCEE 2010-4039): ninguna fuerte.
- Success for All y las guías *Using Technology to Support Postsecondary Student Learning* y *Assisting Students Struggling with Mathematics*: NO VERIFICADOS.

### D4. Coaching docente y TaRL
- **Coaching (VERIFICADO en sesión previa):** Kraft, Blazar y Hogan (2018), *Review of Educational Research* 88(4):547-588, meta-análisis de 60 estudios causales.

  | Medida | Efecto |
  |---|---|
  | Práctica docente | 0.49 SD |
  | Aprendizaje de los alumnos | 0.18 SD |
  | Pruebas estatales | 0.12 SD |
  | Programas grandes: práctica / aprendizaje | 0.34 SD / 0.10 SD |

  Más horas de coaching no se asocian con más efecto. https://www.matthewakraft.com/s/Kraft-Blazar-Hogan-2018-Teacher-Coaching-RER.pdf. Que la SI califique clases está NO VERIFICADO (arXiv 2306.03090).
- **Teaching at the Right Level (TaRL):** 0.08 a 0.71 SD en seis RCTs (India, Kenia y Ghana; Angrist et al., Botswana) y 0.42 SD con plena adopción en un análisis agrupado de 8 brazos (~75,000 alumnos). Escalado en Zambia (más de 250,000 niños) y Botswana. https://www.povertyactionlab.org/case-study/teaching-right-level-improve-learning ; https://files.eric.ed.gov/fulltext/ED629203.pdf

---

## E. Orientación vocacional basada en datos (pilar 2)

### E1. Portales de información sobre carreras
- **IMCO Compara Carreras 2026 (VERIFICADO en la metodología):** 65 licenciaturas y 14 programas de TSU; microdatos de la ENOE (2T2025, 3T2025, 4T2025 y 1T2026); clasificación CMPE 2016 y 1,538 pares carrera-ocupación SINCO 2019 revisados a mano; solo se publica un campo con coeficiente de variación ≤15%; ocupados con 30 o más horas semanales; ingresos ajustados por subreporte con la ENIGH. **No hay desglose por entidad ni mención de Chihuahua.** Ejemplo: Matemáticas, $29,887 al mes, 42,023 personas, informalidad 22.7% y 69.6% trabaja en su área. A nivel nacional, 54% de los profesionistas trabaja en algo no vinculado con su carrera (página de IMCO). No se halló evaluación de uso ni de impacto. https://comparacarreras.imco.org.mx
- **Chile, Mi Futuro (mifuturo.cl):** portal de Mineduc/SIES con buscadores de carreras, instituciones y empleabilidad e ingresos (VERIFICADO el contenido). 264 carreras genéricas y 1,740 combinaciones carrera-institución; creado en 2011 (SECUNDARIO). https://www.mifuturo.cl
- **Perú, Ponte en Carrera:** portal de Minedu, MTPE e IPAE lanzado en julio de 2015 (SECUNDARIO; la página oficial estaba bloqueada). No se encontró evaluación causal ni experimento de MineduLAB sobre el portal. Un análisis descriptivo concluye que solo 62% de las combinaciones universidad-carrera tiene retorno positivo (Yamada, Lavado y Oviedo; SECUNDARIO).
- **Colombia, Observatorio Laboral para la Educación (OLE):** cruza SNIES, PILA y UGPP (SECUNDARIO); portal no leído (DNS).
- **Otros (SECUNDARIOS):** Discover Uni (Reino Unido), College Scorecard (EE.UU.; actualización del 23-mar-2026), QILT (Australia) y el Observatorio Laboral del SNE de la STPS (México; certificado vencido, sin cifras por entidad verificadas).

### E2. Evidencia de que la información cambia decisiones

| Estudio | Resultado | Estado y fuente |
|---|---|---|
| Jensen (2010), República Dominicana, RCT | +0.20 a 0.35 años de escolaridad en 4 años con un guion de 7 oraciones sobre salarios (varones de 8º grado). *QJE* 125(2):515-548 | VERIFICADO en sesión previa. https://haushofer.ne.su.se/ec2303/Lecture%208%20-%20Education/Non-required%20papers/Jensen_QJE_2010.pdf |
| Hastings, Neilson y Zimmerman (2015), Chile, RCT | Divulgar ingresos y costos redujo 4.6% la demanda por programas de bajo retorno entre alumnos de bajo nivel socioeconómico; sobreestimación de ingresos >100% en programas de bajo ingreso; no cambió la matrícula total | VERIFICADO en el PDF (NBER WP 21300). El texto no menciona mifuturo.cl. https://www.nber.org/papers/w21300 |
| Evans y Méndez Acosta (2024), CGD WP 699 | 13 estudios: creencias ES 0.08; participación escolar 0.02; aprendizaje 0.05 | VERIFICADO en sesión previa. https://www.cgdev.org/publication/changing-perceptions-educational-returns-low-and-middle-income-countries-meta-analysis |
| Avitabile y de Hoyos (2018), México | +0.23 SD en examen nacional; alumnos sobreestimaban el ingreso universitario (hombres 27%, mujeres 37%). *J. Dev. Econ.* 135:318-348 | SECUNDARIO (citado por Evans y Méndez Acosta) |
| Neilson et al. (2018), Perú | Deserción −1.8 pp (urbano) y −7.2 pp (rural); costo marginal ~5 centavos de dólar por alumno | SECUNDARIO |
| Kudashvili y Todua (2022), Georgia | +14 pp de alumnos que cambian a carreras con mayor empleabilidad | SECUNDARIO |
| Bernal et al. (2022), Colombia | +4 a 6 pp de matrícula terciaria | SECUNDARIO |
| Bonilla, Bottan y Ham (2017), Bogotá, RCT | Efectos pequeños en matrícula; más elección de universidades selectivas; solo 7.7% conocía el OLE | VERIFICADO en el PDF. https://gobierno.uniandes.edu.co/wp-content/uploads/DT-50.pdf |
| Hurwitz y Smith (2018), College Scorecard | +2.4% de envíos de puntajes SAT por cada +10% de ingreso reportado | SECUNDARIO |
| Conlon (2021), *J. Human Resources* | +9 pp de probabilidad de elegir la carrera sobre la que se dio información salarial | SECUNDARIO |
| Wiswall y Zafar (2015), *Review of Economic Studies* 82(2) y Baker, Bettinger, Jacob y Marinescu (2018), *Econ. of Education Review* 65 | El efecto numérico no se pudo leer | Referencias SECUNDARIAS (Wiswall y Zafar no es del QJE) |

### E3. Implicaciones para el pilar 2
1. Medir primero las creencias del alumno sobre salarios y empleo y mostrarle la diferencia con los datos reales (Hastings et al., 2015; Avitabile y de Hoyos, 2018).
2. IMCO no publica por entidad: hay que replicar su metodología con la ENOE para Chihuahua y comprobar cuántas carreras cumplen el criterio CV ≤15%.
3. Mostrar rangos (P25, mediana, P75) y no un punto, e incluir informalidad y "trabaja en lo que estudió".
4. Publicar no basta: solo 7.7% de los estudiantes de Bogotá conocía el OLE; llevar la información al aula y a la decisión.
5. Esperar efectos pequeños pero baratos; no promete cambiar la matrícula total.
6. Guiar sin imponer: los estudios corrigen sesgos de información y no restringen opciones.

---

## F. Guardrails de diseño para tutores con SI (respaldados en evidencia)

| # | Guardrail | Evidencia | Estado |
|---|---|---|---|
| G1 | **Solución de referencia y verificación.** El tutor recibe la solución validada de cada problema y pistas; no entrega la respuesta completa | GPT Base acierta solo ~51% de las veces (error lógico 42%, aritmético 8%); el prompt de GPT Tutor incluye la solución "para mitigar alucinaciones". Bastani et al. (2025), PNAS. https://hamsabastani.github.io/education_llm.pdf | VERIFICADO |
| G2 | **Anti-atajo socrático.** No dar la respuesta final en práctica; pedir razonamiento o pasos | GPT Base: +48% en práctica y −17% en examen; GPT Tutor: +127% y examen sin diferencia (Bastani). Pedir explicaciones mejora la comprensión; pedir soluciones cubre más temas con menos profundidad, y 42% de los mensajes de solución se enviaron sin intento previo (Lehmann et al., 2025, arXiv:2409.09047, N=107 y 69 en laboratorio) | VERIFICADO |
| G3 | **Medir el aprendizaje sin asistencia.** El examen final se hace sin SI | Fan et al. (2025), BJET 56(2):489-530, N=117: el ensayo mejora con ChatGPT (F=4.549, p=0.005), pero conocimiento (p=0.438) y transferencia (p=0.996) no. OCDE (2026), *Digital Education Outlook*: mejora del desempeño "sin ganancias de aprendizaje correspondientes" | VERIFICADO |
| G4 | **Andamiaje secuencial por partes.** Guiar parte por parte; el prompt solo no basta | Kestin et al. (2025), N=194: un prompt "no logró dar estructura suficiente" en problemas de varias partes. https://www.nature.com/articles/s41598-025-97652-6 | VERIFICADO |
| G5 | **Principios pedagógicos explícitos.** Aprendizaje activo, carga cognitiva, mentalidad de crecimiento, andamiaje, exactitud, retroalimentación oportuna y ritmo propio | Siete principios de Kestin et al.; 83% de los alumnos juzgó las explicaciones tan buenas o mejores que las de instructores humanos. El texto completo del prompt está en material suplementario (NO VERIFICADO) | VERIFICADO |
| G6 | **Humano en el circuito.** El docente revisa los borradores antes de que lleguen al alumno | LearnLM+Eedi (N=165): 74.4% de borradores aprobados sin edición; transferencia 66.2% vs 60.7% con tutor humano (intervalo creíble −1.4 a +12.4; cruza 0). Nigeria: efecto del paquete con docente | VERIFICADO |
| G7 | **SI que apoya al tutor humano.** Sugerencias en vivo al tutor, no al alumno | Tutor CoPilot (783 tutores, 1,013 estudiantes): +4 pp; +9 pp con tutores de baja calificación; ~USD 20 por tutor al año. arXiv:2410.03017 (preprint) | VERIFICADO |
| G8 | **Piloto con supervisión docente y prompts de razonamiento.** | Nigeria: 0.31 SD total y 0.238 SD en inglés; ~USD 48 por alumno; documento de trabajo sin revisión por pares | VERIFICADO |
| G9 | **Calibrar la confianza del alumno.** Mostrar el desempeño real frente a la percepción | En Bastani, los alumnos con GPT Base no percibieron que aprendían menos. Lee et al. (2025, CHI): mayor confianza en la SI se asocia con menos pensamiento crítico (N=319; 936 ejemplos; encuesta de autorreporte; abstract literal NO VERIFICADO) | VERIFICADO / parcial |
| G10 | **Dificultad deseable.** Dejar intentar antes de dar pistas | Falla productiva g=0.36 (IC 0.20-0.51; 53 estudios). Sinha y Kapur (2021). Cuidado en grados 2 a 5 | VERIFICADO (abstract) |
| G11 | **Edad mínima y datos de menores.** Uso independiente desde los 13 años; validación ética previa a la adopción | UNESCO (2023): "The minimum threshold should be 13 years of age"; COPPA (EE.UU.) <13. **LFPDPPP (2025) no tiene artículo específico de menores**; la protección de datos de niñas, niños y adolescentes está en la LGDNNA, art. 76 (intimidad y protección de datos), y el art. 77 se refiere a medios. No se hallaron lineamientos del INAI sobre plataformas educativas (NO VERIFICADO) | VERIFICADO |
| G12 | **No usar la evidencia de modos comerciales como prueba.** OpenAI Study Mode (29-jul-2025), Claude Learning mode (abr-2025; abierto el 14-ago-2025), Google Guided Learning (6-ago-2025) | Sin evaluación independiente encontrada | SECUNDARIO |
| G13 | **No sobreinterpretar estudios preliminares.** Kosmyna et al. (arXiv:2506.08872), N=54 (18 en la sesión 4), preprint | Señal exploratoria de menor conectividad EEG y peor recuerdo de citas con LLM; no es evidencia causal de aprendizaje | VERIFICADO (página arXiv) |
| G14 | **Evaluar a escala con RCT desde el piloto.** Esperar efectos menores a escala | Tutoría: 0.55→0.14 SD (Kraft et al., 2024). Khanmigo: efecto pequeño con 18 escuelas. Corea: libros de texto de SI degradados | VERIFICADO |

**Orden de prioridad recomendado:** G1, G2, G3, G6, G4, G5, G7, G9, G10, G11, G14.

---

## Correcciones a cifras del avance previo

1. **Bastani:** el 8% era solo el error aritmético; el error total de GPT Base es cercano al 49%. La corrección de PNAS (doi:10.1073/pnas.2518204122) es un error de afiliación, sin cambio de resultados.
2. **EEF metacognición:** +8 meses (no +7).
3. **Cepeda 2006:** 317 experimentos en 184 artículos (no "254 estudios"). **Cepeda 2008:** 20-40% a 5-10% (no 10-20%).
4. **Adesope 2017:** el g=0.61 NO se pudo confirmar.
5. **Kulik 1990:** 0.52 VERIFICADO (108 evaluaciones).
6. **Nickow et al.:** 0.288 en la versión publicada (0.37 era NBER 2020).
7. **Kraft et al. 2024:** 0.55 y 0.14 VERIFICADOS.
8. **Khanmigo:** el resumen que daba "ganancias similares a Khan Academy sin SI" no se confirmó; el efecto reportado es positivo y pequeño.
9. **Nigeria:** inglés 0.238 SD (no un rango 0.21-0.30). Los autores del PDF son De Simone, Tiberti, Barron Rodriguez, Manolio, Mosuro y Dikoru.
10. **Gatsby:** no existe el "1.1 pp menos NEET por benchmark"; el "86%" es 83.5% con los datos de Mann et al.
11. **Estonia:** el programa TI-Hüpe (programa estonio) menciona a OpenAI y Google, no a Anthropic.
12. **P-TECH:** el "casi duplicó graduación" es de CUNY ASAP. En Texas, el "más de cinco veces" se refiere a cualquier credencial.
13. **Chile:** educación técnico-profesional = 24% de la media (no ~40%); Mi Futuro creado en 2011 (SECUNDARIO).
14. **Hastings et al.:** el texto no confirma el uso de Mi Futuro.
15. **Wiswall y Zafar:** *Review of Economic Studies*, no QJE. **Baker et al.:** Baker, Bettinger, Jacob y Marinescu.
16. **Ponitz:** *Developmental Psychology* 45(3) (2009), no ECRQ 24:141-158.
17. **Scherer et al.:** *Journal of Educational Psychology*, no *Psychological Bulletin*.
18. **PISA 2025:** el Vol. I ya está publicado (2026). **WWC álgebra:** ninguna recomendación fuerte.
19. **Lee et al.:** no hay coautoría de Carnegie Mellon verificada.
20. **Número de fascículo de Bastani (PNAS 122):** las fuentes dan 26 y 34; citar solo "122, e2422633122".

---

## PENDIENTE (no verificado en esta sesión)

**Marcos y taxonomía**
- Versión 2020 y revisión 2025 de CASEL; d=0.57 de Durlak y 0.23 de Taylor (no están en los abstracts).
- Edades de aplicación de NIH Toolbox (Flanker y DCCS), HTKS, Digit Span, Stroop y BRIEF-2; rangos de edad de Cornell y Watson-Glaser; instrumento de calibración de confianza en matemáticas (Stankov y Lee 2008 usa TOEFL).
- Licencia y totales exactos de ESCO; tabla SINCO–CIUO-08; CMO de la STPS.
- Edición 2026 del WEF; actualizaciones 2025-2026 de los marcos UNESCO; posición exacta de México en pensamiento creativo; participación de México en el SSES.

**Sistemas nacionales**
- Singapur: S$500 inicial, 38 sectores, ECG (ratio actual), Learning for Life, cifras del SLS y PISA 2022.
- Estonia: presupuesto de TI-Hüpe (programa estonio), ProgeTiiger, estrategia 2021-2035, PISA 2022.
- Corea 2026: adopción y auditoría en fuente primaria.
- Suiza: SBFI 2025 (dos tercios, 250 profesiones, % de empresas formadoras); BOP 2022; evaluación del MMFD y cifras de Conalep Chihuahua.
- Australia: siete capacidades (ACARA), Blueprint y Future Ready.
- Big Picture Learning (escuelas, evaluación independiente), High Tech High, Minerva (CLA+ y admisión oficial), 42 en México, costo de Alpha desde su sitio oficial.
- Plan Ceibal: N de PAM, cobertura de laptops y costo; Ceará: Lautharte y Niederle no se encontró con esos autores (existe Loureiro, Cruz y Lautharte, Banco Mundial WP 9509).
- Colombia: graduación de Ser Pilo Paga, SENA, Jóvenes en Acción (Attanasio et al. 2017), Orientación Socio Ocupacional del MEN y OLE.

**Evidencia**
- EEF: tecnología digital, aprendizaje basado en proyectos, desarrollo profesional, repetir curso y aprendizaje inicial de matemáticas.
- Adesope 2017 (g global); Hattie Sequel (número de influencias, top 10, feedback); Black y Wiliam 1998 y Kingston y Nash 2011 (texto original); Freeman OR=1.95; Success for All.
- Críticas a Hattie: texto de Bergeron y Rivard, Simpson, Wecker y Slavin.
- Wiswall y Zafar, Baker et al., Conlon y Hurwitz y Smith: efectos numéricos en el texto original.
- IMCO: comunicado PDF 2026 (ilegible), la calculadora de inversión, y datos por entidad (hay que construirlos con ENOE).
- Mi Futuro: año de creación, visitas y metodología oficial del SII; Ponte en Carrera y OLE: páginas oficiales.
- SI: abstract literal de Lee et al.; revista de Tutor CoPilot y Lehmann; texto del prompt de Kestin (material suplementario); estado 2026 de Kosmyna; reglamento o lineamientos del INAI sobre datos de menores.

---

## URLs útiles

- Taxonomía y marcos: https://www.oecd.org/content/dam/oecd/en/publications/reports/2026/05/pisa-2025-assessment-and-analytical-framework_3abce6d6/86c36975-en.pdf ; https://www3.weforum.org/docs/WEF_Future_of_Jobs_Report_2025.pdf ; https://doi.org/10.54675/JKJB9835 ; https://doi.org/10.1787/65cd27d4-en
- SI tutora: https://hamsabastani.github.io/education_llm.pdf ; https://www.nature.com/articles/s41598-025-97652-6 ; https://arxiv.org/abs/2410.03017 ; https://arxiv.org/abs/2512.23633 ; https://edworkingpapers.com/ai26-1551 ; https://documents.worldbank.org/curated/en/099548105192529324/pdf/IDU-c09f40d8-9ff8-42dc-b315-591157499be7.pdf
- Evidencia: https://edworkingpapers.com/ai24-1031 ; https://www.matthewakraft.com/s/Kraft-Blazar-Hogan-2018-Teacher-Coaching-RER.pdf ; https://www.nber.org/papers/w21300 ; https://gobierno.uniandes.edu.co/wp-content/uploads/DT-50.pdf
- Modelos: https://www.gatsbybenchmarks.org.uk/ ; https://tihupe.ee/ ; https://www.mdrc.org/sites/default/files/P-TECH_in_Texas_2026.pdf ; https://comparacarreras.imco.org.mx
