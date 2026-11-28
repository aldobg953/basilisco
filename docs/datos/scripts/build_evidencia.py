#!/usr/bin/env python3
"""Actualiza datos/evidencia_intervenciones.csv: corrige filas previas con fuentes primarias y agrega filas nuevas.
Uso: python3 -I build_evidencia.py <csv_entrada> <csv_salida>
"""
import csv
import sys

COLS = ["intervencion", "tipo", "pais", "nivel", "tamano_efecto", "unidad", "diseno", "fuente", "url", "notas"]

with open(sys.argv[1], newline="", encoding="utf-8") as f:
    rows = list(csv.DictReader(f))
assert len(rows) == 33, len(rows)
assert list(rows[0].keys()) == COLS

# ---------------------- correcciones a filas previas (por índice) ----------------------
P = {}
P[0] = dict(
    tamano_efecto="0.31 (puntaje total ponderado); 0.238 inglés (0.23 en el resumen); 0.206 examen del tercer trimestre; 0.309 habilidades de SI; 0.139 habilidades digitales (p<0.10)",
    diseno="RCT; 9 escuelas públicas de Benin City; 12 sesiones de 90 min en 6 semanas; asignados 657 trat. y 671 control; 759 con evaluación final (654 en la regresión)",
    fuente="De Simone, Tiberti, Barron Rodriguez, Manolio, Mosuro, Dikoru (2025) 'From Chalkboards to Chatbots', World Bank Policy Research WP 11125, DOI 10.1596/1813-9450-11125",
    url="https://documents.worldbank.org/curated/en/099548105192529324/pdf/IDU-c09f40d8-9ff8-42dc-b315-591157499be7.pdf",
    notas="VERIFICADO en el PDF. Costo ~USD 48 por alumno (marginal ~USD 9). Mayor efecto en mujeres (+0.420; los autores advierten influencia de una escuela solo de niñas), en alumnos con mejor desempeño previo (+0.151) y SES alto (+0.113): NO beneficia más a los rezagados. Documento de trabajo, sin revisión por pares; el efecto es del paquete (docente + prompts + sesiones).",
)
P[2] = dict(
    fuente="Bastani, Bastani, Sungu, Ge, Kabakci, Mariman (2025) PNAS 122, e2422633122 (número de fascículo no confirmado: 26 o 34)",
    url="https://hamsabastani.github.io/education_llm.pdf",
    notas="VERIFICADO en la versión del autor: β=+0.137 en práctica (+48%) y β=−0.054 en examen (−17%, p<0.05); casi 1,000 alumnos, ~2,848 observaciones, aleatorizado por aula. Corrección de PNAS (doi:10.1073/pnas.2518204122) = error de afiliación, sin cambio de resultados. GPT Base acierta ~51% de las veces (error aritmético 8%, lógico 42%). El país (Turquía) no aparece en el extracto leído; viene de la versión publicada.",
)
P[3] = dict(
    fuente="Bastani et al. (2025) PNAS 122, e2422633122",
    url="https://hamsabastani.github.io/education_llm.pdf",
    notas="VERIFICADO en la versión del autor: β=+0.361 en práctica (+127%); β=−0.004 en examen (no significativo). El prompt incluye la solución del problema 'para mitigar alucinaciones'. Las guardas eliminan el daño pero no se demostró ganancia de aprendizaje.",
)
P[4] = dict(
    tamano_efecto="+4 pp en dominio (62%→66%; coef. 0.040, EE 0.015, Romano-Wolf p=0.010); +9 pp en tutores de baja calificación (56%→65%); +14 pp efecto TOT",
    diseno="RCT con aleatorización por tutor; 783 tutores, 1,013 estudiantes, 4,136 sesiones; 27-mar a 17-may-2024",
    fuente="Wang, Ribeiro, Robinson, Loeb, Demszky (2024) arXiv:2410.03017 (v3 leída)",
    notas="VERIFICADO en el PDF. Costo ~USD 20 por tutor al año (estimación de los autores). Sin efecto significativo en participación ni encuestas de estudiantes. Tutores con SI hicieron ~10% más preguntas de explicación. Solo preprint; no se halló versión en revista.",
)
P[5] = dict(
    tamano_efecto="+5.5 pp en transferencia a tema nuevo (66.2% vs 60.7% tutor humano; IC creíble 95% del ATE −1.4 a +12.4; prob. posterior 93.6%); pistas estáticas 56.2%",
    unidad="puntos porcentuales (intervalos bayesianos)",
    notas="VERIFICADO en el PDF. N=165, 5 escuelas; el intervalo cruza 0. 74.4% de los borradores se aprobaron sin ninguna edición (el abstract dice 76.4% con 0 o edición mínima). Un segundo RCT de Eedi (comunicado oct-2026; 1,179 alumnos, 10 escuelas, 4 brazos) reporta SI ≈ contenido estático en Star Maths; sin IC ni p en el comunicado.",
)
P[6] = dict(
    tamano_efecto="+1.3 percentiles nacionales por trimestre; 0.049 SD (tabla, DE del control) / 0.039 SD (DE de población); texto: 0.06 a 0.08 SD por año escolar; 0.14 SD con participación activa de un año completo",
    diseno="RCT por clúster: 18 escuelas medias (Hamilton County, Tennessee), 53 clústeres grado-escuela, 6,902 observaciones alumno-trimestre; cursos 2024-25 y 2025-26",
    fuente="Oreopoulos y Low (2026) 'One Click Away: SI Tutoring with Khanmigo in a Two-Year School Experiment', EdWorkingPaper 26-1551 / NBER WP 35620",
    url="https://edworkingpapers.com/ai26-1551",
    notas="VERIFICADO en el PDF. Efecto de intención de tratar pequeño y positivo; el abstract y la tabla difieren (0.06-0.08 vs 0.049/0.039): citar ambos. 96% usó el tutor al menos una vez; mediana de uso en ~1/3 de los días de práctica. No revisado por pares. La nota previa ('ganancias similares a Khan Academy sin SI') provenía de un resumen y no se confirmó.",
)
P[15] = dict(
    tamano_efecto="0.288 (EE 0.029; versión publicada 2024); 0.37 (versión NBER 2020, 96 RCTs)",
    fuente="Nickow, Oreopoulos, Quan (2024) AERJ 61(1):74-107, DOI 10.3102/00028312231208687; NBER WP 27476 (2020)",
    url="https://doi.org/10.3102/00028312231208687",
    notas="VERIFICADO en el abstract (0.288). Citar la cifra publicada. Mayor efecto con docentes/paraprofesionales, grados tempranos y ≥3 sesiones/semana (versión NBER 2020).",
)
P[16] = dict(
    tamano_efecto="0.55 (<100 alumnos); 0.32 (100-399); 0.25 (400-999); 0.14 (≥1,000); muestra preferida 0.21→0.16",
    diseno="meta-análisis de RCTs (282 en el abstract; 265 en el cuerpo del mismo PDF)",
    fuente="Kraft, Schueler, Falken (2024) 'What Impacts Should We Expect from Tutoring at Scale?', EdWorkingPaper 24-1031, DOI 10.26300/zygj-m525",
    url="https://edworkingpapers.com/ai24-1031",
    notas="VERIFICADO en el PDF (0.55 y 0.14). El efecto a escala es entre un tercio y la mitad del agregado. Paquete recomendado: presencial, en horario escolar, razón ≤3:1, ≥3 sesiones por semana, ≥15 horas y currículo provisto.",
)
P[18] = dict(
    tamano_efecto="0.52 (efecto medio sobre exámenes; EE 0.033)",
    diseno="meta-análisis (108 evaluaciones controladas; 103 con tamaño de efecto)",
    url="https://www.uky.edu/~gmswan3/575/kulik_kulik_Bangert-Drowns_1990.pdf",
    notas="VERIFICADO en copia del artículo. EEF Toolkit: +5 meses (80 estudios). Efectos mayores en alumnos más débiles y con estándar de dominio alto.",
)
P[19] = dict(
    tamano_efecto="g global NO VERIFICADO (0.61 no se encontró en ninguna fuente); utilidad ALTA según Dunlosky et al. (2013)",
    notas="VERIFICADO el DOI 10.3102/0034654316689306 y que las pruebas de práctica superan a releer y a otras condiciones (abstract). 217 estudios: solo SECUNDARIO (blog Learning Scientists). Paper no accesible (Sage 403).",
)
P[21] = dict(
    tamano_efecto="Alta: práctica de recuperación, práctica distribuida; Moderada: interrogación elaborativa, autoexplicación, práctica intercalada; Baja: resumir, subrayar, mnemotecnia de palabra clave, imágenes para el texto, releer",
    notas="VERIFICADO en el PDF (10 técnicas). Las condiciones de generalización varían por técnica.",
)
P[26] = dict(
    notas="VERIFICADO en el PDF: intervención web alcanzó 30% de solicitantes de crédito en 2012; sobreestimación de ingresos >100% en programas de bajo ingreso. El texto NO menciona mifuturo.cl ('web application'): no afirmar que se usó Mi Futuro. No cambia matrícula total, sí la elección de carrera.",
)

