#!/usr/bin/env python3
"""Genera datos/rutas_profesiones.json (13 rutas). Uso: python3 -I build_rutas.py <ruta_salida.json>
Convenciones: [V] verificado abriendo la fuente; [NV] no verificado / solo resultado de búsqueda.
"""
import json
import sys

OUT = sys.argv[1]

F4 = "https://educacionbasica.sep.gob.mx/wp-content/uploads/2025/Plan_y_programas_de_estudio_2025/WEB%20FASE%204-2025.pdf"
F5 = "https://educacionbasica.sep.gob.mx/wp-content/uploads/2025/Plan_y_programas_de_estudio_2025/WEB%20FASE%205-2025.pdf"
F6 = "https://educacionbasica.sep.gob.mx/wp-content/uploads/2025/Plan_y_programas_de_estudio_2025/WEB%20FASE%206-2025.pdf"

# Anclas NEM: citas literales leídas en los programas sintéticos 2025 (página impresa; PDF = impresa + 2 en fases 4-6)
NEM = {
    "f5_electricidad": dict(campo="Saberes y pensamiento científico", fase=5, grado="6º primaria", contenido="Transformaciones de la energía térmica y eléctrica, así como su aplicación tecnológica.", pda="Reconoce las propiedades que tienen los materiales para conducir la corriente eléctrica (conductores) y aquellos que no la conducen (aislantes), y los aplica en un circuito eléctrico", pagina="p. 47", url=F5),
    "f5_motores": dict(campo="Saberes y pensamiento científico", fase=5, grado="5º primaria", contenido="Efecto del magnetismo y de la fuerza de gravedad.", pda="Reconoce que la interacción de fuerzas magnéticas es la base de tecnologías modernas, incluidos motores eléctricos y generadores", pagina="p. 46-47", url=F5),
    "f5_energia": dict(campo="Saberes y pensamiento científico", fase=5, grado="6º primaria", contenido="Costos y beneficios del consumo de agua, energía eléctrica y combustibles en la satisfacción de necesidades personales.", pda="Indaga y calcula el consumo de energía eléctrica, de gas o carbón que se utiliza en cada actividad", pagina="p. 44", url=F5),
    "f5_agua": dict(campo="Saberes y pensamiento científico", fase=5, grado="5º primaria", contenido="Costos y beneficios del consumo de agua, energía eléctrica y combustibles en la satisfacción de necesidades personales.", pda="Indaga y analiza la cantidad de agua que se consume en diversas actividades en la casa", pagina="p. 44", url=F5),
    "f5_cuerpo": dict(campo="Saberes y pensamiento científico", fase=5, grado="5º primaria", contenido="Estructura y funcionamiento del cuerpo humano: sistemas circulatorio, respiratorio e inmunológico...", pda="Describe y representa mediante modelos, la relación de la nariz, tráquea y pulmones, como parte del sistema respiratorio, con el intercambio de gases.", pagina="p. 40", url=F5),
    "f5_medicion": dict(campo="Saberes y pensamiento científico (Matemáticas)", fase=5, grado="5º primaria", contenido="Medición de longitud, masa y capacidad.", pda="Resuelve situaciones problemáticas vinculadas a diferentes contextos que requieren calcular longitudes, masas o capacidades utilizando unidades convencionales, además del kilómetro y la tonelada.", pagina="p. 51", url=F5),
    "f5_datos": dict(campo="Saberes y pensamiento científico (Matemáticas)", fase=5, grado="6º primaria", contenido="Organización e interpretación de datos.", pda="Genera y organiza datos, determina la moda, la media aritmética y el rango para responder preguntas vinculadas a diferentes contextos.", pagina="p. 52", url=F5),
    "f5_solar_sistema": dict(campo="Saberes y pensamiento científico", fase=5, grado="6º primaria", contenido="Sistema Solar", pda="Indaga, argumenta y valora la importancia de diversas aportaciones culturales, científicas y tecnológicas, entre ellas, los telescopios, satélites artificiales y sondas espaciales en la investigación y conocimiento del Universo.", pagina="p. 48", url=F5),
    "f5_agricultura": dict(campo="Ética, naturaleza y sociedades", fase=5, grado="5º primaria", contenido="Sustentabilidad de la biodiversidad y humanismo...", pda="Analiza críticamente estilos de vida y modelos de desarrollo dominantes ... así como su impacto desfavorable en la biodiversidad y el ambiente de su comunidad y del país (plantas, animales, suelos, aire, cuerpos de agua, manglares, agricultura, salud humana, entre otros).", pagina="p. 60", url=F5),
    "f5_datos_personales": dict(campo="Ética, naturaleza y sociedades", fase=5, grado="5º primaria", contenido="El derecho a la protección de la integridad física y mental...", pda="Reconoce el derecho de niñas, niños y adolescentes a la protección, al respeto de su integridad y de sus datos personales.", pagina="p. 67", url=F5),
    "f6_solar": dict(campo="Saberes y pensamiento científico (Física)", fase=6, grado="2º secundaria", contenido="Saberes y prácticas para el aprovechamiento de energías y la sustentabilidad.", pda="Realiza experimentos en donde se aproveche la energía del Sol ya sea considerando las propiedades de la luz (energía solar) o las de la materia (convección).", pagina="p. 67", url=F6),
    "f6_pascal": dict(campo="Saberes y pensamiento científico (Física)", fase=6, grado="2º secundaria", contenido="Principios de Pascal y de Arquímedes.", pda="Identifica algunos dispositivos de uso cotidiano en los cuales se aplica el Principio de Pascal (sistemas de frenos hidráulicos, elevadores y gatos hidráulicos) y de Arquímedes (flotación de barcos, submarinos y globos aerostáticos, entre otros)", pagina="p. 67", url=F6),
    "f6_electricidad": dict(campo="Saberes y pensamiento científico (Física)", fase=6, grado="2º secundaria", contenido="Interacciones de la electricidad y el magnetismo.", pda="Experimenta e interpreta algunas manifestaciones y aplicaciones de la electricidad e identifica los cuidados que requiere su uso al revisar protocolos de seguridad.", pagina="p. 67", url=F6),
    "f6_quimica_metales": dict(campo="Saberes y pensamiento científico (Química)", fase=6, grado="3º secundaria", contenido="La Tabla periódica: criterios de clasificación de los elementos químicos y sus propiedades...", pda="Reconoce la presencia y predominancia de algunos elementos químicos que conforman a los seres vivos, la Tierra y el Universo, así como su ubicación en la Tabla periódica: metales, no metales y semimetales.", pagina="p. 70", url=F6),
    "f6_contaminantes": dict(campo="Saberes y pensamiento científico (Química)", fase=6, grado="3º secundaria", contenido="Presencia de contaminantes y su concentración...", pda="Sistematiza la información de diferentes fuentes de consulta, orales y escritas, acerca de la concentración de contaminantes (partes por millón <ppm>) en aire, agua y suelo.", pagina="p. 70", url=F6),
    "f6_cuerpo": dict(campo="Saberes y pensamiento científico (Biología)", fase=6, grado="1º secundaria", contenido="Funcionamiento del cuerpo humano coordinado por los sistemas nervioso y endocrino.", pda="Explica la participación de los sistemas nervioso y endocrino en la coordinación de las funciones del cuerpo humano", pagina="p. 63", url=F6),
    "f6_ecosistemas": dict(campo="Saberes y pensamiento científico (Biología)", fase=6, grado="1º secundaria", contenido="La diversidad de saberes e intercambio de conocimientos acerca de los seres vivos y las relaciones con el medio ambiente.", pda="Explica por qué los saberes de los pueblos originarios han aportado al aprovechamiento de los recursos naturales en el ecosistema local; analiza sus contribuciones a la agricultura, el pastoreo y la pesca sustentables", pagina="p. 64", url=F6),
    "f6_probabilidad": dict(campo="Saberes y pensamiento científico (Matemáticas)", fase=6, grado="2º secundaria", contenido="Azar y probabilidad.", pda="Realiza experimentos aleatorios y registra los resultados en una tabla de frecuencia como la transición de la probabilidad frecuencial a la teórica.", pagina="p. 62", url=F6),
    "f6_sistemas_tecnicos": dict(campo="De lo humano y lo comunitario (Tecnología)", fase=6, grado="2º secundaria", contenido="Procesos técnicos.", pda="Analiza los diferentes sistemas técnicos: artesanales, industriales y automatizados para reconocer sus características y procesos", pagina="p. 114", url=F6),
    "f6_tec_energia": dict(campo="De lo humano y lo comunitario (Tecnología)", fase=6, grado="3º secundaria", contenido="Usos e implicaciones de la energía en los procesos técnicos.", pda="Analiza diversas fuentes de energía en los procesos técnicos para considerar posibles alternativas sustentables en su funcionamiento.", pagina="p. 113", url=F6),
    "f6_tec_materiales": dict(campo="De lo humano y lo comunitario (Tecnología)", fase=6, grado="1º secundaria", contenido="Materiales, procesos técnicos y comunidad.", pda="Distingue el origen, transformación y características tecnológicas de los materiales que comparten técnicas similares, para utilizarlos desde una perspectiva local, eficiente y sustentable.", pagina="p. 113", url=F6),
    "f6_pensamiento_estrategico": dict(campo="De lo humano y lo comunitario (Tecnología)", fase=6, grado="1º secundaria", contenido="Pensamiento estratégico y creativo en la resolución de problemas.", pda="Analiza necesidades del entorno cercano para plantear un problema, investigar alternativas de solución y seleccionar la que mejor se adapte a los criterios y condiciones contextuales.", pagina="p. 115", url=F6),
    "f6_ciudadania_digital": dict(campo="De lo humano y lo comunitario (Formación Cívica y Ética)", fase=6, grado="2º secundaria", contenido="Proyectos como un recurso para atender problemáticas de la comunidad desde una ciudadanía democrática.", pda="Elabora proyectos orientados a resolver necesidades y problemas relacionados con la violencia escolar y de género, aprovechando los recursos de la ciudadanía digital.", pagina="p. 106", url=F6),
    "f6_comercio": dict(campo="De lo humano y lo comunitario (Historia)", fase=6, grado="2º secundaria", contenido="La conformación de las metrópolis y los sistemas de dominación.", pda="Indaga acerca del desarrollo del comercio y su impacto en la geografía y la navegación en Europa y Asia en el Siglo XV.", pagina="p. 85", url=F6),
    "f4_datos_personales": dict(campo="Lenguajes", fase=4, grado="4º primaria", contenido="(etiqueta del contenido no capturada)", pda="Reflexiona sobre la necesidad de proteger sus datos personales y acuerda medidas y acciones para salvaguardar su integridad física y moral.", pagina="p. 29", url=F4),
}


