import csv
import json
import re
import sys
import unicodedata
from collections import defaultdict

src = sys.argv[1]      # JSON de consulta con todas las dimensiones (p2_campos.json)
chk = sys.argv[2]      # JSON de verificación sin municipio (p3_sin_municipio.json)
out_csv = sys.argv[3]
out_md = sys.argv[4]

CICLO = "2025-2026"
URL = "https://anuario.anuies.mx/"

with open(src, encoding="utf-8") as f:
    j = json.load(f)
with open(chk, encoding="utf-8") as f:
    jc = json.load(f)

rows = j["rows"]


def num(x):
    try:
        return int(float(str(x).replace(",", "")))
    except Exception:
        return 0


def norm(s):
    s = unicodedata.normalize("NFD", str(s or ""))
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return s.upper()


cols = ["institucion", "municipio", "programa", "campo_amplio", "campo_especifico",
        "campo_detallado", "nivel", "sostenimiento", "matricula", "primer_ingreso",
        "egresados", "ciclo", "url"]

with open(out_csv, "w", encoding="utf-8", newline="") as f:
    w = csv.writer(f)
    w.writerow(cols)
    for r in rows:
        w.writerow([
            r.get("NOMBRE_INSTITUCION", ""),
            r.get("MUNICIPIO_CORREGIDO", ""),
            r.get("CARRERA", ""),
            r.get("CAMPO_AMPLIO", ""),
            r.get("CAMPO_ESPECIFICO", ""),
            r.get("CAMPO_DETALLADO", ""),
            r.get("NIVEL", ""),
            r.get("SOSTENIMIENTO", ""),
            num(r.get("MAT_TOTAL")),
            num(r.get("NI")),
            num(r.get("E")),
            CICLO,
            URL,
        ])

tot = {"mat": 0, "ni": 0, "e": 0}
for r in rows:
    tot["mat"] += num(r.get("MAT_TOTAL"))
    tot["ni"] += num(r.get("NI"))
    tot["e"] += num(r.get("E"))
tot_chk = {"mat": sum(num(r.get("MAT_TOTAL")) for r in jc["rows"]),
           "ni": sum(num(r.get("NI")) for r in jc["rows"]),
           "e": sum(num(r.get("E")) for r in jc["rows"])}


def agg(keyfn, rs=rows):
    d = defaultdict(lambda: [0, 0, 0])
    for r in rs:
        k = keyfn(r)
        d[k][0] += num(r.get("MAT_TOTAL"))
        d[k][1] += num(r.get("NI"))
        d[k][2] += num(r.get("E"))
    return d


def fmt(n):
    return f"{n:,}"


L = []
L.append("# ANUIES Anuario: matrícula de educación superior, Chihuahua, ciclo 2025-2026")
L.append("")
L.append("Fuente: https://anuario.anuies.mx/ (consulta JSON del propio portal). Ciclo 2025-2026. Niveles: LICENCIATURA UNIVERSITARIA Y TECNOLÓGICA y TÉCNICO SUPERIOR (licenciatura y TSU). Ámbito: entidad CHIHUAHUA.")
L.append("")
L.append("## 1. Parámetros que funcionaron")
L.append("")
L.append("POST multipart (con `--form-string` en curl) a `https://anuario.anuies.mx/`, con:")
L.append("- `action=consulta`, `ciclo=2025-2026`")
L.append("- `vars[]=MATRÍCULA`, `vars[]=NUEVO INGRESO (NI)`, `vars[]=EGRESADOS`")
L.append("- `includeEnts=1`, `entMode=select`, `ents=[\"CHIHUAHUA\"]`")
L.append("- `includeMuns=1`, `munMode=all` (desglose por municipio)")
L.append("- `includeSos=1`, `sosVals=[\"PARTICULAR\",\"PÚBLICO\"]` (sostenimiento)")
L.append("- `includeInstitucion=1`, `includeNivel=1`, `nivelesVals=[\"LICENCIATURA UNIVERSITARIA Y TECNOLÓGICA\",\"TÉCNICO SUPERIOR\"]`")
L.append("- `includePrograma=1` (carrera)")
L.append("- `includeCampoAmplio=1`, `includeCampoEspecifico=1`, `includeCampoDetallado=1` (sin filtro de valores)")
L.append("- `includeAnuies=0`, `includeSub=0`, `includeStem=0`, `includeModalidad=0`, `includeEscuela=0`, `includeCampoUnitario=0`")
L.append("- `desagSexo=0`, `desagDiscapacidad=0`, `desagEdad=0`, `desagHLI=0`, `desagProcedencia=0`, `niProcedencia[]=` (vacío)")
L.append("- `pageSize=3000`, `page=1`, `maxRows=3000`")
L.append("")
L.append("Respuesta: JSON `{ok, dims, cols, rows, meta}`. `dims` = ENTIDAD, MUNICIPIO_CORREGIDO, SOSTENIMIENTO, NOMBRE_INSTITUCION, NIVEL, CAMPO_AMPLIO, CAMPO_ESPECIFICO, CAMPO_DETALLADO, CARRERA. `cols` = MAT_TOTAL (matrícula), NI (nuevo ingreso), E (egresados). En una sola página: `meta.hasMore=false`, `rowCount=1198`.")
L.append("")
L.append("Verificación: consulta sin desglose municipal (`includeMuns=0`, dims ENTIDAD, NOMBRE_INSTITUCION, NIVEL, CARRERA; 977 filas) da el mismo total estatal.")
L.append("")
L.append(f"- Filas del CSV: **{len(rows):,}** (una por combinación municipio x institución x carrera x campos x nivel x sostenimiento).")
L.append(f"- Total estatal (suma de filas): matrícula **{fmt(tot['mat'])}**, nuevo ingreso **{fmt(tot['ni'])}**, egresados **{fmt(tot['e'])}**.")
L.append(f"- Total estatal sin desglose municipal: matrícula {fmt(tot_chk['mat'])}, NI {fmt(tot_chk['ni'])}, E {fmt(tot_chk['e'])}. Cuadra: {'SÍ' if tot_chk == tot else 'NO'}.")
L.append("")

