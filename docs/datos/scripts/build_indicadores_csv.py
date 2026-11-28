"""Genera datos/indicadores_educativos_chihuahua.csv.

Uso: python3 -I build_indicadores_csv.py RUTA_SALIDA.csv
Etiquetas en la columna fuente: [V]=leido en documento oficial/primario;
[M]=tercero o prensa; [NV]=no verificado/inconsistente.
Los textos usan solo caracteres ASCII en los campos de texto para evitar problemas de codificacion
(sin tildes) igual que el CSV previo.
"""
import csv
import sys

SEP25 = "https://www.planeacion.sep.gob.mx/Doc/estadistica_e_indicadores/principales_cifras/principales_cifras_2024_2025_bolsillo.pdf"
SEP24 = "https://www.planeacion.sep.gob.mx/Doc/estadistica_e_indicadores/principales_cifras/principales_cifras_2023_2024_bolsillo.pdf"
PM = "https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2025/pm/pm2025_RR_08.pdf"
E24 = "https://inegi.org.mx/contenidos/programas/endutih/2024/doc/presentacion_endutih2024.pdf"
E24B = "https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2025/endutih/ENDUTIH_24.pdf"
E25 = "https://www.inegi.org.mx/contenidos/programas/endutih/2025/doc/presentacion_endutih2025.pdf"
E25B = "https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/endutih/ENDUTIH_25.pdf"
CENSO_CH = "https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2021/EstSociodemo/ResultCenso2020_Chih.pdf"
CENSO_NAL = "https://www.inegi.org.mx/Contenidos/Saladeprensa/Boletines/2021/Estsociodemo/Resultcenso2020_Nal.Pdf"
CENSO_PRES = "https://www.inegi.org.mx/contenidos/programas/ccpv/2020/doc/cpv2020_pres_res_chih.pdf"
PISA_V1 = "https://www.oecd.org/content/dam/oecd/en/publications/reports/2026/09/pisa-2025-results-volume-i_5265bfb1/73451bc5-en.pdf"
PISA_CN = "https://www.oecd.org/content/dam/oecd/en/publications/reports/2026/09/pisa-2025-results-volume-i-country-notes_88d1164e/mexico_40016e3e/85702d30-en.pdf"
PISA22 = "https://www.scielo.org.mx/scielo.php?script=sci_arttext&pid=S0185-26982024000100188"
PLANEA18 = "https://historico.mejoredu.gob.mx/wp-content/uploads/2019/01/PLANEA06_Resultados_Chihuahua_20181130.pdf"
ERCE = "https://oes.fundacion-sm.org/wp-content/uploads/sites/14/2023/08/Los-aprendizajes-fundamentales-en-America-Latina-y-el-Caribe-ERCE-2019.pdf"
WB_LP = "https://documents1.worldbank.org/curated/en/099060124164527937/pdf/P179209-b82a1dbb-39c0-4310-9f2d-e3de1be734b4.pdf"
ESTR_CH = "https://formacioncontinua.sep.gob.mx/storage/recursos/ESTR_ESTAT_MAP_23/pIPT4AJypY-Estrategia%20Estatal%20Chihuahua%202023%20310823vf.pdf"
REDIM26 = "https://blog.derechosinfancia.org.mx/2026/10/23/ficha-tecnica-infancia-y-adolescencia-en-chihuahua-octubre-2026/"
TALIS18 = "https://www.oecd.org/content/dam/oecd/en/about/programmes/edu/talis/talis2018participantnotes/volii/TALIS2018_CN_MEX_Vol_II.pdf"

S25 = "SEP Principales cifras 2024-2025 (copia verificada por hash contra Wayback) [V]"
S24 = "SEP Principales cifras 2023-2024 (copia verificada por hash contra Wayback) [V]"

rows = []


def add(ind, nivel, ch, nac, anio, unidad, fuente, url):
    rows.append([ind, nivel, ch, nac, anio, unidad, fuente, url])


# --- Rezago, pobreza, abandono (filas previas actualizadas)
add("Rezago educativo (poblacion total)", "Todos", "16.6", "18.6", "2024", "porcentaje",
    "INEGI Reporte 27/25 pobreza multidimensional 2024 grafica 11 p.17 [V]", PM)
