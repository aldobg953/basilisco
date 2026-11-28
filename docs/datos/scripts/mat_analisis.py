import csv, sys, collections, re, unicodedata

src = sys.argv[1]

def norm(s):
    s = unicodedata.normalize("NFD", s)
    return "".join(ch for ch in s if unicodedata.category(ch) != "Mn").lower()

with open(src, encoding="utf-8", newline="") as f:
    R = list(csv.DictReader(f))
for r in R:
    r["m"] = int(r["matricula"]); r["ni"] = int(r["primer_ingreso"]); r["eg"] = int(r["egresados"])

def tot(rows):
    return (sum(r["m"] for r in rows), sum(r["ni"] for r in rows), sum(r["eg"] for r in rows))

def show_agg(title, rows, key, top=None):
    g = collections.defaultdict(lambda: [0, 0, 0])
    for r in rows:
        k = r[key]
        g[k][0] += r["m"]; g[k][1] += r["ni"]; g[k][2] += r["eg"]
    items = sorted(g.items(), key=lambda kv: -kv[1][0])
    if top:
        items = items[:top]
    print(f"\n## {title} (por {key}; ordenado por matrícula)")
    print("| {} | Matrícula | NI | Egresados |".format(key))
    print("|---|---:|---:|---:|")
    for k, (m, ni, eg) in items:
        print(f"| {k} | {m:,} | {ni:,} | {eg:,} |")
    m, ni, eg = tot(rows)
    print(f"| TOTAL | {m:,} | {ni:,} | {eg:,} |")

# ---- (1) Vehículos, barcos y aeronaves
print("=== 1. VEHICULOS, BARCOS Y AERONAVES (campo detallado) ===")
veh = [r for r in R if r["campo_detallado"] == "Vehículos, barcos y aeronaves motorizadas"]
print("filas categoria:", len(veh), "tot (m, ni, eg):", tot(veh))
for r in sorted(veh, key=lambda r: -r["m"]):
    print(f"  {r['institucion']} | {r['municipio']} | {r['programa']} | {r['nivel']} | {r['sostenimiento']} | m={r['m']} ni={r['ni']} eg={r['eg']}")
KW = ["aeronaut", "aeroespac", "aviacion", "aviación", "automotriz", "mantenimiento", "aeron", "aerona", "aviac", "aviac"]
print("\n-- palabras clave en programa (cualquier campo):")
KWN = ["aeronaut", "aeroespac", "aviac", "automotr", "mantenimiento", "aeron", "aerona", "vuelo", "piloto"]
kw_rows = [r for r in R if any(k in norm(r["programa"]) for k in KWN)]
print("filas:", len(kw_rows), "tot:", tot(kw_rows))
for r in sorted(kw_rows, key=lambda r: -r["m"]):
    print(f"  {r['institucion']} | {r['municipio']} | {r['programa']} | {r['campo_detallado']} | m={r['m']} ni={r['ni']} eg={r['eg']}")
print("\n-- resumen de keywords por palabra:")
for k in KWN:
    rs = [r for r in R if k in norm(r["programa"])]
    print(f"  {k}: filas={len(rs)} m={sum(x['m'] for x in rs)}")

# ---- (2) grupos clave
GRUPOS = {
    "Ingeniería industrial": ["Ingeniería industrial"],
    "Electrónica/mecatrónica/automatización/mecánica": [
        "Electrónica, automatización y aplicaciones de la mecánica-eléctrica",
        "Mecánica y profesiones afines al trabajo metálico"],
    "Sistemas/software/TIC": [
        "Desarrollo de software", "Informática", "Ciencias computacionales",
        "Desarrollo de hardware", "Soporte y servicios de mantenimiento a las tecnologías de la información y comunicación",
        "Planes multidisciplinarios o generales del campo de innovación en tecnologías de la información y la comunicación"],
}
print("\n=== 2. GRUPOS CLAVE ===")
for g, camps in GRUPOS.items():
    rows = [r for r in R if r["campo_detallado"] in camps]
    print(f"\n### {g}  campos={camps}")
    print("total (m, ni, eg):", tot(rows))
    show_agg(g, rows, "municipio")
    show_agg(g + " - instituciones (top 10)", rows, "institucion", top=10)

