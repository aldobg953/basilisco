#!/usr/bin/env python3
"""Indice de brecha de carreras: version Chihuahua y nacional corregido.

Uso (todas las rutas como argumentos, en este orden):
  python3 -I indice_brecha_chih.py IMCO MATRICULA_CAMPO ANUIES ENOE_CSV BRECHAS_ACTUAL \
      OUT_BRECHAS_NUEVO OUT_DETALLE OUT_RESULTADOS_MD

Solo biblioteca estandar. No modifica insumos. No descarga nada.
"""
import sys
import csv
import math
import re
import unicodedata
import statistics as st
from collections import defaultdict

if len(sys.argv) != 9:
    sys.exit("Uso: indice_brecha_chih.py IMCO MATRICULA ANUIES ENOE BRECHAS_ACTUAL OUT_BRECHAS OUT_DETALLE OUT_MD")
IMCO_F, MAT_F, ANU_F, ENOE_F, ACT_F, OUT_B, OUT_D, OUT_M = sys.argv[1:]

AMB = "Chihuahua (estado, ent 08)"
UMBRAL = 0.5
MIN_MAT = 100
MIN_N = 30
K_SHRINK = 50
PESO = 0.25
ANIO = "2026"
URL_IMCO = "https://comparacarreras.imco.org.mx/"
FUENTE_NAC_DEF = "IMCO Compara Carreras 2026 (ENOE 2T2025-1T2026; matricula ANUIES 2024-2025) " + URL_IMCO
FUENTE_CHIH = ("ANUIES Anuario 2025-2026 https://anuario.anuies.mx/ ; INEGI ENOE 3T 2026 "
               "https://www.inegi.org.mx/programas/enoe/15ymas/ ; IMCO Compara Carreras 2026 "
               "https://comparacarreras.imco.org.mx/ ; indice calculado por el proyecto")
ES_NAC_DEF = "no (insumos); indice calculado"
COLS = ["carrera_o_campo", "sector", "matricula", "primer_ingreso", "egresados", "ocupados",
        "ingreso_mensual_mxn", "informalidad_pct", "demanda_indicador", "indice_brecha",
        "clasificacion", "ambito_geografico", "fuente", "anio", "es_estimacion"]
SET3 = {"falta", "sobra", "equilibrio"}

# Mapeo explicito campo_especifico ANUIES -> campo de formacion ENOE (categoria tal cual en el CSV ENOE)
ESP_TO_ENOE = {
    "Administración y gestión": "administración y gestión",
    "Negocios y contabilidad": "negocios y contabilidad",
    "Agronomía, horticultura, silvicultura y pesca": "agronomía, horticultura, silvicultura y pesca",
    "Veterinaria": "codigo 82 (sin nombre de campo en catalogo)",
    "Artes": "artes",
    "Humanidades": "humanidades",
    "Ciencias médicas": "codigo 91 (sin nombre de campo en catalogo)",
    "Ciencias odontológicas": "codigo 93 (sin nombre de campo en catalogo)",
    "Disciplinas auxiliares para la salud": "disciplinas auxiliares para la salud",
    "Enfermería": "codigo 92 (sin nombre de campo en catalogo)",
    "Terapia, rehabilitación y tratamientos alternativos": "terapia, rehabilitación y tratamientos alternativos",
    "Ciencias biológicas y ambientales": "ciencias biológicas y ambientales",
    "Ciencias físicas, químicas y de la tierra": "ciencias físicas, químicas y de la tierra",
    "Matemáticas y estadística": "codigo 53 (sin nombre de campo en catalogo)",
    "Ciencias de la información": "codigo 32 (sin nombre de campo en catalogo)",
    "Ciencias sociales y estudios del comportamiento": "ciencias sociales y estudios del comportamiento",
    "Derecho y criminología": "codigo 33 (sin nombre de campo en catalogo)",
    "Ciencias de la educación y pedagogía": "ciencias de la educación y pedagogía",
    "Formación docente": "formación docente",
    "Arquitectura y construcción": "codigo 73 (sin nombre de campo en catalogo)",
    "Ingeniería mecánica, eléctrica, electrónica, química y profesiones afines":
        "ingeniería mecánica, eléctrica, electrónica, química y profesiones afines",
    "Manufacturas y procesos": "manufacturas y procesos",
    "Innovación en tecnologías de la información y la comunicación":
        "innovación en tecnologías de la información y la comunicación",
    "Implementación de las tecnologías de la información y la comunicación":
        "implementación de las tecnologías de la información y la comunicación",
    "Servicios personales y deportes": "servicios personales y deportes",
}

# Carreras IMCO sin fila ANUIES: asignacion manual del campo ENOE (solo para el ajuste de ingreso).
# Su matricula Chihuahua queda en 0 (no hay campo ANUIES).
MANUAL_ESP = {
    "Planeación evaluación e investigación educativa": "Ciencias de la educación y pedagogía",
    "Formación docente en educación superior": "Formación docente",
    "Formación docente en educación básica nivel secundaria": "Formación docente",
    "Planes multidisciplinarios o generales del campo de formación docente": "Formación docente",
}


def nz(s):
    s = unicodedata.normalize("NFKD", s or "")
    s = "".join(ch for ch in s if not unicodedata.combining(ch)).lower()
    s = re.sub(r"[,.\-]", "", s)
    return re.sub(r"\s+", " ", s).strip()


ESP_NZ = {nz(k): nz(v) for k, v in ESP_TO_ENOE.items()}
DOC_RE = re.compile(r"docente|educacion|educativa|pedagogia")


def num(x):
    x = (x or "").strip()
    return None if x == "" else float(x)