for i, upd in P.items():
    rows[i].update(upd)

# ---------------------- filas nuevas ----------------------
EEF = "https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/"
EEF_SRC = "EEF Teaching & Learning Toolkit (copia archive.org del 2026-11-07)"
N = []


def eef(nombre, tipo, meses, costo, nest, act, slug, nota=""):
    N.append(dict(
        intervencion=nombre, tipo=tipo, pais="Reino Unido (evidencia internacional)", nivel="primaria-bachillerato",
        tamano_efecto=meses, unidad="meses adicionales de progreso",
        diseno=f"síntesis de {nest} estudios (EEF); costo: {costo}; actualizado {act}",
        fuente=EEF_SRC, url=EEF + slug,
        notas=("VERIFICADO en la ficha del EEF (sitio vivo dio 403). " + nota).strip()))


eef("EEF: Feedback", "pilar3", "+6", "muy bajo", 155, "jun-2021", "feedback", "Alineado con Hattie y Timperley (d=0.79) y Wisniewski et al. (d=0.48).")
eef("EEF: Metacognición y autorregulación", "pilar1", "+8", "muy bajo", 355, "may-2025", "metacognition-and-self-regulation", "Corrige el +7 previo. El EEF advierte que el impacto es difícil de lograr en la práctica.")
eef("EEF: Tutoría individual (one to one tuition)", "pilar1", "+5", "moderado (referencia: 15 h subsidiadas, £167-£180 por alumno en 2020-21)", 123, "jul-2021", "one-to-one-tuition")
eef("EEF: Tutoría en grupos pequeños", "pilar1", "+4", "bajo", 62, "jul-2021", "small-group-tuition")
eef("EEF: Tutoría entre pares (peer tutoring)", "pilar1", "+6", "muy bajo", 145, "may-2025", "peer-tutoring")
eef("EEF: Aprendizaje por dominio (mastery learning)", "pilar1", "+5", "muy bajo", 80, "sep-2021", "mastery-learning")
eef("EEF: Tareas para casa (homework)", "pilar1", "+5", "muy bajo", 43, "ago-2021", "homework")
eef("EEF: Aprendizaje colaborativo", "pilar1", "+5", "muy bajo", 111, "jul-2021", "collaborative-learning")
eef("EEF: Estrategias de comprensión lectora", "pilar1", "+7", "muy bajo", 184, "oct-2025", "reading-comprehension-strategies")
eef("EEF: Fonética (phonics)", "pilar1", "+5", "muy bajo (categoría de costo SECUNDARIA)", 228, "oct-2025", "phonics")
eef("EEF: Aprendizaje socioemocional (SEL)", "pilar1", "+3", "muy bajo", 119, "may-2025", "social-and-emotional-learning")
eef("EEF: Asistentes de enseñanza (intervenciones)", "pilar3", "+4", "moderado", 65, "jun-2021", "teaching-assistant-interventions")
eef("EEF: Agrupamiento por habilidad (setting/streaming)", "pilar3", "0", "muy bajo", 58, "jul-2021", "setting-or-streaming", "Sin impacto: no agrupar de forma fija por habilidad; TaRL agrupa por nivel para una materia y de forma flexible.")
eef("EEF: Reducción del tamaño de clase", "pilar3", "+1", "muy alto", 63, "oct-2025", "reducing-class-size")
eef("EEF: Intervenciones de aspiraciones", "pilar2", "sin cifra ('unclear impact')", "muy bajo", 0, "oct-2025", "aspiration-interventions", "Evidencia insuficiente: motiva orientar con información y rutas concretas, no solo con 'elevar aspiraciones'. N de estudios NO VERIFICADO.")

