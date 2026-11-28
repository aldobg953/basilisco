"""Calcula un indice de brecha simple por carrera a partir de IMCO Compara Carreras 2026 (nacional).
Uso: python3 -I indice_brecha.py <imco_2026_nacional.csv> <salida_brechas.csv>

Formula (documentada en el informe):
  demanda_indicador = promedio( z(ln salario_promedio), z(tasa_ocupacion), z(100 - informalidad) )
  presion_oferta    = matricula_2024_25 / personas_estudiaron   (tamano del flujo en formacion vs. stock)
  indice_brecha     = demanda_indicador - z(presion_oferta)
  clasificacion: falta si indice >= 0.5 ; sobra si indice <= -0.5 ; equilibrio en otro caso
Las carreras sin salario publicado (NA) quedan sin indice.
"""
import sys, csv, math, statistics as st

src, out = sys.argv[1], sys.argv[2]
rows = list(csv.DictReader(open(src, encoding="utf-8")))

def f(x):
    try:
        return float(x)
    except (TypeError, ValueError):
        return None

valid = [r for r in rows if f(r["salario_promedio_mxn"]) and f(r["tasa_ocupacion_pct"])
         and f(r["informalidad_pct"]) and f(r["matricula_2024_25"]) and f(r["personas_estudiaron"])]

def zs(vals):
    m, s = st.mean(vals), st.pstdev(vals)
    return [(v - m) / s for v in vals]

ls = zs([math.log(f(r["salario_promedio_mxn"])) for r in valid])
oc = zs([f(r["tasa_ocupacion_pct"]) for r in valid])
fo = zs([100 - f(r["informalidad_pct"]) for r in valid])
po = zs([f(r["matricula_2024_25"]) / f(r["personas_estudiaron"]) for r in valid])

res = {}
for i, r in enumerate(valid):
    d = (ls[i] + oc[i] + fo[i]) / 3
    idx = d - po[i]
    cl = "falta" if idx >= 0.5 else ("sobra" if idx <= -0.5 else "equilibrio")
    res[r["carrera"]] = (round(d, 3), round(idx, 3), cl)

URL = "https://comparacarreras.imco.org.mx/"
cols = ["carrera_o_campo", "sector", "matricula", "primer_ingreso", "egresados", "ocupados",
        "ingreso_mensual_mxn", "informalidad_pct", "demanda_indicador", "indice_brecha",
        "clasificacion", "ambito_geografico", "fuente", "anio", "es_estimacion"]
outrows = []
for r in rows:
    d, idx, cl = res.get(r["carrera"], ("", "", "sin_dato"))
    sector = f"manufactura {r['pct_manufactura']}% de ocupados" if r["pct_manufactura"] else ""
    outrows.append({
        "carrera_o_campo": r["carrera"],
        "sector": sector,
        "matricula": r["matricula_2024_25"],
        "primer_ingreso": "",
        "egresados": r["nuevos_egresados"],
        "ocupados": "",
        "ingreso_mensual_mxn": r["salario_promedio_mxn"],
        "informalidad_pct": r["informalidad_pct"],
        "demanda_indicador": d,
        "indice_brecha": idx,
        "clasificacion": cl,
        "ambito_geografico": "nacional",
        "fuente": "IMCO Compara Carreras 2026 (ENOE 2T2025-1T2026; matricula ANUIES 2024-2025) " + URL,
        "anio": "2026",
        "es_estimacion": "no (insumos); indice calculado",
    })
outrows.sort(key=lambda x: (x["indice_brecha"] == "", -(x["indice_brecha"] or 0)))
with open(out, "w", newline="", encoding="utf-8") as fh:
    w = csv.DictWriter(fh, fieldnames=cols)
    w.writeheader()
    w.writerows(outrows)
for x in outrows:
    print(x["indice_brecha"], x["clasificacion"], x["carrera_o_campo"], x["ingreso_mensual_mxn"], x["informalidad_pct"], sep=" | ")
