# Cifras para el pitch de Sinapsis

Fecha: 28-nov-2026. Todo el material de `docs/` revisado. Las 12 cifras del top se reabrieron hoy en su fuente.

**Marcas.** (V) = la fuente se abrió hoy y el texto dice eso. (V, archivo) = igual, pero se leyó una copia de web.archive.org porque el sitio vivo bloquea. (doc) = viene de `docs/` y hoy no se pudo reabrir. (prensa) = nota de periódico.

**Cómo se verificó.** Se descargó cada PDF y se extrajo su texto. Las cifras de PISA, Bastani, Banco Mundial, SEP, PLANEA, WEF, Kraft y la gráfica 11 de INEGI se leyeron en el documento mismo. Los números de página son de la página del PDF, salvo que se diga otra cosa.

Reglas: nada de rankings de alumnos. No presentes una cifra de otro país como resultado de Sinapsis. Di siempre la edad y el país del estudio.

---

## 1. Top 12 para diapositivas

Orden por uso: problema (1–4, 11), solución y diseño (5, 6, 12), evidencia (7, 9, 10) y costo (7, 8).

| # | Sirve para | Frase para la diapositiva | Cifra exacta | Fuente y URL | Dónde en `docs/` | Marca |
|---|---|---|---|---|---|---|
| 1 | Problema | México: 388 puntos en matemáticas; la OCDE, 463. | Matemáticas México 388, OCDE 463 (también lectura 408 vs 461, ciencias 414 vs 482). PISA 2025. | OCDE, *PISA 2025 Results (Volume I)*, Tabla I.1, p. 30 del PDF (impresa 28). https://www.oecd.org/content/dam/oecd/en/publications/reports/2026/09/pisa-2025-results-volume-i_5265bfb1/73451bc5-en.pdf | `investigacion/chihuahua/00_resumen_ejecutivo.md` §1; `chihuahua/05_resultados_diagnostico_docentes.md` §1.1; `datos/indicadores_educativos_chihuahua.csv` | (V) |
| 2 | Problema | Solo 30% llega al nivel 2 en matemáticas. | 30% de los alumnos de México alcanza al menos el nivel 2 en matemáticas; promedio OCDE, 65%. | OCDE, nota país México, PISA 2025, p. 5 impresa (6 del PDF). https://www.oecd.org/content/dam/oecd/en/publications/reports/2026/09/pisa-2025-results-volume-i-country-notes_88d1164e/mexico_40016e3e/85702d30-en.pdf | `chihuahua/00_resumen_ejecutivo.md` §1; `chihuahua/05_...` §1.1 | (V) |
| 3 | Problema | Chihuahua, 6º: 63.7% en nivel insuficiente en matemáticas (2018). | Nivel I (insuficiente) en matemáticas: Chihuahua 63.7%, nacional 59.1%. PLANEA 6º de primaria 2018. | INEE/Mejoredu, PLANEA 2018, resultados Chihuahua, p. 42. El host original ya no resuelve; se leyó la copia: https://web.archive.org/web/2023/https://historico.mejoredu.gob.mx/wp-content/uploads/2019/01/PLANEA06_Resultados_Chihuahua_20181130.pdf | `chihuahua/00_resumen_ejecutivo.md` §1; `chihuahua/05_...` §1.2 | (V, archivo). Es de 2018: dilo. |
| 4 | Problema | 44% de las escuelas básicas de Chihuahua son multigrado. | 2,358 escuelas multigrado de básica, 44% del total (ciclo 2021-2022). | SEP, Estrategia Estatal de Formación Continua Chihuahua 2023, pp. 9–10. https://formacioncontinua.sep.gob.mx/storage/recursos/ESTR_ESTAT_MAP_23/pIPT4AJypY-Estrategia%20Estatal%20Chihuahua%202023%20310823vf.pdf | `chihuahua/05_...` (apartado de escuelas multigrado); `chihuahua/00_resumen_ejecutivo.md` §1 | (V). Es de 2021-22. |
| 5 | Solución (diseño) | Tutor sin guardas: 17% menos en el examen sin ayuda. | Con acceso libre a un modelo generativo: +48% en la práctica y −17% en el examen sin acceso. Con pistas del maestro (+127% en práctica) el examen no cambió de forma significativa (−0.004). Casi 1,000 alumnos de bachillerato, Turquía. | Bastani et al., PNAS 2025, pp. 1, 5, 10 y 11 del PDF del autor. https://hamsabastani.github.io/education_llm.pdf (DOI 10.1073/pnas.2422633122) | `investigacion/02-evidencia-voz-papel-y-misiones.md` §7; `investigacion/README.md` §3; `chihuahua/00_resumen_ejecutivo.md` §5; `chihuahua/02_modelos_internacionales_y_evidencia.md` | (V). El −17% es del brazo sin guardas. |
| 6 | Solución | Metacognición: +8 meses de progreso (355 estudios). | +8 meses de progreso adicional, 355 estudios; actualización de mayo 2025. | EEF, Teaching and Learning Toolkit, "Metacognition and self-regulation". https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/metacognition-and-self-regulation | `alcance.md`; `chihuahua/00_resumen_ejecutivo.md` §5; `chihuahua/02_...` A4 | (V, archivo). El sitio vivo da 403. |
| 7 | Evidencia y costo | Pistas con el maestro dentro: 0.31 DE en seis semanas. | 0.31 DE en el puntaje total (inglés 0.238 DE). 12 sesiones de 90 min en 6 semanas. Costo del piloto: unos 48 dólares por alumno (el texto dice "$"). Bachillerato, Nigeria. | Banco Mundial, De Simone et al., WPS 11125, 2025: resumen y pp. 4, 13, 14 y 19. https://documents.worldbank.org/curated/en/099548105192529324/pdf/IDU-c09f40d8-9ff8-42dc-b315-591157499be7.pdf | `02-evidencia-...` §7; `chihuahua/00_resumen_ejecutivo.md` §5; `chihuahua/02_...` B | (V). La moneda del "$48" no está escrita en el texto. Documento de trabajo, sin revisión por pares. |
| 8 | Costo | Un modelo que apoya al tutor: +4 puntos, 20 dólares al año. | +4 puntos porcentuales de dominio (62%→66%). Costo anual de unos 20 dólares por tutor. 783 tutores y 1,013 alumnos con sesiones. | Wang, Ribeiro, Robinson, Loeb y Demszky, Tutor CoPilot, arXiv 2410.03017, texto completo en HTML. https://arxiv.org/abs/2410.03017 | `chihuahua/00_resumen_ejecutivo.md` §5; `chihuahua/02_...` (tabla de RCT) | (V). Preprint. El costo es por tutor, no por alumno. |
| 9 | Evidencia | Enseñar al nivel real del niño: de 0.08 a 0.71 DE. | Seis RCT previos citados por J-PAL (India, Kenia y Ghana): de 0.08 a 0.71 DE. | J-PAL, "Tailoring instruction to students' learning levels to increase learning". https://www.povertyactionlab.org/policy-insight/tailoring-instruction-students-learning-levels-increase-learning | `02-evidencia-...` §5; `chihuahua/02_...` D4 | (V). Rango amplio: usa "hasta" con cuidado. |
| 10 | Evidencia | Programa adaptativo en India: 0.36 DE en matemáticas, 4.5 meses. | 0.36 DE en matemáticas y 0.22 DE en hindi tras 4.5 meses de acceso (efecto de la lotería). | Muralidharan, Singh y Ganimian, NBER w22923 / AER 2019. https://www.nber.org/papers/w22923 | `02-evidencia-...` §5 | (V). Usa el efecto de la lotería, no los 0.59 por variables instrumentales. |
| 11 | Problema (futuro) | 39% de las habilidades centrales cambia de aquí a 2030. | 39% de las habilidades centrales cambiará a 2030 (44% en 2023; 57% en 2020). México: 40%. | WEF, *Future of Jobs Report 2025*, pp. 32 y 34 del PDF (Fig. 3.2). https://www3.weforum.org/docs/WEF_Future_of_Jobs_Report_2025.pdf | `chihuahua/00_resumen_ejecutivo.md` §6; `chihuahua/02_...` A2 | (V). Es expectativa de empleadores. |
| 12 | Diseño y límites | Modelo chino: 1.º–2.º sin tarea escrita; 3.º–6.º, promedio de 60 min al día (todas las materias). | "小学一、二年级不布置家庭书面作业" y "小学三至六年级书面作业平均完成时间不超过60分钟". Política de doble reducción, 26-jul-2021. | Oficina General del PCCh y del Consejo de Estado, texto reproducido en https://www.csdp.edu.cn/article/7676.html (§II, punto 5) | `01-china-tecnologia-fuera-de-la-pantalla.md` §8; `05-china-ciclo-completo-primaria-y-universidad.md` §1.4; `AGENTS.md` | (V). Es un promedio diario del conjunto de tareas escritas, no por materia. |