def read(path):
    with open(path, encoding="utf-8", newline="") as fh:
        rd = csv.DictReader(fh)
        return rd.fieldnames, list(rd)


def params(vals):
    m, s = st.mean(vals), st.pstdev(vals)
    assert s > 0, "desviacion estandar cero"
    return m, s


def zf(x, p):
    return None if x is None else (x - p[0]) / p[1]


def f(x, nd=3):
    return "s/d" if x is None else f"{x:.{nd}f}"


def cell(x, nd=4):
    if x is None:
        return ""
    if isinstance(x, float):
        return round(x, nd)
    return x


def sk(x):
    return (x is None, -(x or 0.0))


def clasif_nac(idx, tipo):
    if idx is None:
        return "sin_dato"
    if tipo == "docente":
        return "docente_aparte"
    if idx >= UMBRAL:
        return "falta"
    if idx <= -UMBRAL:
        return "sobra"
    return "equilibrio"


def clasif_chih(idx, tipo, mat):
    if idx is None:
        return "sin_dato"
    if tipo == "docente":
        return "docente_aparte"
    if mat == 0:
        return "sin_oferta_estatal"
    if mat < MIN_MAT:
        return "oferta_estatal_marginal"
    if idx >= UMBRAL:
        return "falta"
    if idx <= -UMBRAL:
        return "sobra"
    return "equilibrio"


# ----------------------------------------------------------------- carga
_, IMCO = read(IMCO_F)
_, MAT = read(MAT_F)
_, ANU = read(ANU_F)
_, ENOE = read(ENOE_F)
hdr_act, ACT = read(ACT_F)
if hdr_act != COLS:
    sys.exit("ERROR: columnas de brechas actuales distintas a las esperadas: " + str(hdr_act))
ACT_NAC = {r["carrera_o_campo"]: r for r in ACT if r["ambito_geografico"] == "nacional"}

# ANUIES: filas con municipio vacio = total estatal (licenciatura y tecnico superior)
DET_ESP = defaultdict(set)
ANU25 = defaultdict(int)
TOT25 = TS25 = 0
for a in ANU:
    if a["municipio"]:
        continue
    k = nz(a["campo_detallado"])
    DET_ESP[k].add(a["campo_especifico"])
    if a["ciclo"] == "2025-2026":
        m = int(a["matricula"] or 0)
        ANU25[k] += m
        TOT25 += m
        if nz(a["nivel"]).startswith("tecnico"):
            TS25 += m
for k, v in DET_ESP.items():
    assert len(v) == 1, "campo_detallado con varios campo_especifico: " + k

# Matricula Chihuahua por campo_detallado
MATD = {}
for m in MAT:
    k = nz(m["campo_detallado"])
    assert k not in MATD, "duplicado en matricula: " + m["campo_detallado"]
    MATD[k] = m
MAT_MISMATCH = [m["campo_detallado"] for k, m in MATD.items()
                if int(m["matricula_2025_26"] or 0) != ANU25.get(k, 0)]

# ENOE Chihuahua estado y totales nacionales
ENOE_CHIH, SECT_LIC, LIC = {}, {}, {}
for e in ENOE:
    if e["tabla"] == "lic_total":
        LIC[e["ambito"]] = e
    if e["ambito"] != AMB:
        continue
    if e["tabla"] == "campo_formacion":
        ENOE_CHIH[nz(e["categoria"])] = e
    elif e["tabla"] == "sector_licplus":
        SECT_LIC[nz(e["categoria"])] = e
SHARE_CALC = float(LIC[AMB]["ocupados_expandidos"]) / float(LIC["Nacional"]["ocupados_expandidos"])
SHARE_FILE = float(LIC[AMB]["share_en_nacional"])
assert abs(SHARE_CALC - SHARE_FILE) < 5e-5, "share lic+ no coincide con archivo"
SHARE = SHARE_CALC


def sect_cl(prefijo):
    hits = [float(v["cociente_localizacion"]) for k, v in SECT_LIC.items() if k.startswith(prefijo)]
    assert len(hits) == 1, "sector no encontrado: " + prefijo
    return hits[0]


CL_M = sect_cl("industria manufacturera")
CL_X = sect_cl("mineria")
CL_A = sect_cl("agropecuario")