add("Rezago educativo (poblacion total)", "Todos", "16.1", "19.4", "2022", "porcentaje",
    "Nacional 19.4 INEGI texto p.16 [V]; Chihuahua 16.1 solo en prensa (La Verdad Juarez) [NV]", PM)
add("Personas con rezago educativo", "Todos", "645100", "24249600", "2024", "personas",
    "INEGI Reporte 27/25 grafica 11 [V]", PM)
add("Rezago educativo ambito rural vs urbano", "Rural", "", "32.2", "2024", "porcentaje",
    "INEGI Reporte 27/25 cuadro 2 p.16 (urbano nacional 14.8) [V]", PM)
add("Rezago educativo poblacion 3-17 anios", "Basica y media superior", "13.8", "", "2024", "porcentaje",
    "REDIM ficha Chihuahua oct 2026 con base INEGI [M]; la ficha de mayo 2024 reporta 13.8 para 2022 (conflicto) [NV]", REDIM26)
add("Poblacion en pobreza", "Todos", "15.1", "", "2024", "porcentaje",
    "INEGI pobreza multidimensional 2024 via La Opcion [M]; nacional no verificado",
    "https://laopcion.com.mx/local/es-chihuahua-la-septima-entidad-con-menos-pobres-en-2024-20250813-497757.html")
add("Tasa de abandono escolar", "Media superior", "10.7", "11.3", "2023/2024", "porcentaje",
    S25 + " p.39 y p.93", SEP25)
add("Tasa de abandono escolar", "Media superior", "13.6", "11.2", "2022/2023", "porcentaje",
    S24 + " p.93 del libro 2024-2025", SEP24)
add("Tasa de abandono escolar", "Media superior", "16.5", "", "2020/2021", "porcentaje",
    "INEGI tabulados interactivos (no releido en esta ronda) [NV]",
    "https://www.inegi.org.mx/app/tabulados/interactivos/?pxq=Educacion_Educacion_11_c6aa7c65-4d89-4eaf-972e-431727fc686d")
add("Tasa de abandono escolar (segun SEyD)", "Media superior", "13.7", "10.8", "sin ciclo publicado", "porcentaje",
    "El Diario de Chihuahua citando SEyD; no coincide con ninguna tabla SEP (la mas cercana: 13.6 en 2022/2023); ciclo y definicion no publicados [NV]",
    "https://www.eldiariodechihuahua.mx/local/2026/jun/02/abandono-escolar-en-el-estado-se-encuentra-en-un-137-804444.html")
add("Tasa de abandono escolar", "Superior", "9.1", "7.1", "2023/2024", "porcentaje", S25 + " p.93", SEP25)
add("Tasa de abandono escolar", "Secundaria", "4.5", "3.7", "2023/2024", "porcentaje", S25 + " p.93", SEP25)
add("Tasa de abandono escolar", "Primaria", "0.2", "0.6", "2023/2024", "porcentaje", S25 + " p.93", SEP25)
add("Eficiencia terminal", "Media superior", "72.1", "76.3", "2023/2024", "porcentaje", S25 + " p.39 y p.93", SEP25)
add("Eficiencia terminal", "Media superior", "67.5", "72.9", "2022/2023", "porcentaje", S25 + " p.93", SEP25)
add("Eficiencia terminal", "Secundaria", "86.1", "90.5", "2023/2024", "porcentaje", S25 + " p.93", SEP25)
add("Eficiencia terminal", "Primaria", "98.2", "97.3", "2023/2024", "porcentaje", S25 + " p.93", SEP25)
add("Tasa de terminacion", "Media superior", "58.9", "62.1", "2023/2024", "porcentaje", S25 + " p.93", SEP25)
add("Tasa de terminacion", "Secundaria", "79.6", "84.2", "2023/2024", "porcentaje", S25 + " p.93", SEP25)
add("Reprobacion", "Secundaria", "6.1", "3.4", "2023/2024", "porcentaje", S25 + " p.93", SEP25)
add("Reprobacion", "Primaria", "1.1", "0.6", "2023/2024", "porcentaje", S25 + " p.93", SEP25)