def nem(*keys):
    return [NEM[k] for k in keys]


NOTA_NEM = "Propuesta pedagógica: el PDA citado es real (literal, programa sintético SEP 2025); la vinculación con la profesión es propuesta nuestra, no contenido oficial."


def etapa(nivel, tipo, que, donde, habilidades, ancla=None, url=None, estado=None):
    e = {"nivel": nivel, "tipo": tipo, "que_estudiar": que, "donde_en_chihuahua": donde, "habilidades": habilidades}
    if ancla:
        e["ancla_nem"] = ancla
        e["nota_nem"] = NOTA_NEM
    if url:
        e["url"] = url
    if estado:
        e["estado_verificacion"] = estado
    return e


PROP = "propuesta_pedagogica"
OFERTA = "oferta_real"

# ---- Recursos gratuitos (verificados con WebFetch/curl el 2026-11-28; ver borradores/urls_verificadas*.csv) ----
R = {
    "capacitate": dict(nombre="Capacítate para el Empleo (Fundación Carlos Slim)", url="https://capacitateparaelempleo.org", verificado=True, nota="HTTP 200, título coherente (curl, 2026-11-28)"),
    "ocw": dict(nombre="MIT OpenCourseWare", url="https://ocw.mit.edu", verificado=True, nota="Responde; materiales gratuitos sin registro"),
    "edx": dict(nombre="edX", url="https://www.edx.org", verificado=True, nota="Responde; catálogo de cursos (verificar ayuda financiera por curso)"),
    "coursera": dict(nombre="Coursera", url="https://www.coursera.org", verificado=True, nota="Responde; la ruta /financial-aid dio 404, consultar ayuda económica en el curso"),
    "mslearn": dict(nombre="Microsoft Learn (rutas gratuitas)", url="https://learn.microsoft.com/es-mx/training/", verificado=True, nota="Responde (canónica es-es)"),
    "grow": dict(nombre="Grow with Google - cursos y herramientas", url="https://grow.google/intl/es/courses-and-tools/", verificado=True, nota="Responde; Google Actívate redirige a grow.google (no confirmado)"),
    "ibm": dict(nombre="IBM SkillsBuild", url="https://www.skillsbuild.org/es", verificado=True, nota="Responde; SI, ciberseguridad, datos, nube gratis"),
    "codecademy": dict(nombre="Codecademy", url="https://www.codecademy.com", verificado=True, nota="Responde; parte gratuita"),
    "sololearn": dict(nombre="Sololearn", url="https://www.sololearn.com", verificado=True, nota="Responde; plan gratuito y Pro"),
    "fcc": dict(nombre="freeCodeCamp en español (blog)", url="https://www.freecodecamp.org/espanol/news/", verificado=True, nota="/espanol/ devolvió vacío; /espanol/news/ responde"),
    "netacad_ciber": dict(nombre="Cisco NetAcad - Introduction to Cybersecurity", url="https://www.netacad.com/courses/introduction-to-cybersecurity", verificado=True, nota="HTTP 200 tras 301; gratuidad no leída en la página"),
    "aprende": dict(nombre="Aprende.org (Fundación Carlos Slim)", url="https://aprende.org", verificado=True, nota="Responde; portada breve"),
    "icatech": dict(nombre="ICATECH Chihuahua (cursos presenciales por sede)", url="https://www.icatech.edu.mx/", verificado=True, nota="Responde; 22 centros de capacitación"),
    "conocer": dict(nombre="CONOCER (estándares de competencia, RENEC)", url="https://www.conocer.gob.mx", verificado=True, nota="Responde"),
    "afac": dict(nombre="AFAC - Agencia Federal de Aviación Civil", url="https://www.gob.mx/afac", verificado=True, nota="Responde"),
    "khan": dict(nombre="Khan Academy en español", url="https://es.khanacademy.org", verificado=False, nota="El sitio existe pero devuelve desafío anti-bot (Client Challenge) a curl y WebFetch; no se pudo leer contenido"),
    "mexia": dict(nombre="MexIA - Centro Público de Formación en SI", url="https://www.mexia.gob.mx", verificado=False, nota="HTTP 403 a los verificadores; sitio oficial según búsqueda"),
}


def rec(*ks):
    return [R[k] for k in ks]


def sal(valor, ambito, estimacion, fuente, url, nota=None):
    d = {"mxn_mensual": valor, "ambito": ambito, "es_estimacion": estimacion, "fuente": fuente, "url": url}
    if nota:
        d["nota"] = nota
    return d


IMCO = "https://comparacarreras.imco.org.mx/"
DM = "https://www.economia.gob.mx/datamexico/es/profile/geo/chihuahua"

rutas = []

# ---------------------------------------------------------------- 1 MECATRÓNICA
rutas.append(dict(
    id="mecatronica",
    profesion="Ingeniería / técnico en mecatrónica y automatización industrial",
    sector="Manufactura avanzada (automotriz, aeroespacial, electrónica)",
    por_que_falta_en_chihuahua=[
        "[V con matiz] Index Juárez reporta vacantes técnicas en calidad, mantenimiento, electrónica y cómputo (https://860liderinformativo.mx/2026/08/19/menciona-index-juarez-apertura-de-vacantes-por-parte-de-empresas-asiaticas-pero-a-menor-cantidad/).",
        "[NV: la nota dio 403 a tres intentos de verificación; la cifra solo consta en un resultado de búsqueda que la atribuye al rector de la UTCJ] la maquila demandaría ~3,000 especialistas/año frente a ~1,700 egresados (https://oem.com.mx/elheraldodejuarez/local/escasez-de-ingenieros-en-juarez-obliga-a-la-industria-a-traerlos-de-fuera-28953897). Fuentes abiertas que sí confirman el déficit sin esa cifra: Diario de Juárez (27-jun-2022) 'el número de ingenieros que egresa... se encuentra por debajo de la demanda de la industria' (https://diario.mx/juarez/hay-deficit-de-ingenieros-en-la-ciudad-20220627-1945072.html) y Norte Digital (2-may-2022): cuatro plantas requerirán 20 mil ingenieros en cinco años según el IMIP (https://nortedigital.mx/maquilas-de-juarez-necesitaran-20-mil-ingenieros-en-los-proximos-5-anos/).",
        "[V] CDJ (29-jun-2026) cita una 'radiografía' del IMIP con déficit de ~20 mil ingenieros en Juárez y Chihuahua; la nota no indica periodo (https://cdj.com.mx/%F0%9F%93%94%F0%9F%8F%97-video-radiografia-del-imip-revela-deficit-de-20-mil-ingenieros-en-juarez-y-chihuahua/).",
        "[V] Brecha nacional IMCO 2026, 'Electrónica, automatización y aplicaciones de la mecánica-eléctrica': matrícula 162,734, egresados 25,733, índice de brecha 0.386 (equilibrio), ingreso promedio 25,953 MXN (CSV local datos/brechas_carreras_chihuahua.csv; nacional, no estatal).",
    ],
    etapas=[
        etapa("primaria", PROP, "Fase 5 (5º-6º): circuitos eléctricos y motores; medición", "Escuela pública; Fab Lab Edu Juárez (FUNAX-FECHAC, 286 alumnos de secundaria en S1-2026)", ["pensamiento lógico", "curiosidad experimental", "motricidad fina"], nem("f5_electricidad", "f5_motores")),
        etapa("secundaria", PROP, "Fase 6: electricidad y protocolos de seguridad; Tecnología: sistemas técnicos automatizados; certificación Arduino", "Secundarias públicas; certificación Arduino financiada por FECHAC en secundarias de Juárez [V FECHAC]", ["programación básica", "resolución de problemas", "pensamiento sistémico"], nem("f6_electricidad", "f6_sistemas_tecnicos")),
        etapa("bachillerato", OFERTA, "Carrera técnica: Mecatrónica; Robótica y Automatización", "CECyTECH plantel 22 Ayuntamiento (Mecatrónica, Robótica y Automatización) [V]; formación dual CECyTECH-Coparmex (convenio hasta ago-2030) [V]; CONALEP Chihuahua (dual) [V]", ["lectura de planos", "electricidad", "PLC básico", "trabajo en equipo"], url="https://cecytechihuahua.edu.mx/campus/98B00A65-3E2D-4ACB-87A6-3CA20922E07A", estado="V (página del plantel abierta)"),
        etapa("TSU/licenciatura", OFERTA, "TSU en Automatización / Robótica / Sistemas de Manufactura Flexible + Ingeniería en Mecatrónica", "UTCJ Ciudad Juárez [V: portafolio]; UTCH Chihuahua (TSU Mecatrónica área Automatización + Ingeniería) [V]; Tec de Monterrey campus Chihuahua (Ing. Mecatrónica) [V]; UACJ e ITCJ [NV: snippet]", ["automatización", "robótica", "mantenimiento predictivo", "pensamiento sistémico"], url="https://www.utcj.edu.mx/en/academic-programs-portfolio/", estado="V"),
        etapa("formación continua", OFERTA, "Cursos de mecatrónica/metrología/SAP/electromovilidad", "CENALTEC (INADET), sedes Chihuahua, Juárez, Parral, Cuauhtémoc, Delicias [V]", ["actualización tecnológica", "aprendizaje continuo"], url="https://www.chihuahua.gob.mx/prensa/inician-26-mujeres-curso-para-formarse-como-tecnicas-soldadoras-en-cenaltec", estado="V"),
    ],
    certificaciones=["CONOCER: estándares EC de mantenimiento/electromecánica (código por confirmar en RENEC) [NV]", "Certificaciones de PLC por fabricante (Siemens, Rockwell) [NV, sin costo verificado]"],
    empleadores_region=["Safran (13 divisiones en Chihuahua)", "Demec", "American Industries", "Bosch Zaragoza (dual con UTCJ desde 2015)", "Foxconn y Siemens (dual UTCJ desde 1-sep-2026)", "Maquiladoras de electrónica en Juárez"],
    salario_entrada_mxn=sal(15000, "Chihuahua", True, "OCC Mundial: ingeniero de proyectos junior, rango 14,000-16,000 (punto medio; página fechada dic-2023, antigua)", "https://www.occ.com.mx/empleos/de-mecatronica/en-chihuahua/"),
    salario_experimentado_mxn=sal(30000, "Chihuahua", True, "OCC Mundial: ingeniero de aplicaciones, rango 25,000-35,000 (punto medio; dic-2023, antigua)", "https://www.occ.com.mx/empleos/de-mecatronica/en-chihuahua/"),
    otros_salarios=[
        sal(21416, "nacional", True, "IMCO Compara Carreras 2026, menores de 30 años (proxy de carrera 'Electrónica, automatización y aplicaciones de la mecánica-eléctrica')", IMCO),
        sal(25953, "nacional", True, "IMCO 2026, promedio de la carrera (proxy)", IMCO),
        sal(22383, "Juárez", True, "Glassdoor, promedio ingeniero mecatrónico (página con >1,400 días de antigüedad)", "https://www.glassdoor.com.mx/Sueldos/ju%C3%A1rez-ingeniero-mecatr%C3%B3nico-sueldo-SRCH_IL.0,6_IC3514674_KO7,28.htm"),
        sal(12715, "Chihuahua", True, "Data México ENOE, ocupación 'ingenieros mecánicos' (2252); periodo y medida no confirmados; valor bajo frente a IMCO, usar solo de contraste", DM),
    ],
    fuentes_salario=["https://www.occ.com.mx/empleos/de-mecatronica/en-chihuahua/", IMCO],
    recursos_gratuitos=rec("capacitate", "ocw", "khan"),
))

