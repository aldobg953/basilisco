"""Une los borradores de instituciones en datos/instituciones_chihuahua.csv.
Uso: python3 -I merge_instituciones.py <dir_borradores> <salida.csv>
Orden de prioridad (primera aparicion gana): parte3, parte4, parte5, parte2, parte1.
Correcciones: UACJ mal nombrada en parte1; filas UPCH de upch.mx (dominio de otra universidad) descartadas.
"""
import csv
import os
import sys
import unicodedata
from urllib.parse import urlparse

COLS = ["institucion", "tipo", "nivel", "municipio", "carrera_o_programa",
        "sector_relevante", "modalidad", "url_fuente"]


ALIAS = {
    "Universidad Tecnológica de Parral": "Universidad Tecnológica de Parral (UTP)",
    "Universidad Pedagógica Nacional del Estado de Chihuahua": "Universidad Pedagógica Nacional del Estado de Chihuahua (UPNECH)",
}


def norm(s):
    s = unicodedata.normalize("NFKD", s or "")
    s = "".join(c for c in s if not unicodedata.combining(c))
    return " ".join(s.lower().split())


def main(d, out):
    order = ["parte3", "parte4", "parte5", "parte2", "parte1"]
    seen = set()
    rows = []
    dropped = []
    for p in order:
        path = os.path.join(d, "instituciones_%s.csv" % p)
        if not os.path.exists(path):
            print("falta", path)
            continue
        with open(path, newline="", encoding="utf-8") as fh:
            for r in csv.DictReader(fh):
                r = {k: (r.get(k) or "").strip() for k in COLS}
                host = urlparse(r["url_fuente"]).netloc
                if host in ("upch.mx", "www.upch.mx"):
                    dropped.append((p, r["carrera_o_programa"], "dominio upch.mx = Universidad Popular de la Chontalpa"))
                    continue
                if r["institucion"] == "Universidad Autónoma de Chihuahua (UACJ)":
                    r["institucion"] = "Universidad Autónoma de Ciudad Juárez (UACJ)"
                r["institucion"] = ALIAS.get(r["institucion"], r["institucion"])
                if r["nivel"]:
                    r["nivel"] = r["nivel"][0].upper() + r["nivel"][1:]
                if not r["url_fuente"].startswith("http"):
                    dropped.append((p, r["carrera_o_programa"], "sin URL valida"))
                    continue
                if not r["modalidad"]:
                    r["modalidad"] = "no indicada en la fuente"
                key = (norm(r["institucion"]), norm(r["nivel"]), norm(r["carrera_o_programa"]), norm(r["municipio"]))
                if key in seen:
                    dropped.append((p, r["carrera_o_programa"], "duplicado"))
                    continue
                seen.add(key)
                rows.append(r)
    rows.sort(key=lambda r: (r["institucion"], r["nivel"], r["carrera_o_programa"]))
    with open(out, "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=COLS)
        w.writeheader()
        w.writerows(rows)
    print("filas:", len(rows), "descartadas:", len(dropped))
    for x in dropped:
        print("  -", x)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
