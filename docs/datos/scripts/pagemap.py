import sys

# Uso: python3 -I pagemap.py ruta/out.txt PATRON1 [PATRON2 ...]
# Imprime pagina PDF (1-based, por form feed), linea y la linea completa que contiene el patron.
path = sys.argv[1]
pats = [p.lower() for p in sys.argv[2:]]
with open(path, encoding="utf-8", errors="replace") as f:
    text = f.read()
pages = text.split("\f")
for pi, page in enumerate(pages, start=1):
    for li, line in enumerate(page.splitlines(), start=1):
        low = line.lower()
        if any(p in low for p in pats):
            print(f"p{pi} l{li}: {line.rstrip()}")