# --- Cobertura, absorcion, tasa neta
add("Cobertura escolarizada", "Media superior", "71.2", "74.8", "2024/2025", "porcentaje", S25 + " p.39 y p.93", SEP25)
add("Cobertura escolarizada", "Media superior", "71.4", "75.1", "2023/2024", "porcentaje", S25 + " p.93", SEP25)
add("Cobertura total (escolarizada y no escolarizada)", "Media superior", "77.7", "80.6", "2024/2025", "porcentaje", S25 + " p.38 y p.93", SEP25)
add("Cobertura total (escolarizada y no escolarizada)", "Media superior", "76.8", "81.1", "2023/2024", "porcentaje", S25 + " p.93", SEP25)
add("Absorcion escolarizada", "Media superior", "102.9", "102.4", "2024/2025", "porcentaje", S25 + " p.93", SEP25)
add("Absorcion escolarizada", "Media superior", "103.2", "103.6", "2023/2024", "porcentaje", S25 + " p.93", SEP25)
add("Absorcion total", "Media superior", "102.9", "106.3", "2024/2025", "porcentaje", S25 + " p.93", SEP25)
add("Tasa neta de escolarizacion 15-17 anios", "Media superior", "61.0", "62.7", "2024/2025", "porcentaje", S25 + " p.93", SEP25)
add("Absorcion escolarizada", "Superior", "74.0", "68.5", "2024/2025", "porcentaje", S25 + " p.93", SEP25)
add("Absorcion total", "Superior", "81.2", "88.6", "2024/2025", "porcentaje", S25 + " p.93", SEP25)
add("Cobertura (18-23 anios, incluye posgrado)", "Superior", "30.9", "30.2", "2024/2025", "porcentaje", S25 + " p.93", SEP25)
add("Cobertura total (no incluye posgrado)", "Superior", "40.0", "45.1", "2024/2025", "porcentaje", S25 + " p.93", SEP25)
add("Cobertura 3 a 14 anios", "Basica", "89.2", "89.3", "2024/2025", "porcentaje", S25 + " p.93", SEP25)
add("Tasa neta de escolarizacion 12-14 anios", "Secundaria", "77.8", "82.2", "2024/2025", "porcentaje", S25 + " p.93", SEP25)
add("Cobertura", "Secundaria", "89.7", "93.1", "2024/2025", "porcentaje", S25 + " p.93", SEP25)
add("Cobertura", "Primaria", "102.7", "99.5", "2024/2025", "porcentaje", S25 + " p.93", SEP25)
add("Cobertura", "Preescolar", "58.9", "63.9", "2024/2025", "porcentaje", S25 + " p.93", SEP25)
add("Atencion de 5 anios", "Preescolar", "59.9", "69.9", "2024/2025", "porcentaje", S25 + " p.93", SEP25)
add("Absorcion", "Secundaria", "95.0", "95.8", "2024/2025", "porcentaje", S25 + " p.93", SEP25)
add("Analfabetismo", "Poblacion", "2.3", "4.1", "2024/2025", "porcentaje", S25 + " p.93", SEP25)
add("Grado promedio de escolaridad", "Poblacion", "10.4", "10.2", "2024/2025", "grados", S25 + " p.93", SEP25)
add("Esperanza de escolaridad", "Poblacion", "13.8", "14.0", "2024/2025", "anios", S25 + " p.93", SEP25)

# --- Matricula, docentes, escuelas (SEP 2024-2025)
for nivel, mat, doc, esc in [
    ("Total sistema", ("1001891", "34370623"), ("56833", "2180559"), ("6878", "262351")),
    ("Basica", ("694249", "23358341"), ("33246", "1237782"), ("6013", "231913")),
    ("Preescolar", ("103990", "3996767"), ("5219", "230765"), ("2152", "87655")),
    ("Primaria", ("397018", "12838201"), ("16554", "574284"), ("2700", "96267")),
    ("Secundaria", ("184384", "6293530"), ("11310", "421972"), ("1060", "42975")),
    ("Media superior", ("161512", "5492491"), ("11031", "423587"), ("613", "21175")),
    ("Superior", ("146130", "5519791"), ("12556", "519190"), ("252", "9263")),
]:
    add("Matricula", nivel, mat[0], mat[1], "2024/2025", "alumnos", S25 + " p.92 y p.76", SEP25)
    add("Docentes", nivel, doc[0], doc[1], "2024/2025", "docentes", S25 + " p.92 y p.76", SEP25)
    add("Escuelas (planteles)", nivel, esc[0], esc[1], "2024/2025", "planteles", S25 + " p.92 y p.76", SEP25)