N.append(dict(
    intervencion="Feedback: 'The Power of Feedback'", tipo="pilar3", pais="varios", nivel="todos",
    tamano_efecto="0.79", unidad="d (promedio)", diseno="síntesis de 196 estudios y 6,972 tamaños de efecto",
    fuente="Hattie y Timperley (2007) Review of Educational Research 77(1):81-112, DOI 10.3102/003465430298487",
    url="https://conselhopedagogico.tecnico.ulisboa.pt/files/sites/32/hattie-and-timperley-2007.pdf",
    notas="VERIFICADO en el PDF. Efecto muy variable según el tipo de feedback; hay críticas metodológicas a las síntesis de Hattie (Bergeron y Rivard 2017; Wecker, Vogel y Hetmanek 2017: SECUNDARIO)."))
N.append(dict(
    intervencion="Feedback revisado", tipo="pilar3", pais="varios", nivel="todos",
    tamano_efecto="0.48 (IC 0.44-0.51)", unidad="d", diseno="meta-análisis de 435 estudios (994 tamaños de efecto; N>61,000)",
    fuente="Wisniewski, Zierer, Hattie (2020) 'The Power of Feedback Revisited', Frontiers in Psychology 10:3087",
    url="https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2019.03087/full",
    notas="VERIFICADO en el texto. Usar 0.48 en lugar de 0.79 como estimación más reciente."))
