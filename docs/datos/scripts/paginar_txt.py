import sys

# Uso: python3 -I paginar_txt.py <entrada.txt> <salida.txt>
# Antepone a cada línea el número de página (contando saltos de página \f).
src, dst = sys.argv[1], sys.argv[2]
with open(src, encoding="utf-8", errors="replace") as f:
    text = f.read()
pagina = 1
out = []
for linea in text.split("\n"):
    partes = linea.split("\f")
    for i, parte in enumerate(partes):
        if i > 0:
            pagina += 1
        if parte.strip() or i == 0:
            out.append(f"[p{pagina}] {parte.rstrip()}")
with open(dst, "w", encoding="utf-8") as f:
    f.write("\n".join(out) + "\n")
print("paginas:", pagina, "lineas:", len(out))