Fuera del top: la cifra de Rori (0.36 en el PDF; el resumen de arXiv dice 0.37; ver respaldo 15) y la de PISA 2022 en creatividad (la página de la OCDE bloquea la descarga).

---

## 2. Cifras de respaldo (para responder preguntas)

Hasta 25. Con la fuente y la marca.

**Aprendizaje y contexto (México y Chihuahua)**

| # | Cifra | Fuente | Marca |
|---|---|---|---|
| 1 | Eficiencia terminal en media superior, 2023/24: Chihuahua 72.1%, nacional 76.3%. | SEP, *Principales cifras 2024-2025*, p. 39. https://www.planeacion.sep.gob.mx/Doc/estadistica_e_indicadores/principales_cifras/principales_cifras_2024_2025_bolsillo.pdf (su certificado está incompleto; se bajó con `curl -k`) | (V) |
| 2 | Abandono en media superior, 2023/24: Chihuahua 10.7%, nacional 11.3%. | Misma fuente, pp. 37 y 39. | (V) |
| 3 | Primaria en Chihuahua: 397,018 alumnos, 16,554 docentes, 2,700 escuelas. | Misma fuente, p. 92. El PDF no muestra el ciclo en esa tabla; el documento es 2024-2025. | (V) |
| 4 | Lenguaje, 6º 2018, nivel I: Chihuahua 52.1%, nacional 49.1%. | PLANEA 2018, p. 42 (misma copia que el top 3). | (V, archivo) |
| 5 | PISA 2025: lectura México 408 (OCDE 461); ciencias 414 (OCDE 482). | OCDE, Vol. I, Tabla I.1. | (V) |
| 6 | 47% de los alumnos mexicanos usa chatbots para aprender al menos una vez por semana (OCDE 46%). | OCDE, nota país México, p. 9 impresa. | (V). No es déficit: es igual al promedio. |
| 7 | Hablantes de lengua indígena de 3+ años en Chihuahua: 110,498 (3.1%). | INEGI, comunicado 56/21 del Censo 2020, p. 2. https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2021/EstSociodemo/ResultCenso2020_Chih.pdf | (V). El 10.7% que no habla español no se encontró en el comunicado: (doc). |
| 8 | Rezago educativo 2024: Chihuahua 16.6% (645.1 mil personas), nacional 18.6%. | INEGI, Reporte de resultados 27/25, gráfica 11, p. 17. https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2025/pm/pm2025_RR_08.pdf | (V). Chihuahua está mejor que el nacional: no es argumento de problema. |

