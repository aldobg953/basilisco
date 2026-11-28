"""Parsea las fichas de carrera de IMCO Compara Carreras 2026 (HTML descargado) a CSV.
Uso: python3 -I imco_parse.py <slugs.tsv> <dir_html> <salida.csv>"""
import sys, re, csv, html as H, os

slugs_tsv, dir_html, out = sys.argv[1], sys.argv[2], sys.argv[3]
rows = []
names = [l.rstrip("\n").split("\t") for l in open(slugs_tsv, encoding="utf-8")]

def num(s):
    if s is None:
        return ""
    return s.replace(",", "").replace("$", "").replace("%", "").strip()

def grab(pat, text):
    m = re.search(pat, text)
    return num(m.group(1)) if m else ""

for i, (slug, name, rank, val) in enumerate(names, start=1):
    p = os.path.join(dir_html, f"c{i:02d}.html")
    raw = open(p, encoding="utf-8").read()
    body = raw.split("(self.__next_f")[0]
    t = H.unescape(re.sub(r"<[^>]*>", " ", body))
    t = re.sub(r"\s+", " ", t)
    r = {
        "carrera": name,
        "personas_estudiaron": grab(r"Total de personas que estudiaron esta carrera ([\d,]+)", t),
        "matricula_2024_25": grab(r"Matrícula actual \(estudiantes inscritos\) ([\d,]+)", t),
        "nuevos_egresados": grab(r"Nuevos egresados al mercado laboral ([\d,]+)", t),
        "tasa_ocupacion_pct": grab(r"Tasa de ocupación ([\d.]+)%", t),
        "tasa_desempleo_pct": grab(r"Tasa de desempleo ([\d.]+)%", t),
        "informalidad_pct": grab(r"Tasa de informalidad ([\d.]+)%", t),
        "trabaja_en_su_area_pct": grab(r"Trabajan en algo relacionado con lo que estudiaron ([\d.]+)%", t),
        "pct_manufactura": grab(r"Sector: Industria manufacturera ([\d.]+)%", t),
        "pct_extractiva": grab(r"Sector: Industria extractiva ([\d.]+)%", t),
        "pct_agro": grab(r"Sector: Agricultura y ganadería ([\d.]+)%", t),
        "prob_empleo_calidad_pct": grab(r"Probabilidad de obtener un empleo de calidad ([\d.]+)%", t),
        "salario_promedio_mxn": grab(r"Salario promedio mensual \$([\d,]+)", t),
        "salario_menores30_mxn": grab(r"Salario de menores de 30 años \$([\d,]+)", t),
        "mediana_mxn": grab(r"Mediana salarial \$([\d,]+)", t),
    }
    rows.append(r)

with open(out, "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
    w.writeheader()
    w.writerows(rows)
print(len(rows), "filas ->", out)
