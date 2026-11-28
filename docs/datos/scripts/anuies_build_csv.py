#!/usr/bin/env python3
"""Convierte las páginas JSON de anuies_consulta.py en un CSV plano.

Uso:
  python3 -I anuies_build_csv.py OUT_CSV CICLO:DIR [CICLO:DIR ...]

Cada DIR contiene pagina_NNN.json. Si las filas traen MUNICIPIO_CORREGIDO, la columna
municipio se llena; si no (consulta estatal), queda vacía (= total estatal).
Imprime resúmenes para verificar totales.
"""
import csv
import glob
import json
import os
import sys
from collections import defaultdict


def to_int(v):
    try:
        return int(str(v).strip())
    except (TypeError, ValueError):
        return ""


def load_rows(ciclo, d):
    out = []
    for path in sorted(glob.glob(os.path.join(d, "pagina_*.json"))):
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
        if not data.get("ok"):
            sys.exit(f"ERROR: {path} ok=false")
        for r in data.get("rows") or []:
            out.append((ciclo, r))
    return out


def main():
    out_csv = sys.argv[1]
    pairs = []
    for arg in sys.argv[2:]:
        ciclo, d = arg.split(":", 1)
        pairs.append((ciclo, d))

    # Agregado por clave; se suman filas duplicadas (no debería haber).
    agg = defaultdict(lambda: [0, 0, 0])
    for ciclo, d in pairs:
        for c, r in load_rows(ciclo, d):
            key = (
                c,
                r.get("NIVEL", ""),
                r.get("MUNICIPIO_CORREGIDO", ""),
                r.get("CAMPO_AMPLIO", ""),
                r.get("CAMPO_ESPECIFICO", ""),
                r.get("CAMPO_DETALLADO", ""),
            )
            vals = [to_int(r.get("MAT_TOTAL")), to_int(r.get("NI")), to_int(r.get("E"))]
            for i, v in enumerate(vals):
                if v != "":
                    agg[key][i] += v

    cols = ["ciclo", "nivel", "municipio", "campo_amplio", "campo_especifico",
            "campo_detallado", "matricula", "nuevo_ingreso", "egresados"]
    with open(out_csv, "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f)
        w.writerow(cols)
        for key in sorted(agg):
            c, nivel, mun, ca, ce, cd = key
            m, ni, e = agg[key]
            w.writerow([c, nivel, mun, ca, ce, cd, m, ni, e])
    print("filas CSV:", len(agg))

    # Resúmenes de verificación
    tot = defaultdict(lambda: [0, 0, 0])   # (ciclo, nivel) estatal
    mun_tot = defaultdict(lambda: [0, 0, 0])  # (ciclo, nivel) suma municipal
    for key, v in agg.items():
        c, nivel, mun, *_ = key
        if mun == "":
            for i in range(3):
                tot[(c, nivel)][i] += v[i]
        else:
            for i in range(3):
                mun_tot[(c, nivel)][i] += v[i]
    for k in sorted(tot):
        print("ESTATAL", k, "mat/ni/eg =", tot[k])
    for k in sorted(mun_tot):
        print("SUMA_MUN", k, "mat/ni/eg =", mun_tot[k])


if __name__ == "__main__":
    main()