add("Matricula total sistema", "Total sistema", "1013300", "34809298", "2023/2024", "alumnos", S24 + " p.90 y p.74", SEP24)
add("Matricula CONAFE cursos comunitarios", "Preescolar", "3771", "154123", "2024/2025", "alumnos", S25 + " p.92", SEP25)
add("Matricula CONAFE cursos comunitarios", "Primaria", "2680", "100250", "2024/2025", "alumnos", S25 + " p.92", SEP25)
add("Matricula educacion indigena", "Preescolar", "4429", "403957", "2024/2025", "alumnos", S25 + " p.92", SEP25)
add("Matricula telesecundaria", "Secundaria", "18846", "1339247", "2024/2025", "alumnos", S25 + " p.92", SEP25)
add("Alumnos educacion especial (USAER y CAM)", "Especial", "19593", "677929", "2024/2025", "alumnos", S25 + " p.51", SEP25)

# --- Multigrado, indigena, Sierra
add("Escuelas de educacion basica multigrado", "Basica", "2358", "", "2021/2022", "escuelas (44% de escuelas EB del estado)",
    "Estrategia Estatal de Formacion Continua Chihuahua 2023 pp.9-10 [V]; Tabla 4 del mismo PDF no cuadra con el total", ESTR_CH)
add("Docentes en escuelas multigrado", "Basica", "3187", "112087", "2021/2022 (estado); 2019/2020 (nacional)", "docentes",
    "Estrategia Estatal 2023 [V]; nacional via RIBER citando Mejoredu [M]; ciclos distintos no comparables", ESTR_CH)
add("Alumnos en escuelas multigrado", "Basica", "52285", "1782515", "2021/2022 (estado); 2019/2020 (nacional)", "alumnos",
    "Estrategia Estatal 2023 [V]; nacional via RIBER citando Mejoredu [M]; ciclos distintos no comparables", ESTR_CH)
add("Matricula educacion indigena (inicial preescolar y primaria)", "Basica", "24354", "", "2024/2025", "alumnos",
    "SEECH citado en prensa [M]", "https://www.seech.gob.mx")
add("Escuelas indigenas preescolar / primaria / inicial", "Basica", "175 / 341 / 28", "", "2024/2025", "escuelas",
    "SEECH citado en prensa [M]", "https://www.seech.gob.mx")
add("Albergues escolares indigenas", "Basica", "115", "", "2024/2025", "albergues", "SEECH citado en prensa [M]", "https://www.seech.gob.mx")
add("Telesecundarias unitarias / bidocentes / completas", "Secundaria", "88 / 59 / 75 (9468 alumnos en 222 planteles)", "", "2024/2025", "escuelas",
    "SEECH nota Telesecundarias en Chihuahua [M]", "https://seech.gob.mx/site/en/node/11656")
add("Centros comunitarios CONAFE para poblacion indigena", "Comunitaria", "181", "", "sin ano", "centros",
    "CONAFE comunicado [M]", "https://www.gob.mx/conafe/prensa/cuenta-el-conafe-con-181-centros-comunitarios-para-la-poblacion-indigena-en-chihuahua?idiom=es")
add("Inasistencia escolar 3-17 anios: indigena vs total", "3-17 anios", "44.4 indigena / 14.0 total", "", "2025", "porcentaje",
    "REDIM ficha 2026 citando Encuesta Intercensal 2025 [M]", REDIM26)

# --- Censo 2020
add("Poblacion 3+ hablante de lengua indigena", "Poblacion", "110498", "7364645", "2020", "personas", "INEGI Censo 2020 comunicados 56/21 y 24/21 [V]", CENSO_CH)
add("Poblacion 3+ hablante de lengua indigena (porcentaje)", "Poblacion", "3.1", "6.1", "2020", "porcentaje de poblacion de 3+ anios", "INEGI Censo 2020 [V]", CENSO_NAL)
add("Hablantes de lengua indigena que no hablan espanol", "Poblacion", "13566", "", "2020", "personas (10.7% de hablantes)", "INEGI Censo 2020 presentacion Chihuahua [V]", CENSO_PRES)
add("Hablantes de lengua indigena (porcentaje)", "Poblacion", "3.5", "6.6", "2010", "porcentaje", "INEGI Censo 2020 presentacion Chihuahua [V]", CENSO_PRES)
add("Hablantes de ralamuli (tarahumara)", "Poblacion", "86033", "", "2020", "personas", "Congreso de Chihuahua citando Censo 2020; edad del conteo no verificada; no coincide con tabulado INEGI [NV]", "http://www.congresochihuahua.gob.mx/detalleNota.php?id=12587")
add("Analfabetismo", "Poblacion", "2.6", "4.7", "2020", "porcentaje", "INEGI Censo 2020 [V]", CENSO_CH)
add("Grado promedio de escolaridad", "Poblacion", "10.0", "9.7", "2020", "anios", "INEGI Censo 2020 [V]", CENSO_CH)