# ---------------------------------------------------------------- 2 AERONAVES (AFAC)
rutas.append(dict(
    id="mantenimiento_aeronaves",
    profesion="Técnico en mantenimiento de aeronaves (licencia AFAC)",
    sector="Aeroespacial",
    por_que_falta_en_chihuahua=[
        "[V con matiz] Alto Nivel (oct-2025): >17 mil empleos aeroespaciales, >46 proveedores certificados, 5 OEM (https://www.altonivel.com.mx/chihuahua-acelera-su-economia-con-la-industria-automotriz-y-aeroespacial/). Otras fuentes: 16 mil (jun-2025, El Diario de Chihuahua) y ~20 mil (2026).",
        "[NV: snippet] ATI anunció inversión de 80 mdd y 230+ empleos para ingenieros y técnicos (https://nortedigital.mx/chihuahua-atrae-inversion-de-80-millones-de-dolares-en-la-industria-aeroespacial/).",
        "[V] El CECyTECH abrió la carrera técnica 'Aeronáutica' en el plantel 09 Lomas de Poleo (https://cecytechihuahua.edu.mx/campus/AE3F67FA-F13E-49A2-AC33-30F55B98B65B).",
    ],
    etapas=[
        etapa("primaria", PROP, "Fase 5: magnetismo, motores y transporte; medición de masa y longitud", "Escuela pública", ["curiosidad", "atención al detalle", "medición precisa"], nem("f5_motores", "f5_medicion")),
        etapa("secundaria", PROP, "Fase 6: Principios de Pascal y Arquímedes (globos aerostáticos); inglés técnico básico", "Secundarias públicas", ["inglés técnico básico", "seguimiento de procedimientos", "pensamiento causal"], nem("f6_pascal")),
        etapa("bachillerato", OFERTA, "Carrera técnica 'Aeronáutica' (5 módulos: modelado de componentes, manufactura CNC, ensamble, pruebas de calidad, planeación de mantenimiento)", "CECyTECH plantel 09 Lomas de Poleo, Chihuahua [V]; DGETI anunció especialidad de Aeronáutica en feb-2026 [NV: prensa, sin plantel]", ["mecánica", "electricidad", "inglés", "calidad"], url="https://cecytechihuahua.edu.mx/campus/AE3F67FA-F13E-49A2-AC33-30F55B98B65B", estado="V (matiz: en la lista aparece 'Aeronáutica')"),
        etapa("técnico aeronáutico", OFERTA, "Curso de Técnico en Mantenimiento de Aeronaves (Clase I/II). Requisitos típicos en escuelas de otros estados: 18 años, bachillerato, examen médico", "Vivevolando Academia Aeronáutica (https://vivevolando.mx/) y SACH Aviación (https://sach-aviacion.com/courses/sa/) figuran en el directorio AFAC feb-2023 [V 2023; su sitio de SACH contiene spam]. No se encontró TSU en mantenimiento aeronáutico en una institución chihuahuense verificada.", ["cumplimiento normativo", "documentación técnica", "seguridad"], url="https://www.gob.mx/cms/uploads/attachment/file/805555/dir-instituciones-educativas-aeronauticas-feb-2023-23022023.pdf", estado="V 2023; vigencia 2026 no verificada"),
        etapa("licenciatura (opcional)", OFERTA, "Ingeniería Aeronáutica (en Manufactura)", "UPCH, Chihuahua [V con matiz]; UACH Ing. Aeroespacial (ver ruta 13)", ["manufactura aeronáutica", "calidad AS9100"], url="https://www.upchihuahua.edu.mx/ingenieria-aeronautica/", estado="V con matiz"),
    ],
    certificaciones=["Licencia de personal técnico aeronáutico, AFAC: catálogo de tarifas AFAC 2026 (gob.mx) muestra fracción 5312244 = 1,699.35 MXN, pero la etiqueta salió truncada y no se confirmó que sea la de técnico de tierra [NV]; vigencia de licencia 3 años según fuente secundaria [NV]", "AS9100 (sistema de calidad aeroespacial) [NV, sin costo]"],
    empleadores_region=["Bell", "Honeywell", "Textron Aviation", "EZ Air (Safran-Embraer)", "Bombardier", "Safran (13 divisiones)", "ATI Forged Products"],
    salario_entrada_mxn=sal(17756, "nacional", True, "IMCO Compara Carreras 2026, menores de 30 años (proxy: 'Vehículos, barcos y aeronaves motorizadas'); no es dato de la licencia AFAC", IMCO),
    salario_experimentado_mxn=sal(22500, "nacional", True, "Glassdoor, vacantes de técnico en mantenimiento aeronáutico 20,000-25,000 (punto medio; oferta, no salario pagado)", "https://www.glassdoor.com.mx/Empleo/tecnico-en-mantenimiento-aeronautico-empleos-SRCH_KO0,36.htm"),
    otros_salarios=[
        sal(16744, "nacional", True, "Respuestas Rápidas, promedio nacional técnico aeronáutico", "https://respuestasrapidas.com.mx/cuanto-gana-un-tecnico-en-mantenimiento-aeronautico-en-mexico/"),
        sal(12888, "nacional", True, "Indeed, técnico de mantenimiento en Airbus México (5 reportes)", "https://mx.indeed.com/cmp/Airbus-e4b213b1/salaries/T%C3%A9cnico-a-en-mantenimiento", "Contradice a la fuente anterior; muestra pequeña"),
        sal(20700, "nacional", True, "IMCO 2026, promedio de la carrera (proxy)", IMCO),
    ],
    fuentes_salario=[IMCO],
    recursos_gratuitos=rec("afac", "ocw", "khan"),
))

# ---------------------------------------------------------------- 3 SOFTWARE / DATOS / SI
rutas.append(dict(
    id="software_datos_ia",
    profesion="Desarrollo de software, datos y SI",
    sector="Tecnologías de la información",
    por_que_falta_en_chihuahua=[
        "[NV] Canacintra estima déficit nacional >35 mil especialistas en SI, automatización, robótica y mantenimiento digital (https://energymagazine.mx/2025/11/fabricas-sin-ingenieros-la-crisis-de-talento-digital-que-amenaza-a-la-manufactura-mexicana/).",
        "[V] Brecha nacional IMCO 2026: Ciencias computacionales, matrícula 7,917 y egresados 987, índice 1.809 (falta); Desarrollo de software, índice 0.714 (falta); Informática, 0.825 (falta) (CSV local; nacional).",
        "[V] CONALEP abre Ciencias de Datos y SI en el plantel Chihuahua II (ciclo 2026-2027) y la UTCJ tiene dual con Foxconn/Siemens (https://chihuahua.gob.mx/prensa/presenta-conalep-chihuahua-nueva-oferta-educativa-para-el-2026). Dato de déficit específico de Chihuahua: NO ENCONTRADO.",
    ],
    etapas=[
        etapa("primaria", PROP, "Fase 5: organización e interpretación de datos (moda, media, rango). El programa sintético no contiene PDA de programación; 'formular algoritmos' aparece solo como verbo general", "Escuela pública; Fab Lab Edu Juárez", ["lógica", "creatividad", "pensamiento computacional (propuesta)"], nem("f5_datos")),
        etapa("secundaria", PROP, "Fase 6: probabilidad y frecuencias; Tecnología: pensamiento estratégico para resolver problemas; Arduino", "Secundarias; certificación Arduino FECHAC en Juárez [V]", ["pensamiento algorítmico", "programación", "ética digital"], nem("f6_probabilidad", "f6_pensamiento_estrategico")),
        etapa("bachillerato", OFERTA, "Ciencias de Datos y SI (nueva, 2026); Programación", "CONALEP Chihuahua II [V nota oficial 15-dic-2025]; CECyTECH Programación (planteles no asignados en la página) [V con matiz]; DGETI anunció SI e Inteligencia de Negocios (feb-2026) [NV]", ["programación", "bases de datos", "inglés"], url="https://chihuahua.gob.mx/prensa/presenta-conalep-chihuahua-nueva-oferta-educativa-para-el-2026", estado="V"),
        etapa("TSU/licenciatura", OFERTA, "TSU en Desarrollo de Software Multiplataforma / Redes + Ingeniería en TI e Innovación Digital; Ing. en Computación, Ciencia de Datos y Matemáticas Aplicadas, Ing. de Software", "UTCJ [V]; UTCH (Ing. TI e Innovación Digital) [V]; UACH (Computación y Ciencia de Datos, doble grado; Software virtual) [V]; Tec de Monterrey Chihuahua (Tecnologías Computacionales; SI y Ciencia de Datos) [V]", ["desarrollo de software", "análisis de datos", "ética de SI"], url="https://uach.mx/pregrado/", estado="V"),
        etapa("formación continua", OFERTA, "MexIA: SI, datos, ciberseguridad, nube, Java (5 meses, gratuito, en línea)", "Centro Público de Formación en SI (ATDT-SEP-TecNM-INFOTEC), lanzado nov-2025 [V Expansión]; sitio mexia.gob.mx no verificable (403)", ["SI aplicada", "nube"], url="https://expansion.mx/tecnologia", estado="V lanzamiento; sitio NV"),
    ],
    certificaciones=["AWS Certified Cloud Practitioner (USD 100, vigencia 3 años) [V en aws.amazon.com]", "AWS Solutions Architect Associate (USD 150, 130 min, 65 preguntas, vigencia 3 años) [V]", "Certificaciones vía MexIA: INFOTEC, TecNM, Google, Microsoft, Meta, AWS, Oracle, IBM, Salesforce [V Expansión]", "SAP (curso CENALTEC-ITCH, feb-2025) [V]"],
    empleadores_region=["Foxconn, Siemens (dual UTCJ)", "Plantas de manufactura electrónica de Juárez (necesidad de TI)", "NO ENCONTRADO con fuente nominal: empresas de software en Chihuahua"],
    salario_entrada_mxn=sal(19423, "nacional", True, "IMCO Compara Carreras 2026, menores de 30 años (proxy: 'Desarrollo de software')", IMCO),
    salario_experimentado_mxn=None,
    otros_salarios=[
        sal(17036, "Juárez", True, "Indeed, desarrollador de software en Ciudad Juárez (promedio, 23 sueldos)", "https://mx.indeed.com/career/desarrollador-de-software/salaries/Ciudad-Ju%C3%A1rez--Chih."),
        sal(20689, "Juárez", True, "Jooble, programador en Juárez (mediana estimada)", "https://mx.jooble.org/salary/programador/Ju%C3%A1rez,-Ju%C3%A1rez,-Chih."),
        sal(21614, "nacional", True, "Computrabajo, promedio nacional desarrollador de software", "https://mx.computrabajo.com/salarios/desarrolladora-de-software"),
        sal(24927, "nacional", True, "IMCO 2026, promedio de la carrera 'Desarrollo de software'", IMCO),
        sal(10551, "Chihuahua", True, "Data México ENOE, 'analistas y desarrolladores de software' (2271); periodo y medida no confirmados; bajo, usar de contraste", DM),
    ],
    nota_salario="Sin dato de experimentado (senior) con fuente; solo promedios.",
    fuentes_salario=[IMCO],
    recursos_gratuitos=rec("fcc", "mslearn", "ibm", "codecademy", "sololearn", "grow", "coursera", "edx", "mexia"),
))

