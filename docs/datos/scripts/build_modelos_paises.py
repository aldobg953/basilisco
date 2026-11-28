#!/usr/bin/env python3
"""Construye datos/modelos_paises.csv a partir de filas verificadas (borradores C1, C1b, C2, C2b).
Uso: python3 -I build_modelos_paises.py <ruta_salida_csv>
"""
import csv
import sys

COLS = ["pais_o_modelo", "componente", "descripcion", "cifra_clave",
        "resultado_evidencia", "que_tomar_para_chihuahua", "url"]

R = []


def add(*a):
    assert len(a) == 7, a
    R.append(a)


OPH = "https://www.oph.fi/sites/default/files/documents/perusopetuksen_opetussuunnitelman_perusteet_2014.pdf"
PISA_FIN = "https://www.oecd.org/content/dam/oecd/en/publications/reports/2023/11/pisa-2022-results-volume-i-and-ii-country-notes_2fca04b9/finland_ac04e1eb/6991e849-en.pdf"
MOE_SG = "https://www.moe.gov.sg/education-in-sg/21st-century-competencies"
TIHUPE = "https://tihupe.ee/"
BIBB = "https://www.bibb.de/dienst/publikationen/download/20621"
WB_API = "https://api.worldbank.org/v2/country/DEU;CHE;MEX/indicator/SL.UEM.1524.ZS?format=json"
GATSBY = "https://www.gatsbybenchmarks.org.uk/"
MDRC_TX = "https://www.mdrc.org/sites/default/files/P-TECH_in_Texas_2026.pdf"

# ---------------- Finlandia ----------------
add("Finlandia", "Competencias transversales (7)",
    "Currículo nacional básico 2014 (vigente desde 2016): 7 competencias transversales (laaja-alainen osaaminen): pensar y aprender a aprender; competencia cultural, interacción y expresión; cuidado de sí mismo y vida cotidiana; multialfabetización; competencia TIC; habilidades para el trabajo y emprendimiento; participación, incidencia y construcción de un futuro sostenible.",
    "7 competencias; nombres en finlandés verificados en OPH 2014 (L1 a L7)",
    "VERIFICADO (primaria: OPH 2014; folleto FNBE 2016). Sin evaluación independiente del efecto de las competencias; PISA muestra caída de >20 puntos 2012-2022 (OCDE, factsheet).",
    "Declarar competencias transversales explícitas y evaluables en todas las materias; no asumir que el marco por sí solo mejora resultados.",
    OPH)
add("Finlandia", "Módulo multidisciplinario anual obligatorio",
    "Cada escuela debe organizar al menos un módulo multidisciplinario de aprendizaje por año escolar; municipio y escuela deciden tema y duración (el folleto oficial no usa el término 'aprendizaje por fenómenos').",
    "≥1 módulo por año escolar",
    "VERIFICADO (folleto FNBE 2016). Sin evaluación causal independiente.",
    "Un proyecto interdisciplinario obligatorio por año con rúbrica de competencias, como contenedor del diagnóstico del pilar 1.",
    OPH)
add("Finlandia", "Resultados PISA 2012-2022",
    "Caída de puntajes en matemáticas, lectura y ciencias; aumento de alumnos bajo nivel 2.",
    "Caída de >20 puntos 2012-2022 (primaria OCDE); +13 pp bajo nivel 2 en matemáticas y +10 pp en lectura y ciencias; matemáticas 2022 = 484 vs OCDE 472 (SECUNDARIO); 519 en 2012 (SECUNDARIO)",
    "VERIFICADO la caída (OCDE factsheet); puntajes exactos SECUNDARIOS.",
    "Un currículo de competencias no sustituye medir fundamentos; usar el caso como advertencia.",
    PISA_FIN)
add("Finlandia", "Restricción de celulares en clase (2025)",
    "Ley que restringe uso personal de celulares, tabletas y laptops durante clases desde el curso 2025/26; el Ministerio debe evaluar efectos a fines de 2026.",
    "Aprobada abr-2025; vigente desde ago-2025",
    "SECUNDARIO (Helsinki Times, Euronews); texto de la ley no abierto; sin resultados todavía.",
    "Definir política de dispositivos en aula con revisión a un año y medición de resultados.",
    "https://www.helsinkitimes.fi/themes/themes/education/26727-phones-banned-from-finnish-classrooms-starting-this-autumn.html")