N.append(dict(
    intervencion="Evaluación formativa (Black y Wiliam)", tipo="pilar3", pais="varios", nivel="primaria-bachillerato",
    tamano_efecto="0.4 a 0.7 (efectos 'típicos', 1998); 0.20 (Kingston y Nash 2011)", unidad="d",
    diseno="revisión narrativa (1998) y meta-análisis de 13 estudios con 42 tamaños de efecto (2011)",
    fuente="Black y Wiliam (1998) Phi Delta Kappan; Kingston y Nash (2011) Educational Measurement 30:28-37",
    url="https://doi.org/10.1111/j.1745-3992.2011.00220.x",
    notas="SECUNDARIO: ninguno de los dos textos se leyó (403). El 0.20 más reciente sugiere que las cifras clásicas están infladas."))
N.append(dict(
    intervencion="Aprendizaje activo en STEM", tipo="pilar3", pais="EE.UU. (universidades)", nivel="universidad",
    tamano_efecto="0.47", unidad="SD en exámenes y pruebas de concepto", diseno="meta-análisis (225 artículos)",
    fuente="Freeman et al. (2014) PNAS 111(23):8410-8415, DOI 10.1073/pnas.1319030111",
    url="https://pmc.ncbi.nlm.nih.gov/articles/PMC4060683",
    notas="VERIFICADO en texto completo PMC (0.47 y 225 artículos). Reprobación 34% → 22% según el texto. El OR=1.95 y las cifras 21.8%/33.8% NO se encontraron."))
N.append(dict(
    intervencion="Práctica distribuida (espaciamiento)", tipo="pilar1", pais="varios", nivel="todos",
    tamano_efecto="intervalo óptimo ~20-40% del tiempo de retención (retención de 1 semana) a ~5-10% (retención de 1 año)", unidad="proporción del intervalo de retención",
    diseno="síntesis de 317 experimentos (184 artículos; 839 evaluaciones) y estudio con >1,350 participantes",
    fuente="Cepeda et al. (2006) Psychological Bulletin 132(3):354-380; Cepeda et al. (2008) Psychological Science 19(11):1095-1102, DOI 10.1111/j.1467-9280.2008.02209.x",
    url="https://www.yorku.ca/ncepeda/publications/CPVWR2006.pdf",
    notas="VERIFICADO (PDF 2006; abstract 2008). Corrige '254 estudios' y '10-20%'. Base del motor de repetición espaciada del tutor."))
N.append(dict(
    intervencion="Falla productiva (problema antes de la instrucción)", tipo="pilar1", pais="varios", nivel="primaria-universidad",
    tamano_efecto="0.36 (IC 95% 0.20-0.51); 0.37-0.58 con alta fidelidad; 0.87 con corrección por sesgo de publicación", unidad="Hedges g",
    diseno="meta-análisis de 53 estudios (166 comparaciones)",
    fuente="Sinha y Kapur (2021) Review of Educational Research 91(5):761-798, DOI 10.3102/00346543211019105",
    url="https://api.crossref.org/works/10.3102/00346543211019105",
    notas="VERIFICADO en el abstract del editor (Crossref). En grados 2-5 la tendencia favorece instrucción primero; el g=-0.09 NO está verificado. Guardrail: dejar intentar antes de dar pistas."))