# 2. Municipios
L.append("## 2. Totales por municipio")
L.append("")
GRUPOS = {"Chihuahua": "Chihuahua", "Juárez": "Juárez", "Delicias": "Delicias",
          "Cuauhtémoc": "Cuauhtémoc", "Hidalgo del Parral": "Parral"}


def grupo(m):
    return GRUPOS.get(m, "Resto de municipios")


mun = agg(lambda r: r.get("MUNICIPIO_CORREGIDO", ""))
L.append("| Municipio | Matrícula | Nuevo ingreso | Egresados | % matrícula estatal |")
L.append("|---|---:|---:|---:|---:|")
sum_mun = [0, 0, 0]
for m, v in sorted(mun.items(), key=lambda kv: -kv[1][0]):
    sum_mun = [sum_mun[0] + v[0], sum_mun[1] + v[1], sum_mun[2] + v[2]]
    L.append(f"| {m} | {fmt(v[0])} | {fmt(v[1])} | {fmt(v[2])} | {100*v[0]/tot['mat']:.1f}% |")
L.append(f"| **Suma municipios** | **{fmt(sum_mun[0])}** | **{fmt(sum_mun[1])}** | **{fmt(sum_mun[2])}** | 100.0% |")
L.append("")
g = agg(lambda r: grupo(r.get("MUNICIPIO_CORREGIDO", "")))
L.append("Agrupado (Chihuahua, Juárez, Delicias, Cuauhtémoc, Parral y resto):")
L.append("")
L.append("| Grupo | Matrícula | Nuevo ingreso | Egresados | % matrícula estatal |")
L.append("|---|---:|---:|---:|---:|")
for k in ["Chihuahua", "Juárez", "Delicias", "Cuauhtémoc", "Parral", "Resto de municipios"]:
    v = g.get(k, [0, 0, 0])
    L.append(f"| {k} | {fmt(v[0])} | {fmt(v[1])} | {fmt(v[2])} | {100*v[0]/tot['mat']:.1f}% |")
L.append("")
L.append(f"Verificación: suma por municipio = {fmt(sum_mun[0])} vs total estatal {fmt(tot['mat'])} (diferencia {sum_mun[0]-tot['mat']}).")
L.append("")

# 3. Instituciones
L.append("## 3. Top 20 instituciones por matrícula")
L.append("")
inst = agg(lambda r: r.get("NOMBRE_INSTITUCION", ""))
L.append("| # | Institución | Matrícula | Nuevo ingreso | Egresados |")
L.append("|---:|---|---:|---:|---:|")
for i, (k, v) in enumerate(sorted(inst.items(), key=lambda kv: -kv[1][0])[:20], 1):
    L.append(f"| {i} | {k} | {fmt(v[0])} | {fmt(v[1])} | {fmt(v[2])} |")
