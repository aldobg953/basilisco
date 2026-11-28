"""Amplia datos/curriculo_sep_estructura.json con contenidos/PDA, evaluacion verificada,
estructura 2026 del Bachillerato General y marco estatal de Chihuahua.
Uso: python3 -I merge_json.py <json_entrada> <dir_borradores> <json_salida>
No borra nada de lo previo: solo agrega claves o actualiza las marcadas como no verificadas.
"""
import json
import os
import sys

PROG_URL = "https://educacionbasica.sep.gob.mx/wp-content/uploads/2025/Plan_y_programas_de_estudio_2025/WEB%20FASE%20{n}-2025.pdf"


def load(p):
    with open(p, encoding="utf-8") as fh:
        return json.load(fh)


def count_pda(node):
    n = 0
    if isinstance(node, dict):
        for k, v in node.items():
            if k == "pda":
                n += sum(len(x) for x in v.values())
            else:
                n += count_pda(v)
    elif isinstance(node, list):
        n += sum(count_pda(x) for x in node)
    return n


def main(inp, d, out):
    data = load(inp)
    f34 = load(os.path.join(d, "pda_fase3_fase4.json"))
    p56 = os.path.join(d, "pda_fase5_fase6_verificado.json")
    f6_verificado = os.path.exists(p56)
    if not f6_verificado:
        p56 = os.path.join(d, "pda_fase5_fase6.json")
    f56 = load(p56)

    contenidos = {
        "descripcion": ("Contenidos y Procesos de Desarrollo de Aprendizaje (PDA) por grado de los programas sinteticos "
                        "2025 de la SEP, campos Lenguajes y Saberes y pensamiento cientifico (matematicas y, en F3-F4, ciencias). "
                        "Texto casi literal. 'paginas_pdf' es la pagina del PDF (la impresa suele ser PDF-2)."),
        "estado_cobertura": {
            "fase3": "Lenguajes, Matematicas, Ciencias (1o-2o primaria)",
            "fase4": "Lenguajes, Matematicas, Ciencias (3o-4o primaria)",
            "fase5": "Lenguajes y Matematicas (5o-6o primaria); Ciencias NO extraidas",
            "fase6": "Espanol y Matematicas (1o-3o secundaria); Biologia/Fisica/Quimica e Ingles NO extraidos",
        },
        "verificacion": {
            "F3_F4_F5": "script verifica_pda.py: >99% de los PDA localizados en el texto del PDF por prefijo de 22 caracteres (los PDF son tablas; el texto extraido interleava columnas, por eso no se usa prefijo largo)",
            "F6": ("PDA verificados contra imagenes de pagina por un segundo revisor (pda_fase5_fase6_verificado.json)"
                   if f6_verificado else "extraccion sin segunda verificacion completa; el texto del PDF F6 esta fragmentado"),
        },
        "fuentes": [
            {"fase": n, "url": PROG_URL.format(n=n), "fecha_pdf": "2025-10-14 (metadatos)"} for n in (3, 4, 5, 6)
        ],
        "fase3": f34["fase3"],
        "fase4": f34["fase4"],
        "fase5": f56["fase5"],
        "fase6": f56["fase6"],
    }
    contenidos["conteo_pda"] = {k: count_pda(contenidos[k]) for k in ("fase3", "fase4", "fase5", "fase6")}
    data["programas_sinteticos_2025_contenidos_pda"] = contenidos

    # Evaluacion en basica: verificado contra el PDF del DOF
    ev = data["educacion_basica_NEM"]["evaluacion"]
    ev["norma_acreditacion"] = {
        "acuerdo": "10/09/23",
        "titulo": "Acuerdo por el que se establecen las normas generales para la evaluacion del aprendizaje, acreditacion, promocion, regularizacion y certificacion de las alumnas y los alumnos de educacion preescolar, primaria y secundaria",
        "dof": "2023-09-27",
        "vigencia": "2023-09-28 (al dia siguiente de su publicacion)",
        "abroga": "Acuerdo 11/03/19",
        "url": "https://www.dof.gob.mx/nota_detalle.php?codigo=5703099&fecha=27/09/2023",
        "url_pdf": "https://educacionbasica.sep.gob.mx/wp-content/uploads/2023/09/DOF_Diario_Oficial_de_la_Federacion_ACUERDO_numero_100923.pdf",
        "verificado": True,
        "verificacion": "leido en el PDF del DOF (texto extraido con pdftotext)",
        "periodos_art8": {
            "1": "hasta el ultimo dia habil de noviembre",
            "2": "diciembre a fin de marzo",
            "3": "abril al fin del ciclo",
        },
        "escala_art9": {
            "preescolar": "sin valores numericos; observaciones por campo formativo; se acredita por cursar el grado",
            "primaria": "fase 3: 6 a 10; fases 4 y 5: 5 a 10; 1o se acredita por haber cursado; 2o a 6o con promedio final minimo de 6 en los campos formativos",
            "secundaria": "5 a 10 por disciplina; promedio minimo 6 por disciplina; repite el grado con 5 o mas disciplinas no acreditadas",
            "reprobatoria": "5",
        },
        "asistencia_art7": "se usa como referente para la reflexion; no se considera criterio de acreditacion; el acuerdo no menciona ningun 80%",
        "socioemocional_tutoria": "no se considera para acreditar ni para promover (secundaria)",
        "scjn": {
            "estado": "NO VERIFICADO en fuente oficial",
            "prensa": "amparo en revision 419/2025 (quejosa Colegio El Roble) resuelto por la SCJN el 2026-05-07 validando el Acuerdo 10/09/23 segun El Imparcial y La Silla Rota; votacion no confirmada",
        },
    }
    data["educacion_basica_NEM"]["acuerdos_dof"] = [
        {"acuerdo": "14/08/22", "objeto": "Plan de Estudio para preescolar, primaria y secundaria", "dof": "2022-08-19", "modificado_transitorios_por": "06/08/23", "verificacion": "citado en los considerandos del Acuerdo 10/09/23"},
        {"acuerdo": "08/08/23", "objeto": "Programas de Estudio: Programas Sinteticos de las Fases 2 a 6", "dof": "2023-08-15", "verificacion": "citado en los considerandos del Acuerdo 10/09/23; articulado no leido"},
    ]

    # Media superior: estructura 2026 del Bachillerato General (DGB)
    ems = data["educacion_media_superior_MCCEMS_2025"]
    ems["estructura_bachillerato_general_2026_DGB"] = {
        "fuente": "https://dgb.sep.gob.mx/storage/recursos/2026/08/QGA0JyiBPF-Estructura-curricular-del-plan-de-estudios-del-Bachillerato-General-educacion-presencial-de-la-modalidad-escolarizada.pdf",
        "pagina_indice": "https://dgb.sep.gob.mx/mapas-curriculares",
        "fecha_carga": "2026-08 (segun ruta del archivo; fecha de autorizacion no encontrada)",
        "verificado": "leido en el PDF descargado",
        "total": {"horas": 3740, "creditos": 374, "asignaturas": 47},
        "por_componente": {
            "fundamental": {"horas": 2100, "creditos": 210, "asignaturas": 31},
            "fundamental_extendida_optativas": {"horas": 360, "creditos": 36, "asignaturas": 6},
            "ampliado_formacion_socioemocional": {"horas": 240, "creditos": 24, "asignaturas": 6, "por_semestre": "2 h/sem, 40 h, 4 cr"},
            "laboral_competencias_basicas": {"horas": 560, "creditos": 56, "nota": "Modulos I-IV de 7 h/sem, 140 h, 14 cr cada uno"},
            "trayecto_electivo": {"horas": 480, "creditos": 48},
        },
        "horas_asignaturas_fundamentales": {
            "Lengua y Comunicacion I-III": "3 h/sem, 60 h, 6 cr c/u",
            "Pensamiento Matematico I-VI": "4 h/sem, 80 h, 8 cr c/u",
            "Ciencias Naturales, Experimentales y Tecnologia I-VI": "4 h/sem, 80 h, 8 cr c/u",
            "Ciencias Sociales I-III": "2 h/sem, 40 h, 4 cr c/u",
            "Conciencia Historica I-III": "3 h/sem, 60 h, 6 cr c/u",
            "Pensamiento Filosofico y Humanidades I-III": "4 h/sem, 80 h, 8 cr c/u",
            "Cultura Digital I-II": "3 h/sem, 60 h, 6 cr c/u (III no visible en el extracto)",
            "Ingles I-V": "3 h/sem, 60 h, 6 cr c/u",
        },
        "totales_por_semestre": [
            {"semestre": 1, "h_sem": 25, "horas": 500, "creditos": 50},
            {"semestre": 2, "h_sem": 21, "horas": 420, "creditos": 42},
            {"semestre": 3, "h_sem": 27, "horas": 540, "creditos": 54},
            {"semestre": 4, "h_sem": 28, "horas": 560, "creditos": 56},
            {"semestre": 5, "h_sem": 29, "horas": 580, "creditos": 58},
            {"semestre": 6, "h_sem": 33, "horas": 660, "creditos": 66},
        ],
        "nota": "Leyenda del PDF: H/S = horas de mediacion docente por semana y horas totales de la asignatura en el semestre (p.ej. 3/60). Borrador 2025 sin autorizar tiene otra distribucion (fundamental 2,200 h; ampliado 420 h): no citar como vigente.",
        "otras_estructuras_2026_listadas_no_abiertas": [
            "Bachillerato General Modular", "Bachillerato Margarita Maza (mixta)",
            "Educacion Media Superior a Distancia (mixta)", "Prepa en Linea-SEP",
        ],
        "no_encontrado": ["Estructura del Bachillerato Tecnologico 2026", "Programas de estudio por asignatura 2026 (salvo ejemplo en buscador no abierto)"],
    }
    ems["modelo_educativo_2025_malla_fundamental"] = {
        "fuente": "https://www.gob.mx/cms/uploads/attachment/file/1023480/2025_1_BN_MODELO_EDUCATIVO_2025_MCCMS.pdf (seccion VII, p. 48)",
        "semestre_1": "Lengua y Comunicacion I 3/60; Pensamiento Matematico I 4/80; Ciencias Naturales I 4/80; Ciencias Sociales I 2/40; Pensamiento Filosofico I 4/80; Cultura Digital I 3/60; Ingles I 3/60 = 23 h/sem, 460 h, 46 cr",
        "totales_semestres_2_a_6_horas": {"2": 440, "3": 380, "4": 320, "5": 340, "6": 260},
        "verificacion": "tabla leida de texto ruidoso; cotejar contra el PDF",
    }
    ems["carreras_tecnicas_nuevas_anunciadas"] = {
        "fuente": "https://www.gob.mx/presidencia/prensa/inicia-transformacion-profunda-del-bachillerato-nacional-presidenta-claudia-sheinbaum",
        "fecha": "2025-07-28",
        "este_ano": ["Ciberseguridad", "Gestion e innovacion turistica", "Comercio internacional y aduana", "SI", "Electromovilidad", "Robotica y automatizacion", "Semiconductores y microelectronica"],
        "siguiente_ano": ["E-commerce", "Sistemas de software embebido", "Inteligencia de Negocios", "Urbanismo y desarrollo sostenible", "Nanotecnologia y ciencia de materiales"],
        "verificacion": "pagina de Presidencia leida con WebFetch (resumen)",
        "no_verificado": ["Cifras 164 tecnicas / 12 tecnologicas / 55 formacion laboral basica: no halladas en fuente alguna", "Asignacion de 'Robotica y automatizacion' a Chihuahua y Guanajuato: solo una nota de N+ (2025-07-28); sin listado oficial"],
    }

    # Marco estatal de Chihuahua
    data["marco_estatal_chihuahua"] = {
        "programa_sectorial_educacion_2022_2027": {
            "publicacion": "Periodico Oficial No. 43, 2022-05-28 (Folleto Anexo 43-2022)",
            "url": "https://educacion.chihuahua.gob.mx/sites/default/files/anexo_43-2022_4_seyd_programa_sectorial_de_educacion_programa_mediano_plazo_2022-2027.pdf",
            "metas_selectas": [
                {"indicador": "Abandono escolar media superior", "base": "13.8% = 20,228 alumnos (2021)", "meta": "disminuir 50% = 10,114", "pagina_pdf": 48},
                {"indicador": "Escolarizacion media superior", "base": "72.1% = 146,581 (2021)", "meta": "+2.28% = 3,342 alumnos a 2027", "pagina_pdf": 46},
                {"indicador": "Escolarizacion superior", "base": "39.6% = 137,363 (2021)", "meta": "+30% = 41,208 alumnos a 2027", "pagina_pdf": 46},
                {"indicador": "Eficiencia terminal media superior", "base": "64.8% (2021)", "meta": "+2.4% = 2,280 alumnos a 2027", "pagina_pdf": 50},
                {"indicador": "Docentes de secundaria capacitados", "base": "18.6% = 1,921", "meta": "60% = 6,178", "pagina_pdf": 57},
                {"indicador": "Docentes de media superior capacitados", "base": "20.3% = 2,324", "meta": "60% = 6,852", "pagina_pdf": 57},
            ],
            "orientacion_vocacional": "los terminos 'orientacion vocacional' y 'orientacion educativa' no aparecen; linea 2.2.1 'ampliar y aplicar las competencias profesionales que incrementen el emprendimiento e insercion laboral' (p. 42)",
            "inteligencia_artificial": "no aparece",
        },
        "programa_estatal_educacion_superior_2023_2027": {
            "emisor": "COEPES Chihuahua",
            "url": "https://educacion.chihuahua.gob.mx/coepes/sites/default/files/Programa%20Estatal%20de%20Educaci%C3%B3n%20Superior%202023-2027.pdf",
            "diagnostico": {
                "matricula_superior_2022_2023": 142788, "ies": 245,
                "cobertura_tbc": "40.2% vs 43.9% nacional (p. 26)", "absorcion": "85.5% (2022-2023)", "abandono": "8.6% vs 6.0% nacional (2022-2023)",
                "areas_top": {"Ingenieria, manufactura y construccion": 37387, "Administracion y negocios": 33792, "Ciencias sociales y derecho": 21476, "Ciencias de la salud": 16067},
                "manufactura_vab": "36% del valor agregado bruto (2o trim. 2023)", "region_juarez_pib": "43.0% del PIB estatal (2020)",
            },
            "metas_2026_2027": "TBC 44.5; absorcion 88.3 (88.5 en otra tabla); abandono 6.5 (5 en otra tabla); IES con evaluacion 60%; SNI 950 (1259 en otra tabla). El PEES tiene inconsistencias internas entre tablas: citar con cautela.",
            "vinculacion": "Objetivo especifico 8: proyectos interinstitucionales vinculados con sectores productivos (p. 50); consejo de vinculacion estatal por subsistema (p. 51); educacion dual y clusteres no aparecen",
        },
        "plan_estatal_desarrollo_2022_2027": {
            "publicacion": "Anexo al Periodico Oficial No. 37, 2022-05-07",
            "url": "https://educacion.chihuahua.gob.mx/sites/default/files/1_anexo_37-2022_plan_estatal_de_desarrollo_chihuahua_2022-2027.pdf",
            "sha256": "566deac9ca141b7ba73b36d8eb9dff014242267535e9aaf78a49e07748b7ebc1",
            "orientacion": "Calidad educativa, estrategia 'Desarrollar el potencial de los estudiantes para la insercion en el mercado laboral': LA1 mejorar vinculacion sector educativo-productivo; LA2 'aplicar el perfil profesional \"encuentrate\" para identificar las potencialidades de los estudiantes' (pdf p. 72)",
            "metas_cuantitativas": "el PED no trae linea base ni meta numerica para educacion ni economia (indicadores de impacto solo nombrados, pdf p. 145)",
        },
    }

    meta = data["_meta"]
    meta["estado"] = "AMPLIADO 2026-11-28: contenidos/PDA F3-F6 (lenguajes y matematicas), evaluacion verificada, estructura 2026 del Bachillerato General, marco estatal"
    meta["pendiente"] = [
        "PDA de Ciencias en F5 y de Biologia/Fisica/Quimica e Ingles en F6; Fases 1-2",
        "Estructura del MCCEMS 2023 (Acuerdo 09/08/23), abrogado pero vigente para generaciones previas: no verificada",
        "Estructura curricular del Bachillerato Tecnologico 2026 y programas de estudio 2026 por asignatura",
        "Sentencia SCJN AR 419/2025 en fuente oficial",
    ]
    with open(out, "w", encoding="utf-8") as fh:
        json.dump(data, fh, ensure_ascii=False, indent=1)
    print("ok", contenidos["conteo_pda"], "F6 verificado:", f6_verificado)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], sys.argv[3])