N.append(dict(
    intervencion="ChatGPT como apoyo en ensayo (metacognitive laziness)", tipo="pilar1", pais="China/Reino Unido (universitarios)", nivel="universidad",
    tamano_efecto="Mejora del ensayo con SI (F=4.549, p=0.005, η²=0.108); sin diferencias en conocimiento (F=0.913, p=0.438) ni transferencia (F=0.019, p=0.996)", unidad="ANOVA (η²)",
    diseno="experimento aleatorizado de laboratorio; N=117 (grupos 30/35/25/27)",
    fuente="Fan et al. (2025) British Journal of Educational Technology 56(2):489-530, DOI 10.1111/bjet.13544",
    url="https://doi.org/10.1111/bjet.13544",
    notas="VERIFICADO en versión aceptada del editor. El desempeño con SI sube; el aprendizaje no. No reporta d de Cohen."))
N.append(dict(
    intervencion="LLM que sustituye vs complementa (Lehmann et al.)", tipo="pilar1", pais="Alemania/otros", nivel="universidad",
    tamano_efecto="Sin efecto global significativo; pedir soluciones = más temas con menos comprensión; pedir explicaciones = más comprensión; el LLM amplía la brecha según conocimiento previo", unidad="cualitativo (abstract)",
    diseno="campo (113 estudiantes, 6,594 observaciones) y 2 experimentos de laboratorio preregistrados (107 y 69 analizados)",
    fuente="Lehmann, Cornelius, Sting (2025) arXiv:2409.09047 v2",
    url="https://arxiv.org/abs/2409.09047",
    notas="VERIFICADO el abstract y los N. 42% de los mensajes que pedían solución se enviaron sin intento previo (Exp. 3). Preprint; asignación de columnas de la Tabla 7 NO VERIFICADA."))
N.append(dict(
    intervencion="Rori (tutor de matemáticas por WhatsApp)", tipo="pilar1", pais="Ghana", nivel="primaria-secundaria (3º-8º)",
    tamano_efecto="0.36", unidad="d (SD agrupada)",
    diseno="11 escuelas (5 trat., 6 control; asignación por escuela); 637 alumnos en línea base y 477 en cierre; 2 sesiones de 30 min por semana durante 8 meses",
    fuente="Henkel, Horne-Robinson, Kozhakhmetova, Lee (2024) arXiv:2402.09809",
    url="https://arxiv.org/pdf/2402.09809",
    notas="VERIFICADO en el PDF. Costo ~USD 5 por estudiante (abstract). El texto lo describe también como cuasi-experimental (diferencias en diferencias). Preprint de 2024."))
N.append(dict(
    intervencion="Plataforma Adaptativa de Matemática (PAM)", tipo="pilar1", pais="Uruguay", nivel="primaria (3º-6º)",
    tamano_efecto="0.2", unidad="SD en matemática", diseno="evaluación de impacto cuasi-experimental (CINVE)",
    fuente="Perera y Aboal (2019) CINVE WP 2019-007",
    url="https://cinve.org.uy/en/the-impact-of-a-mathematics-computer%E2%80%90assisted-learning-platform-on-students-mathematics-test-scores/",
    notas="VERIFICADO en la página institucional. Mayor efecto en alumnos de menor nivel socioeconómico. N de alumnos y escuelas NO VERIFICADO (PDF no accesible). Cerca de la mitad de alumnos de 3º a 6º usaban PAM en 2016."))
N.append(dict(
    intervencion="Aprendizaje social y emocional escolar (SEL)", tipo="pilar1", pais="varios", nivel="primaria-bachillerato",
    tamano_efecto="+11 puntos percentiles en logro académico", unidad="puntos percentiles",
    diseno="meta-análisis de 213 programas universales escolares (270,034 estudiantes)",
    fuente="Durlak, Weissberg, Dymnicki, Taylor, Schellinger (2011) Child Development 82(1):405-432, DOI 10.1111/j.1467-8624.2010.01564.x",
    url="https://doi.org/10.1111/j.1467-8624.2010.01564.x",
    notas="VERIFICADO en el abstract (Crossref). El d=0.57 en habilidades socioemocionales NO se encontró en el abstract. EEF SEL: +3 meses."))