# ---------------------------------------------------------------- 4 SOLDADURA / CNC
rutas.append(dict(
    id="soldadura_cnc",
    profesion="Soldadura especializada / maquinado CNC",
    sector="Manufactura metalmecánica",
    por_que_falta_en_chihuahua=[
        "[V] CENALTEC e INADET formaron en mar-2026 a 26 mujeres como técnicas soldadoras con PYASA, CBQ Technologies y DEMSA por demanda empresarial (https://www.chihuahua.gob.mx/prensa/inician-26-mujeres-curso-para-formarse-como-tecnicas-soldadoras-en-cenaltec).",
        "[V] Brecha nacional IMCO 2026: 'Mecánica y profesiones afines al trabajo metálico', ingreso promedio 24,449 MXN (CSV local; nacional). Cifras de vacantes de soldadura/CNC en Chihuahua: NO ENCONTRADO.",
    ],
    etapas=[
        etapa("primaria", PROP, "Fase 5: conductividad de metales y circuitos; medición", "Escuela pública", ["motricidad fina", "seguridad", "medición"], nem("f5_electricidad", "f5_medicion")),
        etapa("secundaria", PROP, "Fase 6: Tecnología (materiales y procesos técnicos); Química (metales)", "Secundarias técnicas", ["seguridad industrial", "medición", "lectura de procesos"], nem("f6_tec_materiales", "f6_quimica_metales")),
        etapa("bachillerato", OFERTA, "Carrera técnica Soldadura Industrial; Máquinas-Herramienta; Metalmecánica", "CECyTECH: lista de carreras con Soldadura Industrial y Máquinas-Herramienta (3 años, 6 semestres; la página no asigna planteles) [V con matiz]; CONALEP Cuauhtémoc Metalmecánica [NV: snippet]", ["lectura de planos", "metrología", "CNC básico"], url="https://cecytechihuahua.edu.mx/educative/offer", estado="V con matiz"),
        etapa("capacitación técnica", OFERTA, "Maquinado de alta precisión (certificado NIMS según CENALTEC) y soldadura; 80% práctica / 20% teoría", "CENALTEC Chihuahua (Av. Central 8901, Parque Industrial Ávalos), Juárez, Parral, Cuauhtémoc, Delicias [V]", ["programación CNC", "control de calidad"], url="https://eldiariodedelicias.mx/local/2025/apr/11/inaugura-ge-un-aula-cenaltec-692009.html", estado="V"),
        etapa("TSU", OFERTA, "TSU en Sistemas de Manufactura Flexible (cercana); TSU en Mantenimiento a Maquinaria Pesada (UT Parral, snippet). TSU en soldadura o CNC como tal: NO ENCONTRADO", "UTCJ [V]; UT Parral [NV]", ["mejora continua", "manufactura flexible"], url="https://www.utcj.edu.mx/en/academic-programs-portfolio/", estado="V UTCJ / NV UT Parral"),
    ],
    certificaciones=["CONOCER EC0320 'Aplicación de soldadura en placa biselada de acero al carbono, mediante proceso SMAW' (vigente, lista oficial gob.mx 2021) [V título; costo NO ENCONTRADO]", "CONOCER EC0525 (GMAW-MIG/MAG en tubería, 6G) y EC0523 (FCAW-G en tubería, 6G), DOF 13-abr-2015 [V título; vigencia no confirmada]; EC0635 no aparece en listas oficiales [NV]", "Costo de evaluación CONOCER en Chihuahua: único dato público de una entidad estatal es ICATECH $4,400 para EC0076/EC0217.01 (otros EC: NO ENCONTRADO)", "NIMS (maquinado) vía CENALTEC [NV: certificación atribuida por el propio CENALTEC, no confirmada por NIMS]", "American Welding Society, calificación de soldador (solicitud AWS USD 70; pruebas USD 300-600 en EE.UU., México NO ENCONTRADO) [NV]"],
    empleadores_region=["PYASA", "CBQ Technologies", "DEMSA", "ATI Forged Products"],
    salario_entrada_mxn=sal(11930, "Juárez", True, "Indeed, soldador en Ciudad Juárez (promedio, 7 sueldos; se usa como aproximación a nivel de entrada)", "https://mx.indeed.com/career/soldador/salaries/Ciudad-Ju%C3%A1rez--Chih."),
    salario_experimentado_mxn=sal(15000, "Juárez", True, "Indeed, oferta de operador de router CNC, 3,000-4,000 semanales convertidos a mensual (punto medio; oferta, no promedio)", "https://mx.indeed.com/viewjob?jk=98870f7bb1f383c5"),
    otros_salarios=[
        sal(17920, "nacional", True, "IMCO 2026, menores de 30 años (proxy: 'Mecánica y profesiones afines al trabajo metálico')", IMCO),
        sal(24449, "nacional", True, "IMCO 2026, promedio de la carrera (proxy)", IMCO),
        sal(7190, "Chihuahua", True, "Data México ENOE, soldadores (7212); periodo y medida no confirmados; bajo, de contraste", DM),
        sal(12644, "nacional", True, "Jooble, operador CNC (mediana estimada)", "https://mx.jooble.org/salary/operador-cnc"),
    ],
    fuentes_salario=[IMCO],
    recursos_gratuitos=rec("capacitate", "icatech", "conocer"),
))

# ---------------------------------------------------------------- 5 ENFERMERÍA
rutas.append(dict(
    id="enfermeria",
    profesion="Enfermería",
    sector="Salud / economía del cuidado",
    por_que_falta_en_chihuahua=[
        "[V] IMCO proyecta que salud, tecnología e industria concentrarán el empleo joven con licenciatura hacia 2050 y mayor demanda en cuidados (https://imco.org.mx/wp-content/uploads/2025/11/Documento_Compara-Carreras-2025.pdf).",
        "[V] CONALEP abre Enfermería General como carrera nueva en 2026 en Chihuahua I, Cuauhtémoc, Delicias y Parral (https://chihuahua.gob.mx/prensa/presenta-conalep-chihuahua-nueva-oferta-educativa-para-el-2026): señal de que el sistema educativo estatal ve demanda. Cifra de déficit en Chihuahua: NO ENCONTRADO.",
    ],
    etapas=[
        etapa("primaria", PROP, "Fase 5: cuerpo humano, sistemas respiratorio e inmunológico", "Escuela pública", ["empatía", "cuidado", "observación"], nem("f5_cuerpo")),
        etapa("secundaria", PROP, "Fase 6: Biología, sistemas nervioso y endocrino; primeros auxilios", "Secundarias públicas", ["comunicación", "ética del cuidado", "trabajo bajo presión"], nem("f6_cuerpo")),
        etapa("bachillerato", OFERTA, "Técnico en Enfermería General", "CONALEP Chihuahua I, Cuauhtémoc, Delicias y Parral (nueva 2026) [V]; UACH Técnico en Enfermería General con Bachillerato, Chihuahua [V]", ["biología", "primeros auxilios", "comunicación con el paciente"], url="https://chihuahua.gob.mx/prensa/presenta-conalep-chihuahua-nueva-oferta-educativa-para-el-2026", estado="V"),
        etapa("licenciatura", OFERTA, "Licenciatura en Enfermería", "UACH Facultad de Enfermería y Nutriología, Chihuahua y Parral [V]; UACJ (Ciudad Universitaria, Cuauhtémoc, Nuevo Casas Grandes) [NV: snippet]", ["atención clínica", "juicio clínico", "gestión del cuidado"], url="https://uach.mx/pregrado/", estado="V UACH / NV UACJ"),
    ],
    certificaciones=["CONOCER: estándares de cuidado de personas (código por confirmar en RENEC) [NV]", "Cédula profesional (SEP) para licenciatura: trámite público federal, sin costo verificado [NV]"],
    empleadores_region=["IMSS", "Secretaría de Salud", "Hospitales privados (sin nombres verificados)"],
    salario_entrada_mxn=sal(12000, "Juárez", True, "Computrabajo, una vacante de enfermera general en Juárez (oferta, no promedio)", "https://mx.computrabajo.com/trabajo-de-enfermero-en-chihuahua-en-juarez"),
    salario_experimentado_mxn=sal(19970, "nacional", True, "IMCO 2026, promedio de la carrera 'Enfermería general y obstetricia' (proxy; no es dato solo de experimentados)", IMCO),
    otros_salarios=[
        sal(13036, "Chihuahua", True, "Indeed, enfermera/o en Chihuahua (actualizado 7-may-2026)", "https://mx.indeed.com/career/enfermer%C3%ADa/salaries/Chihuahua"),
        sal(15282, "nacional", True, "IMCO 2026, menores de 30 años", IMCO),
        sal(16849, "nacional", False, "IMCO TSU 'Enfermería general y obstetricia' (top 10 TSU mejor pagadas)", "https://comparacarreras.imco.org.mx/las-10-mas/tsu-mejor-pagadas/"),
        sal(7514, "Chihuahua", True, "Data México ENOE, enfermeras técnicas (2811); periodo y medida no confirmados; bajo, de contraste", DM),
    ],
    fuentes_salario=[IMCO],
    recursos_gratuitos=rec("aprende", "coursera", "edx", "khan"),
))