**Evidencia internacional**

| # | Cifra | Fuente | Marca |
|---|---|---|---|
| 9 | Bastani: con pistas del maestro, +127% en la práctica; base, +48%. | Mismo PDF del top 5, pp. 1 y 10. | (V) |
| 10 | Nigeria: costo marginal de 9 dólares por alumno y 124 dólares en un programa de cuatro trimestres (el piloto de 6 semanas: unos 48). | Banco Mundial WPS 11125, p. 19. | (V). Moneda no escrita. |
| 11 | Tutoría por tamaño del programa: 0.55 DE (<100 alumnos), 0.32 (100–399), 0.25 (400–999), 0.14 (1,000+). | Kraft, Schueler y Falken, *What Impacts Should We Expect from Tutoring at Scale?*, EdWorkingPaper, oct-2024, pp. 18–19 del PDF. DOI 10.26300/zygj-m525 (sitio edworkingpapers.com). | (V). Es la muestra completa. En la muestra preferida: 0.21 (400–999) y 0.16 (1,000+). El propio paper dice que la cifra de 1,000+ es muy imprecisa. |
| 12 | Coaching docente: 0.49 DE en práctica docente y 0.18 DE en rendimiento (60 estudios). | Kraft, Blazar y Hogan 2018, pp. 1, 20 y 21. https://www.matthewakraft.com/s/Kraft-Blazar-Hogan-2018-Teacher-Coaching-RER.pdf | (V). El texto avisa que en un subconjunto el intervalo de confianza del 0.18 incluye el cero: no lo presentes como firme. |
| 13 | Retroalimentación: +6 meses (155 estudios, revisión de 2021). | EEF Toolkit, "Feedback". https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/feedback | (V, archivo) |
| 14 | Khanmigo en 18 escuelas de Tennessee: 0.06 a 0.08 DE por año escolar; 0.14 DE con un año de participación activa. | Oreopoulos y Low 2026, EdWorkingPaper 26-1551 (resumen). | (V, solo el resumen) |
| 15 | Rori (tutor de matemáticas por WhatsApp, Ghana, 3.º–8.º): efecto de 0.36 DE (d agrupada); 637 alumnos al inicio y 477 al cierre, en 11 escuelas. | Henkel et al., arXiv 2402.09809 (PDF). https://arxiv.org/abs/2402.09809. Costo ~USD 5 por estudiante, según el resumen. | (V) según el PDF (`evidencia_intervenciones.csv`, línea 58). Preprint de 2024; el texto también lo describe como cuasi-experimental. |
| 16 | WEF: México 40% de las habilidades centrales cambia a 2030. | WEF 2025, p. 34 (Fig. 3.2). | (V) |
| 17 | 双减: se prohíbe pedir a los padres que revisen o califiquen la tarea. | Mismo texto que el top 12. | (V, pendiente de citar la frase exacta del punto 4) |

