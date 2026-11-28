import csv, sys

src, dst = sys.argv[1], sys.argv[2]

COLS = ["institucion", "municipio", "programa", "campo_amplio", "campo_especifico",
        "nivel", "matricula", "primer_ingreso", "egresados", "ciclo", "url",
        "campo_detallado", "sostenimiento"]
NIVEL = {
    "LICENCIATURA UNIVERSITARIA Y TECNOLÓGICA": "Licenciatura",
    "TÉCNICO SUPERIOR": "TSU",
}

with open(src, encoding="utf-8", newline="") as f:
    rows = list(csv.DictReader(f))

out = []
for r in rows:
    o = {c: (r.get(c) or "").strip() for c in COLS}
    if o["nivel"] not in NIVEL:
        raise SystemExit(f"nivel no reconocido: {o['nivel']!r}")
    o["nivel"] = NIVEL[o["nivel"]]
    for c in ["matricula", "primer_ingreso", "egresados"]:
        o[c] = str(int(float(o[c])))
    out.append(o)

with open(dst, "w", encoding="utf-8", newline="") as f:
    w = csv.DictWriter(f, fieldnames=COLS, quoting=csv.QUOTE_MINIMAL)
    w.writeheader()
    w.writerows(out)

# validacion: releer el archivo escrito
with open(dst, encoding="utf-8", newline="") as f:
    rd = csv.DictReader(f)
    assert rd.fieldnames == COLS, rd.fieldnames
    back = list(rd)
print("filas origen:", len(rows), "filas destino:", len(back))
print("columnas:", ",".join(COLS))
for k in ["matricula", "primer_ingreso", "egresados"]:
    print(f"suma {k}: {sum(int(r[k]) for r in back):,}")
print("niveles:", {k: sum(1 for r in back if r["nivel"] == k) for k in ["Licenciatura", "TSU"]})
print("sostenimiento:", {k: sum(1 for r in back if r["sostenimiento"] == k) for k in ["PÚBLICO", "PARTICULAR"]})
print("filas con matricula 0:", sum(1 for r in back if r["matricula"] == "0"))
print("ciclos:", sorted(set(r["ciclo"] for r in back)))
print("urls distintas:", sorted(set(r["url"] for r in back)))
