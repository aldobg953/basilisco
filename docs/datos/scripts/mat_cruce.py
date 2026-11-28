import csv, sys, collections

prog, camp, out_tab = sys.argv[1], sys.argv[2], sys.argv[3]

with open(prog, encoding="utf-8", newline="") as f:
    P = list(csv.DictReader(f))
with open(camp, encoding="utf-8", newline="") as f:
    C = list(csv.DictReader(f))
with open(out_tab, encoding="utf-8", newline="") as f:
    T = list(csv.DictReader(f))

# cruce: programas (institucion-nivel-programa, 2025-26) vs campo file estatal 2025-26
pm = collections.defaultdict(lambda: [0, 0, 0])
for r in P:
    k = r["campo_detallado"]
    pm[k][0] += int(r["matricula"]); pm[k][1] += int(r["primer_ingreso"]); pm[k][2] += int(r["egresados"])
cm = collections.defaultdict(lambda: [0, 0, 0])
for r in C:
    if r["ciclo"] == "2025-2026" and r["municipio"] == "":
        k = r["campo_detallado"]
        cm[k][0] += int(r["matricula"]); cm[k][1] += int(r["nuevo_ingreso"]); cm[k][2] += int(r["egresados"])
diff = [(k, pm.get(k), cm.get(k)) for k in set(pm) | set(cm) if pm.get(k) != cm.get(k)]
print("campos en programas:", len(pm), "| en campo file 2025-26:", len(cm))
print("campos con diferencia programas vs campo file:", len(diff))
for d in diff[:15]:
    print("  ", d)

# cruce de la tabla de salida: columnas vs fuente
tm = {r["campo_detallado"]: r for r in T}
bad = 0
for k in pm:
    if k in tm and int(tm[k]["matricula_2025_26"]) != pm[k][0]:
        bad += 1
print("tabla salida: campos con matricula_2025_26 distinta a programas:", bad)
print("tabla salida filas:", len(T))

# instituciones de formacion docente
fd = collections.Counter()
for r in P:
    if r["campo_detallado"].startswith("Formación docente"):
        fd[(r["institucion"], r["campo_detallado"])] += int(r["matricula"])
print("\ninstituciones con formación docente (matricula 2025-26):")
for (i, c), m in sorted(fd.items(), key=lambda x: -x[1]):
    print(f"  {i} | {c} | m={m}")
nombres = sorted(set(r["institucion"] for r in P if "NORMAL" in r["institucion"].upper() or "NORMAL" in r["programa"].upper()))
print("\nprogramas con 'NORMAL' en institucion o programa:", nombres)
upn = [r for r in P if r["institucion"].startswith("UNIVERSIDAD PEDAG")]
print("UPN filas:", len(upn), "m=", sum(int(r["matricula"]) for r in upn), "ni=", sum(int(r["primer_ingreso"]) for r in upn), "eg=", sum(int(r["egresados"]) for r in upn))
print("UPN programas con matricula>0:", sum(1 for r in upn if int(r["matricula"]) > 0))
print("UPN campos:", collections.Counter(r["campo_detallado"] for r in upn).most_common(8))
print("UPN municipios:", collections.Counter(r["municipio"] for r in upn).most_common())
print("UPN sostenimiento:", collections.Counter(r["sostenimiento"] for r in upn))
