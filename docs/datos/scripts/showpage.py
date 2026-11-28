import sys

# Uso: python3 -I showpage.py ruta/out.txt PAGINA_INI [PAGINA_FIN]
path = sys.argv[1]
ini = int(sys.argv[2])
fin = int(sys.argv[3]) if len(sys.argv) > 3 else ini
with open(path, encoding="utf-8", errors="replace") as f:
    pages = f.read().split("\f")
for p in range(ini, fin + 1):
    print(f"===== PAGINA PDF {p} =====")
    print(pages[p - 1])
