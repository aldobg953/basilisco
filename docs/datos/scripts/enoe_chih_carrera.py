#!/usr/bin/env python3
"""Calcula, con ENOE 2026 T3 (SDEM), para Chihuahua (ent 08) y ciudades (cd_a 09 Chihuahua, 20 Ciudad Juarez):
- ocupados expandidos (fac_tri), % informalidad (emp_ppal: 1 informal, 2 formal),
  ingreso mensual promedio y mediano ponderados (ingocup, excluye 0 y no especificado),
- por campo de formacion amplio (cs_p14_c, CMPE, primeros 2 digitos) para licenciatura o mas,
- por nivel educativo (niv_ins) para todos los ocupados.

Uso: python3 -I enoe_chih_carrera.py <sdem.csv> <cmpe_catalogo.csv> <salida.csv>
"""
import csv
import sys
from collections import defaultdict

sdem_path, cmpe_path, out_path = sys.argv[1], sys.argv[2], sys.argv[3]

# Nombres de campo amplio desde las entradas xx000 del catalogo CMPE
campo_names = {}
with open(cmpe_path, encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        code = row["CVE"].strip()
        if code.endswith("000") and "campo de " in row["DESCRIP"]:
            campo_names[code[:2]] = row["DESCRIP"].split("campo de ")[-1].strip()

NIV = {"0": "No aplica", "1": "Primaria incompleta", "2": "Primaria completa",
       "3": "Secundaria completa", "4": "Medio superior y superior", "5": "No especificado"}

SCOPES = {
    "Chihuahua (estado)": lambda r: r["cve_ent"] == "08",
    "Chihuahua capital (cd_a 09)": lambda r: r["cve_ent"] == "08" and r["cd_a"].strip() == "09",
    "Ciudad Juarez (cd_a 20)": lambda r: r["cve_ent"] == "08" and r["cd_a"].strip() == "20",
}

# acc[(scope, tipo, categoria)] -> lista de (peso, ingreso_valido_o_None, es_informal_o_None, n_registro)
acc = defaultdict(list)

def to_int(x):
    try:
        return int(x)
    except (TypeError, ValueError):
        return None

with open(sdem_path, encoding="latin-1", newline="") as f:
    for r in csv.DictReader(f):
        if r["clase2"].strip() != "1":          # solo poblacion ocupada
            continue
        w = to_int(r["fac_tri"])
        if not w:
            continue
        ing = to_int(r["ingocup"])
        ing_ok = ing if (ing is not None and 0 < ing < 999998) else None
        emp = r["emp_ppal"].strip()
        informal = True if emp == "1" else (False if emp == "2" else None)
        anios = to_int(r["anios_esc"]) or 0
        carrera = r["cs_p14_c"].strip()
        niv = r["niv_ins"].strip()

        for scope_name, test in SCOPES.items():
            if not test(r):
                continue
            # 1) nivel educativo (todos los ocupados)
            acc[(scope_name, "nivel_educativo", NIV.get(niv, niv))].append((w, ing_ok, informal))
            # 2) licenciatura o mas por campo de formacion
            if carrera and anios >= 16:
                acc[(scope_name, "licenciatura_o_mas_total", "Licenciatura o mas (total)")].append((w, ing_ok, informal))
                # cs_p14_c viene con 6 caracteres (cero a la izquierda); el catalogo CMPE usa 5 digitos
                campo = carrera.zfill(6)[-5:][:2]
                acc[(scope_name, "campo_formacion", campo_names.get(campo, campo))].append((w, ing_ok, informal))


def wmedian(pairs):
    pairs = sorted(pairs)
    total = sum(w for _, w in pairs)
    acum = 0.0
    for v, w in pairs:
        acum += w
        if acum >= total / 2:
            return v
    return None


rows = []
for (scope, tipo, cat), items in sorted(acc.items()):
    n = len(items)
    pop = sum(w for w, _, _ in items)
    inf_items = [(w, i) for w, _, i in items if i is not None]
    inf_w = sum(w for w, i in inf_items if i)
    inf_tot = sum(w for w, _ in inf_items)
    ing_pairs = [(ing, w) for w, ing, _ in items if ing is not None]
    ing_w = sum(w for _, w in ing_pairs)
    ing_prom = (sum(v * w for v, w in ing_pairs) / ing_w) if ing_w else None
    ing_med = wmedian(ing_pairs) if ing_pairs else None
    rows.append({
        "alcance": scope,
        "tipo": tipo,
        "categoria": cat,
        "n_muestra_ocupados": n,
        "n_con_ingreso": len(ing_pairs),
        "ocupados_expandidos": round(pop),
        "pct_informal_emp_ppal": round(100 * inf_w / inf_tot, 1) if inf_tot else "",
        "ingreso_mensual_prom": round(ing_prom, 0) if ing_prom is not None else "",
        "ingreso_mensual_mediana": round(ing_med, 0) if ing_med is not None else "",
    })

with open(out_path, "w", encoding="utf-8", newline="") as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
    w.writeheader()
    w.writerows(rows)

for r in rows:
    print(r["alcance"], "|", r["tipo"], "|", r["categoria"], "| n=", r["n_muestra_ocupados"],
          "| ocup=", r["ocupados_expandidos"], "| inf%=", r["pct_informal_emp_ppal"],
          "| ing_prom=", r["ingreso_mensual_prom"], "| ing_med=", r["ingreso_mensual_mediana"])
