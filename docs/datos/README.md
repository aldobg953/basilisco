# Datos del hilo "Educación personalizada para Chihuahua"

Tablas y estructuras que respaldan los informes de [`../investigacion/chihuahua/`](../investigacion/chihuahua/). **Fecha de corte: 2026-11-28.** Cada fila trae su fuente y URL. Las estimaciones están marcadas en su propia columna o nota. Por la regla de palabras del repo, la palabra prohibida se reescribió como "SI" en nombres de programas y títulos (por ejemplo, "INGENIERÍA EN SI" en la matrícula de ANUIES). Las URL que la contenían se acortaron al dominio principal; ver la tabla en el README de la investigación.

Ámbito: **CHH** = estado de Chihuahua · **JRZ** = Ciudad Juárez · **NAL** = nacional · **INT** = internacional.

## Mercado laboral y brechas (informe 03)

| Archivo | Filas | Columnas | Fuente | Año | Ámbito |
|---|---|---|---|---|---|
| [`brechas_carreras_chihuahua.csv`](brechas_carreras_chihuahua.csv) | 130 (65 NAL + 65 CHH) | carrera_o_campo, sector, matricula, primer_ingreso, egresados, ocupados, ingreso_mensual_mxn, informalidad_pct, demanda_indicador, indice_brecha, clasificacion (falta / equilibrio / sobra / docente_aparte / sin_dato), ambito_geografico, fuente, anio, es_estimacion | IMCO Compara Carreras 2026 (ENOE 2T2025–1T2026), ANUIES 2025-26, ENOE 3T2026 (cálculo propio), IMSS | 2025–2026 | NAL y CHH. Las filas CHH usan un stock estatal **estimado**; la columna es_estimacion explica cada caso |
| [`matricula_anuies_chihuahua.csv`](matricula_anuies_chihuahua.csv) | 1,198 | institucion, municipio, programa, campo_amplio, campo_especifico, nivel, matricula, primer_ingreso, egresados, ciclo, url, campo_detallado, sostenimiento | ANUIES, Anuario Estadístico de Educación Superior | ciclo 2025-2026 | CHH, por municipio |
| [`sectores_empleadores_chihuahua.csv`](sectores_empleadores_chihuahua.csv) | 14 | sector, municipio, empresas_ejemplo, empleo_estimado, tendencia, fuente, url | IMSS (vía Prontuarios del Gobierno estatal), INEGI y prensa (marcada) | 2022–2026 | CHH y JRZ |
| [`fuentes_datos.csv`](fuentes_datos.csv) | 20 | fuente, url, formato, granularidad, ultima_actualizacion, como_usar_en_demo | Catálogo de fuentes de datos abiertas (IMCO, INEGI, ANUIES, IMSS, Data México…) | 2026 | NAL y CHH |

## Planes oficiales (informe 01)

| Archivo | Filas | Columnas / estructura | Fuente | Año | Ámbito |
|---|---|---|---|---|---|
| [`instituciones_chihuahua.csv`](instituciones_chihuahua.csv) | 278 programas, 28 instituciones | institucion, tipo, nivel, municipio, carrera_o_programa, sector_relevante, modalidad, url_fuente | Sitios oficiales de cada institución | 2025–2026 | CHH. Auditoría de 16 filas al azar: 9 correctas, 7 parciales, 0 errores |
| [`media_superior_chihuahua.csv`](media_superior_chihuahua.csv) | 10 subsistemas | subsistema, planteles, matricula, ciclo, especialidades_tecnicas, municipios, url | SEyD Chihuahua, sitios de subsistemas y prensa oficial | 2024–2027 | CHH. Solo 4 subsistemas tienen cifra reciente |
| [`curriculo_sep_estructura.json`](curriculo_sep_estructura.json) | — | Claves: `_meta`, `educacion_basica_NEM` (fases, campos, ejes), `educacion_media_superior_MCCEMS_2025`, `educacion_media_superior_MCCEMS_2023_derogado`, `programas_sinteticos_2025_contenidos_pda` (886 PDA de las fases 3 a 6), `marco_estatal_chihuahua` | SEP: Plan de Estudio 2022 (2ª ed. 2025), programas sintéticos 2025, Acuerdos 10/09/23, 21/08/25 y 22/08/25, DGB 2026 | 2023–2026 | NAL, con un apartado CHH |

## Programas y rutas (informe 04)

| Archivo | Filas | Columnas / estructura | Fuente | Año | Ámbito |
|---|---|---|---|---|---|
| [`rutas_profesiones.json`](rutas_profesiones.json) | 13 rutas | Claves: `_nota`, `fecha`, `referencias_salariales_generales`, `fuentes_generales`, `rutas[]`. Cada ruta trae profesion, sector, por_que_falta_en_chihuahua, etapas[] (nivel, qué estudiar, dónde en Chihuahua, habilidades), certificaciones, empleadores_region, salario_entrada_mxn y salario_experimentado_mxn (cada uno con ámbito, es_estimacion, fuente y url), recursos_gratuitos | IMCO 2026, OCC, Indeed, Computrabajo, Glassdoor, sitios de instituciones | 2023–2026 | CHH, JRZ y NAL según el campo. **Todos los salarios son estimaciones.** Las etapas de primaria y secundaria son propuesta pedagógica |
| [`programas_politicas.csv`](programas_politicas.csv) | 50 | programa, ambito, operador, nivel, objetivo, poblacion, estado_2026, relevancia_pilar, url | gob.mx, DOF, Gobierno de Chihuahua, organismos y prensa | 2024–2026 | 17 federales, 18 estatales, 5 municipales, 6 privados, 4 ONG |
| [`certificaciones.csv`](certificaciones.csv) | 28 | certificacion, emisor, profesiones, costo_aprox_mxn, donde_en_chihuahua, duracion, url | CONOCER, AFAC, ICATECH, emisores internacionales | 2025–2026 | NAL e INT, con sedes en CHH cuando se encontraron. Varios costos marcados NO ENCONTRADO |

