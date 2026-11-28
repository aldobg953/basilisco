#!/usr/bin/env python3
"""Une las partes de PDA (Fase 3 y Fase 4) en un unico JSON con fuentes.

Uso: python3 -I merge_pda_fase34.py <parte_f3.json> <parte_f4_lenguajes.json> <parte_f4_saberes.json> <salida.json>
"""
import json
import sys

f3_path, f4l_path, f4s_path, out_path = sys.argv[1:5]

with open(f3_path, encoding="utf-8") as fh:
    f3 = json.load(fh)
with open(f4l_path, encoding="utf-8") as fh:
    f4l = json.load(fh)
with open(f4s_path, encoding="utf-8") as fh:
    f4s = json.load(fh)

fase3 = {
    "lenguajes": f3["lenguajes"],
    "saberes_pensamiento_cientifico": f3["saberes_pensamiento_cientifico"],
}
fase4 = {
    "lenguajes": f4l["lenguajes"],
    "saberes_pensamiento_cientifico": f4s["saberes_pensamiento_cientifico"],
}

URL_F3 = "https://educacionbasica.sep.gob.mx/wp-content/uploads/2025/Plan_y_programas_de_estudio_2025/WEB%20FASE%203-2025.pdf"
URL_F4 = "https://educacionbasica.sep.gob.mx/wp-content/uploads/2025/Plan_y_programas_de_estudio_2025/WEB%20FASE%204-2025.pdf"
FUENTE_F3 = "SEP, Programa de Estudio para la Educación Primaria: Programa Sintético de la Fase 3 (2025), PDF de 91 págs."
FUENTE_F4 = "SEP, Programa de Estudio para la Educación Primaria: Programa Sintético de la Fase 4 (2025), PDF de 99 págs."

fuentes = [
    {"dato": "PDA de Lenguajes (Fase 3), 26 contenidos, 1º y 2º de primaria",
     "fecha": "2025-10-14 (CreationDate del PDF); HTTP last-modified 2025-10-15",
     "fuente": FUENTE_F3, "url": URL_F3,
     "paginas": "PDF pp. 26-36 (págs. impresas 24-34)"},
    {"dato": "Contenidos y PDA de Saberes: Ciencias (Fase 3), 8 contenidos, 1º y 2º",
     "fecha": "2025-10-14 (CreationDate del PDF); HTTP last-modified 2025-10-15",
     "fuente": FUENTE_F3, "url": URL_F3,
     "paginas": "PDF pp. 42-46 (págs. impresas 40-44)"},
    {"dato": "Contenidos y PDA de Saberes: Matemáticas (Fase 3), 8 contenidos (el 3º contenido no tiene PDA de 1º), 1º y 2º",
     "fecha": "2025-10-14 (CreationDate del PDF); HTTP last-modified 2025-10-15",
     "fuente": FUENTE_F3, "url": URL_F3,
     "paginas": "PDF pp. 47-50 (págs. impresas 45-48)"},
    {"dato": "PDA de Lenguajes (Fase 4), 25 contenidos, 3º y 4º de primaria",
     "fecha": "2025-10-14 (CreationDate del PDF); HTTP last-modified 2025-10-15",
     "fuente": FUENTE_F4, "url": URL_F4,
     "paginas": "PDF pp. 26-38 (págs. impresas 24-36)"},
    {"dato": "Contenidos y PDA de Saberes: Ciencias (Fase 4), 10 contenidos, 3º y 4º",
     "fecha": "2025-10-14 (CreationDate del PDF); HTTP last-modified 2025-10-15",
     "fuente": FUENTE_F4, "url": URL_F4,
     "paginas": "PDF pp. 44-49 (págs. impresas 42-47)"},
    {"dato": "Contenidos y PDA de Saberes: Matemáticas (Fase 4), 9 contenidos, 3º y 4º",
     "fecha": "2025-10-14 (CreationDate del PDF); HTTP last-modified 2025-10-15",
     "fuente": FUENTE_F4, "url": URL_F4,
     "paginas": "PDF pp. 50-53 (págs. impresas 48-51)"},
    {"dato": "SHA-256 del PDF Fase 3 descargado (18e69257...a925b9)",
     "fecha": "2026-11-28 (fecha de descarga)",
     "fuente": FUENTE_F3, "url": URL_F3,
     "paginas": "PDF completo (91 págs.)"},
    {"dato": "SHA-256 del PDF Fase 4 descargado (84eacf02...1e26)",
     "fecha": "2026-11-28 (fecha de descarga)",
     "fuente": FUENTE_F4, "url": URL_F4,
     "paginas": "PDF completo (99 págs.)"},
]

salida = {"fase3": fase3, "fase4": fase4, "fuentes": fuentes,
          "notas": ["Números de página PDF; la página impresa es PDF menos 2.",
                    "Fase 3: claves de PDA '1' y '2' = 1º y 2º grado. Fase 4: claves '3' y '4' = 3º y 4º grado.",
                    "Textos transcritos a partir del PDF con maquetación en tabla; pueden existir errores menores de columna que conviene revisar."]}

with open(out_path, "w", encoding="utf-8") as fh:
    json.dump(salida, fh, ensure_ascii=False, indent=2)

def cuenta(bloque):
    """Cuenta contenidos y PDA por campo/materia y grado."""
    res = {}
    for campo, val in bloque.items():
        if isinstance(val, dict) and "contenidos" in val:
            subs = {"contenidos": val["contenidos"]}
        else:
            subs = val  # p. ej. saberes -> {"matematicas": [...], "ciencias": [...]}
        for sub, items in subs.items():
            if sub == "contenidos" and isinstance(items, list):
                clave = campo
            elif isinstance(items, list):
                clave = f"{campo}/{sub}"
            else:
                continue
            n_pda = {}
            for it in items:
                for g, lst in it["pda"].items():
                    n_pda[g] = n_pda.get(g, 0) + len(lst)
            res[clave] = {"contenidos": len(items), "pda_por_grado": n_pda}
    return res

print(json.dumps({"fase3": cuenta(fase3), "fase4": cuenta(fase4)}, ensure_ascii=False, indent=1))