# ---------------- Singapur ----------------
add("Singapur", "Marco de Competencias del Siglo XXI (21CC)",
    "Valores centrales, competencias socioemocionales y competencias emergentes del MOE (actualizado 6-ene-2026).",
    "6 valores (respeto, responsabilidad, resiliencia, integridad, cuidado, armonía); 5 socioemocionales (CASEL-like); 3 emergentes (pensamiento crítico, adaptativo e inventivo; comunicación, colaboración y habilidades de información; alfabetización cívica, global e intercultural)",
    "VERIFICADO (página oficial del MOE). Sin evaluación independiente de efecto.",
    "Estructura en capas (valores → socioemocional → emergentes) como arquitectura de la taxonomía de habilidades.",
    MOE_SG)
add("Singapur", "SkillsFuture Credit (Mid-Career) y Level-Up",
    "Crédito de S$4,000 para ciudadanos de 40+ dentro del Level-Up Programme (desde 1-may-2024).",
    "S$4,000; >36,000 ciudadanos y >S$24 millones en reclamos en el primer año (1-may-2024 a 30-abr-2025)",
    "VERIFICADO (respuesta parlamentaria del MOE, 25-sep-2025). Cifras de uso; sin evaluación de impacto en empleo.",
    "Crédito individual de formación continua con cifras de uso publicadas; adaptable a jóvenes de 18-25 con rutas de capacitación local.",
    "https://www.moe.gov.sg/news/parliamentary-replies/20250925-career-impact-of-skillsfuture-credits-mid-career-training-allowance-and-level-up-programme")
add("Singapur", "Crédito inicial SkillsFuture S$500 (25+)",
    "Crédito inicial otorgado a ciudadanos mayores de 25.",
    "S$500 (según búsqueda; el top-up de 2020 de S$500 venció el 31-dic-2025)",
    "SECUNDARIO: la página oficial skillsfuture.gov.sg/credit no devolvió texto.",
    "Confirmar en la fuente oficial antes de citar.",
    "https://www.skillsfuture.gov.sg/credit")
add("Singapur", "Skills Framework",
    "Marcos de carrera y habilidades por sector económico (portal Jobs-Skills).",
    "38 sectores (SECUNDARIO; otras fuentes dan 34 o 'más de 30')",
    "SECUNDARIO; portal no abierto directamente.",
    "Mapa de habilidades por sector (maquila, agroindustria, logística de Chihuahua) para el pilar 2.",
    "https://jobsandskills.swda.gov.sg/frameworks/skills-frameworks")
add("Singapur", "Education and Career Guidance (ECG) y Learning for Life",
    "Orientación educativa y profesional en escuelas con consejeros ECG.",
    "Meta histórica (~2015): 1 consejero por cada 5 escuelas secundarias/JC/CI (SECUNDARIO); ratio actual NO VERIFICADO",
    "NO VERIFICADO en MOE; sin evaluación.",
    "Pendiente de verificar; se sugiere consejero compartido por varias escuelas como referencia de dotación.",
    "https://www.skillsfuture.gov.sg/ecg/education-and-career-guidance-faq")
add("Singapur", "Student Learning Space - Adaptive Learning System",
    "Rutas adaptativas con retroalimentación inmediata dentro del SLS, para materias específicas.",
    "Cobertura: matemáticas y geografía en ciertos grados (SECUNDARIO); cifras de uso NO VERIFICADO",
    "SECUNDARIO; sin evaluación independiente verificada.",
    "Adaptación acotada por asignatura y currículo, más realista que una plataforma general.",
    "https://www.learning.moe.edu.sg/student-user-guide/self-study/about-adaptive-learning-system/")

# ---------------- Estonia ----------------
add("Estonia", "TI-Hüpe (programa estonio) (TI-Hüpe): docentes",
    "Programa nacional lanzado en feb-2025; acceso a ChatGPT para unos 5,000 docentes de educación media superior desde ago-2025.",
    "≈5,000 docentes",
    "VERIFICADO (informe anual TI-Hüpe (programa estonio) 2025/26). Sin evaluación independiente de aprendizaje.",
    "Empezar por docentes con formación y acceso, y publicar informe anual con metas.",
    TIHUPE)