# ---------------------------------------------------------------- 6 ENERGÍAS RENOVABLES
rutas.append(dict(
    id="energias_renovables",
    profesion="Técnico en energías renovables / instalación solar",
    sector="Energía",
    por_que_falta_en_chihuahua=[
        "[V] ICATECH ofrece curso de instalación y mantenimiento de paneles solares en Chihuahua Norte (https://www.icatech.edu.mx/category/chihuahua-norte/) y CENALTEC ha ofrecido energías renovables.",
        "[V] La UTCJ tiene TSU en Energía Turbo-solar e Ingeniería en Energía y Desarrollo Sostenible, y la UTCH lista Energía y Desarrollo Sostenible (energías solares) (https://www.utcj.edu.mx/en/academic-programs-portfolio/). Cifra de demanda regional (vacantes, empresas instaladoras): NO ENCONTRADO.",
    ],
    etapas=[
        etapa("primaria", PROP, "Fase 5: consumo de energía eléctrica en casa y escuela", "Escuela pública", ["pensamiento sistémico", "conciencia ambiental", "cálculo"], nem("f5_energia")),
        etapa("secundaria", PROP, "Fase 6: experimentos con energía solar; Tecnología: fuentes de energía sustentables", "Secundarias públicas", ["experimentación", "sustentabilidad", "seguridad eléctrica"], nem("f6_solar", "f6_tec_energia")),
        etapa("bachillerato", OFERTA, "Técnico en Fuentes Alternas de Energías", "CECyTECH: aparece en su lista de carreras (planteles no asignados) [V con matiz]", ["electricidad", "seguridad"], url="https://cecytechihuahua.edu.mx/educative/offer", estado="V con matiz"),
        etapa("capacitación", OFERTA, "Instalación y mantenimiento de paneles solares", "ICATECH (22 centros de capacitación); CENALTEC [V]", ["instalación fotovoltaica", "seguridad en alturas"], url="https://www.icatech.edu.mx/category/chihuahua-norte/", estado="V"),
        etapa("TSU/ingeniería", OFERTA, "TSU en Energía Turbo-solar + Ingeniería en Energía y Desarrollo Sostenible", "UTCJ [V]; UTCH (Energía y Desarrollo Sostenible, listado general) [V]", ["sistemas eléctricos", "sostenibilidad", "eficiencia energética"], url="https://www.utcj.edu.mx/en/academic-programs-portfolio/", estado="V"),
    ],
    certificaciones=["CONOCER EC0586.01 'Instalación de sistemas fotovoltaicos en residencia, comercio e industria': costo de evaluación entre 1,740 y 13,000 MXN según entidad (FIDE 5,800 con IVA por buscador; CIAE 1,740 con IVA; CECSE 13,000 + IVA) [NV: precios de terceros]; centro en Chihuahua: NO ENCONTRADO"],
    empleadores_region=["NO ENCONTRADO con fuente nominal (empresas instaladoras en Chihuahua)"],
    salario_entrada_mxn=sal(9379, "nacional", True, "Indeed, instalador de paneles solares en una sola empresa (28 sueldos, may-2025)", "https://mx.indeed.com/cmp/Tecnoligente-Energia-Renovable/salaries/Instalador-a-de-p%C3%A1neles-solares"),
    salario_experimentado_mxn=None,
    otros_salarios=[
        sal(18805, "nacional", True, "IMCO 2026, menores de 30 años (proxy 'Electricidad y generación de energía')", IMCO),
        sal(23837, "nacional", True, "IMCO 2026, promedio (proxy)", IMCO),
        sal(18308, "nacional", False, "IMCO TSU 'Electricidad y generación de energía'", "https://comparacarreras.imco.org.mx/las-10-mas/tsu-mejor-pagadas/"),
        sal(10639, "nacional", True, "Indeed, técnico en energía solar en una empresa (3 sueldos)", "https://mx.indeed.com/cmp/Reyco-Renovables/salaries/T%C3%A9cnico-a-en-energ%C3%ADa-solar-a"),
    ],
    nota_salario="Sin dato de experimentado; los datos de instalador son de una sola empresa y nacionales.",
    fuentes_salario=[IMCO],
    recursos_gratuitos=rec("icatech", "ocw", "edx"),
))

# ---------------------------------------------------------------- 7 INGENIERÍA DE CALIDAD
rutas.append(dict(
    id="ingenieria_calidad",
    profesion="Ingeniería de calidad (Six Sigma, mejora continua)",
    sector="Manufactura (automotriz, aeroespacial, electrónica, dispositivos médicos)",
    por_que_falta_en_chihuahua=[
        "[V con matiz] CDJ (29-jun-2026): la 'radiografía' del IMIP habla de un déficit de ~20 mil ingenieros en Juárez y Chihuahua; la nota no da periodo (https://cdj.com.mx/%F0%9F%93%94%F0%9F%8F%97-video-radiografia-del-imip-revela-deficit-de-20-mil-ingenieros-en-juarez-y-chihuahua/).",
        "[NV: snippet] Vacantes con Lean/Six Sigma en Jabil, Safran (15-jul-2026) y Grupo TECMA; 308 ofertas de ingeniero de calidad en Chihuahua en Indeed (portal, sin fecha).",
        "[V] Index Juárez (agosto 2026) reportó vacantes técnicas en calidad (https://860liderinformativo.mx/2026/08/19/menciona-index-juarez-apertura-de-vacantes-por-parte-de-empresas-asiaticas-pero-a-menor-cantidad/).",
        "[V] Brecha nacional IMCO 2026, Ingeniería industrial: matrícula 239,944, egresados 42,937, clasificación 'equilibrio', índice 0.369, ingreso 24,869 MXN (CSV local; nacional). No hay carrera de 'ingeniería de calidad' independiente en Chihuahua.",
    ],
    etapas=[
        etapa("primaria", PROP, "Fase 5: medición de longitud, masa y capacidad; organización de datos (moda, media, rango)", "Escuela pública", ["pensamiento lógico", "ciclos de mejora (observar-medir-proponer-comprobar)", "trabajo colaborativo"], nem("f5_medicion", "f5_datos")),
        etapa("secundaria", PROP, "Fase 6: probabilidad y tablas de frecuencia; Tecnología: pensamiento estratégico", "Secundarias públicas", ["estadística básica con datos reales", "análisis de causa raíz (propuesta)"], nem("f6_probabilidad", "f6_pensamiento_estrategico")),
        etapa("bachillerato", OFERTA, "No hay especialidad de calidad. Más cercanas: Microelectrónica y Semiconductores (incluye control de calidad) y Aeronáutica (módulo de pruebas de calidad)", "CONALEP Juárez I y II [V]; CECyTECH Lomas de Poleo [V]", ["control de procesos", "5S", "lectura de gráficas de control"], url="https://chihuahua.gob.mx/prensa/presenta-conalep-chihuahua-nueva-oferta-educativa-para-el-2026", estado="V"),
        etapa("TSU/licenciatura", OFERTA, "Ingeniería Industrial con especialidad en Calidad y Productividad (ITCJ); Ingeniería Industrial con materias de calidad y '6 SIGMA' (cuatrimestre 9) (UTCH)", "ITCJ Ciudad Juárez [V]; UTCH Chihuahua (TSU 2 años + 1 año 8 meses) [V]", ["Six Sigma (DMAIC)", "metrología", "ISO 9001"], url="https://www.cdjuarez.tecnm.mx/programas_academicos/", estado="V"),
        etapa("posgrado", OFERTA, "Maestría/posgrado en calidad en Chihuahua: NO ENCONTRADO", "—", ["gestión de la calidad"], estado="NO ENCONTRADO"),
    ],
    certificaciones=["ASQ Six Sigma Green Belt (CSSGB): USD 338/438 o 383/483 (socio/no socio) según fuentes en conflicto; asq.org dio 403 [NV]", "ASQ Black Belt (CSSBB) y CQE: precio NO ENCONTRADO", "ISO 9001 Lead Auditor [NV, sin precio]"],
    empleadores_region=["Jabil", "Safran", "Grupo TECMA", "Bosch", "Lear"],
    salario_entrada_mxn=sal(17720, "Juárez", True, "Indeed, ingeniero de calidad en Ciudad Juárez (promedio, 7 sueldos, actualizado 31-oct-2025)", "https://mx.indeed.com/career/ingeniero-de-calidad/salaries/Ciudad-Ju%C3%A1rez--Chih."),
    salario_experimentado_mxn=sal(29000, "Juárez", True, "Juárez Próspera (ago-2025), guía de puestos en maquila: ingeniero de calidad 23,000-35,000 (punto medio)", "https://juarezprospera.com/2025/08/25/lista-de-trabajos-bien-pagados-en-la-industria-maquiladora-de-ciudad-juarez/", "Una oferta de Grupo TECMA pide 2 años de experiencia a 42,500-49,000 netos (valor atípico, empleonuevo.com)"),
    otros_salarios=[
        sal(22395, "Chihuahua", True, "Indeed, ingeniero de calidad, Chihuahua capital (7 sueldos; snippet)", "https://mx.indeed.com/career/ingeniero-de-calidad/salaries"),
        sal(17267, "nacional", True, "Indeed, promedio nacional (9-oct-2026; snippet)", "https://mx.indeed.com/career/ingeniero-de-calidad/salaries"),
        sal(19642, "nacional", True, "IMCO 2026, menores de 30 años (proxy 'Ingeniería industrial')", IMCO),
        sal(24869, "nacional", True, "IMCO 2026, promedio (proxy)", IMCO),
    ],
    fuentes_salario=[IMCO],
    recursos_gratuitos=rec("coursera", "edx", "capacitate", "ocw"),
))

