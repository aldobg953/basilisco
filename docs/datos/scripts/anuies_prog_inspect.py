import re
import sys

path = sys.argv[1]
pat = re.compile(r"FormData|\.append\(|fetch\(|includeEnts|includeMunicipios|includeInstituciones|includeProgramas|includeCampoDetallado|action|pageSize|entMode|ciclo|exportFullXLSX|nivelesVals|vars\[", re.I)
with open(path, encoding="utf-8", errors="replace") as f:
    text = f.read()
seen = 0
last_end = -1
for m in pat.finditer(text):
    if m.start() < last_end:
        continue
    s = max(0, m.start() - 150)
    e = min(len(text), m.end() + 150)
    print("---", m.start())
    print(text[s:e].replace("\n", " "))
    last_end = e
    seen += 1
    if seen > 150:
        break
print("TOTAL_SHOWN", seen)