**Chihuahua: economía y programas (para preguntas de contexto, no para diapositivas)**

| # | Cifra | Fuente | Marca |
|---|---|---|---|
| 18 | Plan México: meta de 150 mil profesionistas y técnicos al año, adicionales a los que ya se generan. | Versión estenográfica, gob.mx. https://www.gob.mx/presidencia/articulos/version-estenografica-presentacion-del-plan-mexico-en-el-museo-nacional-de-antropologia?idiom=es | (V) |
| 19 | Juárez perdió 11,309 empleos de maquila **de enero a octubre de 2025** (INEGI). | La Jornada, 28-dic-2025, p. 24. https://www.jornada.com.mx/2025/12/28/estados/024n2est | (V) (prensa) |
| 20 | Clúster aeroespacial: "más de 17 mil empleos a octubre 2025". | Alto Nivel. https://www.altonivel.com.mx/chihuahua-acelera-su-economia-con-la-industria-automotriz-y-aeroespacial/ | (B) |
| 21 | Beca Rita Cetina, primaria: 2,500 pesos anuales por niña o niño. | gob.mx, Becas Benito Juárez. https://www.gob.mx/becasbenitojuarez/articulos/beca-de-apoyo-para-uniformes-y-utiles-rita-cetina-primaria | (V) |
| 22 | CONALEP Chihuahua abre en 2026 Enfermería General y Microelectrónica y Semiconductores. | Gobierno de Chihuahua. https://chihuahua.gob.mx/prensa/presenta-conalep-chihuahua-nueva-oferta-educativa-para-el-2026 | (V) |
| 23 | Límites técnicos de Gemini: 20 MB por petición en línea, audio a 16 kbps, 32 tokens por segundo de audio. | Documentación de audio de la API de Gemini (Google; búsquela como "Gemini API audio understanding"). | (V) |
| 24 | Oferta universitaria de Chihuahua 2025-26: 142,586 alumnos de licenciatura y TSU; 21,139 egresados. | ANUIES, Anuario Estadístico (consulta dinámica, no se abre con URL fija). https://anuario.anuies.mx/ | (doc). Hoy no se pudo reabrir. |
| 25 | Manufactura: 28.6% de los ocupados de Chihuahua (16.2% nacional). | Cálculo propio con microdatos de la ENOE 3T 2026. | (doc), cálculo propio. Dilo como "cálculo propio". |

---

## 3. No usar

Cifras que circulan en `docs/` y tientan, pero no deben salir en el pitch.