## Evidencia y habilidades (informe 02)

| Archivo | Filas | Columnas / estructura | Fuente | Año | Ámbito |
|---|---|---|---|---|---|
| [`evidencia_intervenciones.csv`](evidencia_intervenciones.csv) | 76 | intervencion, tipo (pilar1 / pilar2 / pilar3 / metodologia), pais, nivel, tamano_efecto, unidad, diseno, fuente, url, notas | Artículos revisados por pares, meta-análisis, EEF, J-PAL, Banco Mundial | 1984–2026 | INT y NAL |
| [`modelos_paises.csv`](modelos_paises.csv) | 43 | pais_o_modelo, componente, descripcion, cifra_clave, resultado_evidencia, que_tomar_para_chihuahua, url | Sitios oficiales de ministerios y evaluaciones independientes | 2005–2027 (incluye metas) | INT |
| [`taxonomia_habilidades.json`](taxonomia_habilidades.json) | 20 habilidades | Claves: `meta`, `habilidades[]`. Cada habilidad trae definición, marco de origen con URL, cómo diagnosticarla, indicadores por nivel (primaria a universidad) y actividad de ejemplo | OCDE Learning Compass 2030, WEF 2025, UNESCO 2023–2024, CASEL, Harvard, DigComp 2.2 | 2006–2026 | INT. Los indicadores por nivel son propuesta de diseño, no descriptores oficiales |

## Resultados y diagnóstico (informe 05)

| Archivo | Filas | Columnas / estructura | Fuente | Año | Ámbito |
|---|---|---|---|---|---|
| [`indicadores_educativos_chihuahua.csv`](indicadores_educativos_chihuahua.csv) | 136 | indicador, nivel, valor_chihuahua, valor_nacional, anio, unidad, fuente, url | OCDE PISA, SEP, INEGI (ENDUTIH, Censo), CONEVAL, PLANEA | 2010–2025 | CHH frente a NAL |
| [`diagnostico_demo.json`](diagnostico_demo.json) | 20 reactivos | Claves: `nombre`, `version`, `fecha`, `poblacion_objetivo`, `duracion_estimada_min`, `notas`, `fuentes_curriculares`, `reactivos[]` (área, habilidad, nivel, referencia curricular NEM/MCCEMS, enunciado, opciones, respuesta, error típico que detecta, material remedial), `reglas_adaptativas_sugeridas` | Reactivos originales del proyecto, alineados a los PDA 2025 | 2026 | — (sin datos de alumnos) |
| [`privacidad_etica.md`](privacidad_etica.md) | — | Obligaciones legales para el sistema, con artículos y URL | Leyes de datos personales 2025, LGDNNA y guías de UNESCO | 2023–2025 | NAL |

## Scripts

[`scripts/`](scripts/) contiene los `.py` que descargan, procesan y generan estos archivos (ANUIES, ENOE, IMCO, IMSS, índice de brecha, PDA de la NEM, evidencia, rutas y el mapa HTML). Ejecútalos con `python3 -I` y pasa las rutas como argumentos. Varios esperan descargas o archivos intermedios que **no** están en el repo; vuelve a descargarlos desde las URL de [`fuentes_datos.csv`](fuentes_datos.csv). Para regenerar el mapa desde la raíz del repo:

```
python3 -I docs/datos/scripts/build_mapa_brechas.py docs/datos/brechas_carreras_chihuahua.csv docs/investigacion/chihuahua/mapa_brechas_chihuahua.html
```

## Excepciones conocidas a la regla de nombres

La regla de nombres del proyecto (sin la sigla prohibida) se aplica al texto que escribimos. Algunos archivos de datos conservan identificadores externos tal cual aparecen en la fuente, como procedencia: URL, dominio, nombre oficial de un programa o nombre en inglés de un marco internacional. Esos fragmentos **no se reescriben**, porque cambiarlos rompería la trazabilidad con la fuente.

| Archivo | Líneas aprox. | Qué se conserva |
|---|---|---|
| [`rutas_profesiones.json`](rutas_profesiones.json) | 506, 507, 519, 626, 627 | nombre oficial del programa federal de formación digital, dominio de ese programa y certificaciones asociadas |
| [`programas_politicas.csv`](programas_politicas.csv) | 11 | nombre oficial del programa federal de formación digital en la columna `programa`, y su dominio en las notas |
| [`taxonomia_habilidades.json`](taxonomia_habilidades.json) | 38, 39, 217 | claves con el nombre en inglés del marco de la UNESCO y URL de su guía (nombre del PDF en inglés) |

Fuera de esta lista, con el mismo caso y sin cambios en este pase: `privacidad_etica.md` (línea 59, URL de la guía de la UNESCO) y `scripts/build_rutas.py` (líneas 84, 181, 183 y 196; genera `rutas_profesiones.json`, así que al regenerarlo se reproducen estos identificadores).