# ----------------------------------------------------------------- registros por carrera
recs = []
for r in IMCO:
    c = r["carrera"]
    k = nz(c)
    d = {"carrera": c, "tipo": "docente" if DOC_RE.search(k) else "no_docente", "raw": r}
    d["pe"] = num(r["personas_estudiaron"])
    d["mn"] = num(r["matricula_2024_25"])
    d["sal"] = num(r["salario_promedio_mxn"])
    d["ocu"] = num(r["tasa_ocupacion_pct"])
    d["inf"] = num(r["informalidad_pct"])
    d["pm"] = num(r["pct_manufactura"])
    d["px"] = num(r["pct_extractiva"])
    d["pa"] = num(r["pct_agro"])
    d["ok_dem"] = d["sal"] is not None and d["sal"] > 0 and d["ocu"] is not None and d["inf"] is not None
    d["ok_nac"] = d["ok_dem"] and d["pe"] is not None and d["pe"] > 0 and d["mn"] is not None

    # matricula Chihuahua (estado) por campo_detallado
    mrow = MATD.get(k)
    if mrow:
        d["det"] = mrow["campo_detallado"]
        d["mat24"] = int(mrow["matricula_2024_25"] or 0)
        d["mat25"] = int(mrow["matricula_2025_26"] or 0)
        d["ni25"] = int(mrow["ni_2025_26"] or 0)
        d["eg25"] = int(mrow["egresados_2025_26"] or 0)
        d["jua"] = int(mrow["juarez_2025_26"] or 0)
        d["chm"] = int(mrow["chihuahua_2025_26"] or 0)  # municipio Chihuahua, NO estado
        d["del"] = int(mrow["delicias"] or 0)
        d["cua"] = int(mrow["cuauhtemoc"] or 0)
        d["par"] = int(mrow["parral"] or 0)
    else:
        d["det"] = ""
        for kk in ["mat24", "mat25", "ni25", "eg25", "jua", "chm", "del", "cua", "par"]:
            d[kk] = 0

    notas = []
    if k in DET_ESP:
        d["esp"] = next(iter(DET_ESP[k]))
        d["map_nota"] = "ANUIES (nombre normalizado)"
    elif c in MANUAL_ESP:
        d["esp"] = MANUAL_ESP[c]
        d["map_nota"] = "MANUAL: sin fila ANUIES; campo ENOE asignado por nombre; matricula Chih = 0"
        notas.append("sin campo ANUIES (manual para ENOE)")
    else:
        d["esp"] = ""
        d["map_nota"] = "SIN campo ANUIES; matricula Chih = 0; sin campo ENOE"
        notas.append("sin campo ANUIES")

    er = ENOE_CHIH.get(ESP_NZ.get(nz(d["esp"])))
    d["enoe_cat"] = er["categoria"] if er else ""
    d["enoe_n"] = int(er["n_muestra"]) if er else None
    d["enoe_razon"] = float(er["razon_mediana_vs_nac"]) if er and er["razon_mediana_vs_nac"] else None
    d["enoe_ing"] = float(er["ingreso_mediana"]) if er and er["ingreso_mediana"] else None
    d["enoe_inf"] = float(er["pct_informal"]) if er and er["pct_informal"] else None
    if er is None:
        d["shrink"] = None
        d["aj_ing"] = 0.0
        d["ajnota"] = "sin campo ENOE emparejable: ajuste 0"
    else:
        n = d["enoe_n"]
        d["shrink"] = n / (n + K_SHRINK)
        if n < MIN_N:
            d["aj_ing"] = 0.0
            d["ajnota"] = f"n={n}<30: ajuste 0"
        elif d["enoe_razon"] is None or d["enoe_razon"] <= 0:
            d["aj_ing"] = 0.0
            d["ajnota"] = "razon faltante: ajuste 0"
        else:
            d["aj_ing"] = d["shrink"] * math.log(d["enoe_razon"])
            d["ajnota"] = f"n={n}"

    faltan = [nm for nm, v in (("pct_manufactura", d["pm"]), ("pct_extractiva", d["px"]),
                               ("pct_agro", d["pa"])) if v is None]
    if faltan:
        notas.append("pct faltante tratado como 0 en ajuste_sector: " + ",".join(faltan))
    d["aj_sec"] = ((d["pm"] or 0) / 100 * (CL_M - 1) + (d["px"] or 0) / 100 * (CL_X - 1)
                   + (d["pa"] or 0) / 100 * (CL_A - 1))
    if not d["ok_dem"]:
        notas.append("sin salario/ocupacion/informalidad: sin_dato")
    if d["pe"] is None or d["pe"] <= 0:
        notas.append("sin personas_estudiaron")
    d["notas"] = "; ".join(notas)
    d["pres_chih"] = None
    if d["pe"] is not None and d["pe"] > 0:
        d["stock"] = d["pe"] * SHARE
        d["pres_chih"] = d["mat25"] / d["stock"]
    recs.append(d)

# ----------------------------------------------------------------- z nacional (base: no docentes validos)
base_nac = [d for d in recs if d["tipo"] == "no_docente" and d["ok_nac"]]
P_LS = params([math.log(d["sal"]) for d in base_nac])
P_OC = params([d["ocu"] for d in base_nac])
P_FO = params([100 - d["inf"] for d in base_nac])
P_PN = params([d["mn"] / d["pe"] for d in base_nac])
P_AI = params([d["aj_ing"] for d in base_nac])
P_AS = params([d["aj_sec"] for d in base_nac])
base_pch = [d for d in recs if d["tipo"] == "no_docente" and d["pres_chih"] is not None and d["mat25"] >= MIN_MAT]
P_PC = params([d["pres_chih"] for d in base_pch])

for d in recs:
    if d["ok_nac"]:
        d["z_ls"] = zf(math.log(d["sal"]), P_LS)
        d["z_oc"] = zf(d["ocu"], P_OC)
        d["z_fo"] = zf(100 - d["inf"], P_FO)
        d["dem_nac"] = (d["z_ls"] + d["z_oc"] + d["z_fo"]) / 3
        d["pres_nac"] = d["mn"] / d["pe"]
        d["z_pn"] = zf(d["pres_nac"], P_PN)
        d["idx_nac"] = d["dem_nac"] - d["z_pn"]
        d["z_ai"] = zf(d["aj_ing"], P_AI)
        d["z_as"] = zf(d["aj_sec"], P_AS)
        d["dem_chih"] = d["dem_nac"] + PESO * d["z_ai"] + PESO * d["z_as"]
    else:
        for kk in ["z_ls", "z_oc", "z_fo", "dem_nac", "pres_nac", "z_pn", "idx_nac", "z_ai", "z_as", "dem_chih"]:
            d[kk] = None
    d["cls_nac"] = clasif_nac(d["idx_nac"], d["tipo"])
    d["z_pc"] = zf(d["pres_chih"], P_PC)
    if d["dem_chih"] is not None and d["z_pc"] is not None:
        d["idx_chih"] = d["dem_chih"] - d["z_pc"]
        d["idx_sin"] = d["dem_nac"] - d["z_pc"]
    else:
        d["idx_chih"] = None
        d["idx_sin"] = None
    d["cls_chih"] = clasif_chih(d["idx_chih"], d["tipo"], d["mat25"])
    d["cls_sin"] = clasif_chih(d["idx_sin"], d["tipo"], d["mat25"])

