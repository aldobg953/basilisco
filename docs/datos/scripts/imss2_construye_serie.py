import csv
import sys

# Uso: python3 -I imss2_construye_serie.py <csv_previo> <csv_salida>
# Une el CSV previo (borradores_03/imss_chihuahua_sector.csv) con filas nuevas
# verificadas en los Prontuarios CIES descargados (imss2_*, imss_8 = ene 2020).

src, dst = sys.argv[1], sys.argv[2]

BASE = "https://www.chihuahua.com.mx/contenido/informes/PRONTUARIOS/ESPA%C3%91OL/"
URL = {
    "ene2020": BASE + "2020/Prontuario%20Estad%C3%ADstico%20Enero%202020.pdf",
    "ed2026-03": BASE + "2026/2026%20-%2003%20-%20Prontuario%20Estad%C3%ADstico%20Chihuahua.pdf",
    "ed2026-04": BASE + "2026/2026%20-%2004%20-%20Prontuario%20Estad%C3%ADstico%20Chihuahua.pdf",
    "ed2026-05": BASE + "2026/2026%20-%2005%20-%20Prontuario%20Estad%C3%ADstico%20Chihuahua.pdf",
    "ed2026-06": BASE + "2026/2026%20-%2006%20-%20Prontuario%20Estad%C3%ADstico%20Chihuahua.pdf",
    "ed2026-08": BASE + "2026/2026%20-%2008%20-%20Prontuario%20Estad%C3%ADstico%20Chihuahua.pdf",
    "ed2026-09": BASE + "2026/2026%20-%2009%20-%20Prontuario%20Estad%C3%ADstico%20Chihuahua.pdf",
    "ed2026-10": BASE + "2026/2026%20-%2010%20-%20Prontuario%20Estad%C3%ADstico%20Chihuahua.pdf",
    "ed2026-11": BASE + "2026/2026%20-%2011%20-%20Prontuario%20Estad%C3%ADstico%20Chihuahua.pdf",
}

def fuente(ed):
    return "CIES Prontuario Estadistico con datos IMSS (edicion %s)" % ed

ESTADO = "Chihuahua (estado)"
nuevas = []

# Serie mensual total estatal 2026 (penultimo y ultimo mes de cada edicion)
for periodo, val, ed in [
    ("2026-03", 963465, "ed2026-04"),
    ("2026-04", 963518, "ed2026-05"),
    ("2026-05", 963631, "ed2026-06"),
    ("2026-06", 961080, "ed2026-08"),
    ("2026-07", 962791, "ed2026-08"),
    ("2026-08", 965279, "ed2026-09"),
    ("2026-09", 968240, "ed2026-10"),
    ("2026-10", 972447, "ed2026-11"),
]:
    nuevas.append((periodo, ESTADO, "Total", val, fuente(ed), URL[ed]))

# Dic 2019 (Prontuario enero 2020, columna DIC'19), total y sectores
dic19 = [
    ("Total", 892899),
    ("Transformacion", 450769),
    ("Servicios", 177080),
    ("Comercio", 134301),
    ("Comunicaciones y transportes", 52177),
    ("Construccion", 43332),
    ("Agropecuario", 19149),
    ("Extractiva (mineria)", 11627),
    ("Electricidad y agua", 4464),
]
for sec, val in dic19:
    nuevas.append(("2019-12", ESTADO, sec, val, fuente("ene2020 (col. DIC'19)"), URL["ene2020"]))

# Ago 2021 sectores (columna Ago 21 de la edicion nov 2026)
ago21 = [
    ("Transformacion", 488392), ("Servicios", 173516), ("Comercio", 146109),
    ("Comunicaciones y transportes", 44759), ("Construccion", 43145),
    ("Agropecuario", 20854), ("Extractiva (mineria)", 11636), ("Electricidad y agua", 4816),
]
for sec, val in ago21:
    nuevas.append(("2021-08", ESTADO, sec, val, fuente("ed2026-11"), URL["ed2026-11"]))

