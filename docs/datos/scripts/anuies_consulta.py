#!/usr/bin/env python3
"""Consulta el Anuario ANUIES (https://anuario.anuies.mx/) replicando el payload del portal.

Uso:
  python3 -I anuies_consulta.py municipios  OUTDIR
  python3 -I anuies_consulta.py consulta    OUTDIR CICLO INCLUDE_MUNS MUNS_JSON

  OUTDIR      directorio NUEVO y vacío (cada descarga va en su propio subdirectorio).
  CICLO       p. ej. 2025-2026
  INCLUDE_MUNS 0 o 1 (1 = desagregar por municipio)
  MUNS_JSON   lista JSON de municipios, p. ej. '["CHIHUAHUA","JUAREZ"]'; usa '-' para todos.

Las páginas se guardan como pagina_NNN.json en OUTDIR. Los valores se envían como
campos multipart (UTF-8).
"""
import json
import os
import sys

import requests

URL = "https://anuario.anuies.mx/"
PAGE_SIZE = 3000
MAX_PAGES = 500
NIVELES = ["LICENCIATURA UNIVERSITARIA Y TECNOLÓGICA", "TÉCNICO SUPERIOR"]


def check_outdir(outdir):
    if not os.path.isdir(outdir):
        sys.exit(f"ERROR: {outdir} no existe")
    if os.listdir(outdir):
        sys.exit(f"ERROR: {outdir} no está vacío")


def post(session, fields):
    # Multipart sin archivos: cada campo como (nombre, (None, valor)).
    files = [(k, (None, str(v))) for k, v in fields]
    res = session.post(URL, files=files, timeout=180)
    res.raise_for_status()
    txt = res.text.lstrip("﻿").strip()
    return res, txt


def new_session():
    s = requests.Session()
    s.headers.update({"User-Agent": "Mozilla/5.0 (investigacion academica)"})
    s.get(URL, timeout=60)  # obtiene cookies de sesión si las usa el portal
    return s


def do_municipios(outdir):
    check_outdir(outdir)
    s = new_session()
    fields = [("action", "municipios"), ("entidades[]", "CHIHUAHUA")]
    res, txt = post(s, fields)
    with open(os.path.join(outdir, "municipios_chihuahua.json"), "w", encoding="utf-8") as f:
        f.write(txt)
    data = json.loads(txt)
    print("ok:", data.get("ok"), "| filas:", len(data.get("data") or []))
    for r in (data.get("data") or [])[:200]:
        print(" -", r)


def do_consulta(outdir, ciclo, include_muns, muns_json):
    check_outdir(outdir)
    s = new_session()
    fields = [
        ("action", "consulta"),
        ("ciclo", ciclo),
        ("vars[]", "MATRÍCULA"),
        ("vars[]", "NUEVO INGRESO (NI)"),
        ("vars[]", "EGRESADOS"),
        ("desagSexo", "0"),
        ("desagDiscapacidad", "0"),
        ("desagEdad", "0"),
        ("desagHLI", "0"),
        ("desagProcedencia", "0"),
        ("niProcedencia[]", ""),
        ("includeEnts", "1"),
        ("entMode", "select"),
        ("ents", json.dumps(["CHIHUAHUA"])),
        ("includeMuns", include_muns),
    ]
    if include_muns == "1":
        if muns_json == "-":
            fields.append(("munMode", "all"))
        else:
            fields.append(("munMode", "select"))
            fields.append(("muns", muns_json))
    else:
        fields.append(("munMode", "all"))
    fields += [
        ("includeSos", "0"),
        ("includeAnuies", "0"),
        ("includeSub", "0"),
        ("includeInstitucion", "0"),
        ("includeEscuela", "0"),
        ("includeNivel", "1"),
        ("nivelesVals", json.dumps(NIVELES)),
        ("includeModalidad", "0"),
        ("includePrograma", "0"),
        ("includeStem", "0"),
        # Jerarquía de campos: amplio > específico > detallado
        ("includeCampoAmplio", "1"),
        ("includeCampoEspecifico", "1"),
        ("includeCampoDetallado", "1"),
        ("includeCampoUnitario", "0"),
    ]

    with open(os.path.join(outdir, "params.json"), "w", encoding="utf-8") as f:
        json.dump({"url": URL, "ciclo": ciclo, "includeMuns": include_muns,
                   "muns": muns_json, "pageSize": PAGE_SIZE, "fields": fields},
                  f, ensure_ascii=False, indent=2)

    page = 1
    total_rows = 0
    while page <= MAX_PAGES:
        pf = fields + [("pageSize", PAGE_SIZE), ("page", page), ("maxRows", PAGE_SIZE)]
        res, txt = post(s, pf)
        if res.status_code != 200 or not txt.startswith("{"):
            print("ERROR HTTP", res.status_code, "respuesta:", txt[:300])
            sys.exit(1)
        data = json.loads(txt)
        path = os.path.join(outdir, f"pagina_{page:03d}.json")
        with open(path, "w", encoding="utf-8") as f:
            f.write(txt)
        if not data.get("ok"):
            print("ERROR del portal:", data.get("error"))
            sys.exit(1)
        rows = data.get("rows") or []
        total_rows += len(rows)
        print(f"pagina {page}: filas={len(rows)} meta={data.get('meta')}")
        if page == 1:
            print("dims:", data.get("dims"))
            print("cols:", [c.get("key") for c in (data.get("cols") or [])])
        meta = data.get("meta") or {}
        if not meta.get("hasMore"):
            break
        page += 1
    print("total filas recibidas:", total_rows, "| paginas:", page)


if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    if sys.argv[1] == "municipios":
        do_municipios(sys.argv[2])
    elif sys.argv[1] == "consulta" and len(sys.argv) == 6:
        do_consulta(sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5])
    else:
        sys.exit(__doc__)