# ----------------------------------------------------------------- validacion
VAL = []
for nombre, vals in [
    ("z ln salario (base)", [d["z_ls"] for d in base_nac]),
    ("z tasa ocupacion (base)", [d["z_oc"] for d in base_nac]),
    ("z no informal (base)", [d["z_fo"] for d in base_nac]),
    ("z presion nacional (base)", [d["z_pn"] for d in base_nac]),
    ("z ajuste ingreso (base)", [d["z_ai"] for d in base_nac]),
    ("z ajuste sector (base)", [d["z_as"] for d in base_nac]),
    ("z presion Chih (base mat>=100)", [d["z_pc"] for d in base_pch]),
]:
    VAL.append((nombre, len(vals), st.mean(vals), st.pstdev(vals)))
N_ROWS_EXPECTED = 130
nan_hits = 0

# ----------------------------------------------------------------- brechas_nuevo.csv
out_rows = []
for d in sorted([d for d in recs], key=lambda d: sk(d["idx_nac"])):
    src = ACT_NAC.get(d["carrera"])
    r = d["raw"]
    out_rows.append({
        "carrera_o_campo": d["carrera"],
        "sector": f"manufactura {r['pct_manufactura']}% de ocupados" if r["pct_manufactura"].strip() else "",
        "matricula": r["matricula_2024_25"],
        "primer_ingreso": "",
        "egresados": r["nuevos_egresados"],
        "ocupados": "",
        "ingreso_mensual_mxn": r["salario_promedio_mxn"],
        "informalidad_pct": r["informalidad_pct"],
        "demanda_indicador": "" if d["dem_nac"] is None else f"{d['dem_nac']:.3f}",
        "indice_brecha": "" if d["idx_nac"] is None else f"{d['idx_nac']:.3f}",
        "clasificacion": d["cls_nac"],
        "ambito_geografico": "nacional",
        "fuente": src["fuente"] if src else FUENTE_NAC_DEF,
        "anio": ANIO,
        "es_estimacion": src["es_estimacion"] if src else ES_NAC_DEF,
    })
chih_rows_sorted = sorted(recs, key=lambda d: sk(d["idx_chih"]))[::-1]
chih_rows_sorted = sorted(recs, key=lambda d: sk(d["idx_chih"]))
for d in chih_rows_sorted:
    pm_raw = d["raw"]["pct_manufactura"].strip() or "s/d"
    if d["enoe_n"] is None:
        es = "si: stock estatal y ajustes de demanda estimados; sin campo ENOE emparejable (ingreso/informalidad vacios)"
    else:
        es = f"si: stock estatal y ajustes de demanda estimados; ingreso/informalidad a nivel campo especifico ENOE (n={d['enoe_n']})"
    out_rows.append({
        "carrera_o_campo": d["carrera"],
        "sector": f"manufactura {pm_raw}% de ocupados (nac. IMCO); CL manuf. Chih lic+ = {CL_M:.2f}",
        "matricula": d["mat25"],
        "primer_ingreso": d["ni25"],
        "egresados": d["eg25"],
        "ocupados": "",
        "ingreso_mensual_mxn": "" if d["enoe_ing"] is None else f"{d['enoe_ing']:.0f}",
        "informalidad_pct": "" if d["enoe_inf"] is None else f"{d['enoe_inf']:.1f}",
        "demanda_indicador": "" if d["dem_chih"] is None else f"{d['dem_chih']:.3f}",
        "indice_brecha": "" if d["idx_chih"] is None else f"{d['idx_chih']:.3f}",
        "clasificacion": d["cls_chih"],
        "ambito_geografico": "Chihuahua",
        "fuente": FUENTE_CHIH,
        "anio": ANIO,
        "es_estimacion": es,
    })
with open(OUT_B, "w", encoding="utf-8", newline="") as fh:
    w = csv.DictWriter(fh, fieldnames=COLS, lineterminator="\n")
    w.writeheader()
    w.writerows(out_rows)
for row in out_rows:
    if any(str(v).lower() in ("nan", "inf", "-inf") for v in row.values()):
        nan_hits += 1

# ----------------------------------------------------------------- detalle
DET_COLS = ["tipo_carrera", "carrera_imco", "campo_detallado_anuies", "campo_especifico_anuies", "mapeo_nota",
            "personas_estudiaron", "matricula_nac_2024_25", "nuevos_egresados_nac", "tasa_ocupacion_pct",
            "informalidad_pct", "salario_promedio_mxn", "pct_manufactura", "pct_extractiva", "pct_agro",
            "z_ln_salario", "z_tasa_ocupacion", "z_no_informal", "demanda_nacional",
            "presion_nac", "z_presion_nac", "indice_nac", "clasificacion_nac",
            "matricula_chih_2024_25", "matricula_chih_2025_26", "ni_chih_2025_26", "egresados_chih_2025_26",
            "juarez_2025_26", "chihuahua_municipio_2025_26", "delicias_2025_26", "cuauhtemoc_2025_26", "parral_2025_26",
            "campo_enoe_emparejado", "enoe_n_muestra", "enoe_razon_mediana_vs_nac", "enoe_ingreso_mediana_chih",
            "enoe_pct_informal_chih", "enoe_ajuste_nota", "shrink_n_mas_50",
            "ajuste_ingreso", "z_ajuste_ingreso", "cl_manuf_lic", "cl_extr_lic", "cl_agro_lic",
            "ajuste_sector", "z_ajuste_sector", "demanda_chih",
            "share_lic", "stock_chih_est", "presion_chih", "z_presion_chih",
            "indice_chih", "clasificacion_chih", "indice_chih_sin_ajuste", "clasificacion_chih_sin_ajuste",
            "cambio_sin_ajuste_vs_chih", "cambio_nac_vs_chih", "notas"]
