"""Recorta la fuente Material Symbols Rounded a los íconos que usa la app.

Lee scripts/fuentes/material-symbols-rounded.completa.woff2 (fuente completa, ~545 KB),
busca en app/, components/ y lib/ cualquier palabra que sea nombre de un ícono
(así cubre nombre="x", nombre: "x", icono: "x" y listas de nombres) y escribe
app/fonts/material-symbols-rounded.woff2 con solo esos íconos (~17 KB).
Conserva el eje FILL (0-1), así que `relleno` sigue funcionando.
"""
import glob
import re
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

COMPLETA = "scripts/fuentes/material-symbols-rounded.completa.woff2"
SALIDA = "app/fonts/material-symbols-rounded.woff2"
PRE = "/tmp/iconos-pre.ttf"

f = TTFont(COMPLETA)
nombres = set()
for lk in f["GSUB"].table.LookupList.Lookup:
    for st in lk.SubTable:
        st = getattr(st, "ExtSubTable", st)
        if hasattr(st, "ligatures"):
            for ligs in st.ligatures.values():
                nombres.update(lg.LigGlyph for lg in ligs)

palabras = set()
for patron in ("app/**/*.ts*", "components/**/*.ts*", "lib/**/*.ts*"):
    for p in glob.glob(patron, recursive=True):
        palabras |= set(re.findall(r"[a-z][a-z0-9_]*", open(p, encoding="utf8").read()))
usados = sorted(nombres & palabras)

for lk in f["GSUB"].table.LookupList.Lookup:
    for st in lk.SubTable:
        st = getattr(st, "ExtSubTable", st)
        if hasattr(st, "ligatures"):
            for primera in list(st.ligatures):
                st.ligatures[primera] = [lg for lg in st.ligatures[primera] if lg.LigGlyph in usados]
                if not st.ligatures[primera]:
                    del st.ligatures[primera]
f.save(PRE)

op = subset.Options()
op.flavor = "woff2"
op.layout_features = ["liga", "rlig", "calt", "ccmp", "locl"]
op.notdef_outline = True
op.hinting = False
ft = subset.load_font(PRE, op)
s = subset.Subsetter(op)
s.populate(text="abcdefghijklmnopqrstuvwxyz0123456789_", glyphs=usados)
s.subset(ft)
subset.save_font(ft, SALIDA, op)
print(f"{len(usados)} íconos -> {SALIDA}")
print(" ".join(usados), file=sys.stderr)
