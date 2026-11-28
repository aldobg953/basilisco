import re
import sys

# Uso: python3 -I nem_buscar.py <archivo_txt_pdftotext_layout> <regex>
# Imprime, por cada coincidencia: página PDF (indice de \f), número impreso (si se detecta) y la línea.
ruta, patron = sys.argv[1], sys.argv[2]
texto = open(ruta, encoding="utf-8", errors="replace").read()
paginas = texto.split("\f")
rx = re.compile(patron, re.IGNORECASE)
for i, pag in enumerate(paginas, start=1):
    impreso = None
    for linea in reversed(pag.strip().splitlines()[-6:]):
        m = re.fullmatch(r"\s*(\d{1,3})\s*", linea)
        if m:
            impreso = m.group(1)
            break
    for linea in pag.splitlines():
        if rx.search(linea):
            print(f"pdf_p{i}|impreso_{impreso}| {linea.strip()[:160]}")
