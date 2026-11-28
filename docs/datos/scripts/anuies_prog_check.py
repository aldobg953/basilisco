import json
import sys

path = sys.argv[1]
with open(path, encoding="utf-8") as f:
    j = json.load(f)
print("ok", j.get("ok"), "keys", list(j.keys()))
print("meta", j.get("meta"))
rows = j.get("rows", [])
print("rows", len(rows))
print("dims", j.get("dims"))
print("cols", [c.get("key") for c in j.get("cols", [])])
ents = {}
for r in rows:
    ents[r.get("ENTIDAD")] = ents.get(r.get("ENTIDAD"), 0) + 1
print("entidades", ents)
muns = sorted({r.get("MUNICIPIO_CORREGIDO") for r in rows})
print("n municipios", len(muns))
print(muns[:80])
insts = sorted({r.get("NOMBRE_INSTITUCION") for r in rows})
print("n instituciones", len(insts))
tot = sum(int(r.get("MAT_TOTAL") or 0) for r in rows)
print("suma MAT_TOTAL filas", tot)