# ---------------------------------------------------------------- 8 ELECTRÓNICA / SEMICONDUCTORES
rutas.append(dict(
    id="electronica_semiconductores",
    profesion="Electrónica y semiconductores (técnico e ingeniería)",
    sector="Electrónica y semiconductores (Juárez, Polo San Jerónimo)",
    por_que_falta_en_chihuahua=[
        "[V] Juárez Impulsa destinará ~200 mdp de un punto del ISN (de 3% a 4%) a formar técnicos e ingenieros en semiconductores, con CANACO y Southwest Maquila Association (https://circuitofrontera.com/2026/09/15/semiconductores-proyectan-200-millones-para-preparar-especialistas-en-juarez/).",
        "[NV: snippet] Pegatron anunció 330 mdd entre 2026 y 2029 en Juárez con ~1,000 empleos especializados (https://www.altonivel.com.mx/ciudad-juarez-nearshoring-manufactura-avanzada-semiconductores-maquila/).",
        "[V] Polo de Desarrollo Económico para el Bienestar San Jerónimo: declaratoria DOF 30-jun-2025, orientado a semiconductores, automotriz y dispositivos médicos (https://podecobi.economia.gob.mx/polos-de-desarrollo); no hay empresas instaladas confirmadas en 2026.",
        "[V] Brecha nacional IMCO 2026: 'Electrónica, automatización y aplicaciones de la mecánica-eléctrica' egresados 25,733, 39.5% trabaja en manufactura (CSV local; nacional).",
    ],
    etapas=[
        etapa("primaria", PROP, "Fase 5: conductores y aislantes en un circuito", "Escuela pública; Fab Lab Edu Juárez", ["razonamiento con circuitos simples", "curiosidad experimental"], nem("f5_electricidad")),
        etapa("secundaria", PROP, "Fase 6: electricidad y protocolos de seguridad; Química: metales y semimetales de la tabla periódica (base conceptual de los semiconductores)", "Secundarias públicas; Arduino FECHAC Juárez [V]", ["instrumentación básica", "seguridad", "modelado"], nem("f6_electricidad", "f6_quimica_metales")),
        etapa("bachillerato", OFERTA, "Técnico en Microelectrónica y Semiconductores (profesional técnico bachiller)", "CONALEP Juárez I y Juárez II, ciclo 2026-2027 [V nota oficial 15-dic-2025]; CECyTECH Robótica y Automatización (plantel 22 Ayuntamiento) [V]", ["lectura de esquemas", "instrumentación", "soldadura de montaje superficial"], url="https://chihuahua.gob.mx/prensa/presenta-conalep-chihuahua-nueva-oferta-educativa-para-el-2026", estado="V"),
        etapa("TSU/licenciatura", OFERTA, "UTCJ: TSU en Manufactura de Semiconductores + Ingeniería en Microelectrónica y Semiconductores (inicio previsto ene-2026); ITCJ: Ingeniería Electrónica (especialidades en sistemas electrónicos para control y montaje superficial) e Ingeniería en Semiconductores; Tec de Monterrey Chihuahua: Ing. en Electrónica y Semiconductores", "UTCJ [V con matiz]; ITCJ [V]; Tec Chihuahua [V]", ["diseño de circuitos", "microelectrónica", "PLC", "metrología fina"], url="https://www.utcj.edu.mx/utcj-lanza-nueva-carrera-ingenieria-en-microelectronica/", estado="V con matiz"),
        etapa("posgrado", OFERTA, "Especialidad en Semiconductores (3 periodos: 2 cuatrimestres de 4 materias de 60 h + proyecto de investigación aplicada de 240 h); costo NO ENCONTRADO", "UTCJ [V con matiz: duración deducida]", ["investigación aplicada"], url="https://www.utcj.edu.mx/en/certificate-in-semiconductors/", estado="V con matiz"),
    ],
    certificaciones=["IPC-A-610 y J-STD-001 (CIS): USD 650-1,495 según proveedor; USD 95/120 examen (socio/no socio) [NV: primera pasada; electronics.org dio 404]; centro IPC en Chihuahua/Juárez: NO ENCONTRADO"],
    empleadores_region=["Aptiv (centro técnico en Juárez)", "Foxconn", "Jabil", "Bosch", "Lear", "Pegatron (inversión anunciada)", "Wistron"],
    salario_entrada_mxn=sal(12111, "Juárez", True, "Indeed, técnico electrónico en Ciudad Juárez (promedio, 22 sueldos, mar-2025; aproximación a entrada)", "https://mx.indeed.com/career/t%C3%A9cnico-electronico/salaries/Ciudad-Ju%C3%A1rez--Chih."),
    salario_experimentado_mxn=sal(25953, "nacional", True, "IMCO 2026, promedio de la carrera 'Electrónica, automatización y aplicaciones de la mecánica-eléctrica' (proxy de ingeniería; no es dato de experimentados)", IMCO),
    otros_salarios=[
        sal(21416, "nacional", True, "IMCO 2026, menores de 30 años (ingeniería)", IMCO),
        sal(19317, "nacional", False, "IMCO TSU 'Electrónica y automatización'", "https://comparacarreras.imco.org.mx/las-10-mas/tsu-mejor-pagadas/"),
        sal(13454, "Juárez", True, "Indeed, técnico en Wistron México (2 reportes)", "https://mx.indeed.com/cmp/Wistron-M%C3%A9xico,-S.a.-De-C.v.-1/salaries/T%C3%A9cnico-a/Ciudad-Ju%C3%A1rez-CHH"),
        sal(9028, "Juárez", True, "Indeed, técnico de reparación electrónica en Foxconn (2 reportes)", "https://mx.indeed.com/cmp/Foxconn/salaries?location=MX%2FCHH%2FCiudad+Ju%C3%A1rez"),
        sal(13518, "Chihuahua", True, "Data México ENOE, ingenieros electrónicos (2242); periodo y medida no confirmados; de contraste", DM),
    ],
    fuentes_salario=[IMCO],
    recursos_gratuitos=rec("ocw", "capacitate", "edx", "khan"),
))

# ---------------------------------------------------------------- 9 CIBERSEGURIDAD
rutas.append(dict(
    id="ciberseguridad",
    profesion="Ciberseguridad",
    sector="Tecnologías de la información (todos los sectores)",
    por_que_falta_en_chihuahua=[
        "[V] La Opción (29-jul-2026): déficit nacional de más de 77 mil especialistas (declaración de UNIAT); 68% de empleadores industriales reconoce dificultad para contratar perfiles de ciberseguridad, SI y analítica (https://www.laopcion.com.mx/nacional/registra-mexico-deficit-de-77-mil-expertos-en-ciberseguridad-20260729-523693.html). Otra fuente atribuye a IQSEC demanda de 83 mil y oferta de ~6 mil [NV].",
        "[V] Brecha nacional IMCO 2026: Ciencias computacionales, índice 1.809 (falta), egresados 987 (CSV local; no hay categoría 'ciberseguridad'). Déficit en Chihuahua/Juárez: NO ENCONTRADO.",
    ],
    etapas=[
        etapa("primaria", PROP, "Fase 5 (y Fase 4, Lenguajes): protección de datos personales", "Escuela pública", ["ética digital", "uso crítico de información", "contraseñas seguras (propuesta)"], nem("f5_datos_personales", "f4_datos_personales")),
        etapa("secundaria", PROP, "Fase 6: ciudadanía digital en proyectos comunitarios. El programa no tiene PDA de ciberseguridad como tal", "Secundarias públicas", ["reconocimiento de engaños en línea", "pensamiento crítico"], nem("f6_ciudadania_digital")),
        etapa("bachillerato", OFERTA, "Carrera técnica en Ciberseguridad (nueva en 2025-2026)", "CECyTECH plantel 22 Ayuntamiento [V]; DGETI anunció Ciberseguridad (feb-2026) [NV]; CONALEP la ofrece como curso/certificación, no como carrera [V]", ["redes básicas", "sistemas operativos", "criptografía elemental"], url="https://cecytechihuahua.edu.mx/campus/98B00A65-3E2D-4ACB-87A6-3CA20922E07A", estado="V"),
        etapa("licenciatura", OFERTA, "Ingeniería en Ciberseguridad (perfil: gestión de incidentes, riesgos, criptografía aplicada)", "TEC2 Chihuahua / ITCH II (TecNM) [V]; UACH Certificado en Ciberseguridad (orientado a CompTIA Security+) [NV: snippet]; UACJ y UTCH: NO ENCONTRADO", ["análisis de riesgos", "gestión de incidentes", "pruebas de penetración", "ética profesional"], url="https://chihuahua2.tecnm.mx/carreras/ingenieria-en-ciberseguridad/", estado="V"),
        etapa("posgrado", OFERTA, "Maestría en ciberseguridad en Chihuahua: NO ENCONTRADO", "—", [], estado="NO ENCONTRADO"),
    ],
    certificaciones=["CompTIA Security+ (la página oficial recomienda V8; SY0-701 se retira en inglés el 11-jun-2027) [V]; precio USD 439 según terceros, no confirmado [NV]", "Cisco CCNA 200-301: USD 300, 120 min, vigencia 3 años [V en cisco.com]; v2.0 desde 3-feb-2027 [V]", "AWS Cloud Practitioner USD 100 [V]", "Pearson VUE en Chihuahua/Juárez: NO ENCONTRADO"],
    empleadores_region=["NO ENCONTRADO con nombre: la maquila (Jabil, Foxconn, Aptiv) necesita TI pero no se hallaron vacantes de ciberseguridad con empresa"],
    salario_entrada_mxn=sal(19500, "nacional", True, "Universidad Europea (cita Indeed, OCC y Glassdoor): recién egresado 17,000-22,000 (punto medio); sin dato de Chihuahua", "https://mexico.universidadeuropea.com/blog/analista-ciberseguridad/"),
    salario_experimentado_mxn=sal(35000, "nacional", True, "Keepcoding: senior 30,000-40,000 en empresas grandes (punto medio; la fuente primaria de la cifra no está verificada)", "https://keepcoding.io/blog/salario-analista-en-ciberseguridad-en-mexico/"),
    otros_salarios=[sal(24927, "nacional", True, "IMCO 2026, promedio 'Desarrollo de software' (proxy: no existe categoría de ciberseguridad)", IMCO)],
    fuentes_salario=[IMCO],
    recursos_gratuitos=rec("netacad_ciber", "ibm", "mslearn", "coursera"),
))

