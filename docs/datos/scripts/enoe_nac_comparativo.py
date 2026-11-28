#!/usr/bin/env python3
"""Comparativo ENOE 3T 2026: Nacional vs Chihuahua (ent 08), Chihuahua capital (cd_a 09) y Ciudad Juarez (cd_a 20).

Uso: python3 -I enoe_nac_comparativo.py <sdem.csv> <cs_p14_c.csv> <salida.csv>

Filtros: clase2 == 1 (ocupados), eda >= 15, fac_tri > 0. Ingreso = ingocup en (0, 999998), ponderado por fac_tri.
Informalidad = emp_ppal (1 informal, 2 formal), misma base que la TIL1 del INEGI.
Licenciatura o mas = cs_p14_c con carrera valida y anios_esc >= 16 (mismo criterio que enoe_chih_carrera.py).
Campo de formacion (CMPE): codigo de 6 caracteres. Si empieza con 0 es un codigo de 5 digitos con relleno
  (campo = posiciones 2-3); si no, campo = posiciones 1-2 (p. ej. 101000 -> 10, servicios personales).
Sector: variable scian (catalogo scian.csv, 21 grupos a dos digitos). Denominador = ocupados con sector
  clasificado (scian 1 a 20; excluye 0 y 21 no especificado).
"""
import csv
import sys
from collections import defaultdict

sdem_path, cmpe_path, out_path = sys.argv[1], sys.argv[2], sys.argv[3]


def campo_de(raw):
    s = raw.strip()
    if len(s) == 6:
        return s[1:3] if s[0] == "0" else s[:2]
    return s.zfill(5)[:2]


def to_int(x):
    try:
        return int(str(x).strip())
    except (TypeError, ValueError):
        return None


def carrera_valida(s):
    return s not in ("", "0", "00", "000", "0000", "00000", "000000")