add("Estonia", "TI-Hüpe (programa estonio) (TI-Hüpe): estudiantes",
    "Aplicación de estudiantes basada en ChatGPT desde ene-2026 para unos 20,000 estudiantes de media superior; Gemini en escuelas con Google desde abr-2026.",
    "≈20,000 estudiantes; 93 escuelas en la formación introductoria; utilidad 4.02/5",
    "VERIFICADO (informe anual). El informe habla de preparar una investigación de impacto; no hay resultados independientes. Cuentas activadas (12,500; 63% vs meta 80%) SECUNDARIO.",
    "Pilotar con grado acotado, formación previa y evaluación de impacto diseñada desde el inicio.",
    TIHUPE)
add("Estonia", "TI-Hüpe (programa estonio): proveedores",
    "Compra de verano de 2025 con dos proveedores.",
    "OpenAI y Google (verificado); Anthropic NO aparece en el informe oficial",
    "VERIFICADO (primaria). Corrige el supuesto previo de 'OpenAI y Anthropic'.",
    "Evitar dependencia de un solo proveedor.",
    TIHUPE)

# ---------------- Corea del Sur ----------------
add("Corea del Sur", "Libros de texto digitales con SI (AIDT)",
    "Piloto desde el primer semestre de 2025 (inglés y matemáticas en primaria; inglés, matemáticas e informática en secundaria y bachillerato). El 4-ago-2025 la Asamblea los degradó de 'libro de texto' a 'material educativo', sin base legal ni financiera.",
    "≈800 mil millones de wones en riesgo; 3,849 a 3,870 escuelas (≈32%) los eligieron al inicio de 2025 (SECUNDARIO)",
    "VERIFICADO el cambio legal (Korea Herald / Korea Times). Auditoría dic-2025 (1.4093 billones de wones 2023-2025; 8.1% de estudiantes lo usó ≥10 días) SECUNDARIA.",
    "No desplegar de arriba abajo sin piloto evaluado, sin respaldo legal y sin aceptación docente.",
    "https://www.koreaherald.com/article/10546695")
add("Corea del Sur", "Estado 2026",
    "Litigio de editoriales (jun-2026) y nuevo piloto previsto para 1S 2027.",
    "≈200,000 millones de wones de demanda (SECUNDARIO); cifras de adopción 2026 NO VERIFICADAS",
    "NO VERIFICADO en fuente del Ministerio ni del Board of Audit and Inspection.",
    "Prever contratos claros con proveedores y presupuesto multianual antes de escalar.",
    "https://www.koreatimes.co.kr/southkorea/education")

# ---------------- Alemania / Suiza / México dual ----------------
add("Alemania", "Formación dual (Ausbildung): contratos y empresas",
    "Sistema dual con contratos entre empresa y aprendiz, escuela vocacional y cámaras.",
    "486,700 contratos nuevos en 2024 (BIBB); 18.8% de empresas forman (2023; 402,800 empresas); 18.7% en 2024 (SECUNDARIO)",
    "VERIFICADO (BIBB Datenreport 2025). Estadística descriptiva, no evaluación de impacto.",
    "Medir contratos de formación por región y la tasa de empresas formadoras como indicadores del pilar 2.",
    BIBB)
add("Alemania", "Orientación vocacional escolar (BOP)",
    "Berufsorientierungsprogramm del BMBF en grados 7-8: Potenzialanalyse (2 días típicos) y Werkstatttage/BO-Tage (hasta 2 semanas, 80 h).",
    "≈500 euros por alumno y medida (FAQ 2018; SECUNDARIO); Richtlinie 2022 no revisada",
    "SECUNDARIO. Participantes y evaluación NO VERIFICADOS.",
    "Análisis de potencial en secundaria más jornadas de taller en empresas locales.",
    "https://www.berufsorientierungsprogramm.de/bop/de/home/_documents/haeufige-fragen-richtlinie-2014.html")
add("Alemania / Suiza / México", "Desempleo juvenil 15-24 (OIT modelado)",
    "Comparación con la misma definición (Banco Mundial/OIT).",
    "Alemania 6.6% (2024) y 6.9% (2025); Suiza 8.2% y 9.0%; México 5.8% y 5.7%",
    "VERIFICADO (API del Banco Mundial). No comparable con ENOE; el menor desempleo de México refleja informalidad, no un mercado más sano.",
    "No usar desempleo juvenil como argumento único: en México pesan más informalidad y subempleo.",
    WB_API)