N.append(dict(
    intervencion="Seguimiento de programas SEL", tipo="pilar1", pais="varios (38 de 82 fuera de EE.UU.)", nivel="primaria-bachillerato",
    tamano_efecto="Las habilidades socioemocionales posteriores a la intervención son el predictor más fuerte del bienestar en el seguimiento (sin cifra en el abstract)", unidad="cualitativo",
    diseno="meta-análisis de 82 intervenciones (97,406 estudiantes); seguimiento de 6 meses a 18 años",
    fuente="Taylor, Oberle, Durlak, Weissberg (2017) Child Development 88(4):1156-1171, DOI 10.1111/cdev.12864",
    url="https://doi.org/10.1111/cdev.12864",
    notas="VERIFICADO en el abstract. El 0.23 de efecto de seguimiento NO se encontró en el abstract."))
N.append(dict(
    intervencion="Enseñar pensamiento crítico", tipo="pilar1", pais="varios", nivel="primaria-universidad",
    tamano_efecto="0.30", unidad="g+", diseno="meta-análisis (341 tamaños de efecto)",
    fuente="Abrami, Bernard, Borokhovski, Waddington, Wade, Persson (2015) Review of Educational Research 85(2):275-314",
    url="https://eric.ed.gov/?id=EJ1061695",
    notas="SECUNDARIO (registro ERIC y resúmenes); texto no abierto."))
N.append(dict(
    intervencion="Transferencia de aprender a programar", tipo="pilar1", pais="varios", nivel="primaria-universidad",
    tamano_efecto="0.49 (transferencia cercana 0.75; lejana 0.47)", unidad="g", diseno="meta-análisis (105 estudios; 539 tamaños de efecto)",
    fuente="Scherer, Siddiq, Sánchez Viveros (2019) Journal of Educational Psychology 111(5):764-792",
    url="https://gwern.net/doc/psychology/2019-scherer.pdf",
    notas="SECUNDARIO (copia no oficial); es Journal of Educational Psychology, no Psychological Bulletin."))
N.append(dict(
    intervencion="Reading Recovery (WWC)", tipo="pilar1", pais="EE.UU.", nivel="primaria (1º)",
    tamano_efecto="+27 percentiles en lectura general (rango +19 a +38); alfabética +21; comprensión +14", unidad="índice de mejora (percentiles)",
    diseno="WWC: efectos positivos; 3 estudios, 227 alumnos (evidencia pequeña)",
    fuente="What Works Clearinghouse (2013) Reading Recovery, informe de intervención",
    url="https://ies.ed.gov/ncee/wwc/Docs/InterventionReports/wwc_readrecovery_071613.pdf",
    notas="VERIFICADO. Es tutoría individual intensiva y costosa."))
N.append(dict(
    intervencion="Cognitive Tutor Algebra I (WWC)", tipo="pilar1", pais="EE.UU.", nivel="secundaria-bachillerato",
    tamano_efecto="Álgebra: efectos mixtos (+4; rango −7 a +19); logro matemático general: sin efectos discernibles (+2); geometría −8", unidad="índice de mejora (percentiles)",
    diseno="WWC: 5 estudios y 12,182 alumnos en álgebra",
    fuente="What Works Clearinghouse (2016) Cognitive Tutor, informe de intervención",
    url="https://ies.ed.gov/ncee/wwc/Docs/InterventionReports/wwc_cognitivetutor_062116.pdf",
    notas="VERIFICADO. Consistente con Pane et al. (2014): efecto solo el segundo año."))
N.append(dict(
    intervencion="Saxon Math (WWC)", tipo="pilar1", pais="EE.UU.", nivel="primaria",
    tamano_efecto="+8 percentiles (rango −1 a +16); efectos mixtos", unidad="índice de mejora (percentiles)",
    diseno="WWC: 5 estudios; 8,855 alumnos", fuente="What Works Clearinghouse (2017) Saxon Math",
    url="https://ies.ed.gov/ncee/wwc/Docs/InterventionReports/wwc_saxonmath_051617.pdf", notas="VERIFICADO."))