| Cifra | Por qué no |
|---|---|
| "3,000 ingenieros al año contra 1,700 egresados" | La nota atribuida al rector de la UTCJ dio 403 tres veces. Solo hay un resultado de búsqueda. Está en `chihuahua/04_...` §B. |
| Carreras que "sobran" (Terapia y rehabilitación, Criminología, Nutrición, Negocios y comercio, Psicología, Gastronomía) y las que "faltan" (Contabilidad, Construcción, Procesos químicos, Electricidad, Medicina, Enfermería, software) | El índice (est.) supone que Chihuahua tiene 3.18% del stock nacional de profesionistas de cada carrera. Es una estimación: IMCO no publica por estado. `alcance.md` lo declara "prototipo de metodología". |
| Ingeniería industrial, Electrónica y Aeronáutica como "equilibrio" o "sobra" | Cambian de clasificación según el supuesto del stock. Vehículos/aeronaves pasa de −2.85 a −0.63 si el stock fuera el doble. El propio informe dice que no se presenten así. |
| Salarios por profesión (por ejemplo 18,000–22,500 pesos para ingeniería aeroespacial; 17,720–29,000 para calidad en Juárez) | Todos son estimaciones de agregadores o proxies nacionales (est.). No hay salario oficial por profesión en el estado. |
| "Déficit de 15% de perfiles STEM" y "20 mil ingenieros" en Juárez | Son de prensa, sin metodología. Los 20 mil son la demanda de las 4 empresas principales (IMIP), no un déficit regional. |
| "100% de educación dual en media superior técnica" (Plan México) | No aparece en la fuente oficial; solo en un suplemento de prensa. |
| Empleo aeroespacial "17–19 mil" o "16–20 mil" como cifra única | Las fuentes no concilian (ver sección 4). Si se usa, solo "más de 17 mil a octubre 2025" con la nota de Alto Nivel y marca (B). |
| 11,309 empleos "perdidos en 2025" | Es de enero a octubre. El año completo (17,133) es de otra nota sin verificar. |
| Rain Classroom: "114 países, 200,000 salones, 3.3 millones de usuarios" | Hoy no se encontró ninguna fuente con esas cifras (una nota de abril de 2018 habla de otras). Ver sección 4. |
| Cifras de uso y resultados de las empresas chinas (millones de tareas, "456% más", récord Guinness, 97 millones de usuarios) | Son cifras de las propias empresas o están sin verificar. `china-aula.md` y `china-gobierno.md` ya las marcan. |
| Efecto de los cuadernillos de errores (d ≈ 0.5–0.6; +7.84 puntos; g ≈ 0.14) | Son experimentos con universitarios o tesis de maestría vistas en un buscador (B). No hay evidencia independiente en primaria. |
| "Solo 37% planifica cómo estudia" como déficit | El promedio OCDE de esa conducta también es 37%. No va al pitch: es un promedio, no una brecha (ver sección 4). El 37% no se reabrió hoy; reconfirmarlo antes de citarlo. |
| "Rezago educativo de Chihuahua subió mientras el nacional bajó" | El 16.6% de 2024 sí está (V), pero el 16.1% de 2022 es de prensa (sin verificar). Chihuahua está por debajo del nacional. |
| Rori: "0.37" y "unos 1,000 alumnos de 3º a 9º" | Son cifras del resumen de arXiv. El PDF da 0.36, 637 alumnos al inicio y 477 al cierre, grados 3.º–8.º (CSV, línea 58). Se usan las del PDF. |
| Khanmigo "0.049 DE" | No está en el resumen. Usa solo 0.06–0.08 por año. |
| Alpha School (cifras de crecimiento y colegiatura) | Sin evaluación independiente. `chihuahua/02_...` dice "no usar". |
| Tutoría 0.14 DE (1,000+) y coaching 0.18 DE como cifras firmes | El propio texto dice que 0.14 es muy imprecisa y que el intervalo del 0.18 incluye el cero en un subconjunto. Úsalas con la salvedad (respaldo 11 y 12). |
| ManpowerGroup 67% o 70% de empleadores con dificultad para cubrir vacantes | Son nacionales y no se reabrieron hoy. No son de Chihuahua. |
| TALIS: "6 horas de planeación, 4 de calificación y casi 3 de trabajo administrativo" | Es TALIS 2013, tomada de un artículo de divulgación. México no participó en TALIS 2024. Si se usa, con su antigüedad. |
| "91% de los usuarios de internet en México usa WhatsApp" | Viene de `investigacion/04-...` y no se reabrió hoy. |
| Errores de transcripción (WER 17% a 62%; DER 34% a 45%) | Todas son (B): se vieron solo en resultados de búsqueda. |
| Cualquier cifra de impacto de Sinapsis | No hay piloto. `investigacion/README.md` ya lo dice: no prometer cifras de impacto. |

---

## 4. Contradicciones entre documentos