# --- Conectividad
add("Hogares con internet", "Hogares", "77.6", "73.6", "2024", "porcentaje", "INEGI ENDUTIH 2024 presentacion p.14 [V]", E24)
add("Hogares con internet", "Hogares", "79.7", "78.3", "2025", "porcentaje", "INEGI ENDUTIH 2025 presentacion y comunicado 32/26 [V]", E25)
add("Personas 6+ usuarias de internet", "Personas", "85.2", "83.1", "2024", "porcentaje", "INEGI ENDUTIH 2024 presentacion p.12 [V]", E24)
add("Personas 6+ usuarias de internet", "Personas", "88.8", "86.1", "2025", "porcentaje", "INEGI ENDUTIH 2025 presentacion p.16 [V]", E25)
add("Personas 6+ usuarias de telefono celular", "Personas", "83.9", "81.7", "2024", "porcentaje", "INEGI ENDUTIH 2024 presentacion p.19 [V]", E24)
add("Personas 6+ usuarias de telefono celular", "Personas", "88.6", "84.6", "2025", "porcentaje", "INEGI ENDUTIH 2025 presentacion p.26 [V]", E25)
add("Hogares con computadora", "Hogares", "", "43.9", "2024", "porcentaje", "INEGI ENDUTIH 2024 p.24; valor Chihuahua no publicado en materiales leidos [V]", E24)
add("Hogares con computadora", "Hogares", "", "44.7", "2025", "porcentaje", "INEGI ENDUTIH 2025 comunicado 32/26; valor Chihuahua no encontrado [V]", E25B)
add("Hogares con dispositivos inteligentes conectados", "Hogares", "33.7", "30.9", "2025", "porcentaje", "INEGI ENDUTIH 2025 presentacion p.36 [V]", E25)
add("Usuarios de internet ambito urbano", "Personas", "", "88.9", "2025", "porcentaje", "INEGI ENDUTIH 2025 comunicado 32/26 [V]", E25B)
add("Usuarios de internet ambito rural", "Personas", "", "75.2", "2025", "porcentaje", "INEGI ENDUTIH 2025 comunicado 32/26 [V]", E25B)
add("Usuarios de internet ambito rural", "Personas", "", "68.5", "2024", "porcentaje", "INEGI ENDUTIH 2024 comunicado 57/25 [V]", E24B)