N.append(dict(
    intervencion="Guía WWC 'Foundational Skills to Support Reading' (NCEE 2016-4008)", tipo="pilar1", pais="EE.UU.", nivel="primaria (K-3)",
    tamano_efecto="Evidencia Strong: segmentar sonidos y relacionarlos con letras (Rec. 2); decodificación y partes de palabras (Rec. 3). Moderate: lectura diaria de texto conectado. Minimal: lenguaje académico", unidad="nivel de evidencia",
    diseno="guía de práctica con niveles de evidencia", fuente="What Works Clearinghouse (2016)",
    url="https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/wwc_foundationalreading_070516.pdf",
    notas="VERIFICADO. La guía de álgebra (NCEE 2015-4010) no tiene ninguna recomendación Strong (Minimal/Minimal/Moderate)."))
N.append(dict(
    intervencion="Título asociado en bachillerato (P-TECH 9-14, Nueva York)", tipo="pilar2", pais="EE.UU.", nivel="bachillerato",
    tamano_efecto="+5 pp en título asociado a 7 años (hombres 13% vs 3%); doble inscripción 46% vs 20%; +38 pp en internados; graduación a 4 años sin diferencia", unidad="puntos porcentuales",
    diseno="estudio con lotería de admisión (7 escuelas)", fuente="MDRC, P-TECH 9-14 Pathways to Success (Rosen, Alterman, Treskon, Parise)",
    url="https://www.mdrc.org/work/publications/p-tech-9-14-pathways-success", notas="VERIFICADO en el informe. El 'casi duplicó graduación' que circuló es de CUNY ASAP, no de P-TECH."))
N.append(dict(
    intervencion="P-TECH Texas (resultados a 5-6 años)", tipo="pilar2", pais="EE.UU. (Texas)", nivel="bachillerato",
    tamano_efecto="Credencial a 5 años 20% vs 4%; título asociado 15% vs 2%; graduación 86.8% vs 73.3%; ingresos año 6 +USD 2,045 (12,101 vs 10,056)", unidad="porcentaje y USD",
    diseno="comparación NO aleatoria con compañeros de las mismas escuelas; 34,941 alumnos en 65 escuelas",
    fuente="MDRC (2026) P-TECH in Texas: What Happens After High School?",
    url="https://www.mdrc.org/sites/default/files/P-TECH_in_Texas_2026.pdf",
    notas="VERIFICADO. Observacional: no citar como efecto causal. 'Más de cinco veces' (comunicado) corresponde a cualquier credencial."))
N.append(dict(
    intervencion="Aprendizaje por proyectos en cursos AP (Knowledge in Action)", tipo="pilar1", pais="EE.UU.", nivel="bachillerato",
    tamano_efecto="+4 pp en calificación calificatoria (35.1% vs 31.1%; ES 0.264); +7.6 pp entre quienes presentaron el examen (ES 0.457)", unidad="puntos porcentuales",
    diseno="RCT por escuela (74 escuelas; n=3,645; año 1)", fuente="Saavedra et al. (2021) USC CESR, Knowledge in Action Efficacy Study Over Two Years",
    url="https://files.eric.ed.gov/fulltext/ED616435.pdf", notas="VERIFICADO. Financiado por Lucas Education Research; atrición del 27-32% en el año 2; el '+8 pp' que circuló no está en el texto primario."))
N.append(dict(
    intervencion="Beca-crédito por mérito (Ser Pilo Paga)", tipo="pilar2", pais="Colombia", nivel="bachillerato-universidad",
    tamano_efecto="+56.5% a +86.5% en inscripción inmediata (según subpoblación); +46% en diversidad en universidades privadas de alta calidad", unidad="% de cambio",
    diseno="regresión discontinua", fuente="Londoño-Vélez, Rodríguez, Sánchez (2020) AEJ: Economic Policy 12(2):193-227, DOI 10.1257/pol.20180131",
    url="https://www.aeaweb.org/articles?id=10.1257%2Fpol.20180131", notas="VERIFICADO en la página de AEA. Efecto en graduación NO VERIFICADO."))