# ---------------------------------------------------------------- 10 DISPOSITIVOS MÉDICOS
rutas.append(dict(
    id="dispositivos_medicos",
    profesion="Técnico / ingeniería en manufactura de dispositivos médicos",
    sector="Dispositivos médicos (Cd. Juárez; Polo San Jerónimo)",
    por_que_falta_en_chihuahua=[
        "[NV: fuente no oficial] El sitio desarrolloeconomico.org reporta >40 mil empleos y >25 empresas de dispositivos médicos en Juárez y exportaciones de 2,084 mdd (11.7% de las de la ciudad) en 1T-2025 (https://desarrolloeconomico.org/industria); no contrastado con IMSS/INEGI.",
        "[NV: snippet] UTEP (mayo 2025): +1,500 empleos (+3.9%) en equipos médicos en Juárez, periodo no claro (https://www.utep.edu/hunt-institute/researchpapers/white-papers-doc/files/spanishemploymentshiftsincdj-hi-05-2025.pdf).",
        "[V] El Polo San Jerónimo se orienta a dispositivos médicos (https://podecobi.economia.gob.mx/polos-de-desarrollo). Cifra oficial de empleo médico (IMSS/INEGI): NO ENCONTRADO.",
    ],
    etapas=[
        etapa("primaria", PROP, "Fase 5: sistemas del cuerpo humano", "Escuela pública", ["observación", "precisión", "cuidado"], nem("f5_cuerpo")),
        etapa("secundaria", PROP, "Fase 6: electricidad y seguridad; Biología: sistemas nervioso y endocrino", "Secundarias públicas", ["rigor", "seguimiento de protocolos"], nem("f6_electricidad", "f6_cuerpo")),
        etapa("bachillerato", OFERTA, "No se encontró especialidad de dispositivos médicos. Rutas de entrada cercanas: Microelectrónica y Semiconductores, Mecatrónica", "CONALEP Juárez I y II [V]; CECyTECH [V]", ["buenas prácticas de manufactura", "metrología"], estado="NO ENCONTRADO como especialidad"),
        etapa("licenciatura", OFERTA, "Ingeniería Biomédica", "UACH (Medicina y Ciencias Biomédicas), Chihuahua [V]; Tec de Monterrey Chihuahua [V]; UACJ IIT (9 semestres según página antigua) [NV]", ["diseño de dispositivos", "regulación sanitaria"], url="https://uach.mx/pregrado/", estado="V UACH y Tec"),
        etapa("capacitación empresa", OFERTA, "La UTCJ recibió 30 estaciones de trabajo de Johnson & Johnson para su laboratorio de electrónica (2023). No existe TSU de dispositivos médicos en el portafolio UTCJ abierto", "UTCJ [V]", ["manufactura limpia"], url="https://chihuahua.gob.mx/prensa/dona-empresa-johnson-johnson-mobiliario-la-utcj", estado="NV snippet"),
    ],
    certificaciones=["ISO 13485 (auditor interno): costo NO ENCONTRADO con fuente oficial [NV]", "FDA 21 CFR 820 / GMP: normativa, sin certificación personal verificada [NV]"],
    empleadores_region=["Medtronic", "BD", "Integer Holdings", "TekniPlex Healthcare", "Ambu", "Johnson & Johnson (vacantes 2026 y donación a UTCJ) [NV: anuncios de empleo]. Philips y Cardinal Health en Juárez: NO CONFIRMADO"],
    salario_entrada_mxn=sal(14297, "Juárez", True, "Indeed, técnico general en Ciudad Juárez (21 sueldos, sep-2025; proxy: no es dato de dispositivos médicos)", "https://mx.indeed.com/career/t%C3%A9cnico/salaries/Ciudad-Ju%C3%A1rez--Chih."),
    salario_experimentado_mxn=sal(21000, "Juárez", True, "OCC Mundial, oferta de especialista de producto en dispositivos médicos ortopédicos 20,000-22,000 (punto medio)", "https://www.occ.com.mx/empleos/trabajo-en-sector-salud/en-chihuahua/en-la-ciudad-de-juarez/"),
    otros_salarios=[sal(14901, "Juárez", True, "Jooble, técnico electromecánico en Juárez (proxy)", "https://mx.jooble.org/salary/tecnico-electromecanico/Ju%C3%A1rez,-Ju%C3%A1rez,-Chih.")],
    fuentes_salario=[IMCO],
    recursos_gratuitos=rec("ocw", "edx", "coursera"),
))

# ---------------------------------------------------------------- 11 AGRONOMÍA / RIEGO
rutas.append(dict(
    id="agronomia_riego",
    profesion="Ingeniería agronómica / agrotecnología y riego",
    sector="Agroindustria (nuez, manzana, chile, alfalfa) y gestión del agua",
    por_que_falta_en_chihuahua=[
        "[NV: snippet] CIES 2025: manzana 683.7 mil t (84.3% nacional), nuez 105,294 t (59.7%), alfalfa 8.9 millones de t, chile verde 606.5 mil t (https://www.referente.mx/manzana-y-nuez-impulsan-la-recuperacion-agricola-chihuahuense/). Otra fuente da 569 mil t de manzana: discrepancia sin resolver.",
        "[NV: snippet] El distrito de riego 005 (Delicias) sembró 12-15 mil ha en 2025 (https://eldiariodechihuahua.mx/estado/2025/dec/26/cultivaron-15-mil-ha-en-el-distrito-de-riego-005-760157.html); productores estimaron pérdidas de 8 mil mdp por falta de agua (https://diario.mx/estado/2025/may/06/preven-agricultores-perdidas-de-8-mmdp-por-falta-de-agua-1064990.html).",
        "[NV: snippet] ~7,000 pozos ilegales en Chihuahua (https://diario.mx/estado/2026/jun/29/hay-en-chihuahua-alrededor-de-7-mil-pozos-ilegales-1125196.html). Demanda de técnicos/agrónomos: NO ENCONTRADO; el argumento es de escasez de agua, que exige eficiencia de riego.",
    ],
    etapas=[
        etapa("primaria", PROP, "Fase 5: consumo de agua en casa; sustentabilidad y agricultura (Ética, naturaleza y sociedades)", "Escuela pública", ["pensamiento sistémico", "ética del agua", "medición"], nem("f5_agua", "f5_agricultura")),
        etapa("secundaria", PROP, "Fase 6: Biología (ecosistemas, agricultura sustentable); Química: contaminantes en partes por millón", "Secundarias públicas", ["lectura de datos", "sustentabilidad"], nem("f6_ecosistemas", "f6_contaminantes")),
        etapa("bachillerato", OFERTA, "Técnico Agropecuario; Técnico en Agromática (DGETA)", "CBTa 2, Delicias (Técnico Agropecuario; duración 3 años según snippet) [V parcial]; CBTa 90, Cuauhtémoc (Agromática, Explotaciones Ganaderas, Biotecnología) [NV: snippet]", ["producción agrícola", "uso de datos", "riego"], url="https://cbta2delicias.edu.mx/sobre.html", estado="V parcial"),
        etapa("licenciatura", OFERTA, "Ingeniería Agronómica Fitotecnista, Agroindustrial, Forestal, Administración de Agronegocios (Delicias); Ingeniería en Horticultura (Chihuahua y Cuauhtémoc); Administración Agrotecnológica; Ing. en Zootecnia", "UACH, Facultad de Ciencias Agrícolas y Forestales (Delicias) y Ciencias Agrotecnológicas [V]; UT Parral TSU Agricultura Sustentable [NV]. 'Riego' como carrera específica: NO ENCONTRADO", ["agrotecnología", "gestión del agua", "agricultura de precisión (propuesta)"], url="https://uach.mx/pregrado/", estado="V"),
        etapa("posgrado", OFERTA, "NO VERIFICADO", "—", [], estado="NO ENCONTRADO"),
    ],
    certificaciones=["GlobalGAP / CONOCER agro: NO VERIFICADO", "CONOCER: estándares agropecuarios (código por confirmar) [NV]"],
    empleadores_region=["Productores de nuez, manzana y alfalfa de Delicias y Cuauhtémoc (sin nombres verificados)"],
    salario_entrada_mxn=sal(10500, "nacional", True, "Universidades de México: ingreso mensual 9,000-12,000 (punto medio)", "https://universidadesdemexico.mx/noticias/cuanto-gana-un-ingeniero-agronomo-en-mexico"),
    salario_experimentado_mxn=sal(19129, "nacional", True, "IMCO 2026, promedio de la carrera 'Producción y explotación agrícola y ganadera' (proxy; no es dato de experimentados)", IMCO),
    otros_salarios=[
        sal(9695, "Chihuahua", True, "Data México ENOE, agrónomos (2231); periodo y medida no confirmados", DM),
        sal(17842, "nacional", True, "IMCO 2026, menores de 30 años (proxy; no cuadra con otras fuentes)", IMCO),
        sal(13900, "Juárez", True, "Jooble, ingeniero agrónomo (estimación; Juárez no es región agrícola)", "https://mx.jooble.org/salary/ingeniero-agronomo"),
    ],
    nota_salario="Fuentes en contradicción (9,000-12,000 vs 17,842-19,129).",
    fuentes_salario=[IMCO],
    recursos_gratuitos=rec("aprende", "coursera", "edx", "icatech"),
))

