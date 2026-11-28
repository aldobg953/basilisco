# 01 — Planes oficiales vigentes (básica → superior), foco Chihuahua

Fecha de corte: 2026-11-28. Segunda versión: amplía y corrige la primera (que era parcial). Los datos estructurados están en [`datos/curriculo_sep_estructura.json`](../../datos/curriculo_sep_estructura.json), [`datos/instituciones_chihuahua.csv`](../../datos/instituciones_chihuahua.csv) y [`datos/media_superior_chihuahua.csv`](../../datos/media_superior_chihuahua.csv).

**Convenciones de certeza** (cada dato lleva su etiqueta):
- **[DOC]** Lo leí en el documento oficial descargado (PDF o texto extraído).
- **[WEB]** Lo leí abriendo la página oficial o el medio citado.
- **[PRENSA]** Sale solo de una nota de prensa o de un resumen de búsqueda. Falta contrastarlo con la fuente oficial.
- **(sin verificar)** No lo pude confirmar. No debe usarse como cifra.

Cómo se trabajó: los datos los levantaron subagentes. Yo revisé sus informes y verifiqué por mi cuenta, con búsquedas de texto sobre los documentos locales, las afirmaciones más importantes. Una auditoría independiente sobre 16 filas al azar de la base de IES dio 9 OK, 7 PARCIAL (municipio inferido, nivel o fuente imprecisa) y 0 ERROR (§3.3).

---

## 0. Hallazgos clave (para decidir rápido)

1. **El marco de básica sigue siendo el Plan de Estudio 2022 (2ª ed. 2025).** No existe un "Plan 2025" distinto. Sus programas sintéticos son de 2025 (F1–F6). Extraje **886 PDA** de Lenguajes y Matemáticas de F3–F6 (Ciencias solo en F3–F4). Sirven para mapear el diagnóstico del tutor (§1.3).
2. **La norma de evaluación en básica es el Acuerdo 10/09/23.** Leí el DOF: la asistencia **no** es criterio de acreditación (art. 7) y **no aparece ningún 80%**. La nota de prensa "no se reprobará" es inexacta: en secundaria se repite con 5 o más disciplinas no acreditadas (art. 9) [DOC].
3. **En media superior, el MCCEMS 2023 está derogado** (Acuerdo 21/08/25, DOF 15-ago-2025). Hoy hay estructura curricular 2026 publicada por la DGB para el Bachillerato General: **3,740 h / 374 créditos**, con fundamental 2,100 h [DOC]. La del Bachillerato Tecnológico no se encontró.
4. **Chihuahua: bases oficiales de media superior.** CECyTECH: 52 planteles y 16,336 estudiantes en 2026-2027 [WEB, sitio oficial del gobierno estatal]. CONALEP: 8 planteles. Cobertura EMS 77.7% (2024-2025) y abandono 10.7% (2023-2024) según la SEP [DOC].
5. **Superior en Chihuahua:** 146,739 estudiantes y 138 IES en 2024-2025 (preliminar) [DOC, prontuario estatal]. Base propia: **278 programas verificados de 28 instituciones** (CSV).
6. **Ninguno de los tres planes estatales trae orientación vocacional individual.** El PED 2022-2027 solo cita el perfil profesional **"encuéntrate"** (pdf p. 72). El Sectorial y el PEES no usan los términos "orientación vocacional" ni "SI" [DOC, verificado con búsqueda de texto]. Tampoco hay metas numéricas educativas en el PED.
7. **El Plan 2022 desconfía de la tecnología educativa comercial.** Critica a las empresas que proveen plataformas y SI "a cambio de la extracción de datos personales de los usuarios" (pdf p. 42) [DOC]. Cualquier diseño del proyecto debe resolver privacidad y consentimiento desde el inicio.
8. **PISA 2025 (nota país de la OCDE, local):** solo 30% de los estudiantes mexicanos alcanza el Nivel 2 en matemáticas (OCDE: 65%) y 50% en lectura y en ciencias (OCDE: 69% y 74%) [DOC].

---

## 1. Educación básica — Plan de Estudio 2022 (Nueva Escuela Mexicana)

### 1.1 Documento vigente
- **[DOC]** *Plan de Estudio para la Educación Preescolar, Primaria y Secundaria 2022*, **2ª edición (2025)**. La 1ª edición es de 2024. Tiene 203 páginas, ISBN 978-607-2605-39-8 y lo elaboró la Dirección General de Desarrollo Curricular. El PDF se creó el 14-oct-2025.
  URL: https://educacionbasica.sep.gob.mx/wp-content/uploads/2025/Plan_y_programas_de_estudio_2025/Plan%20de%20Estudio%202025%20-WEB-.pdf
- **[DOC]** Es "aplicable y obligatorio para toda la República Mexicana" y se apoya en el art. 23 de la LGE (Introducción, p. 9).
- **Acuerdos del DOF.** Los confirmé por los considerandos del Acuerdo 10/09/23 [DOC]:

| Acuerdo | Objeto | DOF | Nota |
|---|---|---|---|
| 14/08/22 | Plan de Estudio de preescolar, primaria y secundaria | 19-ago-2022 | Sus transitorios los modificó el Acuerdo 06/08/23. DOF: https://www.dof.gob.mx/nota_detalle.php?codigo=5661845&fecha=19/08/2022 (la página no abrió por error de certificado). |
| 06/08/23 | Modifica transitorios del 14/08/22 | 15-ago-2023 | Solo por cita. |
| 08/08/23 | Programas de Estudio: Programas Sintéticos de las Fases 2 a 6 | 15-ago-2023 | Número y fecha [DOC]. El articulado no se leyó. https://sidof.segob.gob.mx/notas/5698665 |
| 10/09/23 | Normas de evaluación, acreditación, promoción, regularización y certificación | 27-sep-2023 | §1.4 |

### 1.2 Estructura del plan [DOC]
- **Fases** (sección 8.4, pp. 151–153): F1 Inicial (0 a 2 años 11 meses); F2 Preescolar 1º–3º; F3 Primaria 1º–2º; F4 Primaria 3º–4º; F5 Primaria 5º–6º; F6 Secundaria 1º–3º. En total son seis fases y doce grados.
- **Campos formativos** (sección 8.2, pp. 138–148):
  - Lenguajes (Español, Inglés, Artes);
  - Saberes y pensamiento científico (Matemáticas, Biología, Física, Química);
  - Ética, naturaleza y sociedades (Geografía, Historia, Formación Cívica y Ética);
  - De lo humano y lo comunitario (Tecnología, Educación Física, Socioemocional/Tutoría).