# Sep y Oct 2026 por sector (edicion nov 2026)
sep26 = [
    ("Transformacion", 471406), ("Servicios", 193541), ("Comercio", 168844),
    ("Comunicaciones y transportes", 51047), ("Construccion", 47561),
    ("Agropecuario", 19083), ("Extractiva (mineria)", 11464), ("Electricidad y agua", 5294),
]
oct26 = [
    ("Transformacion", 472607), ("Servicios", 194013), ("Comercio", 170121),
    ("Comunicaciones y transportes", 51571), ("Construccion", 48038),
    ("Agropecuario", 19261), ("Extractiva (mineria)", 11545), ("Electricidad y agua", 5291),
]
for sec, val in sep26:
    nuevas.append(("2026-09", ESTADO, sec, val, fuente("ed2026-11"), URL["ed2026-11"]))
for sec, val in oct26:
    nuevas.append(("2026-10", ESTADO, sec, val, fuente("ed2026-11"), URL["ed2026-11"]))

# Dic 2025 por sector: no se repite (ya esta en el CSV previo)

# Municipios: dic 2019, dic 2025, ago 2021 y oct 2026 (clave INEGI/CIES)
MUN = "Municipio "
muni = [
    # periodo, ambito, valor, edicion
    ("2019-12", MUN + "Juarez (037)", 453056, "ene2020"),
    ("2019-12", MUN + "Chihuahua (019)", 270622, "ene2020"),
    ("2019-12", MUN + "Delicias (021)", 33114, "ene2020"),
    ("2019-12", MUN + "Hidalgo del Parral (032)", 21364, "ene2020"),
    ("2021-08", MUN + "Cuauhtemoc (017)", 39719, "ed2026-11"),
    ("2021-08", MUN + "Delicias (021)", 35079, "ed2026-11"),
    ("2021-08", MUN + "Chihuahua (019)", 267614, "ed2026-11"),
    ("2021-08", MUN + "Hidalgo del Parral (032)", 21186, "ed2026-11"),
    ("2025-12", MUN + "Chihuahua (019)", 292599, "ed2026-11"),
    ("2025-12", MUN + "Cuauhtemoc (017)", 43925, "ed2026-11"),
    ("2025-12", MUN + "Delicias (021)", 37823, "ed2026-11"),
    ("2025-12", MUN + "Hidalgo del Parral (032)", 20871, "ed2026-11"),
    ("2026-10", MUN + "Juarez (037)", 478724, "ed2026-11"),
    ("2026-10", MUN + "Chihuahua (019)", 304157, "ed2026-11"),
    ("2026-10", MUN + "Cuauhtemoc (017)", 46495, "ed2026-11"),
    ("2026-10", MUN + "Delicias (021)", 38095, "ed2026-11"),
    ("2026-10", MUN + "Hidalgo del Parral (032)", 21035, "ed2026-11"),
]
for periodo, amb, val, ed in muni:
    nuevas.append((periodo, amb, "Total", val, fuente(ed), URL[ed]))

# Regiones CIES oct 2026 (zonificacion vigente) y zona CIES dic 2019 (zonificacion anterior, no comparable)
reg26 = [("Region Juarez", 481737), ("Region Chihuahua", 313920), ("Region Delicias", 66143),
         ("Region Cuauhtemoc", 62505), ("Region Parral", 27067), ("Region Nuevo Casas Grandes", 21075)]
for amb, val in reg26:
    nuevas.append(("2026-10", "Region CIES (zonificacion 2026) " + amb, "Total", val, fuente("ed2026-11"), URL["ed2026-11"]))
zona19 = [("Zona I Juarez", 456501), ("Zona II Chihuahua", 276276), ("Zona III Delicias", 52076),
          ("Zona IV Parral", 33099)]
for amb, val in zona19:
    nuevas.append(("2019-12", "Zona CIES (zonificacion 2019, no comparable) " + amb, "Total", val, fuente("ene2020"), URL["ene2020"]))

with open(src, newline="", encoding="utf-8") as f:
    previas = list(csv.DictReader(f))

with open(dst, "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(["periodo", "ambito", "sector", "asegurados", "fuente", "url"])
    for r in previas:
        w.writerow([r["periodo"], r["entidad_o_municipio"], r["sector"], r["asegurados_o_empleo"], r["fuente"], r["url"]])
    for r in nuevas:
        w.writerow(list(r))

print("previas:", len(previas), "nuevas:", len(nuevas))
