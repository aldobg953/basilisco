import csv, sys, collections

prog = sys.argv[1]
camp = sys.argv[2]

def num(x):
    try:
        return float(x)
    except Exception:
        return None

with open(prog, encoding="utf-8", newline="") as f:
    rows = list(csv.DictReader(f))
print("programas filas", len(rows))
for col in ["nivel", "sostenimiento", "ciclo", "campo_amplio", "municipio"]:
    c = collections.Counter(r[col] for r in rows)
    print(f"\n[{col}] {len(c)} valores")
    for k, v in c.most_common(40):
        print(f"  {v:5d}  {k!r}")
tot = {k: sum(num(r[k]) or 0 for r in rows) for k in ["matricula", "primer_ingreso", "egresados"]}
print("\nTOTALES programas:", tot)
bad = [r for r in rows if any(num(r[k]) is None for k in ["matricula", "primer_ingreso", "egresados"])]
print("filas con numero no parseable:", len(bad))
for r in bad[:10]:
    print("  ", r)
print("\ncampo_detallado valores:", len(set(r["campo_detallado"] for r in rows)))
for k, v in collections.Counter(r["campo_detallado"] for r in rows).most_common():
    print(f"  {v:4d}  {k}")

with open(camp, encoding="utf-8", newline="") as f:
    crows = list(csv.DictReader(f))
print("\ncampo filas", len(crows))
print("ciclos", collections.Counter(r["ciclo"] for r in crows))
print("niveles", collections.Counter(r["nivel"] for r in crows))
print("municipios vacios:", sum(1 for r in crows if r["municipio"] == ""), "con municipio:", sum(1 for r in crows if r["municipio"] != ""))
print("municipios", collections.Counter(r["municipio"] for r in crows if r["municipio"]).most_common(50))
for ciclo in ["2024-2025", "2025-2026"]:
    s = [r for r in crows if r["ciclo"] == ciclo and r["municipio"] == ""]
    print(ciclo, "estatal filas", len(s), {k: sum(num(r[k]) or 0 for r in s) for k in ["matricula", "nuevo_ingreso", "egresados"]})
    s2 = [r for r in crows if r["ciclo"] == ciclo and r["municipio"] != ""]
    print(ciclo, "municipio filas", len(s2), {k: sum(num(r[k]) or 0 for r in s2) for k in ["matricula", "nuevo_ingreso", "egresados"]})