det_rows = []
for d in recs:
    ca = cb = ""
    if d["tipo"] == "no_docente" and d["mat25"] >= MIN_MAT:
        if d["cls_sin"] in SET3 and d["cls_chih"] in SET3 and d["cls_sin"] != d["cls_chih"]:
            ca = f"{d['cls_sin']} -> {d['cls_chih']}"
        if d["cls_nac"] in SET3 and d["cls_chih"] in SET3 and d["cls_nac"] != d["cls_chih"]:
            cb = f"{d['cls_nac']} -> {d['cls_chih']}"
    d["ch_sin"], d["ch_nac"] = ca, cb
    det_rows.append({
        "tipo_carrera": d["tipo"], "carrera_imco": d["carrera"], "campo_detallado_anuies": d["det"],
        "campo_especifico_anuies": d["esp"], "mapeo_nota": d["map_nota"],
        "personas_estudiaron": cell(d["pe"], 0), "matricula_nac_2024_25": cell(d["mn"], 0),
        "nuevos_egresados_nac": cell(num(d["raw"]["nuevos_egresados"]), 0),
        "tasa_ocupacion_pct": cell(d["ocu"], 2), "informalidad_pct": cell(d["inf"], 2),
        "salario_promedio_mxn": cell(d["sal"], 0), "pct_manufactura": cell(d["pm"], 2),
        "pct_extractiva": cell(d["px"], 2), "pct_agro": cell(d["pa"], 2),
        "z_ln_salario": cell(d.get("z_ls")), "z_tasa_ocupacion": cell(d.get("z_oc")),
        "z_no_informal": cell(d.get("z_fo")), "demanda_nacional": cell(d.get("dem_nac")),
        "presion_nac": cell(d.get("pres_nac"), 6), "z_presion_nac": cell(d.get("z_pn")),
        "indice_nac": cell(d.get("idx_nac")), "clasificacion_nac": d["cls_nac"],
        "matricula_chih_2024_25": d["mat24"], "matricula_chih_2025_26": d["mat25"],
        "ni_chih_2025_26": d["ni25"], "egresados_chih_2025_26": d["eg25"],
        "juarez_2025_26": d["jua"], "chihuahua_municipio_2025_26": d["chm"], "delicias_2025_26": d["del"],
        "cuauhtemoc_2025_26": d["cua"], "parral_2025_26": d["par"],
        "campo_enoe_emparejado": d["enoe_cat"], "enoe_n_muestra": cell(d["enoe_n"], 0),
        "enoe_razon_mediana_vs_nac": cell(d["enoe_razon"], 3), "enoe_ingreso_mediana_chih": cell(d["enoe_ing"], 0),
        "enoe_pct_informal_chih": cell(d["enoe_inf"], 1), "enoe_ajuste_nota": d["ajnota"],
        "shrink_n_mas_50": cell(d["shrink"]),
        "ajuste_ingreso": cell(d["aj_ing"]), "z_ajuste_ingreso": cell(d.get("z_ai")),
        "cl_manuf_lic": CL_M, "cl_extr_lic": CL_X, "cl_agro_lic": CL_A,
        "ajuste_sector": cell(d["aj_sec"]), "z_ajuste_sector": cell(d.get("z_as")),
        "demanda_chih": cell(d.get("dem_chih")),
        "share_lic": round(SHARE, 6), "stock_chih_est": cell(d.get("stock"), 2),
        "presion_chih": cell(d["pres_chih"], 6), "z_presion_chih": cell(d["z_pc"]),
        "indice_chih": cell(d["idx_chih"]), "clasificacion_chih": d["cls_chih"],
        "indice_chih_sin_ajuste": cell(d["idx_sin"]), "clasificacion_chih_sin_ajuste": d["cls_sin"],
        "cambio_sin_ajuste_vs_chih": ca, "cambio_nac_vs_chih": cb, "notas": d["notas"],
    })
with open(OUT_D, "w", encoding="utf-8", newline="") as fh:
    w = csv.DictWriter(fh, fieldnames=DET_COLS, lineterminator="\n")
    w.writeheader()
    w.writerows(det_rows)
for row in det_rows:
    if any(str(v).lower() in ("nan", "inf", "-inf") for v in row.values()):
        nan_hits += 1

# ----------------------------------------------------------------- resultados (md)
def md_table(headers, rows):
    out = ["| " + " | ".join(headers) + " |", "|" + "|".join(["---"] * len(headers)) + "|"]
    for r in rows:
        out.append("| " + " | ".join(str(x) for x in r) + " |")
    return out


def ratio(d):
    return f(d["eg25"] / d["mat25"], 3) if d["mat25"] else "s/d"


def ing(d):
    return "s/d" if d["enoe_ing"] is None else f"{d['enoe_ing']:.0f}"


def infl(d):
    return "s/d" if d["enoe_inf"] is None else f"{d['enoe_inf']:.1f}"


def nenoe(d):
    return "s/d" if d["enoe_n"] is None else str(d["enoe_n"])