- **Ejes articuladores** (sección 8.1): Inclusión; Pensamiento crítico; Interculturalidad crítica; Igualdad de género; Vida saludable; Apropiación de las culturas a través de la lectura y la escritura; Artes y experiencias estéticas.
- **Programa sintético, programa analítico y codiseño** (sección 8.3, pp. 149–150). La SEP define los contenidos nacionales (sintético). Cada escuela contextualiza en el Consejo Técnico Escolar (analítico), con codiseño de contenidos locales. El plan dice que los sintéticos "son incompletos por definición".
- **Programas sintéticos 2025.** Cada PDF es de 2025 (metadatos 14-oct-2025) [WEB]:
  - F1: https://educacionbasica.sep.gob.mx/wp-content/uploads/2025/Plan_y_programas_de_estudio_2025/WEB%20FASE%201-2025.pdf
  - F2: https://educacionbasica.sep.gob.mx/wp-content/uploads/2025/Plan_y_programas_de_estudio_2025/WEB%20FASE%202-2025.pdf
  - F3: https://educacionbasica.sep.gob.mx/wp-content/uploads/2025/Plan_y_programas_de_estudio_2025/WEB%20FASE%203-2025.pdf
  - F4: https://educacionbasica.sep.gob.mx/wp-content/uploads/2025/Plan_y_programas_de_estudio_2025/WEB%20FASE%204-2025.pdf
  - F5: https://educacionbasica.sep.gob.mx/wp-content/uploads/2025/Plan_y_programas_de_estudio_2025/WEB%20FASE%205-2025.pdf
  - F6: https://educacionbasica.sep.gob.mx/wp-content/uploads/2025/Plan_y_programas_de_estudio_2025/WEB%20FASE%206-2025.pdf

### 1.3 Contenidos y PDA extraídos (para mapear el diagnóstico del tutor)
Archivo: [`datos/curriculo_sep_estructura.json`](../../datos/curriculo_sep_estructura.json), clave `programas_sinteticos_2025_contenidos_pda`. Cada Contenido trae sus PDA por grado, el texto casi literal y las páginas del PDF (la página impresa suele ser PDF−2).

| Fase | Lenguajes (contenidos / PDA) | Matemáticas (contenidos / PDA) | Ciencias |
|---|---|---|---|
| F3 (1º–2º) | 26 / 149 | 8 / 30 | 8 contenidos, 46 PDA |
| F4 (3º–4º) | 25 / 199 | 9 / 39 | 10 contenidos, 58 PDA |
| F5 (5º–6º) | 24 / 200 | 11 / 43 | no extraídas |
| F6 (1º–3º sec.) | 14 / 47 (solo Español) | 14 / 75 | no extraídas |

Total: 225 + 296 + 243 + 122 = **886 PDA**. Mapa de Matemáticas, útil para el árbol de prerrequisitos:
- **F3:** Estudio de los números; suma y resta; multiplicación y división (solo 2º); cuerpos y figuras geométricas; medición de longitud, masa y capacidad; medición del tiempo; organización e interpretación de datos.
- **F4:** igual, y se agrega cálculo de perímetro y área.
- **F5:** se agregan relaciones de proporcionalidad, ubicación espacial, perímetro, área y noción de volumen, y nociones de probabilidad.
- **F6:** Extensión de los números a positivos y negativos; extensión del significado de las operaciones; regularidades y patrones; introducción al álgebra; ecuaciones lineales y cuadráticas; funciones; rectas y ángulos; propiedades de figuras planas y cuerpos; circunferencia, círculo y esfera; medición y cálculo; obtención y representación de información; medidas de tendencia central y de dispersión; azar y probabilidad.

Verificación: 99% o más de los PDA de F3, F4 y F5 se localizaron en el texto de los PDF (script [`datos/scripts/verifica_pda.py`](../../datos/scripts/verifica_pda.py)). Los PDF son tablas, así que el texto extraído mezcla columnas. Los de F6 (122) los comparó un segundo revisor con las imágenes de las páginas, sin diferencias. Quedan huecos conocidos: algunos Contenidos no traen PDA en un grado porque el programa no los incluye (por ejemplo, multiplicación y división en 1º). **Faltan** Ciencias de F5, Biología, Física, Química e Inglés de F6, y las fases 1–2.

### 1.4 Evaluación y acreditación: Acuerdo 10/09/23 [DOC]
Título: *Acuerdo número 10/09/23 por el que se establecen las normas generales para la evaluación del aprendizaje, acreditación, promoción, regularización y certificación de las alumnas y los alumnos de educación preescolar, primaria y secundaria*. Lo firma Leticia Ramírez Amaya. DOF 27-sep-2023, en vigor el 28-sep-2023, y abroga el Acuerdo 11/03/19.
URL DOF: https://www.dof.gob.mx/nota_detalle.php?codigo=5703099&fecha=27/09/2023 · PDF: https://educacionbasica.sep.gob.mx/wp-content/uploads/2023/09/DOF_Diario_Oficial_de_la_Federacion_ACUERDO_numero_100923.pdf

- **Periodos (art. 8).** Tres periodos. El 1º cierra el último día hábil de noviembre. El 2º va de diciembre a fin de marzo. El 3º va de abril al fin del ciclo.
- **Evaluaciones (art. 7).** Primaria y secundaria llevan tres parciales y una final, por campo formativo o disciplina.
- **Escala (art. 9).**
  - Preescolar: sin valores numéricos; observaciones por campo formativo; se acredita por haber cursado el grado.
  - Primaria: en F3 la escala va de 6 a 10; en F4 y F5 de 5 a 10, con promedios de un decimal. El 1º se acredita por haber cursado. De 2º a 6º se requiere promedio final mínimo de 6 en los campos formativos.
  - Secundaria: de 5 a 10 por disciplina y promedio mínimo de 6 por disciplina. Repite el grado quien termina con **5 o más disciplinas no acreditadas**. Con hasta 4 hay riesgo y regularización. La calificación de 5 es reprobatoria.