add("Suiza", "Formación profesional (EFZ/EBA)",
    "Formación profesional como vía mayoritaria tras la escolaridad obligatoria.",
    "Aprox. dos tercios de los jóvenes eligen FP; ≈250 profesiones (ambos SECUNDARIOS, SBFI 2025)",
    "SECUNDARIO; PDF de SBFI no descargado; % de empresas formadoras NO VERIFICADO.",
    "Ampliar rutas técnicas con salida directa al empleo y puente a universidad tecnológica.",
    "https://www.sbfi.admin.ch/dam/de/sd-web/PkLymKJM-WMt/BBCH_2025_DE_WEB.pdf")
add("México (MMFD, Chihuahua)", "Modelo Mexicano de Formación Dual en Conalep Chihuahua",
    "Formación dual escuela-empresa; convenios en Cd. Juárez (NETS MX, ZEMOG), Delicias (Ram del Desierto) y Cuauhtémoc (La Norteñita).",
    "Matrícula dual de 17 (2024) a 253 (2025); otro reporte ≈200 (SECUNDARIO)",
    "SECUNDARIO (prensa y comunicados estatales). Sin evaluación del MMFD. Discrepancia a confirmar con Conalep.",
    "Conectar los perfiles del pilar 2 con plazas duales por municipio y medir colocación posterior.",
    "https://eldiariodechihuahua.mx/local/2025/oct/10/crece-31-matricula-en-conalep-chihuahua-738571.html")

# ---------------- Reino Unido ----------------
add("Reino Unido", "Gatsby Benchmarks (8)",
    "Ocho criterios de buena orientación profesional (revisión 2024, 'Good Career Guidance: The Next 10 Years'): 1 programa estable; 2 información del mercado laboral; 3 necesidades de cada alumno; 4 currículo vinculado a carreras; 5 encuentros con empleadores; 6 experiencias en centros de trabajo; 7 encuentros con educación superior; 8 orientación personal.",
    "8 benchmarks; usados por más de 4,700 escuelas, colegios y proveedores",
    "VERIFICADO (sitio oficial). Pilotaje en el Noreste (16 escuelas, evaluación 2016-2019, Univ. de Derby): progreso en los 8 benchmarks en 2 años; el informe no cuantifica NEET.",
    "Adoptar los 8 criterios como lista de verificación de la orientación en bachilleratos de Chihuahua.",
    GATSBY)
add("Reino Unido", "Benchmarks y destinos posteriores (CEC 2021)",
    "Estudio del Careers & Enterprise Company sobre cohorte 2017/18.",
    "+1 benchmark → odds de educación/empleo sostenido +1.5%; NEET confirmado: OR 0.92, p=0.206 (no significativo); de 0 a 100% de benchmarks, la proporción no-EET baja de 7.2% a 6.5% (−0.7 pp)",
    "VERIFICADO (PDF CEC). Asociación correlacional y modesta. NO existe el '1.1 pp menos NEET por benchmark' que circuló.",
    "Esperar efectos pequeños y medirlos con datos propios; no prometer reducción de NEET.",
    "https://www.careersandenterprise.co.uk/sites/cweb/files/zt0bgoa0/1488_destinations_report_v4.pdf")
add("Reino Unido", "Encuentros con empleadores (Mann et al. 2012)",
    "Encuesta YouGov (n=986; 19-24 años) de Education and Employers.",
    "NEET: 26.1% sin contacto vs 4.3% con 4+ contactos con empleadores (≈83.5% menos)",
    "VERIFICADO (comunicado de prensa del organismo, tabla 1). Correlacional (Kendall's tau-c); el '86%' no se sostiene.",
    "Registrar el número de contactos con empleadores por alumno como indicador, sin presentarlo como efecto causal.",
    "https://www.educationandemployers.org/wp-content/uploads/2014/06/media_release_neets_-_02.02.2012_final.pdf")