nd = [d for d in recs if d["tipo"] == "no_docente"]
rank = sorted([d for d in nd if d["mat25"] >= MIN_MAT and d["idx_chih"] is not None],
              key=lambda d: d["idx_chih"], reverse=True)
top_f = rank[:10]
top_s = list(reversed(rank))[:10]
docs = sorted([d for d in recs if d["tipo"] == "docente"], key=lambda d: sk(d["idx_chih"]))
marg = [d for d in nd if 0 < d["mat25"] < MIN_MAT]
sin_of = [d for d in nd if d["mat25"] == 0]
sin_dato_nd = [d["carrera"] for d in nd if d["idx_chih"] is None]
no_sal = [d["carrera"] for d in recs if d["sal"] is None]
pct_falt = [d["carrera"] for d in recs if d["notas"] and "pct faltante" in d["notas"]]
sin_anuies = [d["carrera"] for d in recs if d["map_nota"].startswith(("MANUAL", "SIN"))]
cont_nd_base = [d for d in nd if d["mat25"] >= MIN_MAT and d["cls_chih"] in SET3]
cam_sin = [d for d in cont_nd_base if d["cls_sin"] in SET3 and d["cls_sin"] != d["cls_chih"]]
cam_nac = [d for d in cont_nd_base if d["cls_nac"] in SET3 and d["cls_nac"] != d["cls_chih"]]
n_nd_n30 = sorted({d["enoe_cat"] for d in recs if d["enoe_n"] is not None and d["enoe_n"] < MIN_N})

L = []
L.append("# Indice de brecha de carreras: Chihuahua (recalculado)")
L.append("")
L.append("Fecha: 2026-11-28. Generado por `scripts/indice_brecha_chih.py` (solo biblioteca estandar). "
         "Salidas: `indice_chih_detalle.csv`, `brechas_nuevo.csv` (en esta carpeta). "
         "Todas las cifras de indices son de este calculo; no son cifras oficiales.")
L.append("")
L.append("## 1. Metodologia resumida")
L.append("")
L.append("- **Demanda nacional** = promedio de z(ln salario), z(tasa de ocupacion), z(100 - informalidad) con datos IMCO 2026. "
         "Parametros z (media y desviacion poblacional) solo con carreras no docentes con datos validos.")
L.append("- **Nacional corregido**: `indice_nac = demanda_nacional - z(matricula_2024_25 / personas_estudiaron)`.")
L.append("- **Chihuahua, demanda**: `demanda_chih = demanda_nacional + 0.25 z(ajuste_ingreso) + 0.25 z(ajuste_sector)`. "
         "`ajuste_ingreso = n/(n+50) * ln(razon mediana ENOE 3T 2026 Chihuahua estado vs nacional)` del campo especifico "
         "(0 si n<30 o sin campo). `ajuste_sector` usa el peso manufactura/extractiva/agro del IMCO por el CL de Chihuahua "
         "estado en ocupados con licenciatura o mas.")
L.append(f"- **Chihuahua, presion**: `presion_chih = matricula estatal 2025-26 / (personas_estudiaron x {SHARE:.5f})`. "
         "ESTIMACION: supone que Chihuahua tiene de cada carrera la misma fraccion de profesionistas que su fraccion de ocupados con licenciatura o mas "
         f"({SHARE:.5f} = 420,694 / 13,226,092; coincide con share_en_nacional = {SHARE_FILE} del CSV ENOE).")
L.append("- **Indice Chihuahua**: `indice_chih = demanda_chih - z(presion_chih)`. Parametros z con carreras no docentes con matricula estatal >= 100.")
L.append("- **Umbrales**: falta si indice >= 0.5; sobra si <= -0.5; equilibrio en otro caso. Carreras con matricula Chih 1-99 = `oferta_estatal_marginal`; "
         "matricula 0 = `sin_oferta_estatal`; docentes = `docente_aparte` (indice reportado, fuera de listas); sin insumos = `sin_dato`.")
L.append("- **Sensibilidad**: `indice_chih_sin_ajuste = demanda_nacional - z(presion_chih)`.")
L.append(f"- Docentes: {sum(1 for d in recs if d['tipo']=='docente')} carreras "
         "(nombre normalizado con 'docente', 'educacion', 'educativa' o 'pedagogia').")
L.append(f"- Parametros z: {len(base_nac)} no docentes validos (nacional); {len(base_pch)} no docentes con matricula estatal >= 100 (presion Chih).")
L.append("")


def ranking_table(lst):
    rows = []
    for i, d in enumerate(lst, 1):
        rows.append([i, d["carrera"], f(d["idx_chih"]), f(d["idx_nac"]), d["mat25"], ratio(d), ing(d), infl(d), nenoe(d)])
    return md_table(["#", "Carrera", "indice_chih", "indice_nac", "Matricula Chih 2025-26 (estatal)",
                     "Egresados/matricula", "Ingreso mediana ENOE (campo, Chih)", "Informalidad ENOE (%)", "n ENOE"], rows)


L.append("## 2. TOP 10 que FALTAN en Chihuahua (no docentes, matricula estatal >= 100)")
L.append("")
L += ranking_table(top_f)
L.append("")
L.append("## 3. TOP 10 que SOBRAN en Chihuahua (no docentes, matricula estatal >= 100)")
L.append("")
L += ranking_table(top_s)
L.append("")
L.append("## 4. Docentes (aparte; reportados pero fuera de listas falta/sobra)")
L.append("")
L += md_table(["Carrera", "indice_chih", "indice_nac", "Matricula Chih 2025-26", "Clasificacion Chih"],
              [[d["carrera"], f(d["idx_chih"]), f(d["idx_nac"]), d["mat25"], d["cls_chih"]] for d in docs])