# --- PLANEA
add("PLANEA 6o primaria Lenguaje nivel I (insuficiente)", "Primaria", "52.1", "49.1", "2018", "porcentaje de alumnos", "INEE/Mejoredu PLANEA 6o 2018 resultados Chihuahua [V]", PLANEA18)
add("PLANEA 6o primaria Lenguaje nivel II", "Primaria", "32.0", "32.9", "2018", "porcentaje de alumnos", "INEE/Mejoredu PLANEA 2018 [V]", PLANEA18)
add("PLANEA 6o primaria Lenguaje nivel III", "Primaria", "13.9", "15.1", "2018", "porcentaje de alumnos", "INEE/Mejoredu PLANEA 2018 [V]", PLANEA18)
add("PLANEA 6o primaria Lenguaje nivel IV", "Primaria", "2.0", "2.8", "2018", "porcentaje de alumnos", "INEE/Mejoredu PLANEA 2018 [V]", PLANEA18)
add("PLANEA 6o primaria Matematicas nivel I (insuficiente)", "Primaria", "63.7", "59.1", "2018", "porcentaje de alumnos", "INEE/Mejoredu PLANEA 2018 [V]", PLANEA18)
add("PLANEA 6o primaria Matematicas nivel II", "Primaria", "16.9", "17.9", "2018", "porcentaje de alumnos", "INEE/Mejoredu PLANEA 2018 [V]", PLANEA18)
add("PLANEA 6o primaria Matematicas nivel III", "Primaria", "13.0", "14.8", "2018", "porcentaje de alumnos", "INEE/Mejoredu PLANEA 2018 [V]", PLANEA18)
add("PLANEA 6o primaria Matematicas nivel IV", "Primaria", "6.3", "8.2", "2018", "porcentaje de alumnos", "INEE/Mejoredu PLANEA 2018 [V]", PLANEA18)
add("PLANEA 6o primaria Lenguaje puntaje promedio", "Primaria", "493", "501", "2018", "puntos (2015: Chihuahua 493 y nacional 500)", "INEE/Mejoredu PLANEA 2018 [V]", PLANEA18)
add("PLANEA 6o primaria Matematicas puntaje promedio", "Primaria", "489", "503", "2018", "puntos (2015: Chihuahua 491 y nacional 500)", "INEE/Mejoredu PLANEA 2018 [V]", PLANEA18)
add("Escuelas evaluadas PLANEA 3o secundaria", "Secundaria", "932", "34209", "2019", "escuelas", "SEP PLANEA Basica [V]", "http://planea.sep.gob.mx/ba/")
add("Cobertura de escuelas PLANEA 3o secundaria", "Secundaria", "95.8", "", "2019", "porcentaje", "SEP PLANEA Basica [V]", "http://planea.sep.gob.mx/ba/")
add("Alumnos evaluados PLANEA EMS", "Media superior", "16966", "", "2022", "alumnos", "Gobierno del Estado de Chihuahua [M]", "https://chihuahua.gob.mx/prensa/aplican-prueba-planea-estudiantes-de-educacion-media-superior")
add("PLANEA EMS Matematicas nivel I con marginacion muy baja", "Media superior", "45.6", "", "ano no claro (articulo dice 2016)", "porcentaje de alumnos",
    "Munoz-Lopez et al. 2024 Tabla 2 (por grado de marginacion; no es total estatal) [M]; ano [NV]",
    "https://iydt.wordpress.com/wp-content/uploads/2024/09/4_19_resultados-de-aprendizaje-por-nivel-de-logro-y-grados-de-marginacion-de-la-prueba-planea-en-educacion-media-superior.pdf")

# --- ERCE, aprendizaje, PISA
add("ERCE 2019 lectura 3o puntaje medio", "Primaria", "", "713", "2019", "puntos", "UNESCO LLECE ERCE 2019 resumen ejecutivo (copia Fundacion SM) [V]; sin desglose estatal", ERCE)
add("ERCE 2019 matematica 3o puntaje medio", "Primaria", "", "722", "2019", "puntos", "ERCE 2019 [V]", ERCE)
add("ERCE 2019 matematica 6o puntaje medio", "Primaria", "", "758", "2019", "puntos", "ERCE 2019 [V]", ERCE)
add("ERCE 2019 ciencias 6o puntaje medio", "Primaria", "", "726", "2019", "puntos", "ERCE 2019 [V]", ERCE)
add("Pobreza de aprendizajes (no alcanza competencia minima en lectura)", "Primaria tardia", "", "48", "2019 (brief 2024)", "porcentaje", "Banco Mundial Mexico Learning Poverty Brief abril 2024 [V]; sin dato estatal", WB_LP)
add("EGEL 2018 sustentantes con desempeno sobresaliente", "Superior", "", "6.4", "2018", "porcentaje (satisfactorio 41.3; aun no satisfactorio 52.3)", "CENEVAL PSI 2018 [V]; sin desglose estatal", "https://ceneval.edu.mx/wp-content/uploads/2021/07/PSI_2018.pdf")
add("PISA matematicas puntaje medio", "15 anios", "", "388", "2025", "puntos (OCDE 463; 2022: 395)", "OCDE PISA 2025 Vol. I Tabla I.1 [V]; PISA no tiene desglose estatal", PISA_V1)
add("PISA lectura puntaje medio", "15 anios", "", "408", "2025", "puntos (OCDE 461; 2022: 415)", "OCDE PISA 2025 Vol. I Tabla I.1 [V]", PISA_V1)
add("PISA ciencias puntaje medio", "15 anios", "", "414", "2025", "puntos (OCDE 482; 2022: 410)", "OCDE PISA 2025 Vol. I Tabla I.1 [V]", PISA_V1)
add("PISA resolucion computacional de problemas (Learning in the Digital World)", "15 anios", "", "453", "2025", "puntos (OCDE 500)", "OCDE PISA 2025 Vol. I [V]", PISA_V1)
add("PISA alumnos en nivel 2 o mas matematicas", "15 anios", "", "30", "2025", "porcentaje (OCDE 65)", "OCDE nota pais Mexico PISA 2025 [V]", PISA_CN)
add("PISA alumnos en nivel 2 o mas lectura", "15 anios", "", "50", "2025", "porcentaje (OCDE 69)", "OCDE nota pais Mexico PISA 2025 [V]", PISA_CN)
add("PISA alumnos en nivel 2 o mas ciencias", "15 anios", "", "50", "2025", "porcentaje (OCDE 74)", "OCDE nota pais Mexico PISA 2025 [V]", PISA_CN)
add("PISA alumnos que usan chatbots SI para aprender semanalmente", "15 anios", "", "47", "2025", "porcentaje (OCDE 46)", "OCDE nota pais Mexico PISA 2025 [V]", PISA_CN)
add("PISA cobertura de la poblacion de 15 anios", "15 anios", "", "69", "2025", "porcentaje", "OCDE nota pais Mexico PISA 2025 [V]", PISA_CN)
add("PISA matematicas puntaje medio", "15 anios", "", "395", "2022", "puntos (OCDE 472)", "Nota pais OCDE PISA 2022 via SciELO [M]; coincide con derivacion 388+7 [V]", PISA22)
add("PISA lectura puntaje medio", "15 anios", "", "415", "2022", "puntos (OCDE 476)", "Nota pais OCDE PISA 2022 via SciELO [M]", PISA22)
add("PISA ciencias puntaje medio", "15 anios", "", "410", "2022", "puntos (OCDE 485)", "Nota pais OCDE PISA 2022 via SciELO [M]", PISA22)
add("PISA pensamiento creativo puntaje medio", "15 anios", "", "29", "2022", "puntos escala 0-60 (OCDE 33)", "OCDE PISA 2022 Vol III factsheet Mexico [V]",
    "https://www.oecd.org/en/publications/pisa-results-2022-volume-iii-factsheets_041a90f1-en/mexico_04abfe7c-en.html")
