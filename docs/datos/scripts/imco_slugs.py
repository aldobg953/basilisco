"""Extrae los nombres de las 65 carreras del JSON embebido en la pagina 'mejor pagadas' de IMCO
y emite slugs URL (uno por linea). Uso: python3 -I imco_slugs.py <html> """
import sys, re, json

html = open(sys.argv[1], encoding="utf-8").read()
m = re.search(r'\\"mas\\":\{\\"name\\":.*?\\"data\\":(\{.*?\})\}', html)
raw = m.group(1).replace('\\"', '"')
data = json.loads(raw)
for name, (rank, val) in data.items():
    slug = name.lower().replace(" ", "_")
    print(f"{slug}\t{name}\t{rank}\t{val}")