L.append("")
L.append("## 5. Oferta estatal marginal (matricula 1-99) y sin oferta (matricula 0), no docentes")
L.append("")
L.append("Oferta marginal: " + ("; ".join(f"{d['carrera']} (mat {d['mat25']}, indice_chih {f(d['idx_chih'])})" for d in marg) or "ninguna"))
L.append("")
L.append("Sin oferta estatal: " + ("; ".join(f"{d['carrera']} (indice_chih {f(d['idx_chih'])})" for d in sin_of) or "ninguna"))
L.append("")
L.append("## 6. Cambios de clasificacion (no docentes con matricula >= 100; solo entre falta/sobra/equilibrio)")
L.append("")
L.append(f"Base comparable: {len(cont_nd_base)} carreras.")
L.append("")
L.append("### 6a. Sin ajuste de demanda estatal vs. con ajuste (indice_chih_sin_ajuste -> indice_chih)")
L.append("")
if cam_sin:
    L += md_table(["Carrera", "Sin ajuste", "Con ajuste", "indice_sin", "indice_chih"],
                  [[d["carrera"], d["cls_sin"], d["cls_chih"], f(d["idx_sin"]), f(d["idx_chih"])] for d in cam_sin])
else:
    L.append("Ninguna carrera cambia de clasificacion.")
L.append("")
L.append("### 6b. Nacional corregido vs. Chihuahua (indice_nac -> indice_chih)")
L.append("")
if cam_nac:
    L += md_table(["Carrera", "Nacional", "Chihuahua", "indice_nac", "indice_chih"],
                  [[d["carrera"], d["cls_nac"], d["cls_chih"], f(d["idx_nac"]), f(d["idx_chih"])] for d in cam_nac])
else:
    L.append("Ninguna carrera cambia de clasificacion.")
L.append("")

# Seccion 4 (sector vehiculos/aeronautica, industrial/electronica, software/computo)
S4 = ["Vehículos barcos y aeronaves motorizadas", "Ingeniería industrial",
      "Electrónica automatización y aplicaciones de la mecánica-eléctrica",
      "Mecánica y profesiones afines al trabajo metálico", "Desarrollo de software", "Informática",
      "Ciencias computacionales"]
S4D = {d["carrera"]: d for d in recs}
L.append("## 7. Sector vehiculos/aeronautica, industrial/electronica y software/computo (componentes completos)")
L.append("")
for c in S4:
    if c not in S4D:
        L.append(f"AVISO: carrera no encontrada en IMCO: {c}")
s4_rows_def = [
    ("Campo ANUIES (campo_especifico)", lambda d: d["esp"] or "s/d"),
    ("Campo ENOE emparejado", lambda d: d["enoe_cat"] or "sin campo"),
    ("n ENOE Chih", lambda d: nenoe(d)),
    ("personas_estudiaron (IMCO)", lambda d: f"{d['pe']:,.0f}"),
    ("demanda_nacional", lambda d: f(d["dem_nac"])),
    ("ajuste_ingreso", lambda d: f(d["aj_ing"], 4)),
    ("z(ajuste_ingreso)", lambda d: f(d["z_ai"])),
    ("ajuste_sector", lambda d: f(d["aj_sec"], 4)),
    ("z(ajuste_sector)", lambda d: f(d["z_as"])),
    ("demanda_chih", lambda d: f(d["dem_chih"])),
    ("matricula nac 2024-25", lambda d: f"{d['mn']:,.0f}"),
    ("presion_nac", lambda d: f(d["pres_nac"], 4)),
    ("z(presion_nac)", lambda d: f(d["z_pn"])),
    ("indice_nac", lambda d: f(d["idx_nac"])),
    ("clasificacion nacional", lambda d: d["cls_nac"]),
    ("matricula Chih 2025-26 (estatal)", lambda d: f"{d['mat25']:,}"),
    ("stock_chih_est", lambda d: f(d["stock"], 1)),
    ("presion_chih", lambda d: f(d["pres_chih"], 4)),
    ("z(presion_chih)", lambda d: f(d["z_pc"])),
    ("indice_chih", lambda d: f(d["idx_chih"])),
    ("clasificacion Chihuahua", lambda d: d["cls_chih"]),
    ("indice_chih_sin_ajuste", lambda d: f(d["idx_sin"])),
    ("clasificacion sin ajuste", lambda d: d["cls_sin"]),
]
s4_cols = [c for c in S4 if c in S4D]
s4_ds = [S4D[c] for c in s4_cols]
L += md_table(["Componente"] + [c for c in s4_cols],
              [[lab] + [fn(d) for d in s4_ds] for lab, fn in s4_rows_def])
L.append("")
L.append("Lectura: ajuste_ingreso de Ingenieria mecanica/electrica/electronica (n=354) es el mayor soporte de demanda estatal; "
         "Desarrollo de software e Informatica dependen del campo TIC (innovacion n=81; implementacion n=20, con ajuste 0).")
L.append("")
L.append("## 8. Validacion")
L.append("")
L += md_table(["Control", "n base", "media", "desv. est."],
              [[n_, k_, f(m_, 6), f(s_, 6)] for (n_, k_, m_, s_) in VAL])
L.append("")
L.append(f"- Filas en brechas_nuevo.csv: {len(out_rows)} (esperadas {N_ROWS_EXPECTED}). "
         f"Filas en detalle: {len(det_rows)} (esperadas 65).")