# ---------------- Australia ----------------
add("Australia", "Marco australiano para la SI generativa en escuelas (2023)",
    "Marco nacional con 6 principios: enseñanza y aprendizaje; bienestar humano y social; transparencia; equidad; rendición de cuentas; privacidad, seguridad y protección.",
    "6 principios y 25 declaraciones guía",
    "VERIFICADO (conteo en copia Wayback del PDF oficial). Fecha exacta de aprobación NO VERIFICADA.",
    "Base para una política estatal de SI en escuelas con principios públicos y verificables.",
    "https://www.education.gov.au/")
add("Australia", "Capacidades generales del Currículo Australiano (7)",
    "Alfabetización, numeración, TIC, pensamiento crítico y creativo, capacidad personal y social, comprensión ética, comprensión intercultural.",
    "7 capacidades (v9.0, 2022)",
    "SECUNDARIO (ACARA no leído).",
    "Referencia de capacidades transversales en el currículo estatal.",
    "https://www.australiancurriculum.edu.au/f-10-curriculum/general-capabilities")

# ---------------- EE. UU. ----------------
add("P-TECH (IBM, EE. UU.)", "Evaluación MDRC con lotería, Nueva York",
    "Bachillerato + título asociado en 6 años con mentores y prácticas de la industria; 7 escuelas P-TECH 9-14 de NYC; admisión por lotería.",
    "+5 pp en título asociado a 7 años (hombres: 13% vs 3%); doble inscripción 46% vs 20%; +38 pp en internados; graduación a 4 años sin diferencia",
    "VERIFICADO (primaria: MDRC, RCT por lotería).",
    "Bachillerato técnico con título asociado, prácticas y convenios con universidades tecnológicas; medir título, no solo graduación.",
    "https://www.mdrc.org/work/publications/p-tech-9-14-pathways-success")
add("P-TECH (IBM, EE. UU.)", "Texas (MDRC, 2026)",
    "Seguimiento de 34,941 alumnos de 65 escuelas (7,744 P-TECH).",
    "Credencial a 5 años: 20% vs 4%; título asociado 15% vs 2%; graduación 86.8% vs 73.3%; ingresos año 6: $12,101 vs $10,056 (+$2,045)",
    "VERIFICADO (informe MDRC). Diseño NO aleatorio (comparación con compañeros de las mismas escuelas): no citar como efecto causal.",
    "Útil como señal de resultados a escala, con la cautela de selección.",
    MDRC_TX)
add("Knowledge in Action (Lucas Education Research, EE. UU.)", "RCT de aprendizaje por proyectos en AP",
    "RCT por escuela (74 escuelas) en cursos AP Government y AP Environmental Science, 2016-18.",
    "Año 1: +4 pp en calificación calificatoria (35.1% vs 31.1%; ES 0.264; n=3,645); +7.6 pp entre quienes presentaron el examen (ES 0.457)",
    "VERIFICADO (informe USC CESR, ED616435). Financiado por Lucas Education Research; atrición alta en el año 2.",
    "Piloto de aprendizaje por proyectos en bachillerato con RCT por escuela.",
    "https://files.eric.ed.gov/fulltext/ED616435.pdf")
add("Big Picture Learning / The Met (EE. UU.)", "Aprendizaje personalizado con pasantías",
    "Red de escuelas con intereses individuales, mentores y pasantías (internships).",
    "The Met: 96% de graduación y 98% de admisión postsecundaria (cohorte inaugural; autorreportado); 95% de aceptación en instituciones de 2 o 4 años (LPI citando a BPL)",
    "SIN EVALUACIÓN INDEPENDIENTE verificada (no se encontró informe de Mathematica); cifras autorreportadas.",
    "Tomar la práctica de pasantías con mentor adulto, no las cifras como evidencia de efecto.",
    "https://www.bigpicture.org")
add("High Tech High (San Diego)", "Aprendizaje por proyectos",
    "Red de escuelas de aprendizaje por proyectos.",
    "NO VERIFICADO (sin cifras ni evaluación independiente encontradas)",
    "NO VERIFICADO. El RCT de la literatura es de Knowledge in Action, no de HTH.",
    "No citar cifras de HTH sin fuente primaria.",
    "https://www.hightechhigh.org")
