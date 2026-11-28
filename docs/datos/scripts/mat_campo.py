import csv, sys, collections

src, dst = sys.argv[1], sys.argv[2]
MUN = {"juarez": "Juárez", "chihuahua": "Chihuahua", "delicias": "Delicias",
       "cuauhtemoc": "Cuauhtémoc", "parral": "Hidalgo del Parral"}

with open(src, encoding="utf-8", newline="") as f:
    rows = [{k: (v or "").strip() for k, v in r.items()} for r in csv.DictReader(f)]

def n(x):
    return int(float(x)) if x not in ("", None) else 0

ciclos = {"2024-2025": "2024_25", "2025-2026": "2025_26"}
est = collections.defaultdict(lambda: collections.defaultdict(int))   # (campo)->key->val
mun = collections.defaultdict(lambda: collections.defaultdict(int))   # (campo, municipio, ciclo)
est_by_cyc_campo = collections.defaultdict(lambda: collections.defaultdict(lambda: [0, 0, 0]))
mun_sum = collections.defaultdict(lambda: [0, 0, 0])
for r in rows:
    if r["ciclo"] not in ciclos:
        continue
    sfx = ciclos[r["ciclo"]]
    c = r["campo_detallado"]
    m, ni, eg = n(r["matricula"]), n(r["nuevo_ingreso"]), n(r["egresados"])
    if r["municipio"] == "":
        acc = est[c]
        acc[f"matricula_{sfx}"] += m
        acc[f"ni_{sfx}"] += ni
        acc[f"egresados_{sfx}"] += eg
        est_by_cyc_campo[(sfx, c)]
    else:
        mun_sum[(sfx, c)] = [mun_sum[(sfx, c)][0] + m, mun_sum[(sfx, c)][1] + ni, mun_sum[(sfx, c)][2] + eg]
        for key, name in MUN.items():
            if r["municipio"] == name and sfx == "2025_26":
                mun[c][key] += m

# validacion: total estatal = suma de municipios, por ciclo y campo
errs = 0
for (sfx, c), tot in mun_sum.items():
    e = est[c]
    if [e[f"matricula_{sfx}"], e[f"ni_{sfx}"], e[f"egresados_{sfx}"]] != tot:
        errs += 1
        print("DIFERENCIA estatal vs municipios:", sfx, c, tot, [e[f"matricula_{sfx}"], e[f"ni_{sfx}"], e[f"egresados_{sfx}"]])
print("campos con diferencia estatal vs suma municipios:", errs)

# municipios: validar que los nombres existen en el archivo
nombres = set(r["municipio"] for r in rows)
for k, v in MUN.items():
    print("municipio", v, "presente:", v in nombres)

campos = sorted(set(est.keys()))
COLS = ["campo_detallado", "matricula_2024_25", "matricula_2025_26", "ni_2024_25", "ni_2025_26",
        "egresados_2024_25", "egresados_2025_26", "crecimiento_matricula_pct",
        "juarez_2025_26", "chihuahua_2025_26", "delicias", "cuauhtemoc", "parral"]
out = []
for c in campos:
    e = est[c]
    m1, m2 = e["matricula_2024_25"], e["matricula_2025_26"]
    crec = "" if m1 == 0 else f"{(m2 - m1) / m1 * 100:.1f}"
    out.append({
        "campo_detallado": c,
        "matricula_2024_25": m1, "matricula_2025_26": m2,
        "ni_2024_25": e["ni_2024_25"], "ni_2025_26": e["ni_2025_26"],
        "egresados_2024_25": e["egresados_2024_25"], "egresados_2025_26": e["egresados_2025_26"],
        "crecimiento_matricula_pct": crec,
        "juarez_2025_26": mun[c]["juarez"], "chihuahua_2025_26": mun[c]["chihuahua"],
        "delicias": mun[c]["delicias"], "cuauhtemoc": mun[c]["cuauhtemoc"], "parral": mun[c]["parral"],
    })

with open(dst, "w", encoding="utf-8", newline="") as f:
    w = csv.DictWriter(f, fieldnames=COLS)
    w.writeheader()
    w.writerows(out)

print("campos:", len(out))
for k in COLS[1:8]:
    if k == "crecimiento_matricula_pct":
        continue
    print(f"total {k}: {sum(r[k] for r in out):,}")
print("campos sin 2024_25:", sum(1 for r in out if r["matricula_2024_25"] == 0))
print("campos sin 2025_26:", sum(1 for r in out if r["matricula_2025_26"] == 0))
print("suma municipal 2025_26 (juarez+chihuahua+delicias+cuauhtemoc+parral):",
      sum(r["juarez_2025_26"] + r["chihuahua_2025_26"] + r["delicias"] + r["cuauhtemoc"] + r["parral"] for r in out))
