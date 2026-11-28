"""Verifica que cada PDA extraido aparezca (como prefijo de 50 caracteres alfanumericos) en el texto fuente.
Uso: python3 -I verifica_pda.py <pda.json> <fase_a:texto_a> [<fase_b:texto_b> ...]
Ej.: verifica_pda.py pda_fase3_fase4.json fase3:f3.txt fase4:f4.txt
"""
import json
import re
import sys
import unicodedata


def squash(s):
    s = unicodedata.normalize("NFKD", s)
    s = "".join(c for c in s if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]", "", s.lower())


def walk(node, path, out):
    if isinstance(node, dict):
        for k, v in node.items():
            if k == "pda":
                for g, lst in v.items():
                    for t in lst:
                        out.append((path, g, t))
            else:
                walk(v, path + [k], out)
    elif isinstance(node, list):
        for i, v in enumerate(node):
            walk(v, path, out)


def main():
    data = json.load(open(sys.argv[1], encoding="utf-8"))
    for spec in sys.argv[2:]:
        fase, txt = spec.split(":", 1)
        src = squash(open(txt, encoding="utf-8", errors="ignore").read())
        items = []
        walk(data[fase], [fase], items)
        miss = [(p, g, t) for p, g, t in items if squash(t)[:int(__import__("os").environ.get("PFX","50"))] not in src]
        print(fase, "PDA:", len(items), "no encontrados en texto:", len(miss))
        for p, g, t in miss[:6]:
            print("   -", "/".join(p), "grado", g, ":", t[:90])


main()