add("Minerva University (EE. UU.)", "Modelo universitario de aprendizaje activo",
    "Universidad con seminarios en línea (Active Learning Forum) y hábitos de pensamiento.",
    "Admisión ≈3.04% en otoño 2024 (330 de 10,864; SECUNDARIO, Data USA/IPEDS); 3.55% fue 2023",
    "SIN EVALUACIÓN INDEPENDIENTE de resultados de aprendizaje (no se encontró CLA+ ni estudio externo).",
    "Tomar ideas de diseño didáctico; no usar la selectividad como prueba de eficacia.",
    "https://www.minerva.edu")
add("École 42 / 42 Network (Francia)", "Programación entre pares sin docentes",
    "Fundada en 2013 en París; aprendizaje por proyectos y evaluación entre pares; 'piscine' de 4 semanas.",
    "Más de 50 campus en más de 30 países (sitio oficial; fecha no indicada)",
    "SIN EVALUACIÓN INDEPENDIENTE encontrada; tasa de empleo y estudiantes activos NO VERIFICADOS; campus en México NO VERIFICADO.",
    "Modelo de bajo costo para formación en programación; requiere comunidad e infraestructura.",
    "https://www.42network.org")
add("Alpha School (Austin, EE. UU.)", "'2 Hour Learning' con tutoría SI",
    "Colegio privado con bloque académico de 2 horas guiado por software de SI y 'guías'.",
    "Colegiatura ≈USD 40,000 (SECUNDARIO; un sitio cita 75,000); datos internos: 42% alcanza la meta 2x en matemáticas y lectura (NYT vía Fortune, 14-nov-2026; SECUNDARIO)",
    "SIN EVALUACIÓN INDEPENDIENTE. Críticas metodológicas (métrica que divide entre la mediana esperada, enseñar para el MAP). No usar como evidencia.",
    "Solo como hipótesis a piloto controlado; no como base de decisión.",
    "https://www.theargumentmag.com/p/why-parents-love-a-school-with-bogus")
add("Synthesis / Ad Astra (EE. UU.)", "Juegos de equipo y escuela experimental",
    "Programa de simulaciones en equipo para niños; antecedente: Ad Astra.",
    "'Mejor que 99.99% de estudiantes' (afirmación de la empresa, sin datos)",
    "SIN EVALUACIÓN INDEPENDIENTE.",
    "Rescatar solo el diseño de retos colaborativos; no adoptar sin evidencia.",
    "https://www.synthesis.com")

# ---------------- LatAm ----------------
add("Uruguay (Plan Ceibal)", "Plataforma Adaptativa de Matemática (PAM)",
    "Plataforma adaptativa de matemática en primaria dentro del Plan Ceibal (desde 2007, una laptop por niño).",
    "+0.2 SD en matemática (mayor en alumnos de menor nivel socioeconómico); ≈ la mitad de alumnos de 3º a 6º la usaban en 2016",
    "VERIFICADO (página institucional CINVE; Perera y Aboal 2019, WP 2019-007). N de alumnos y escuelas NO VERIFICADO (PDF no accesible).",
    "Plataforma adaptativa de matemática con medición pre-post y escalamiento por etapas.",
    "https://cinve.org.uy/en/the-impact-of-a-mathematics-computer%E2%80%90assisted-learning-platform-on-students-mathematics-test-scores/")
add("Uruguay (Plan Ceibal)", "Laptops por alumno",
    "Dotación masiva de dispositivos.",
    "Efecto en Uruguay NO VERIFICADO; Cristia et al. (2017) es sobre Perú (OLPC): sin efecto en matemáticas y lenguaje",
    "NO VERIFICADO para Uruguay.",
    "No replicar la dotación sin uso pedagógico definido.",
    "https://www.ceibal.edu.uy")
add("Brasil (Ceará/Sobral, PAIC)", "Alfabetización en la edad cierta con incentivos municipales",
    "PAIC (2007) basado en Sobral; 18% de la cuota estatal del ICMS se reparte según desempeño educativo (Ley 14.023/2007).",
    "Sobral: IDEB 9.1 en 5º grado (2017); Ceará: mayor aumento del IDEB 2005-2017 a nivel nacional (cualitativo)",
    "VERIFICADO (Banco Mundial, 'The State of Ceará...'; fuente INEP). Cifra de 2019 NO VERIFICADA.",
    "Meta de alfabetización por municipio con incentivo fiscal y apoyo técnico; cuidar el riesgo de enseñar para la prueba.",
    "https://documents1.worldbank.org/curated/en/281071593675958517/pdf/The-State-of-Ceara-in-Brazil-is-a-Role-Model-for-Reducing-Learning-Poverty.pdf")