L.append(f"- Carreras con NaN/inf en salidas: {nan_hits}. Columnas de brechas actuales verificadas: si.")
L.append("")
L.append("## 9. Advertencias")
L.append("")
L.append("1. **Matricula estatal, no municipal.** Presion usa `matricula_2025_26` (total estatal). La columna `chihuahua_2025_26` "
         "del CSV de matricula es solo el municipio de Chihuahua y no se usa para la presion (se conserva en el detalle).")
L.append(f"2. **Matricula incluye tecnico superior.** Las filas ANUIES con municipio vacio suman licenciatura y tecnico superior; "
         f"el CSV de matricula coincide con esa suma. Tecnico superior = {TS25/TOT25*100:.1f}% de la matricula estatal 2025-26. "
         "Esto infla la presion en carreras con oferta tecnica."
         + (f" Diferencias detectadas entre matricula CSV y suma ANUIES: {len(MAT_MISMATCH)}." if MAT_MISMATCH else " Sin diferencias entre CSV de matricula y suma ANUIES."))
L.append("3. **Stock estimado.** `stock_chih_est = personas_estudiaron x share_lic` es un supuesto de proporcionalidad, no un dato de egresados en Chihuahua.")
L.append("4. **Matricula 0 puede ser cobertura, no ausencia de oferta.** Sin campo ANUIES: " +
         ("; ".join(sin_anuies) if sin_anuies else "ninguna") + ". Se asignan campos ENOE por nombre (manual) solo para el ajuste de ingreso.")
L.append("5. **Muestra ENOE pequena.** Campos con n<30 usan ajuste 0: " + ("; ".join(n_nd_n30) if n_nd_n30 else "ninguno") +
         ". CL lic+ de Mineria (n=3) y Agropecuario (n=12) son poco fiables y se usan tal cual, como se pidio. "
         "CL de manufactura lic+ (n=395) es la base del ajuste sectorial.")
L.append("6. **Porcentajes faltantes en IMCO.** Se tratan como 0 en el ajuste sectorial: " +
         ("; ".join(pct_falt) if pct_falt else "ninguno") + ".")
L.append("7. **Salario faltante en IMCO.** Sin demanda (sin_dato): " + ("; ".join(no_sal) if no_sal else "ninguno") + ".")
L.append("8. **Ingreso ENOE** es ingreso reportado (no salario contractual), sin control por edad, sexo, horas o experiencia; "
         "46% de los registros de licenciatura tiene ingreso 0 y se excluyen. Un solo trimestre (3T 2026).")
L.append("9. **Estimacion.** Ajustes de demanda y stock estatal son estimaciones del proyecto; la sensibilidad sin ajuste (seccion 6a) muestra cuanto dependen de ellos.")
L.append(f"10. **Nombres.** Union IMCO-ANUIES por nombre normalizado (minusculas, sin acentos, sin comas/puntos/guiones). "
         f"Carreras con fila ANUIES: {sum(1 for d in recs if d['map_nota'].startswith('ANUIES'))} de {len(recs)}. "
         "Las demas se listan en la advertencia 4 (asignacion manual de campo ENOE, sin fila ANUIES).")
L.append("")

with open(OUT_M, "w", encoding="utf-8", newline="\n") as fh:
    fh.write("\n".join(L) + "\n")

# ----------------------------------------------------------------- consola
print(f"Filas brechas_nuevo.csv: {len(out_rows)} | detalle: {len(det_rows)} | NaN/inf: {nan_hits}")
print(f"share_lic calc={SHARE_CALC:.6f} archivo={SHARE_FILE} | CL manuf={CL_M} extr={CL_X} agro={CL_A}")
print(f"Matricula CSV vs suma ANUIES (estado 2025-26) diferencias: {len(MAT_MISMATCH)} | TS share={TS25/TOT25*100:.1f}%")
print(f"Base nacional n={len(base_nac)}; base presion Chih n={len(base_pch)}; docentes={len(docs)}")
for nombre, n_, m_, s_ in VAL:
    print(f"  control {nombre}: n={n_} media={m_:.6f} desv={s_:.6f}")
print("TOP 5 FALTAN (Chihuahua):")
for d in top_f[:5]:
    print(f"  {d['carrera']}: chih={f(d['idx_chih'])} nac={f(d['idx_nac'])} mat={d['mat25']} [{d['cls_chih']}]")
print("TOP 5 SOBRAN (Chihuahua):")
for d in top_s[:5]:
    print(f"  {d['carrera']}: chih={f(d['idx_chih'])} nac={f(d['idx_nac'])} mat={d['mat25']} [{d['cls_chih']}]")
print("Seccion 4:")
for c in s4_cols:
    d = S4D[c]
    print(f"  {c}: dem_nac={f(d['dem_nac'])} aj_ing={f(d['aj_ing'],4)} aj_sec={f(d['aj_sec'],4)} "
          f"dem_chih={f(d['dem_chih'])} pres_nac={f(d['pres_nac'],3)} z_pn={f(d['z_pn'])} "
          f"pres_chih={f(d['pres_chih'],4)} z_pc={f(d['z_pc'])} idx_nac={f(d['idx_nac'])} [{d['cls_nac']}] "
          f"idx_chih={f(d['idx_chih'])} [{d['cls_chih']}] sin={f(d['idx_sin'])} [{d['cls_sin']}]")
print(f"Cambios sin_ajuste->chih: {len(cam_sin)} | nac->chih: {len(cam_nac)}")
for d in cam_sin:
    print(f"  sin->chih {d['carrera']}: {d['cls_sin']} -> {d['cls_chih']}")
for d in cam_nac:
    print(f"  nac->chih {d['carrera']}: {d['cls_nac']} -> {d['cls_chih']}")
print("Salidas:", OUT_B, OUT_D, OUT_M)