- **Asistencia (art. 7, I, d).** "se utiliza como un referente para la reflexión [...] no se considera como un criterio para la acreditación". **No hay ningún porcentaje.** Lo comprobé con búsqueda de texto sobre el PDF, que no encuentra "80".
- **Socioemocional/Tutoría.** No cuenta para acreditar ni para promover (art. 9, secundaria, incisos b y f).
- **Otros.** Boleta de evaluación como documento oficial (arts. 4 y 6); regularización según las Normas de Control Escolar (art. 10, no consultadas); certificados electrónicos (art. 11); promoción anticipada para aptitudes sobresalientes (art. 12).
- **SCJN [PRENSA] (sin verificar en fuente oficial).** El amparo en revisión 419/2025 (quejoso Colegio El Roble) lo habría resuelto el Pleno el 7-may-2026, validando el acuerdo. Lo reportan El Imparcial y La Silla Rota; un segundo revisor las abrió. No se pudo abrir el comunicado de la SCJN (error de certificado) ni la sentencia, y no hay votación confirmada. Engrose (proyecto) citado en búsqueda: https://www2.scjn.gob.mx/Juridica/Engroses/Cerrados/Publico/Proyecto/2026/04/AR419_2025.pdf (no se pudo leer; la descarga fue HTML).
- **Nota de Diario de Morelos** (https://www.diariodemorelos.com/noticias/scjn-avala-acuerdo-sep-no-se-reprobara-alumnos-educacion-basica-en-mexico): inexacta en tres puntos frente al texto del DOF. (1) "no se reprobará": en secundaria sí se repite. (2) Atribuye la repetición con 5 o más disciplinas a primaria, pero la regla es de secundaria. (3) El "80%" no está en el acuerdo; si existía en el Acuerdo 11/03/19, no lo consulté.
- **Acuerdo nuevo que sustituya al 10/09/23:** no se encontró en búsqueda web. No revisé el índice del DOF 2025–2026.

### 1.5 Evaluación formativa del Plan: pensada para el diagnóstico [DOC] (sección 6.3, pp. 93–98)
- Critica la "supuesta cuantificación del conocimiento": "El número no refleja el proceso complejo que sucede en las y los estudiantes".
- Separa **evaluación formativa** ("observación sistemática, personalizada y contextualizada") de **acreditación**, que "no se elabora sumando las actividades y asistencias [...] ni sacando promedios".
- "Un aspecto central de la evaluación formativa es trabajar con el error de las y los estudiantes".
- Sugiere "un registro que acompañe la observación" y pide información sobre "las carencias, dificultades y propuestas del trabajo académico de las maestras y los maestros [...] de modo que la mejora se realice durante los procesos educativos".
- Admite que la evaluación formativa "no se puede formalizar [...] de ahí la dificultad para realizarla en sentido pleno en el aula".
- En el planteamiento sobre el sentido de la evaluación (página no confirmada; el subagente la ubicó en la p. 50 del texto extraído) pide evaluar "de acuerdo con sus propias condiciones, ritmos y estilos de aprendizaje, y no se reduzca a la revisión de tareas [...] el llenado de formatos y la calificación de exámenes".

### 1.6 Tecnología, SI y datos en el Plan 2022 [DOC; búsqueda de texto sobre `plan2025.txt`]
- "SI" aparece **2 veces** en el cuerpo (más una nota bibliográfica):
  - en una lista de tecnologías (pdf p. 36 aprox.);
  - como **crítica** en la pdf p. 42: durante la pandemia proliferaron empresas con plataformas y "tecnologías basadas en la SI [...] a cambio de la extracción de datos personales de los usuarios".
- "Pensamiento computacional": **0** apariciones. "Personalizada/personalización": 2, una de ellas la de la evaluación formativa.
- La cultura digital se plantea como crítica y creativa: "es central que las y los estudiantes aprendan de manera crítica y creativa el papel que tiene en su vida la tecnología".

### 1.7 Estado 2025–2026 y críticas (ver también §5)
- **[PRENSA]** Sin evaluación externa: según Expansión (7-abr-2026), la UNESCO (Estrategia de País 2026–2031, presentada el 24-mar-2026) afirma que "La falta de un instrumento nacional de evaluación conlleva retos para medir el avance en el logro de aprendizajes". https://politica.expansion.mx/mexico/2026/04/07/unesco-alerta-mexico-camina-ciegas-nueva-esciela-mexicana
- **[PRENSA]** Mejoredu: la reforma de dic-2024 ordenó extinguir siete organismos autónomos, entre ellos Mejoredu. No hay decreto de extinción confirmado en 2026 y las fuentes se contradicen.
- **[PRENSA]** Cierre del ciclo 2025–2026: la SEP reporta 155.6 millones de libros de texto gratuitos. https://www.merca20.com/nueva-escuela-mexicana-sep-presume-avances-en-preescolar-primaria-y-secundaria-al-cierre-del-ciclo-escolar-2025-2026/
- **[WEB]** El portal de Educación Básica enlaza al **Proyecto del Programa Sectorial de Educación 2025–2030** y al **PND 2025–2030**. No los leí.
  - https://educacionbasica.sep.gob.mx/wp-content/uploads/2025/materiales/Proyecto%20Programa%20Sectorial%20de%20Educaci%C3%B3n%202025-2030_Validado%20UPER-SHCP.pdf
  - https://www.gob.mx/cms/uploads/attachment/file/981072/PND_2025-2030_v250226_14.pdf

---

## 2. Educación media superior

### 2.1 Reforma de 2025 [DOC]
Dos acuerdos en el DOF del 15-ago-2025 (edición vespertina, núm. 220/2025). PDF: http://desarrolloprofesionaldocente.sems.gob.mx/documentos/DOF%20Acuerdo%2021_08_25%20MCCEMS.pdf
- **Acuerdo 21/08/25:** establece y regula el Marco Curricular Común de la EMS (MCCEMS 2025). **Abroga** el Acuerdo 09/08/23 (MCCEMS 2023, DOF 25-ago-2023) y su modificación 09/05/24 (DOF 5-jun-2024).
- **Acuerdo 22/08/25:** crea el Sistema Nacional de Bachillerato de la Nueva Escuela Mexicana (SINBANEM). Chihuahua pertenece a la Región Noroeste, junto con BC, BCS, Sinaloa y Sonora (art. 11).
- Los alumnos que ya cursaban planes anteriores los terminan "hasta el egreso de la última generación" (transitorio SEXTO). Por eso conviven los dos marcos.
- **Implementación** (transitorio TERCERO): IEMS de la SEP en opciones presencial y dual, ciclo 2025-2026; las demás opciones, a más tardar 2026-2027.
- **Estructuras curriculares** (transitorio CUARTO): la SEMS debía publicarlas en ≤225 días hábiles (mediados de 2026). Ya hay publicadas (§2.3), pero no la del Bachillerato Tecnológico.
- **Valoraciones** (transitorio SÉPTIMO): la 1ª al concluir 2025-2026, con ajustes para 2026-2027; la 2ª al concluir 2028-2029. No encontré ningún informe de valoración ni noticia de ajustes.
- **Federalismo** (art. 2): obligatorio para los subsistemas federales (DGETI, DGETAyCM, DGBTEPD, DGB) y particulares con RVOE federal. Con COBACH, CECyTE y las autónomas la SEMS "coordinará la adopción". **No hay fuente que confirme** que COBACH o CECyTECH adoptaron el MCCEMS 2025 en 2026-2027.

### 2.2 Estructura del MCCEMS 2025 [DOC]
- **Currículum fundamental:** Lengua y Comunicación I–III; Pensamiento Matemático I–VI; Ciencias Naturales, Experimentales y Tecnología I–VI; Ciencias Sociales I–III; Conciencia Histórica I–III; Pensamiento Filosófico y Humanidades I–III; Cultura Digital I–III; Inglés I–V. Hay además un componente fundamental extendido, optativo.
- **Currículum ampliado ("Acompañamiento de las trayectorias estudiantiles", arts. 42–50):** transición entre niveles (aquí cae la orientación vocacional), PAEC y Formación Socioemocional con cinco ámbitos.
- **Currículum laboral (arts. 20–41):** competencias laborales básicas y extendidas, en tres niveles (básica, técnica, tecnológica). El Bachillerato General lleva formación laboral básica; el Tecnológico, básica y extendida.
- **Perfil de egreso (art. 56):** nueve rasgos, con "ciudadanía digital" y "pensamiento algorítmico".
- **Evaluación formativa (art. 63):** acreditación numérica o "Ac/NAc".
- **Transversales (art. 62):** "habilidades adaptativas para la vida, y las competencias para el trabajo y el desarrollo sostenible".
- **Certificados:** Certificado de Terminación de Estudios de Bachillerato Nacional (único) y Certificado de Formación Profesional, alineado al Marco Nacional de Cualificaciones.
- **Ausencias [DOC, búsqueda de texto]:** "SI", "pensamiento computacional", "personalización" y "ritmo" aparecen **0 veces**. Sí define TICCAD (Tecnologías de la Información, Comunicación, Conocimiento y Aprendizaje Digital, art. 1) y la asignatura Cultura Digital (art. 18).
- Modelo Educativo 2025 (68 pp.): https://www.gob.mx/cms/uploads/attachment/file/1023480/2025_1_BN_MODELO_EDUCATIVO_2025_MCCMS.pdf

### 2.3 Asignaturas y horas [DOC]
**Estructura curricular 2026 del Bachillerato General** (DGB, presencial escolarizada; "Bachillerato, con formación ocupacional básica"). Carga del archivo: 2026/08; no hallé la fecha de autorización.
URL: https://dgb.sep.gob.mx/storage/recursos/2026/08/QGA0JyiBPF-Estructura-curricular-del-plan-de-estudios-del-Bachillerato-General-educacion-presencial-de-la-modalidad-escolarizada.pdf · Índice: https://dgb.sep.gob.mx/mapas-curriculares

| Componente | Horas | Créditos | Asignaturas |
|---|---|---|---|
| Fundamental | 2,100 | 210 | 31 |
| Fundamental extendida (optativas) | 360 | 36 | 6 |
| Ampliado (Formación socioemocional, 2 h/sem) | 240 | 24 | 6 |
| Laboral (módulos I–IV, 7 h/sem c/u) | 560 | 56 | 4 módulos |
| Trayecto electivo | 480 | 48 | — |
| **Total** | **3,740** | **374** | **47** |

Por semestre (horas totales): 500, 420, 540, 560, 580, 660. Las asignaturas fundamentales tienen estas horas semanales y totales (H/S = mediación docente por semana / horas totales del semestre):
- Pensamiento Matemático y Ciencias Naturales: 4/80 cada una.
- Lengua y Comunicación, Conciencia Histórica, Cultura Digital e Inglés: 3/60.
- Pensamiento Filosófico y Humanidades: 4/80.
- Ciencias Sociales: 2/40.

El borrador de 2025 (sin autorización) tiene otra distribución, con fundamental de 2,200 h y ampliado de 420 h. No debe citarse como vigente. El Modelo Educativo 2025 trae su propia malla fundamental (1º semestre: 7 asignaturas, 23 h/sem, 460 h; después 440, 380, 320, 340 y 260 h).
Otras estructuras 2026 listadas en la DGB, que no abrí: Bachillerato General Modular; Margarita Maza (mixta); EMS a Distancia (mixta); Prepa en Línea-SEP.
**No encontrado:** estructura del Bachillerato Tecnológico 2026 y programas de estudio por asignatura 2026. El portal cosac.sems.gob.mx (programas con carrera técnica) tiene un certificado TLS que no se verifica desde este entorno; no se desactivó la verificación.

### 2.4 Carreras técnicas del Bachillerato Nacional
- **[WEB]** El comunicado de Presidencia del 28-jul-2025 anuncia nuevas carreras. Este año serían siete: Ciberseguridad; Gestión e innovación turística; Comercio internacional y aduana; SI; Electromovilidad; **Robótica y automatización**; Semiconductores y microelectrónica. El año siguiente serían cinco: E-commerce; Sistemas de software embebido; Inteligencia de Negocios; Urbanismo y desarrollo sostenible; Nanotecnología y ciencia de materiales. https://www.gob.mx/presidencia/prensa/inicia-transformacion-profunda-del-bachillerato-nacional-presidenta-claudia-sheinbaum
- **(sin verificar)** Las cifras "164 técnicas, 12 tecnológicas y 55 de formación laboral básica" que tenía la v1 de este informe **no las encontré en ninguna fuente**. No usarlas.
- **[PRENSA, una sola fuente]** La asignación de "Robótica y automatización" a Chihuahua y Guanajuato aparece en N+ (28-jul-2025), sin listado oficial. Infobae (17-dic-2025) lista las carreras sin estados. Hay planteles de Chihuahua que ya ofrecen robótica (CETis 117, CBTis 158, CECyTECH Villa Esperanza), según sus propios sitios; no los abrí.
- Mecatrónica, programación, enfermería, aeronáutica y agropecuaria no están en la lista del anuncio. No hallé un catálogo oficial completo (falta "Marco de oferta"), así que no puedo decir si el Bachillerato Nacional las contempla.
- Admisión: Chihuahua se sumó al modelo nacional de ingreso a EMS sin examen y 97.4% quedó en una de sus tres primeras opciones (21-abr-2026) [PRENSA, El Imparcial].

### 2.5 Subsistemas en Chihuahua
Tabla completa en [`datos/media_superior_chihuahua.csv`](../../datos/media_superior_chihuahua.csv). Resumen:

| Subsistema | Planteles | Matrícula | Ciclo | Certeza y fuente |
|---|---|---|---|---|
| CECyTECH (incluye EMSaD) | 52 | 16,336 (13,752 CECyT + 2,584 EMSaD) | 2026-2027 | [WEB] https://educacion.chihuahua.gob.mx/sala-prensa/regresan-aulas-ms-16-mil-estudiantes-52-planteles-cecytech-0. Su página de oferta lista 24 carreras: mecatrónica, electrónica, programación, logística, mantenimiento industrial, soldadura, entre otras. https://cecytechihuahua.edu.mx/educative/offer |
| COBACH | 31 | más de 43,000 | 2025-2026 | [PRENSA, confirmada por un segundo revisor]. https://impactonoticias.com.mx/estatal/inicia-colegio-de-bachilleres-ciclo-escolar-2025-2026-con-mas-de-43-mil-estudiantes/ |
| CONALEP | 8 | 10,569 (ciclo no explícito); primer ingreso 5,246 | 2025-2026 | [WEB] https://chihuahua.gob.mx/sites/default/atach2/noticias/adjuntos/2025-04/Exponen%20planteles%20del%20Conalep%20su%20oferta%20educativa.pdf · https://chihuahua.gob.mx/prensa/fortalece-conalep-su-crecimiento-academico-y-consolida-indicadores. Carreras: Electromecánica Industrial, Mecatrónica, Autotrónica, Informática, Telecomunicaciones, Metalmecánica, entre otras (el comunicado cita 23 y nombra 13). |
| DGETI (CBTIS/CETIS) | 17 | no encontrada | directorio 2022-2023 | [DOC, vigencia dudosa] https://educacion.chihuahua.gob.mx/transparencia/sites/default/files/oferta_educativa_2022_-2023.pdf |
| DGETAyCM (CBTA) | 9 | cerca de 5,000 | catálogo 2022-2023; nota del 18-jun-2026 | [DOC + PRENSA] https://laopcion.com.mx/local/preparan-primer-encuentro-estatal-de-cbtas-en-la-capital-20260618-520429.html |
| Telebachillerato Comunitario | 130 | no encontrada | sin fecha | [WEB] https://www.spaytchihuahua.gob.mx/telebachillerato.php (la página dice 130 planteles y 45 municipios) |
| Preparatoria Abierta | 90 centros de asesoría y 209 sedes de aplicación | — | 2022-2023 | [DOC] catálogo estatal |

Prepas de UACH y UACJ: solo catálogo 2022-2023 (UACH: 5 de bachillerato general y 8 de enfermería general; UACJ: preparatorias incorporadas); sin totales ni matrícula.
**Error corregido:** la v1 y un borrador usaban la cifra de CECyTECH "12,482 o 16,400". No tiene fuente revisable y no se usa. "Más de 17 mil" (nota de 2025-2026) frente a 16,336 (2026-2027): la nota oficial no explica la diferencia.
**Indicadores SEP para Chihuahua en EMS [DOC]:** cobertura 77.7% y absorción 102.9% en 2024-2025 (nacional: 80.6% y 106.3%); abandono 10.7%, eficiencia terminal 72.1% y cobertura 71.2% en 2023-2024 (nacional: 11.3%, 76.3%, 74.8%). Fuente: SEP, *Principales cifras del sistema educativo nacional 2024-2025*, pp. 36–37 (sitio de la SEP: https://www.planeacion.sep.gob.mx/principalescifras/ ; URL exacta del PDF sin verificar). El abandono de 2024-2025 es "n. d.".
**Discordancia:** El Diario de Chihuahua (3-jun-2026) da 13.7% de abandono en bachillerato, atribuido a la SEyD, y menciona 13.8% en 2023-2024 con datos de INEGI [PRENSA]. No coincide con el 10.7% de la SEP, y las bases pueden ser distintas. No resuelto.

---

## 3. Educación superior en Chihuahua

### 3.1 Panorama [DOC]
- **Prontuario estatal (CIES/SEECH, nov-2025), ciclo 2024-2025, cifras preliminares:** matrícula 146,739 (TSU 12,491; licenciatura 126,162; especialidad 1,527; maestría 5,768; doctorado 791); nuevo ingreso 37,274; egresados 24,718; titulados 22,325; 138 IES; 202 escuelas; 12,788 docentes. Áreas más demandadas: Ingeniería, manufactura y construcción; Administración y negocios; Ciencias sociales y derecho. El dato "STEM 35% = 50,934" lo atribuye otro boletín a 2023-2024, por eso no lo doy por confirmado para 2024-2025. https://www.chihuahua.com.mx/content/PRONTUARIOS/ESPA%C3%91OL/2025/2025%20-%2011%20-%20Prontuario%20Estad%C3%ADstico%20Chihuahua.pdf
- **PEES (2022-2023):** matrícula 142,788; 245 IES (170 escolarizadas y 75 no escolarizadas o mixtas); cobertura 40.2% (nacional 43.9%); absorción 85.5%; abandono 8.6%; manufactura 36% del valor agregado bruto; Juárez 43.0% del PIB; solo 24 de 67 municipios tienen oferta de superior (§4.2).

### 3.2 Oferta por institución (278 programas verificados, 28 instituciones)
Archivo: [`datos/instituciones_chihuahua.csv`](../../datos/instituciones_chihuahua.csv) (columnas: institucion, tipo, nivel, municipio, carrera_o_programa, sector_relevante, modalidad, url_fuente). Todas las filas vienen de la página oficial de la institución, abierta por un subagente. Conteo por institución:

| Institución | Filas | Nota |
|---|---|---|
| UACH | 39 | Lista oficial https://uach.mx/pregrado/; incluye planes específicos 2024 de Computación y Aeroespacial. |
| UACJ | 38 | https://www.uacj.mx/oferta/licenciatura.html; planes específicos de Biomédica, Mecatrónica, Manufactura y Mecánica (presenciales; Mecatrónica de 9 semestres según su página). |
| UTCJ | 21 | https://www.utcj.edu.mx/planes-y-programas-2/ |
| Tecnológico de Monterrey, campus Chihuahua | 16 | 16 de 44 programas, los de sectores relevantes. |
| ITCh (TecNM Chihuahua) | 14 | https://itchihuahua.mx/; Ingeniería Industrial también a distancia. |
| TEC2 (TecNM Chihuahua II) | 13 | chihuahua2.tecnm.mx; Maestría en SI virtual. |
| UPCH (Politécnica de Chihuahua) | 13 | https://www.upchihuahua.edu.mx/; Aeronáutica, Mecánica Automotriz, Industrial, Ambiental y Sustentabilidad, Electromovilidad, Administración. |
| TecNM Cuauhtémoc | 11 | cdcuauhtemoc.tecnm.mx; oferta 2025. |
| UTCH | 10 | https://www.utch.edu.mx/ |
| UVM Chihuahua, UVA Chihuahua | 9 y 14 | Privadas. |
| ITCJ (TecNM Cd. Juárez) | 9 | cdjuarez.tecnm.mx |
| TecNM Parral | 8 | parral.tecnm.mx |
| UT Parral | 9 | Solo oferta histórica TSU en su página oficial; la vigente no está confirmada. |
| UT Paquimé, UTCam, UTT (Tarahumara), UTPN, UTCH Sur | 6, 6, 5, 4 y 5 | UT de la Tarahumara y UT Paso del Norte con pocas filas. |
| ENSECH (Normal Superior), UPNECH (sede Chihuahua y Unidad Juárez) | 7 y 11 | Normales y pedagógicas. |
| CIMAV, CIAD (Cuauhtémoc y Delicias) | 5 y 2 | Posgrado e investigación. |
| TecNM Cd. Jiménez, La Salle Chihuahua | 2 y 1 | Cobertura mínima. |

Sectores de la base (clasificación del subagente, no de la fuente): salud, manufactura avanzada/industrial, TI/software/SI/ciencia de datos, electrónica/semiconductores, mecatrónica, energía, logística, agro, educación (normales), aeroespacial/aeronáutica y automotriz. Hay filas para todos los sectores pedidos, aunque con densidad desigual.

**Modalidad y modelos.** La modalidad casi siempre es "no indicada en la fuente": solo UTCH, UPCH y Tec de Monterrey la dan. Las UT describen TSU más ingeniería con dos estadías en empresa, pero la palabra "dual" no aparece en las fuentes revisadas. UPCH tiene versión "despresurizada" (4 años 8 meses frente a 3 años 4 meses).

### 3.3 Cobertura incompleta y calidad de los datos
- **Sin filas verificadas:** TecNM Delicias (el dominio resuelve, pero la página no lista carreras), Nuevo Casas Grandes (no abre), Camargo, Madera, Ojinaga, Guachochi y Cd. Guerrero (no hallé campus TecNM verificable; Ojinaga corresponde a la UTCH), UT Bahuichivo, UNID, UAD, Universidad Rosario Castellanos, Universidad Benito Juárez, COLEF, normales (Luis G. Urbina, Rural Ricardo Flores Magón), ESEF. No existe evidencia de una "Universidad de la Salud del Estado de Chihuahua" y no se incluyó.
- **Error detectado y corregido:** un subagente tomó la oferta de https://upch.mx/ como si fuera de la Universidad Politécnica de Chihuahua. Ese dominio es de la Universidad Popular de la Chontalpa (Tabasco). Las 11 filas se descartaron y la UPCH se rehízo con https://www.upchihuahua.edu.mx/.
- **Auditoría de 16 filas al azar:** 9 OK, 7 PARCIAL, 0 ERROR. Patrones de los parciales (una fila puede tener varios): municipio inferido del domicilio institucional (6 filas); nivel mal etiquetado o inferido de la URL (2); fuente que es una nota de prensa o una página con errores, y no la página del programa (3); nombres abreviados (2). Por eso: **usar `municipio`, `nivel` y `tipo` con cautela.** "no consta" significa que la fuente no dice si es pública o privada. El auditor leyó solo los primeros 100,000 de 406,019 caracteres de la página del ITCJ, así que sus dos filas podrían tener más datos.
- **URL de plan de estudios:** para la mayoría de las filas de UACH y UACJ la URL es la página de lista de programas, no el plan específico. Hay 10+ filas con URL de plan específico.
- No hay matrícula verificada por institución (salvo ITS Cuauhtémoc 2022: 3,214, de DataMéxico, que además rotula mal el estado; no usarla).

---

## 4. Marco estatal de Chihuahua

### 4.1 Programa Sectorial de Educación 2022–2027 [DOC]
Periódico Oficial núm. 43, 28-may-2022 (Folleto Anexo 43-2022). 68 páginas.
PDF: https://educacion.chihuahua.gob.mx/sites/default/files/anexo_43-2022_4_seyd_programa_sectorial_de_educacion_programa_mediano_plazo_2022-2027.pdf · Página: https://educacion.chihuahua.gob.mx/planeacion-estrategica/marco-regulatorio-generales/programa-sectorial-educacin-pmp-2022-2027 · POE: https://chihuahua.gob.mx/periodicooficial/sabado-28-de-mayo-del-2022

Metas (línea base 2021; páginas del PDF). Para el pitch ganan las cifras SEP 2023/24 (ver chihuahua/05 y docs/pitch/cifras.md):

| Indicador | Línea base | Meta | Pág. |
|---|---|---|---|
| Abandono, media superior (base 2021) | 13.8% = 20,228 alumnos | disminuir 50% = 10,114 | 48 |
| Abandono, superior | 5.0% = 6,868 | disminuir 10% = 686 | 48–49 |
| Abandono, secundaria | 1.6% = 3,667 | disminuir 50% | 48 |
| Escolarización, media superior (base 2021) | 72.1% = 146,581 | +2.28% = 3,342 alumnos a 2027 | 46 |
| Escolarización, superior | 39.6% = 137,363 | +30% = 41,208 alumnos a 2027 | 46 |
| Eficiencia terminal, media superior | 64.8% | +2.4% = 2,280 alumnos | 50 |
| Eficiencia terminal, secundaria | 90.6% | +5.4% = 9,360 | 50 |
| Becas, básica / media superior / superior | 1.37% / 75.6% / 43.2% (2022) | +12% a 2027: 87,192 / 13,296 / 7,133 alumnos | 53 |
| Docentes capacitados: preescolar, primaria, secundaria, media superior | 29.3%, 42.7%, 18.6%, 20.3% | 60% (3,269; 9,865; 6,178; 6,852) | 57 |
| Participación en programas técnico-profesionales por vinculación | sin línea base | "incremento", sin cifra | 55 |

Diagnóstico con cifras (2020-2022): población 3,741,869; escolaridad promedio 9.7 años (nacional 10.0); matrícula escolarizada 1,120,026; 57,137 docentes; 6,784 planteles; reprobación en secundaria 4.6% (nacional 1.5%); PLANEA 2019 secundaria: Nivel I en matemáticas 60.72% y en lenguaje 45.06%. El dato de aprendizaje más reciente del documento es PLANEA 2019 (EMS: 2017).
- **Inconsistencias internas** (el documento tiene varias): absorción superior 79.0% en la tabla y "84 por ciento" en el texto; docentes de primaria 6,441 (p. 24) frente a 16,441 (p. 64). Citar con cautela.
- **Orientación vocacional:** los términos "orientación vocacional" y "orientación educativa" **no aparecen**. Lo más cercano es la línea 2.2.1: "Ampliar y aplicar las competencias profesionales que incrementen el emprendimiento e inserción laboral" (p. 42). "Dual" aparece solo en "Modelo de Educación de Lenguaje Dual" (p. 42), que no es educación dual (es de lenguas, inferencia por contexto).
- **Vinculación:** Estrategia 2.1 "Fortalecer la vinculación con los sectores públicos, social y privado a fin de mejorar la pertinencia educativa y la inserción laboral de los egresados" (p. 42). Indicador de egresados contratados sin línea base (p. 55).

### 4.2 Programa Estatal de Educación Superior 2023–2027 (COEPES) [DOC]
69 páginas. PDF creado el 21-may-2024. https://educacion.chihuahua.gob.mx/coepes/sites/default/files/Programa%20Estatal%20de%20Educaci%C3%B3n%20Superior%202023-2027.pdf
- **Metas 2026-2027** (p. 53): cobertura 40.2 → 44.5; absorción 85.5 → 88.3; abandono 8.6 → 6.5; IES con evaluación 12% → 60% (22 IES evaluadas); docentes SNI 859 → 950; patentes 9 → 12.
- **Aviso:** las tablas de las pp. 54–60 contradicen la p. 53 (por ejemplo, absorción 88.5, abandono 5, SNI 1259, patentes 15). Son errores de edición evidentes. No usar una meta sin revisar el PDF.
- **Programa "Juntos iniciamos tu universidad":** 7,500 jóvenes de nuevo ingreso, unos 27 millones de pesos, 20 universidades públicas; lanzado el 27-dic-2023 (p. 39).
- **Vinculación:** objetivo específico 8, "proyectos interinstitucionales y vinculados con los sectores productivos del estado que potencien las capacidades y vocaciones regionales" (p. 50); consejo de vinculación estatal por subsistema (p. 51); "Análisis Situacionales del Trabajo" para actualizar planes (p. 49); "alianzas estratégicas entre las universidades y la industria local" (p. 24). No hay "educación dual", ni clústeres, ni parques industriales.
- **Orientación y tutoría:** "fortalecer los programas de tutorías y brindar atención socioemocional" (p. 27); "estudios de tendencias, vocaciones regionales y mejores prácticas" (p. 47). El PEES no tiene indicador de eficiencia terminal ni de titulación.
- **Datos:** menciona SIIES, SEAES y PAOES; 3,578 IES activas y 605 con evaluación a nivel nacional (p. 36). "SI" no aparece.

### 4.3 Plan Estatal de Desarrollo 2022–2027 [DOC]
Anexo al Periódico Oficial No. 37, **7-may-2022**. 232 páginas, escaneadas (sin capa de texto; se leyeron por imagen). SHA-256 del PDF: 566deac9ca141b7ba73b36d8eb9dff014242267535e9aaf78a49e07748b7ebc1.
PDF: https://educacion.chihuahua.gob.mx/sites/default/files/1_anexo_37-2022_plan_estatal_de_desarrollo_chihuahua_2022-2027.pdf · Página: https://educacion.chihuahua.gob.mx/planeacion-estrategica/marco-regulatorio-generales/plan-estatal-desarrollo-chihuahua-2022-2027
- **Calidad educativa** (pdf p. 72), estrategia "Desarrollar el potencial de los estudiantes para la inserción en el mercado laboral". Línea 1: "Mejorar la vinculación entre el sector educativo y el sector productivo o laboral para aumentar la inclusión al mercado laboral de estudiantes de educación media superior y superior". Línea 2: "Aplicar el perfil profesional **'encuéntrate'** para identificar las potencialidades de los estudiantes para su desarrollo profesional". Leí esta página en imagen y coincide con lo reportado.
- **Cobertura y becas** (p. 71): "Fortalecer e incrementar el programa de becas y apoyos educativos". **Infraestructura** (p. 73): mobiliario, equipo tecnológico y conectividad en planteles.
- **Capital humano** (p. 84): "Vincular estratégicamente el mercado laboral para alcanzar mejores niveles de empleabilidad y salariales". **Industria** (p. 85): fortalecer los "Centros de Entrenamiento en Alta Tecnología". **Parques industriales** (p. 86): modernizarlos, "especialmente para la industria avanzada", y una "Agenda de Especialización Inteligente". **Energía** (p. 87): "red de talento local". **Ciencia** (p. 88): programas CTIM y "programas para el desarrollo, retención y atracción de talento para la industria local".
- **Indicadores de impacto** (p. 145): deserción en media superior, cobertura preescolar, posición en el Índice de Competitividad Estatal del IMCO y PIB estatal, **sin línea base ni meta**. El Sistema de Cumplimiento del Plan (SIPED, p. 144) dice que las métricas y metas se definirían después.
- No revisé los Ejes 3 (logística, aeroespacial), 4 y 5; el aeroespacial queda sin confirmar en el PED.

### 4.4 Orientación vocacional y vinculación con industria en Chihuahua (fuera de los planes)
- **[WEB]** Educación dual con Foxconn: reunión SEyD–SIDE para ampliar el modelo con CBTIS y CONALEP; nota del 21-sep-2023, sin cifra de estudiantes. https://chihuahua.gob.mx/prensa/promueve-gobierno-del-estado-modelo-de-educacion-dual-con-foxconn-en-ciudad-juarez
- **[PRENSA]** Convenio CONALEP Chihuahua–Foxconn para formación dual (jun-2025; unos 5,000 estudiantes de tres planteles de Juárez): https://www.honhai.com/es-mx/press-center/press-releases/latest-news/1776. CONALEP con NETS MX: https://www.omnia.com.mx/noticia/416080/conalep-chihuahua-y-nets-mx-firman-convenio-para-impulsar-la-educacion-dual-en-c
- **[PRENSA]** Feria Vocacional COBACH 2025: 18 planteles, del 15-oct al 18-nov-2025, más de 45 IES y 6,325 estudiantes de quinto semestre. https://educacion.chihuahua.gob.mx/sala-prensa/inicia-la-feria-vocacional-cobach-2025 (403 al abrirla; datos de un resultado de búsqueda). Programa **ViVo COBACH** (2-sep-2025), de formación vocacional contra la deserción, con convenios con la Fiscalía, Salud y Cruz Roja: https://elpuntero.com.mx/index.php/2025/09/02/lanzan-el-programa-vivo-cobach-de-formacion-vocacional-para-evitar-desercion-escolar-firma-convenios-con-fiscalia-secretaria-de-salud-y-cruz-roja/
- **[PRENSA]** Iniciativa para adicionar el art. 13 a la Ley Estatal de Educación (orientación y tutoría vocacional permanente en secundaria y media superior), presentada en mayo de 2025 por el diputado José Luis Villalobos. No sé si se aprobó. https://www.congresochihuahua.gob.mx/detalleNota.php?id=11848
- **[NO ENCONTRADO]** Convenios de educación dual con Kenworth, Bombardier, Honeywell, Cummins, Lear o Nemak; programa "Beca Chihuahua"; cifras educativas oficiales del Informe de Gobierno 2025-2026.

---

## 5. Críticas documentadas y evidencia (2023–2026)

| Dato | Actor y fecha | Certeza | URL |
|---|---|---|---|
| Mexicanos Primero, *Voces desde el aula*: implementación apresurada, formación docente insuficiente, libros entregados tarde, carga administrativa; muestra cualitativa no representativa | ago-2025 | [PRENSA] (no se pudo leer el PDF) | https://www.mexicanosprimero.org/comunicado.php?url=la-red-de-mexicanos-primero-presenta-el-estudio-voces-desde-el-aula-la-nueva-escuela-mexicana-en-la-experiencia-docente-210825 |
| Mexicanos Primero calificó los libros de 2023 como "esfuerzo incompleto que atenta contra el derecho de aprender" | 14-ago-2023 | [PRENSA] (título) | https://www.informador.mx/mexico/Nuevos-libros-de-texto-esfuerzo-incompleto-que-atenta-contra-el-derecho-de-aprender-Mexicanos-Primero-20230814-0074.html |
| UNESCO (vía Expansión): falta de instrumento nacional de evaluación; 9.4% de 3 a 14 años no asiste; abandono de 3.2% en secundaria (2022-2023) y 11% en bachillerato (2023-2024) | 7-abr-2026 | [PRENSA] (informe original no abierto) | https://politica.expansion.mx/mexico/2026/04/07/unesco-alerta-mexico-camina-ciegas-nueva-esciela-mexicana |
| Encuesta a 800 docentes de Jalisco: 78% de acuerdo con la NEM, 60% cree que se aprende mejor con proyectos, 58% rechaza los libros; encuesta original no localizada | 7-abr-2026 | [PRENSA] | misma URL |
| La misma nota de Expansión da 407 puntos para PISA 2022, que contradice 395/415/410 | 7-abr-2026 | error de la nota | misma URL |
| PISA 2025, nota país México: matemáticas bajó frente a 2022; lectura y ciencias sin cambio significativo; 30% llega al Nivel 2 en matemáticas, 50% en lectura y 50% en ciencias (OCDE: 65%, 69%, 74%); desde 2015 el porcentaje de bajo desempeño subió 13 puntos en matemáticas y 8 en lectura. La OCDE liga parte de la caída a la incorporación de estudiantes marginados al sistema | 2026 | [DOC] | https://www.oecd.org/content/dam/oecd/en/publications/reports/2026/09/pisa-2025-results-volume-i-country-notes_88d1164e/mexico_40016e3e/85702d30-en.pdf |
| Puntajes PISA 2025: 388 / 408 / 414 (matemáticas, lectura, ciencias) | Educación Futura, 8-sep-2026 | (sin verificar: están en gráficas; la nota local no los trae en texto) | https://www.educacionfutura.org/resultados-de-mexico-en-pisa-2025/ |
| PISA 2022 México: 395 (matemáticas), 415 (lectura), 410 (ciencias) | OCDE vía Educación Futura | [WEB] | misma URL |
| Chihuahua: jueza de distrito declaró inconstitucional la elaboración de los libros 2023-2024 (amparo de padres); SCJN desechó antes la controversia de Chihuahua (oct-2023) | 2-abr-2024; oct-2023 | [PRENSA] (títulos) | https://mvsnoticias.com/nacional/2024/4/2/jueza-ampara-padres-de-familia-de-chihuahua-contra-libros-de-texto-628146.html · https://heraldodemexico.com.mx/nacional/2023/10/4/la-scjn-rechaza-la-controversia-por-los-libros-de-texto-gratuitos-podran-ser-entregados-en-chihuahua-543913.html |
| SNTE Sección 8 apoya la NEM y pide incorporar la voz docente en los materiales | mar-2026 | [PRENSA] | https://eldiariodechihuahua.mx/local/2026/mar/01/snte-seccion-8-pide-actualizar-libros-con-voz-docente-775826.html |
| SI en educación superior: la SEP presentó 10 recomendaciones para uso ético y crítico de la SI generativa (15-abr-2026), sin acción para básica o media. ENIAG 2025: 1,539,732 estudiantes y 163,259 docentes de superior; más del 60% usa SI generativa de forma cotidiana (dossier SEP local; Infobae cita 166,000 docentes) | 2025–2026 | [DOC] dossier; [WEB] Infobae | https://www.infobae.com/mexico/ |

**Evidencia internacional sobre tutoría y SI** (para el Pilar 1):
- Bastani et al., PNAS 2025: con GPT-4 durante la práctica la calificación sube 48% (GPT Base) y 127% (GPT Tutor), pero al retirar el acceso el grupo GPT Base queda 17% por debajo de quienes nunca lo usaron. Las salvaguardas del tutor mitigan el daño. Cerca de 1,000 alumnos de preparatoria, matemáticas [DOC, resumen local]. https://www.pnas.org/doi/10.1073/pnas.2422633122
- Nickow, Oreopoulos y Quan: tutoría de 0.37 DE en el documento de trabajo de 2020 y unos 0.29 DE en la versión publicada de 2024 (sin verificar: cifras de resúmenes secundarios). Banco Mundial, Nigeria 2025: +0.31 DE con tutor de SI y guía docente en seis semanas (sin verificar: paper no abierto).
- WEF *Future of Jobs 2025*: alrededor de 39% de las habilidades básicas cambiará hacia 2030 (V; pp. 32 y 34 del PDF; ver `docs/pitch/cifras.md`, cifras #11 y #16).

**No hubo cobertura de:** IMCO, México Evalúa, Banco Mundial y BID sobre NEM; Planea o evaluación diagnóstica de Chihuahua 2024-2026; Agenda Digital Educativa, Aprende México, SIGED, SIAT vigente; Mindspark, Matific, Khanmigo y Rori.

---

## 6. Huecos frente al proyecto (análisis; lo marcado como inferencia es mío)

1. **Personalización: reconocida en el discurso, sin herramienta.** El Plan 2022 pide evaluar "de acuerdo con sus propias condiciones, ritmos y estilos de aprendizaje" y trabajar con el error, pero admite que "no se puede formalizar" [DOC]. Ni el Sectorial ni el PEES contienen una línea de acción de personalización (inferencia con base en búsqueda de texto). → **Pilar 1:** un tutor que registre el error por PDA y entregue al docente un "registro de observación" cualitativo.
2. **Medición de aprendizaje.** El dato de aprendizaje más reciente del Sectorial es PLANEA 2019; la calidad se mide por aprobación, abandono y cobertura [DOC]. No hay evaluación externa independiente [PRENSA]. → **Pilar 3:** evidencia local de qué funciona.
3. **Retroalimentación docente.** El Plan pide que la evaluación informe "carencias, dificultades y propuestas del trabajo académico" de docentes [DOC]. El Sectorial fija metas de docentes capacitados (60% a 2027), sin retroalimentación formativa en el aula (inferencia). → **Pilar 3,** retroalimentación no punitiva.
4. **Orientación vocacional dispersa.** Solo hay un perfil "encuéntrate" en el PED [DOC], ferias y ViVo en COBACH [PRENSA], una iniciativa legislativa sin confirmar y el eje de transición del MCCEMS. Ningún plan usa brechas laborales regionales ni datos del mercado. El PEES habla de "vocaciones regionales" en abstracto (pp. 47, 50) [DOC]. → **Pilar 2:** guía por brechas, sin imponer.
5. **Habilidades del futuro.** Hay "pensamiento crítico", "ciudadanía digital" y "pensamiento algorítmico" (MCCEMS art. 56), pero "pensamiento computacional" y SI no aparecen en el Plan 2022 (salvo como riesgo) ni en el MCCEMS [DOC]. No hay rúbricas ni progresiones. → **Lema "superhumanos, no superestudiantes".**
6. **Datos y privacidad.** El Plan 2022 critica explícitamente la extracción de datos personales por proveedores de SI [DOC]. Es un requisito de diseño y a la vez un argumento: un tutor que no extrae datos con fines comerciales encaja con el plan.
7. **Dos marcos de EMS conviviendo** (MCCEMS 2023 y 2025) y subsistemas estatales y autónomos que adoptan "en coordinación" [DOC]. El tutor necesita mapear contenidos a ambos.
8. **Vinculación con industria sin instrumento común.** La educación dual existe en convenios aislados (Foxconn–CONALEP) [WEB/PRENSA]; los planes estatales solo hablan de "vinculación" en general.

---

## Pendiente

1. **PDA:** Ciencias de F5; Biología, Física, Química e Inglés de F6; Fases 1 y 2. Revisar PDA de F3–F5 con segundo revisor sobre las imágenes (hoy solo cotejo automático de texto).
2. **SCJN AR 419/2025:** sentencia o comunicado oficial (el sitio dio 403 y error de certificado); votación y fecha confirmadas en fuente oficial.
3. **Acuerdo 08/08/23:** leer el articulado en el DOF. **Acuerdo 11/03/19:** ver si traía el 80% de asistencia. Índice del DOF 2025–2026 para un acuerdo de evaluación nuevo.
4. **MCCEMS 2023 (Acuerdo 09/08/23):** estructura anterior, aún vigente para generaciones previas.
5. **Bachillerato Tecnológico 2026:** estructura curricular y programas por asignatura; catálogo oficial de carreras técnicas. Verificar en fuente oficial la asignación de "Robótica y automatización" a Chihuahua. Intentar cosac.sems.gob.mx desde un entorno con certificado válido.
6. **EMS Chihuahua:** matrícula por subsistema 2024-2025 (el XLSX de la SEP https://www.planeacion.sep.gob.mx/Doc/Permanentes/MediaSuperiorSubsistema2024-2025.xlsx dio error de certificado); lista vigente de CBTIS/CETIS y CBTA con especialidades; Oferta educativa y Directorio 2025-2026 de la Coordinación de Media Superior (HTTP 500); COBACH oficial 2026-2027; municipios de CECyTECH; prepas UACH y UACJ.
7. **Superior:** campus TecNM Delicias, Nuevo Casas Grandes y los demás sin verificar (§3.3); UT Parral y UT Paquimé (oferta vigente); matrícula por IES; tipo (pública/privada) de las privadas; municipio de varias filas; planes de estudio específicos por programa en UACH y UACJ.
8. **PED:** Ejes 3 a 5 (aeroespacial, logística). Informe de Gobierno 2025 y 2026 con cifras educativas. Estado de la iniciativa de orientación vocacional (art. 13).
9. **Proyecto de Programa Sectorial de Educación 2025–2030 y PND 2025–2030:** leer. Agenda Digital Educativa, Aprende México y SIGED.
10. **Críticas:** abrir PNAS, NBER, SAGE, WEF y UNESCO con texto completo; IMCO, México Evalúa, Banco Mundial y BID; Planea y diagnósticos de Chihuahua.

## Archivos del trabajo
- Datos finales: [`datos/curriculo_sep_estructura.json`](../../datos/curriculo_sep_estructura.json), [`datos/instituciones_chihuahua.csv`](../../datos/instituciones_chihuahua.csv), [`datos/media_superior_chihuahua.csv`](../../datos/media_superior_chihuahua.csv).
- Los borradores y notas de los subagentes (verificación cruzada, auditoría de instituciones, análisis del Sectorial y el PEES, críticas a la NEM) no se incluyen en el repo.
- Scripts: [`datos/scripts/merge_instituciones.py`](../../datos/scripts/merge_instituciones.py), [`datos/scripts/merge_json.py`](../../datos/scripts/merge_json.py), [`datos/scripts/verifica_pda.py`](../../datos/scripts/verifica_pda.py).
- Fuentes descargadas (no incluidas en el repo): Plan de Estudio 2025, Acuerdo 10/09/23, Acuerdos de EMS (DOF 15-ago-2025), Modelo Educativo EMS 2025, programas sintéticos fases 3 a 6, PEES 2023-2027, Programa Sectorial 2022-2027, PED 2022-2027 y estructura del Bachillerato General 2026. Todas se citan con su URL en el cuerpo del informe.
