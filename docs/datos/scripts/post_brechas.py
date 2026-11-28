"""Post-proceso de brechas_nuevo.csv -> datos/brechas_carreras_chihuahua.csv
Uso: python3 -I post_brechas.py <brechas_nuevo.csv> <indice_chih_detalle.csv> <salida.csv>
Agrega advertencias de fiabilidad a la columna es_estimacion de las filas de Chihuahua y limpia 's/d%'.
"""
import sys, csv

src, det, out = sys.argv[1:4]
detalle = {r["carrera_imco"]: r for r in csv.DictReader(open(det, encoding="utf-8"))}
rows = list(csv.DictReader(open(src, encoding="utf-8")))
cols = list(rows[0].keys())

SENSIBLES = ("Vehículos", "Ingeniería industrial", "Electrónica", "Mecánica y")

for r in rows:
    if r["ambito_geografico"] != "Chihuahua":
        continue
    r["sector"] = r["sector"].replace("manufactura s/d% de ocupados (nac. IMCO)", "manufactura: dato nacional no disponible")
    d = detalle.get(r["carrera_o_campo"], {})
    notas = []
    try:
        n = int(float(d.get("enoe_n_muestra") or 0))
    except ValueError:
        n = 0
    mat = float(r["matricula"] or 0)
    if r["clasificacion"] == "docente_aparte":
        notas.append("docente: se reporta aparte, no entra a listas falta/sobra")
    if n < 30:
        notas.append("ENOE n<30: ajuste de ingreso=0, ingreso no fiable")
    if 0 < mat < 400:
        notas.append("matricula estatal <400: indice volatil")
    if mat == 0:
        notas.append("sin matricula en ANUIES Chihuahua (o programa no mapeado)")
    if r["carrera_o_campo"].startswith(SENSIBLES):
        notas.append("SENSIBLE al supuesto de stock estatal (ver informe sec. 5: si el stock real es x1.5 la clasificacion cambia)")
    if notas:
        r["es_estimacion"] += "; " + "; ".join(notas)

with open(out, "w", newline="", encoding="utf-8") as fh:
    w = csv.DictWriter(fh, fieldnames=cols)
    w.writeheader()
    w.writerows(rows)
print(len(rows), "filas escritas en", out)