| Tema | Lo que dicen los documentos | La correcta |
|---|---|---|
| Rori, tamaño del efecto y costo | `chihuahua/02_...` y `02-evidencia-...` dicen 0.36 y unos 5 dólares por alumno. El resumen de arXiv dice 0.37. | 0.36 d (PDF; CSV línea 58; 477 alumnos al cierre). Costo ~USD 5 por estudiante, solo del resumen. |
| EEF, retroalimentación | +6 meses en `chihuahua/02_...`; "antes +8" en `02-evidencia-...`; +7 en una guía secundaria. | +6 meses (155 estudios, revisión de 2021), versión vigente. |
| EEF, metacognición | +8 meses (docs) contra +7 (guía secundaria). | +8 meses, 355 estudios. |
| Nigeria, efecto en inglés | `02-evidencia-...` dice 0.23; `chihuahua/02_...` dice 0.238. | 0.238 DE. |
| Nigeria, costo | `chihuahua/02_...` dice "USD 48 por alumno" en general. | Unos 48 dólares es el piloto de 6 semanas. El costo marginal es 9 y el programa de cuatro trimestres cuesta 124 (p. 19). El texto dice "$" sin moneda. |
| Tutor CoPilot, muestra | La ficha de arXiv dice 900 tutores y 1,800 alumnos. | 783 tutores y 1,013 alumnos con sesiones (texto completo en HTML). |
| Tutoría a escala | `chihuahua/02_...` da 0.55→0.14 y también 0.21→0.16. | Las dos son del mismo paper. Di cuál muestra usas (completa: 0.55→0.14; preferida: 0.21→0.16). |
| TaRL, rango | Antes: 0.07–0.70 en `02-evidencia-...` contra 0.08–0.71 en `chihuahua/02_...`. | Resuelto: 0.08–0.71 DE. Lo confirma el CSV (`evidencia_intervenciones.csv`, línea 25); `02-evidencia-...` §5 ya dice lo mismo. Atribución: 6 RCT previos citados por J-PAL (India, Kenia y Ghana), no "siete estados de India". |
| Khanmigo | 0.049, 0.05–0.08 y 0.06–0.08 DE por año. | 0.06–0.08 (V, solo el resumen). |
| Abandono en media superior, Chihuahua | 10.7% (SEP), 13.6% (SEP, 2022/23), 13.7% (SEyD, prensa), 13.8% (INEGI, según prensa). | 10.7% para 2023/24 (SEP, p. 39). |
| Beca Rita Cetina | El resumen ejecutivo mezcla "primaria 2,500 anuales" con "media superior 1,900 bimestrales". | Primaria: 2,500 anuales (V). Media superior: **1,900 bimestrales** (V; Beca Universal Benito Juárez de media superior, gob.mx, consultado 2026-11-28). Secundaria (Rita Cetina): 1,900 **por familia** más 700 por hijo desde el segundo, sin periodicidad en la página. |
| Empleo aeroespacial | 16,000, 17,000, "17–19 mil" (resumen ejecutivo), 20 mil y +19,000. | "Más de 17 mil a octubre 2025" (Alto Nivel, prensa, con fecha; marca (B)). El +19,000 del sitio del clúster no trae fecha. |
| Empleos de maquila en Juárez | "Perdió 11,309 en 2025" contra "de enero a octubre". | Enero a octubre de 2025. Además, la nota presenta 271,229 como la cifra de enero. |
| "Solo 37% planifica cómo estudiar" | `chihuahua/00_...` §1 lo lista como problema. | El promedio OCDE de esa conducta también es 37%. No es una brecha y no va al pitch (el 37% no se reabrió hoy). |
| Rain Classroom, 2018 | `05-china-...` marca "114 países, 200,000 salones, 3.3 millones" como (V). Hoy no se reconfirmó; una nota de TechNode del 19-abr-2018 dice "más de 2,300 universidades en China". | Sin respaldo hoy. No usar. |
| Internet en hogares | 73.6% nacional (2024, `03-...`) contra 78.3% nacional (2025, resumen ejecutivo). Chihuahua: 77.6% contra 79.7%. | No chocan: son años distintos (2024 y 2025). Cita siempre el año. |
| Multigrado | 49.6% de las primarias (nacional, 2024-25, `03-...`) contra 44% de la básica de Chihuahua (2021-22). | Son distintos ámbitos y años. Para Chihuahua: 44% (V). |
| Hablantes sin español | 10.7% de los hablantes de lengua indígena (docs). | No se reencontró en el comunicado del Censo; queda (doc). |
| IMMEX Chihuahua, establecimientos | Cerca de 604 contra 483–496. | 491 (sep 2026; `chihuahua/03_...` y `sectores_empleadores_chihuahua.csv`). |
| Nombre de la carrera de CONALEP | Los docs la escriben con "SI". La fuente oficial usa la palabra prohibida. | Usa "Ciencia de datos" o el nombre del plantel; no copies el título oficial. |