# ---- (3) ratios eg/m
print("\n=== 3. RATIO EGRESADOS / MATRICULA (2025-26, transversal) ===")
ratio_camps = ["Ingeniería industrial", "Electrónica, automatización y aplicaciones de la mecánica-eléctrica",
               "Mecánica y profesiones afines al trabajo metálico", "Desarrollo de software", "Informática",
               "Ciencias computacionales", "Vehículos, barcos y aeronaves motorizadas", "Administración de empresas",
               "Derecho", "Enfermería general y obstetricia", "Medicina general", "Arquitectura y urbanismo"]
for c in ratio_camps:
    rs = [r for r in R if r["campo_detallado"] == c]
    m, ni, eg = tot(rs)
    if m:
        print(f"  {c}: m={m} eg={eg} ratio={eg/m:.3f} ni/m={ni/m:.3f}")
    else:
        print(f"  {c}: sin matricula")
m, ni, eg = tot(R)
print(f"  TOTAL ESTATAL: m={m} eg={eg} ratio={eg/m:.3f}")
ratio_camp_all = []
gmap = collections.defaultdict(lambda: [0, 0])
for r in R:
    gmap[r["campo_detallado"]][0] += r["m"]; gmap[r["campo_detallado"]][1] += r["eg"]
for c, (m_, e_) in gmap.items():
    if m_ >= 500:
        ratio_camp_all.append((e_ / m_, c, m_, e_))
ratio_camp_all.sort()
print("  campos con m>=500: ratio mas bajo / mas alto")
for x in ratio_camp_all[:5]:
    print(f"    bajo  {x[0]:.3f} {x[1]} m={x[2]} eg={x[3]}")
for x in ratio_camp_all[-5:]:
    print(f"    alto  {x[0]:.3f} {x[1]} m={x[2]} eg={x[3]}")

# ---- (4) sostenimiento
print("\n=== 4. SOSTENIMIENTO ===")
def sost(rows, label):
    g = collections.defaultdict(lambda: [0, 0, 0, 0])
    for r in rows:
        g[r["sostenimiento"]][0] += r["m"]; g[r["sostenimiento"]][1] += r["ni"]; g[r["sostenimiento"]][2] += r["eg"]; g[r["sostenimiento"]][3] += 1
    M = sum(v[0] for v in g.values()); NI = sum(v[1] for v in g.values()); E = sum(v[2] for v in g.values())
    print(f"  {label}: filas={len(rows)} m={M}  ni={NI}  eg={E}")
    for k, v in g.items():
        print(f"    {k}: m={v[0]} ({v[0]/M*100:.1f}%) ni={v[1]} ({v[1]/NI*100:.1f}%) eg={v[2]} ({v[2]/E*100:.1f}%) eg/m={v[2]/v[0]:.3f}")
sost(R, "TOTAL")
sost([r for r in R if r["campo_detallado"] == "Ingeniería industrial"], "Ingeniería industrial")
sost([r for r in R if r["campo_amplio"] == "Ingeniería, manufactura y construcción"], "Campo amplio Ingeniería, manufactura y construcción")
sost([r for r in R if r["campo_amplio"] == "Tecnologías de la información y la comunicación"], "Campo amplio TIC")

# ---- (5) formación docente / normales / UPN
print("\n=== 5. FORMACION DOCENTE / NORMALES / UPN ===")
inst = collections.Counter(r["institucion"] for r in R if re.search(r"NORMAL|PEDAG", r["institucion"]))
print("instituciones con NORMAL/PEDAG en nombre:", dict(inst))
docentes = [r for r in R if r["campo_detallado"].startswith("Formación docente") or r["campo_detallado"] in ("Ciencias de la educación", "Diseño curricular y pedagogía", "Orientación e intervención educativa")]
print("campos docentes (formación docente + ciencias educación + diseño curricular/pedagogía + orientación educativa):", tot(docentes), "filas", len(docentes))
show_agg("Campo docente", docentes, "institucion")
fd = [r for r in R if r["campo_detallado"].startswith("Formación docente")]
print("formación docente (solo Formación docente*):", tot(fd))
upn_norm = [r for r in R if re.search(r"NORMAL|PEDAG", r["institucion"])]
print("instituciones NORMAL/PEDAG (todas sus carreras):", tot(upn_norm))
show_agg("Normales y UPN - todas sus carreras", upn_norm, "institucion")
print("\n-- sostenimiento en normales/UPN:")
sost(upn_norm, "Normales/UPN")
print("\n-- municipio normales/UPN:")
show_agg("Normales/UPN", upn_norm, "municipio")