N.append(dict(
    intervencion="Presentación sobre el Observatorio Laboral para la Educación (OLE)", tipo="pilar2", pais="Colombia (Bogotá)", nivel="bachillerato (11º)",
    tamano_efecto="Efectos pequeños en matrícula; más elección de universidades selectivas; +4.6 pp en conocimiento del programa nacional de crédito; solo 7.7% conocía el OLE", unidad="pp",
    diseno="RCT; 115 colegios públicos (58 tratados); 6,601 encuestados", fuente="Bonilla, Bottan, Ham (2017) Documento de Trabajo 50, Universidad de los Andes",
    url="https://gobierno.uniandes.edu.co/wp-content/uploads/DT-50.pdf", notas="VERIFICADO en el PDF. Publicado en J. Behavioral and Experimental Economics 83 (2019): SECUNDARIO."))
N.append(dict(
    intervencion="Datos de ingresos en College Scorecard", tipo="pilar2", pais="EE.UU.", nivel="bachillerato",
    tamano_efecto="+2.4% de envíos de puntajes SAT por cada +10% de ingreso reportado", unidad="% de cambio",
    diseno="cuasi-experimental", fuente="Hurwitz y Smith (2018) Economic Inquiry 56(2):1220-1243, DOI 10.1111/ecin.12530",
    url="https://onlinelibrary.wiley.com/doi/abs/10.1111/ecin.12530", notas="SECUNDARIO (resumen de Wiley)."))
N.append(dict(
    intervencion="Corregir creencias sobre salarios por carrera (Major Malfunction)", tipo="pilar2", pais="EE.UU. (Ohio State)", nivel="universidad",
    tamano_efecto="+9 pp (16%) de probabilidad de elegir la carrera sobre la que se dio información salarial", unidad="puntos porcentuales",
    diseno="experimento de campo", fuente="Conlon (2021) Journal of Human Resources 56(3):922-939",
    url="https://jhr.uwpress.org", notas="SECUNDARIO (resumen); texto no abierto."))
N.append(dict(
    intervencion="Gatsby Benchmarks y destinos posteriores a los 16", tipo="pilar2", pais="Reino Unido", nivel="bachillerato",
    tamano_efecto="+1 benchmark → odds de educación/empleo sostenido +1.5%; NEET confirmado OR 0.92 (p=0.206, no significativo); de 0 a 100% de benchmarks la proporción no-EET baja de 7.2% a 6.5%", unidad="odds ratio / pp",
    diseno="análisis observacional de la cohorte 2017/18", fuente="Careers & Enterprise Company (2021) The benefits of Gatsby Benchmark achievement for post-16 destinations",
    url="https://www.careersandenterprise.co.uk/sites/cweb/files/zt0bgoa0/1488_destinations_report_v4.pdf",
    notas="VERIFICADO en el PDF. NO existe el '1.1 pp menos NEET por benchmark' que circuló. Asociación, no causalidad."))
N.append(dict(
    intervencion="Contactos con empleadores y NEET", tipo="pilar2", pais="Reino Unido", nivel="jóvenes de 19-24 años",
    tamano_efecto="NEET 26.1% con 0 contactos vs 4.3% con 4+ (≈83.5% menos)", unidad="% de jóvenes",
    diseno="encuesta YouGov (n=986), correlacional", fuente="Mann et al. (2012) 'It's who you meet', comunicado de Education and Employers",
    url="https://www.educationandemployers.org/wp-content/uploads/2014/06/media_release_neets_-_02.02.2012_final.pdf",
    notas="VERIFICADO en el comunicado del propio organismo. Correlacional (tau-c, p=.001); el '86%' no se sostiene."))
N.append(dict(
    intervencion="Umbrales de tamaño de efecto para educación", tipo="metodologia", pais="EE.UU.", nivel="PreK-12",
    tamano_efecto="<0.05 pequeño; 0.05 a <0.20 mediano; ≥0.20 grande", unidad="SD (estudios causales con pruebas estandarizadas)",
    diseno="propuesta metodológica", fuente="Kraft (2020) Educational Researcher 49(4):241-253, DOI 10.3102/0013189X20912798",
    url="https://doi.org/10.3102/0013189X20912798",
    notas="VERIFICADO en la versión de trabajo (EdWorkingPaper 19-10); no está en el abstract publicado. Sirve para interpretar 0.05-0.08 SD de Khanmigo como efectos medianos, no nulos."))

for r in N:
    assert set(r.keys()) == set(COLS), r
rows.extend(N)

with open(sys.argv[2], "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=COLS, quoting=csv.QUOTE_MINIMAL)
    w.writeheader()
    w.writerows(rows)
print(len(rows), "filas")