# ---------------------------------------------------------------- 12 LOGÍSTICA Y COMERCIO EXTERIOR
rutas.append(dict(
    id="logistica_comercio_exterior",
    profesion="Logística y comercio exterior",
    sector="Frontera, T-MEC, nearshoring (Cd. Juárez)",
    por_que_falta_en_chihuahua=[
        "[NV: portales de empleo, sin fecha comparable] Vacantes de comercio exterior en Juárez: Jobsora 252, Computrabajo 18, Indeed 24 (23-feb-2026); logística: Jobsora 156, Computrabajo 79 (https://mx.jobsora.com/empleos-comercio-exterior-ju%C3%A1rez,estado-de-chihuahua). Cifras incompatibles entre portales.",
        "[V con matiz] Reforma a la Ley Aduanera del 19-nov-2025 con lineamientos ANAM desde 9-nov-2026 según fuente tercera [NV]. Déficit oficial y datos de Santa Teresa: NO ENCONTRADO.",
    ],
    etapas=[
        etapa("primaria", PROP, "Fase 5: medición de masa y cálculo en toneladas y kilómetros", "Escuela pública", ["razonamiento cuantitativo", "orden"], nem("f5_medicion")),
        etapa("secundaria", PROP, "Fase 6: Historia, comercio y rutas marítimas (siglos XV-XVI)", "Secundarias públicas", ["pensamiento geográfico", "comunicación en inglés"], nem("f6_comercio")),
        etapa("bachillerato", OFERTA, "Comercio Internacional y Aduanas; Logística", "CECyTECH plantel 09 Lomas de Poleo, Chihuahua [V]; DGETI anunció Comercio Internacional y Aduanas (feb-2026) [NV]", ["trámites aduanales", "inglés", "hojas de cálculo"], url="https://cecytechihuahua.edu.mx/campus/AE3F67FA-F13E-49A2-AC33-30F55B98B65B", estado="V"),
        etapa("TSU/licenciatura", OFERTA, "TSU en Operaciones Logísticas y Comercio Exterior + Ingeniería en Logística Internacional", "UTCJ Ciudad Juárez [V]; UTCH Sur: TSU en Logística área Cadena de Suministros (fuente 2019) [NV]; ITCJ campus II (Logística) [NV]", ["cadena de suministro", "T-MEC", "análisis de datos"], url="https://www.utcj.edu.mx/en/academic-programs-portfolio/", estado="V"),
    ],
    certificaciones=["Patente de agente aduanal (SAT/ANAM): requisitos y costos de terceros, se contradicen [NV]", "C-TPAT: sin fuente en este reporte [NV]", "CONOCER: estándares de almacén/montacargas (código por confirmar) [NV]"],
    empleadores_region=["NO ENCONTRADO con fuente nominal (agencias aduanales y operadores logísticos de Juárez)"],
    salario_entrada_mxn=sal(18662, "nacional", True, "IMCO 2026, menores de 30 años (proxy 'Negocios y comercio')", IMCO),
    salario_experimentado_mxn=sal(27000, "Juárez", True, "Anuncio de agencia local en Juárez (jul-2026): agente aduanal tiempo completo 22,000-32,000 brutos (punto medio)", "https://www.trabajosmediotiempociudadjuarez.com/agente-aduanal-tiempo-completo-2/"),
    otros_salarios=[
        sal(22628, "nacional", True, "IMCO 2026, promedio (proxy)", IMCO),
        sal(20397, "nacional", True, "Indeed, agente aduanal, promedio nacional (URL probable, no verificada)", "https://mx.indeed.com/orientacion-profesional/pago-salario/cuanto-gana-agente-aduanal"),
        sal(10188, "Chihuahua", True, "Data México ENOE, corredores aduanales (2513); periodo y medida no confirmados", DM),
    ],
    fuentes_salario=[IMCO],
    recursos_gratuitos=rec("capacitate", "coursera", "edx", "grow"),
))

# ---------------------------------------------------------------- 13 INGENIERÍA AEROESPACIAL
rutas.append(dict(
    id="ingenieria_aeroespacial",
    profesion="Ingeniería aeroespacial / aeronáutica (diseño y manufactura)",
    sector="Aeroespacial",
    por_que_falta_en_chihuahua=[
        "[V con matiz] El clúster reúne >46 proveedores, 5 OEM y >17 mil empleos (oct-2025) (https://www.altonivel.com.mx/chihuahua-acelera-su-economia-con-la-industria-automotriz-y-aeroespacial/); el presidente del clúster habló de 16 mil y 9 instituciones con programas aeroespaciales (jun-2025, snippet).",
        "[NV: snippet] ATI: 80 mdd y 230+ empleos para ingenieros y técnicos (https://almomento.mx/chihuahua-fortalece-su-cluster-aeroespacial-con-inversion-historica-de-ati/).",
        "[V] Hay oferta local de licenciatura: UACH Ing. Aeroespacial (plan 2024) y UPCH Ing. Aeronáutica; la sesión previa no la había encontrado.",
    ],
    etapas=[
        etapa("primaria", PROP, "Fase 5: Sistema Solar, satélites y sondas espaciales", "Escuela pública", ["curiosidad científica", "modelado"], nem("f5_solar_sistema")),
        etapa("secundaria", PROP, "Fase 6: Principios de Pascal y Arquímedes (globos aerostáticos); electricidad y magnetismo", "Secundarias públicas", ["física aplicada", "experimentación"], nem("f6_pascal", "f6_electricidad")),
        etapa("bachillerato", OFERTA, "Técnico en Aeronáutica (modelado de componentes, manufactura CNC, ensamble, pruebas de calidad, planeación de mantenimiento)", "CECyTECH plantel 09 Lomas de Poleo, Chihuahua [V]", ["CAD", "manufactura", "inglés técnico"], url="https://cecytechihuahua.edu.mx/campus/AE3F67FA-F13E-49A2-AC33-30F55B98B65B", estado="V"),
        etapa("licenciatura", OFERTA, "Licenciatura en Ingeniería Aeroespacial (plan 2024, 9 semestres, presencial, doble titulación con New Mexico State University o IMT Mines Albi); Ingeniería Aeronáutica (en Manufactura)", "UACH Facultad de Ingeniería, Chihuahua [V]; UPCH, Chihuahua [V con matiz]", ["aerodinámica", "diseño estructural", "sistemas", "inglés"], url="https://uach.mx/pregrado/licenciatura-en-ingenieria-aeroespacial/", estado="V"),
        etapa("posgrado", OFERTA, "Referencia nacional: Maestría y Doctorado en Ingeniería Aeroespacial (UNAQ, Querétaro; doctorado desde sep-2025). En Chihuahua: NO ENCONTRADO", "UNAQ [NV: snippet]", ["investigación aplicada"], url="https://www.unaq.edu.mx/en/oferta-educativa/posgrado/", estado="NV"),
    ],
    certificaciones=["AS9100 (sistema de calidad aeroespacial) [NV, sin precio]", "AFAC para personal técnico (ver ruta 2) [NV]"],
    empleadores_region=["Bell", "Honeywell", "Textron Aviation", "EZ Air (Safran-Embraer)", "Bombardier", "Safran", "ATI Forged Products", "Kaman/VAERO [NV]"],
    salario_entrada_mxn=sal(18000, "Chihuahua", True, "Chihuahua Es: ingeniero aeroespacial junior 16,000-20,000 (punto medio)", "https://chihuahuaes.com/es-economia/cuanto-gana-realmente-un-ingeniero-aeroespacial-en-chihuahua-salarios-empresas-y-habilidades-mas-buscadas/"),
    salario_experimentado_mxn=sal(22500, "Chihuahua", True, "Chihuahua Es: ingeniero aeroespacial 18,000-27,000 (punto medio)", "https://chihuahuaes.com/es-economia/cuanto-gana-realmente-un-ingeniero-aeroespacial-en-chihuahua-salarios-empresas-y-habilidades-mas-buscadas/"),
    otros_salarios=[
        sal(22500, "Chihuahua", True, "Glassdoor, mediana mensual ingeniero aeroespacial en Chihuahua (p10 18,000, p75 27,000); la misma página también muestra 22,500 anuales: contradictorio", "https://www.glassdoor.com.mx/Sueldos/chihuahua-chihuahua-ingeniero-aeroespacial-sueldo-SRCH_IL.0,19_IC3505213_KO20,42.htm"),
        sal(17756, "nacional", True, "IMCO 2026, menores de 30 años (proxy)", IMCO),
        sal(20700, "nacional", True, "IMCO 2026, promedio (proxy)", IMCO),
    ],
    fuentes_salario=[IMCO],
    recursos_gratuitos=rec("ocw", "edx", "coursera"),
))

doc = {
    "_nota": (
        "Actualizado 2026-11-28: 13 rutas. Convenciones: [V] = verificado abriendo la fuente en esta sesión; [NV] = no verificado, solo resultado de búsqueda o fuente no oficial; NO ENCONTRADO = se buscó y no apareció. "
        "Salarios: salario_entrada_mxn y salario_experimentado_mxn son objetos {mxn_mensual, ambito, es_estimacion, fuente, url}; casi todos son ESTIMACIONES (puntos medios de rangos de ofertas, promedios de agregadores con pocos reportes, o proxies de carrera IMCO nacionales). "
        "Ningún dato proviene de una encuesta salarial oficial de Chihuahua; la API de Data México (ENOE) da valores mucho más bajos y su periodo no está confirmado, por eso solo se muestra como contraste. "
        "Observatorio Laboral no pudo consultarse (certificado vencido). Etapas con tipo 'propuesta_pedagogica' (primaria y secundaria) anclan a PDA literales de los programas sintéticos SEP 2025, pero la vinculación con la profesión es propuesta; tipo 'oferta_real' remite a programas e instituciones con fuente. "
        "Habilidades por etapa son propuesta de diseño (cognitivas y del futuro), no datos."
    ),
    "fecha": "2026-11-28",
    "referencias_salariales_generales": {
        "salario_promedio_todas_ocupaciones_chihuahua_1T2026_mxn": {"valor": 9380, "fuente": "Data México", "url": DM},
        "salario_minimo_general_2026_diario": {"valor": 315.04, "equivalente_mensual_aprox": 9577, "fuente": "CONASAMI en X (snippet; no verificado en DOF)", "url": "https://x.com/conasami/status/2006606347945877654"},
        "salario_minimo_zona_libre_frontera_norte_2026_diario": {"valor": 440.87, "equivalente_mensual_aprox": 13402, "fuente": "CONASAMI en X (snippet; no verificado en DOF)", "url": "https://x.com/conasami/status/2006606347945877654"},
    },
    "fuentes_generales": {
        "imco_licenciatura_top10": "https://comparacarreras.imco.org.mx/las-10-mas/mejor-pagadas/",
        "imco_tsu_top10": "https://comparacarreras.imco.org.mx/las-10-mas/tsu-mejor-pagadas/",
        "imco_documento_2025": "https://imco.org.mx/wp-content/uploads/2025/11/Documento_Compara-Carreras-2025.pdf",
        "nem_programas_sinteticos_2025": {"fase4": F4, "fase5": F5, "fase6": F6},
        "mccems_2025_boletin_sep": "https://www.gob.mx/sep/prensa/boletin-263-con-nuevo-marco-curricular-comun-sep-transforma-la-educacion-media-superior-mario-delgado",
    },
    "rutas": rutas,
}

with open(OUT, "w", encoding="utf-8") as f:
    json.dump(doc, f, ensure_ascii=False, indent=2)
print("rutas:", len(rutas))