# Nombres de campo amplio: entradas xx000 del catalogo CMPE ("Planes multidisciplinarios o generales del campo de ...")
campo_names, sub_ref = {}, {}
with open(cmpe_path, encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        code = row["CVE"].strip()
        desc = row["DESCRIP"].strip()
        c = campo_de(code)
        if code.endswith("000") and desc.startswith("Planes multidisciplinarios o generales del campo de "):
            campo_names[c] = desc.split("campo de ", 1)[1]
        else:
            sub_ref.setdefault(c, desc)

SCOPES = {
    "Nacional": lambda r: True,
    "Chihuahua (estado, ent 08)": lambda r: r["cve_ent"].strip() == "08",
    "Chihuahua capital (cd_a 09)": lambda r: r["cve_ent"].strip() == "08" and r["cd_a"].strip() == "09",
    "Ciudad Juarez (cd_a 20)": lambda r: r["cve_ent"].strip() == "08" and r["cd_a"].strip() == "20",
}

# Grupos sectoriales (codigos de la variable scian)
SEC = [
    ("Agropecuario (SCIAN 11)", [1]),
    ("Mineria (SCIAN 21)", [2]),
    ("Construccion (SCIAN 23)", [4]),
    ("Industria manufacturera (SCIAN 31-33)", [5]),
    ("Comercio (SCIAN 43, 46)", [6, 7]),
    ("Servicios profesionales, corporativos y de apoyo a negocios (SCIAN 54, 55, 56)", [12, 13, 14]),
    ("Educacion (SCIAN 61)", [15]),
    ("Salud (SCIAN 62)", [16]),
]

campo_acc = defaultdict(list)   # (scope, campo) -> [(w, ing, inf)] solo licenciatura o mas
lic_acc = defaultdict(list)     # scope -> [(w, ing, inf)] licenciatura o mas (total)
occ_acc = defaultdict(list)     # scope -> [(w, ing, inf)] todos los ocupados 15+
sec_all = defaultdict(float)    # (scope, scian) -> ocupados expandidos (todos)
sec_lic = defaultdict(float)    # (scope, scian) -> ocupados expandidos (lic o mas)
secn_all = defaultdict(int)
secn_lic = defaultdict(int)
raw_lic = defaultdict(int)      # diagnostico: codigo crudo de carrera en lic o mas


with open(sdem_path, encoding="latin-1", newline="") as f:
    for r in csv.DictReader(f):
        if r["clase2"].strip() != "1":
            continue
        eda = to_int(r["eda"])
        if eda is None or eda < 15:
            continue
        w = to_int(r["fac_tri"])
        if not w:
            continue
        ing = to_int(r["ingocup"])
        ing_ok = ing if (ing is not None and 0 < ing < 999998) else None
        emp = r["emp_ppal"].strip()
        inf = True if emp == "1" else (False if emp == "2" else None)
        anios = to_int(r["anios_esc"]) or 0
        carrera = r["cs_p14_c"].strip()
        sc = to_int(r["scian"])
        lic = carrera_valida(carrera) and anios >= 16
        item = (w, ing_ok, inf)
        if lic:
            raw_lic[carrera] += 1
        for scope, test in SCOPES.items():
            if not test(r):
                continue
            occ_acc[scope].append(item)
            if sc is not None:
                sec_all[(scope, sc)] += w
                secn_all[(scope, sc)] += 1
            if lic:
                lic_acc[scope].append(item)
                campo_acc[(scope, campo_de(carrera))].append(item)
                if sc is not None:
                    sec_lic[(scope, sc)] += w
                    secn_lic[(scope, sc)] += 1


def wmedian(pairs):
    pairs = sorted(pairs)
    total = sum(w for _, w in pairs)
    acum = 0.0
    for v, w in pairs:
        acum += w
        if acum >= total / 2:
            return v
    return None


def resumen(items):
    n = len(items)
    pop = sum(w for w, _, _ in items)
    inf_pairs = [(w, i) for w, _, i in items if i is not None]
    inf_tot = sum(w for w, _ in inf_pairs)
    inf_w = sum(w for w, i in inf_pairs if i)
    ing_pairs = [(v, w) for w, v, _ in items if v is not None]
    ing_w = sum(w for _, w in ing_pairs)
    prom = (sum(v * w for v, w in ing_pairs) / ing_w) if ing_w else None
    med = wmedian(ing_pairs) if ing_pairs else None
    return {
        "n": n,
        "pop": pop,
        "pct_inf": (100.0 * inf_w / inf_tot) if inf_tot else None,
        "prom": prom,
        "med": med,
        "n_ing": len(ing_pairs),
    }


EMPTY = {"n": 0, "pop": 0.0, "pct_inf": None, "prom": None, "med": None, "n_ing": 0}
NAC = "Nacional"
FIELDS = ["tabla", "ambito", "categoria", "n_muestra", "ocupados_expandidos", "pct_informal",
          "pct_del_grupo", "ingreso_prom", "ingreso_mediana", "n_con_ingreso",
          "razon_prom_vs_nac", "razon_mediana_vs_nac", "cociente_localizacion", "share_en_nacional",
          "fiabilidad", "nota"]


def fmt(x, nd=0):
    if x is None:
        return ""
    return round(x, nd)


def ratio(a, b):
    if a is None or b is None or b == 0:
        return None
    return a / b


def fiab(n, n_ref=None):
    if n < 30 or (n_ref is not None and n_ref < 30):
        return "n<30 poco fiable"
    return ""


rows = []

# 1) Campo de formacion (licenciatura o mas)
campos = sorted({c for (_, c) in campo_acc})
for c in campos:
    nat_st = resumen(campo_acc[(NAC, c)]) if campo_acc.get((NAC, c)) else EMPTY
    name = campo_names.get(c, "codigo " + c + " (sin nombre de campo en catalogo)")
    nota = "" if c in campo_names else ("subcampo de referencia del catalogo: " + sub_ref.get(c, "n/d"))
    for scope in SCOPES:
        items = campo_acc.get((scope, c), [])
        st = resumen(items) if items else EMPTY
        is_nac = scope == NAC
        rows.append({
            "tabla": "campo_formacion",
            "ambito": scope,
            "categoria": name,
            "n_muestra": st["n"],
            "ocupados_expandidos": fmt(st["pop"]),
            "pct_informal": fmt(st["pct_inf"], 1),
            "pct_del_grupo": "",
            "ingreso_prom": fmt(st["prom"]),
            "ingreso_mediana": fmt(st["med"]),
            "n_con_ingreso": st["n_ing"],
            "razon_prom_vs_nac": "" if is_nac else fmt(ratio(st["prom"], nat_st["prom"]), 3),
            "razon_mediana_vs_nac": "" if is_nac else fmt(ratio(st["med"], nat_st["med"]), 3),
            "cociente_localizacion": "",
            "share_en_nacional": "" if is_nac else fmt(ratio(st["pop"], nat_st["pop"]), 4),
            "fiabilidad": fiab(st["n"], None if is_nac else nat_st["n"]),
            "nota": nota,
        })

# 2) Totales: ocupados (todos) y licenciatura o mas
for tabla, acc, cat in [("ocupados_total", occ_acc, "Ocupados 15+ (todos)"),
                        ("lic_total", lic_acc, "Licenciatura o mas (total)")]:
    nat_st = resumen(acc[NAC])
    for scope in SCOPES:
        st = resumen(acc[scope])
        is_nac = scope == NAC
        rows.append({
            "tabla": tabla,
            "ambito": scope,
            "categoria": cat,
            "n_muestra": st["n"],
            "ocupados_expandidos": fmt(st["pop"]),
            "pct_informal": fmt(st["pct_inf"], 1),
            "pct_del_grupo": "",
            "ingreso_prom": fmt(st["prom"]),
            "ingreso_mediana": fmt(st["med"]),
            "n_con_ingreso": st["n_ing"],
            "razon_prom_vs_nac": "" if is_nac else fmt(ratio(st["prom"], nat_st["prom"]), 3),
            "razon_mediana_vs_nac": "" if is_nac else fmt(ratio(st["med"], nat_st["med"]), 3),
            "cociente_localizacion": "",
            "share_en_nacional": "" if is_nac else fmt(ratio(st["pop"], nat_st["pop"]), 4),
            "fiabilidad": fiab(st["n"], None if is_nac else nat_st["n"]),
            "nota": "share_en_nacional = ocupados del ambito / ocupados nacionales del mismo grupo",
        })

# 3) Especializacion sectorial: todos los ocupados y licenciatura o mas
for tabla, sec_w, sec_n in [("sector_todos", sec_all, secn_all), ("sector_licplus", sec_lic, secn_lic)]:
    def denom(scope):
        return sum(sec_w.get((scope, s), 0.0) for s in range(1, 21))

    def share_map(scope):
        d = denom(scope)
        out = {}
        for label, codes in SEC:
            w_g = sum(sec_w.get((scope, s), 0.0) for s in codes)
            n_g = sum(sec_n.get((scope, s), 0) for s in codes)
            out[label] = (w_g, n_g, (100.0 * w_g / d) if d else None)
        return out

    nat_map = share_map(NAC)
    for scope in SCOPES:
        smap = share_map(scope)
        is_nac = scope == NAC
        for label, _ in SEC:
            w_g, n_g, pct = smap[label]
            nat_w, nat_n, nat_pct = nat_map[label]
            lq = None if is_nac else ratio(pct, nat_pct)
            rows.append({
                "tabla": tabla,
                "ambito": scope,
                "categoria": label,
                "n_muestra": n_g,
                "ocupados_expandidos": fmt(w_g),
                "pct_informal": "",
                "pct_del_grupo": fmt(pct, 2),
                "ingreso_prom": "",
                "ingreso_mediana": "",
                "n_con_ingreso": "",
                "razon_prom_vs_nac": "",
                "razon_mediana_vs_nac": "",
                "cociente_localizacion": fmt(lq, 3),
                "share_en_nacional": "" if is_nac else fmt(ratio(w_g, nat_w), 4),
                "fiabilidad": fiab(n_g, None if is_nac else nat_n),
                "nota": "pct_del_grupo = % de ocupados con sector clasificado (scian 1-20)",
            })

with open(out_path, "w", encoding="utf-8", newline="") as f:
    w = csv.DictWriter(f, fieldnames=FIELDS)
    w.writeheader()
    w.writerows(rows)

print("filas escritas:", len(rows))
print("Codigos crudos de carrera en lic+ (top 25) -> campo derivado:")
for code, n in sorted(raw_lic.items(), key=lambda kv: -kv[1])[:25]:
    print("  ", repr(code), n, "->", campo_de(code), campo_names.get(campo_de(code), "(sin nombre)"))