add("Colombia (Ser Pilo Paga)", "Beca-crédito condonable por mérito",
    "Beca para bachilleres de bajos ingresos con buen puntaje en Saber 11.",
    "+56.5% a +86.5% en inscripción inmediata (según subpoblación); +46% en diversidad en universidades privadas de alta calidad",
    "VERIFICADO (AEA, Londoño-Vélez, Rodríguez y Sánchez 2020, AEJ: Economic Policy 12(2):193-227, DOI 10.1257/pol.20180131). Graduación NO VERIFICADA.",
    "Condicionar apoyos a la titulación y combinarlos con orientación informada.",
    "https://www.aeaweb.org/articles?id=10.1257%2Fpol.20180131")
add("Colombia (Observatorio Laboral para la Educación)", "Portal y RCT de información",
    "Portal del MEN con empleabilidad de graduados (SNIES, PILA, UGPP). RCT en 115 colegios de Bogotá (Bonilla, Bottan y Ham 2017).",
    "Solo 7.7% de estudiantes conocía el OLE; efectos pequeños en matrícula total; más elección de universidades selectivas",
    "VERIFICADO (DT-50 Univ. de los Andes). Portal oficial no leído (DNS).",
    "No basta publicar un portal: hay que llevar la información al aula.",
    "https://gobierno.uniandes.edu.co/wp-content/uploads/DT-50.pdf")
add("Chile (Mi Futuro)", "Portal de empleabilidad e ingresos",
    "Portal de Mineduc/SIES con buscadores de carreras e instituciones y empleabilidad e ingresos (datos cruzados con el SII).",
    "264 carreras genéricas y 1,740 combinaciones carrera-institución (SECUNDARIO); creado en 2011 (SECUNDARIO)",
    "Contenido VERIFICADO en la página oficial. El RCT de Hastings, Neilson y Zimmerman (2015) no menciona mifuturo.cl: -4.6% de demanda por programas de bajo retorno (VERIFICADO).",
    "Publicar empleabilidad e ingreso por carrera-institución y evaluar el efecto con un RCT.",
    "https://www.mifuturo.cl")
add("Chile (Educación Técnico-Profesional)", "Matrícula técnica en media",
    "Alumnos de 3º y 4º medio en modalidad técnico-profesional.",
    "244,151 alumnos en 2025 = 24% de la enseñanza media (SECUNDARIO; no ≈40%)",
    "SECUNDARIO.",
    "Referencia para dimensionar la oferta técnica de bachillerato.",
    "https://datosabiertos.mineduc.cl")
add("México (IMCO Compara Carreras)", "Portal de salarios y empleo por carrera",
    "Edición 2026: 65 licenciaturas y 14 TSU; ENOE (2T2025 a 1T2026); CV ≤15%; ajuste por subreporte con ENIGH; sin desglose por entidad.",
    "Ej.: Matemáticas $29,887/mes (42,023 personas); 54% de profesionistas trabaja fuera de su campo (página IMCO)",
    "VERIFICADO (metodología). Sin evaluación de uso ni impacto.",
    "Replicar la metodología con ENOE para Chihuahua y mostrar rangos P25-mediana-P75.",
    "https://comparacarreras.imco.org.mx")
add("Perú (Ponte en Carrera)", "Observatorio de educación y empleo",
    "Portal de Minedu, MTPE e IPAE (2015) con ingresos y empleabilidad por carrera e institución.",
    ">100 mil visitantes a fines de 2015 (SECUNDARIO); solo 62% de combinaciones universidad-carrera con retorno positivo (análisis descriptivo, SECUNDARIO)",
    "Sin evaluación causal encontrada; no se halló experimento de MineduLAB sobre el portal.",
    "Mostrar también carreras con retorno bajo o negativo con transparencia.",
    "https://alicia.concytec.gob.pe/vufind/Record/UUPP_e53a9dc2ceacdbb39449ba432c5e7651")

with open(sys.argv[1], "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f, quoting=csv.QUOTE_MINIMAL)
    w.writerow(COLS)
    w.writerows(R)
print(len(R), "filas")