L.append("")
L.append(f"Instituciones distintas con datos: {len(inst)}.")
L.append("")

# 4. Programas con mayor matrícula por municipio
L.append("## 4. Programas con mayor matrícula por municipio")
L.append("")
for m in ["Chihuahua", "Juárez", "Delicias", "Cuauhtémoc", "Hidalgo del Parral"]:
    rs = [r for r in rows if r.get("MUNICIPIO_CORREGIDO") == m]
    pr = agg(lambda r: r.get("CARRERA", ""), rs)
    L.append(f"### {m}")
    L.append("")
    L.append("| # | Programa (carrera) | Matrícula | Nuevo ingreso | Egresados |")
    L.append("|---:|---|---:|---:|---:|")
    for i, (k, v) in enumerate(sorted(pr.items(), key=lambda kv: -kv[1][0])[:10], 1):
        L.append(f"| {i} | {k} | {fmt(v[0])} | {fmt(v[1])} | {fmt(v[2])} |")
    L.append("")

# 5. Categorías de interés
L.append("## 5. Programas de interés (búsqueda por nombre de carrera)")
L.append("")
L.append("Coincidencia por palabras clave en el nombre de la carrera (sin acentos, mayúsculas). Un programa puede caer en más de una categoría si su nombre coincide con varias expresiones. Son agregados aproximados, no un catálogo cerrado.")
L.append("")
CATS = [
    ("Ingeniería industrial", r"INGENIERIA INDUSTRIAL"),
    ("Electrónica / mecatrónica", r"ELECTRONIC|MECATRONIC"),
    ("Aeronáutica", r"AERONAUT|AERONAV|AVIACION"),
    ("Sistemas / software / TI", r"SISTEMAS|SOFTWARE|INFORMATICA|COMPUTAC|TECNOLOGIAS DE LA INFORMACION"),
    ("Manufactura / producción", r"MANUFACTUR|PRODUCCION"),
    ("Medicina", r"MEDICINA|MEDICO CIRUJANO"),
    ("Enfermería", r"ENFERMERIA"),
    ("Derecho", r"DERECHO"),
    ("Psicología", r"PSICOLOGIA"),
    ("Administración", r"ADMINISTRACION"),
    ("Contabilidad", r"CONTADURIA|CONTABILIDAD"),
    ("Educación / normales", r"EDUCACION|NORMAL|PEDAGOGIA|DOCENCIA|DOCENTE"),
]
L.append("| Categoría | Matrícula estatal | Chihuahua | Juárez | Delicias | Cuauhtémoc | Parral |")
L.append("|---|---:|---:|---:|---:|---:|---:|")
for name, rx in CATS:
    rg = re.compile(rx)
    sel = [r for r in rows if rg.search(norm(r.get("CARRERA", "")))]
    st = sum(num(r.get("MAT_TOTAL")) for r in sel)
    per = {}
    for m in ["Chihuahua", "Juárez", "Delicias", "Cuauhtémoc", "Hidalgo del Parral"]:
        per[m] = sum(num(r.get("MAT_TOTAL")) for r in sel if r.get("MUNICIPIO_CORREGIDO") == m)
    L.append(f"| {name} | {fmt(st)} | {fmt(per['Chihuahua'])} | {fmt(per['Juárez'])} | {fmt(per['Delicias'])} | {fmt(per['Cuauhtémoc'])} | {fmt(per['Hidalgo del Parral'])} |")
L.append("")
L.append("Nota: los nombres de carrera se toman tal cual del portal. El campo detallado y el campo amplio también vienen en el CSV (columnas `campo_amplio`, `campo_detallado`) para filtrar con otro criterio.")
L.append("")
L.append("## 6. Archivos")
L.append("")
L.append(f"- CSV: `{out_csv}` ({len(rows):,} filas, 13 columnas).")
L.append("- Respuesta JSON cruda (con desglose completo): `/home/jorge/.t3/scratch/2026-11-28-busca-y-entregame-todos-los-98c90a27/descargas/anuies_programas_1/p2_campos.json`.")
L.append("- Verificación sin municipio: `/home/jorge/.t3/scratch/2026-11-28-busca-y-entregame-todos-los-98c90a27/descargas/anuies_programas_1/p3_sin_municipio.json`.")
L.append("")

with open(out_md, "w", encoding="utf-8") as f:
    f.write("\n".join(L))
print("rows", len(rows), "tot", tot, "chk_ok", tot_chk == tot, "sum_mun", sum_mun[0])