add("Evaluacion Diagnostica Mejoredu aciertos Matematicas 5o primaria", "Primaria", "", "32.8", "2022/2023", "porcentaje de aciertos", "Mejoredu via Mexico Evalua [M]",
    "https://mexicoevalua.org/wp-content/uploads/2023/09/analisis-reporte-evaluacion-diagnostica-mejoredu-ieecsept28-23.pdf")
add("Evaluacion Diagnostica Mejoredu aciertos Lectura 4o primaria", "Primaria", "", "38.8", "2022/2023", "porcentaje de aciertos", "Mejoredu via Mexico Evalua [M]",
    "https://mexicoevalua.org/wp-content/uploads/2023/09/analisis-reporte-evaluacion-diagnostica-mejoredu-ieecsept28-23.pdf")

# --- Docentes
add("Docentes que nunca recibieron retroalimentacion (TALIS 2018)", "Secundaria baja", "", "5", "2018", "porcentaje (OCDE 10)", "OCDE TALIS 2018 nota pais Mexico p.6 [V]; Mexico no participo en TALIS 2024", TALIS18)
add("Docentes con retroalimentacion que reportan impacto positivo (TALIS 2018)", "Secundaria baja", "", "83", "2018", "porcentaje (OCDE 71)", "OCDE TALIS 2018 nota pais Mexico p.6 [V]", TALIS18)
add("Docentes que participaron en acciones de la Estrategia Nacional de Formacion Continua", "Basica", "", "45622", "2025", "docentes (preliminar al 16-XII-2025)", "SEP DGFCDD Estrategia Nacional de Formacion Continua 2026 pp.17-18 [V]",
    "https://formacioncontinua.sep.gob.mx/storage/recursos/PRIORITARIO/2026/uqXBlNjTsN-ENFC_2026.pdf")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("uso: build_indicadores_csv.py SALIDA.csv")
    with open(sys.argv[1], "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, quoting=csv.QUOTE_MINIMAL)
        w.writerow(["indicador", "nivel", "valor_chihuahua", "valor_nacional", "anio", "unidad", "fuente", "url"])
        w.writerows(rows)
    print(len(rows), "filas escritas")
