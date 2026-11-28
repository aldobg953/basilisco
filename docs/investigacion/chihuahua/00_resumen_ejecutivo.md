# Resumen ejecutivo — Educación que se ajusta a cada estudiante y a lo que necesita su ciudad (Chihuahua)

Fecha de corte: 2026-11-28. Investigación con 5 frentes: planes oficiales, modelos internacionales, mercado laboral, programas y rutas, y resultados. Cada cifra de este resumen tiene su URL en el informe detallado que se indica. Lo marcado **(est.)** es una estimación o depende de un supuesto. **Nada de esto sustituye la lectura de la sección PENDIENTE de cada informe.**

## 1. El problema, con datos

| Dato | Valor | Fuente / informe |
|---|---|---|
| PISA 2025 México: matemáticas / lectura / ciencias / resolución computacional | 388 / 408 / 414 / 453 (OCDE: 463 / 461 / 482 / 500) | OCDE Vol. I, Tabla I.1 → 05 |
| Alumnos que llegan al Nivel 2 en matemáticas, PISA 2025 | 30% en México vs 65% en la OCDE | Nota país OCDE → 05 |
| Uso semanal de chatbots de SI para estudiar / planifican cómo estudiar | 47% / 37% (el 37% es igual al promedio OCDE: no es brecha de Chihuahua) | PISA 2025 → 05 |
| Pensamiento creativo, PISA 2022 | 29/60 (OCDE 33) | OCDE → 02, 05 |
| Rezago educativo, Chihuahua 2024 | 16.6% (nacional 18.6%); subió mientras el nacional bajó | CONEVAL/INEGI → 05 |
| Abandono en media superior, Chihuahua 2023-24 | 10.7% (nacional 11.3%) | SEP → 05 |
| Eficiencia terminal en media superior, Chihuahua | 72.1% (nacional 76.3%) | INEGI → 05 |
| PLANEA 6º 2018, alumnos en nivel I de matemáticas | Chihuahua 63.7% vs 59.1% nacional | PLANEA → 05 |
| Escuelas multigrado | 2,358 (44% de básica) | → 05 |
| Hablantes de lengua indígena | 110,498 (3.1%) | INEGI → 05 |
| Hogares con internet, Chihuahua 2025 | 79.7% (nacional 78.3%) | ENDUTIH → 05 |
| Evaluación externa independiente | **Ninguna**: Mejoredu se extinguió (DOF 20-dic-2024) y desde 2023 no se publican los resultados de la Evaluación Diagnóstica | → 01, 05 |

**Lectura:** no hay datos públicos recientes de aprendizaje por escuela. El pilar 3 llena exactamente ese hueco.

## 2. Planes oficiales vigentes (→ informe 01)
- **Educación básica:** Plan de Estudio 2022 de la NEM, 2ª ed. 2025 (6 fases, 4 campos formativos, 7 ejes articuladores) y programas sintéticos 2025. Hay **886 PDA de las fases 3 a 6** extraídos a [`datos/curriculo_sep_estructura.json`](../../datos/curriculo_sep_estructura.json), listos para mapear cada error del diagnóstico a un contenido oficial.
- **Evaluación:** el Acuerdo 10/09/23 no usa la asistencia como criterio. En secundaria se repite el grado con 5 o más disciplinas no acreditadas. El Plan propone "trabajar con el error", pero admite que la evaluación formativa "no se puede formalizar". **El tutor entra en ese hueco.**
- **Media superior:** el Acuerdo 21/08/25 (DOF 15-ago-2025) derogó el MCCEMS 2023 y el Acuerdo 22/08/25 creó el **Bachillerato Nacional** (General y Tecnológico). Da doble certificado, de terminación y técnico. El Bachillerato General 2026 suma 3,740 h y 374 créditos, de los cuales 2,100 h son del currículum fundamental.
- **Chihuahua:** CECyTECH tiene 52 planteles y 16,336 alumnos; CONALEP tiene 8 planteles. La cobertura en media superior es de 77.7%. Hay **278 programas de 28 instituciones** de nivel superior en [`datos/instituciones_chihuahua.csv`](../../datos/instituciones_chihuahua.csv).
- **Huecos:** el PED 2022-2027, el Programa Sectorial y el PEES no tienen orientación vocacional individual ni hablan de SI. El Plan 2022 critica la "extracción de datos" de las plataformas de SI, así que **la privacidad es requisito de diseño, no un extra**.

## 3. Brechas de talento en Chihuahua (→ informe 03, `mapa_brechas_chihuahua.html`)
- **Oferta:** 142,586 alumnos de licenciatura y TSU (ANUIES 2025-26, +5.8% anual), 36,813 de primer ingreso y 21,139 egresados. Juárez concentra el 44%.
> **No usar en el pitch** (ver `docs/pitch/cifras.md` §3).
- **Estructura:** la manufactura emplea al 28.6% de los ocupados (16.2% nacional, ENOE 3T2026, cálculo propio). Los ingenieros ganan una mediana de $20,000/mes, 25% más que a nivel nacional.
- **Demanda formal:** el empleo en manufactura del IMSS cayó de 502,009 a 468,286 puestos (dic-2022 → dic-2025). En 2026 hay una recuperación leve, con 972,447 asegurados totales (oct-2026).
> **No usar en el pitch** (ver `docs/pitch/cifras.md` §3).
- **Faltan (est.):** Contabilidad y fiscalización, Construcción e ingeniería civil, Ingeniería de procesos químicos, Electricidad y energía, Medicina, Enfermería, Desarrollo de software.
- **Sobran (est.):** Terapia y rehabilitación, Criminología, Nutrición, Negocios y comercio, Psicología, Gastronomía.
- **Advertencia:** Ingeniería industrial, Electrónica/automatización y Aeronáutica cambian de clasificación según el supuesto de stock estatal de profesionistas (3.18% del nacional). **No las presentes como "sobran" en el pitch.** Presenta el índice como prototipo de metodología, no como dato oficial.
- **Industria (cifras de prensa):** el clúster aeroespacial reporta "más de 17 mil empleos" a octubre de 2025 (Alto Nivel) (B; prensa). Otras cifras de prensa, sin conciliar, dan 16 mil (jun-2025) y más de 19 mil sin fecha; no se usa un rango. Juárez perdió 11,309 empleos de maquila entre ene y oct de 2025. La cifra de "3,000 ingenieros/año vs 1,700 egresados" **no se pudo verificar: no usarla**.

## 4. Rutas por profesión y programas (→ informe 04)
- **13 rutas** en [`datos/rutas_profesiones.json`](../../datos/rutas_profesiones.json), de primaria a primer empleo: mecatrónica, mantenimiento de aeronaves (AFAC), software/SI, soldadura/CNC, enfermería, energías renovables, calidad, electrónica/semiconductores, ciberseguridad, dispositivos médicos, agrotecnología, logística/comercio exterior e ingeniería aeroespacial. Todos los salarios son **estimaciones** con su ámbito (Chihuahua, Juárez o nacional) y URL. Por ejemplo, ingeniería aeroespacial en Chihuahua va de $18,000 de entrada a $22,500 con experiencia (est.), y calidad en Juárez de $17,720 a $29,000 (est.).
- **Oferta nueva:** la UACH tiene Ingeniería Aeroespacial con doble titulación (NMSU / IMT Mines Albi) y la UPCH, Ingeniería Aeronáutica. CONALEP abre en 2026 Enfermería, Ciencia de Datos y SI, y Microelectrónica y Semiconductores.
- **Programas y becas:**
  - **Plan México:** meta de 150 mil profesionistas y técnicos al año.
  - **IMCO:** proyecta cerca de 300 mil técnicos menos a 2050.
  - **Beca Rita Cetina:** primaria, $2,500 anuales por niña o niño (uniformes y útiles); secundaria, $1,900 por familia más $700 por cada hijo inscrito en secundaria a partir del segundo (sin periodicidad en la página). Media superior: $1,900 bimestrales, pero es la Beca Universal Benito Juárez, no Rita Cetina.
  - **Jóvenes Construyendo el Futuro 2026:** $9,582.47.
  - **Formación dual en Chihuahua:** convenio CECyTECH–Coparmex 2025-2030.
  - **CENALTEC:** maquinado con certificación NIMS.
  - **ICATECH:** certificación EC0076 / EC0217 en $4,400.
- **50 programas** en [`datos/programas_politicas.csv`](../../datos/programas_politicas.csv) y certificaciones en [`datos/certificaciones.csv`](../../datos/certificaciones.csv).

## 5. Qué funciona: evidencia (→ informe 02)

| Hallazgo | Efecto | Implicación de diseño |
|---|---|---|
| GPT-4 sin límites en un RCT en Turquía (Bastani 2025, PNAS) | +48% en la práctica, **−17%** en el examen sin SI | **El tutor nunca da la respuesta.** Usa pistas socráticas y práctica sin SI. |
| Tutor con SI y docente, Nigeria (Banco Mundial) | 0.31 SD en 6 semanas, ~USD 48/alumno | La supervisión docente forma parte del producto. |
| Tutor CoPilot (Stanford) | +4 pp de dominio | Pilar 3: la SI asiste al docente. |
| Khanmigo | 0.06–0.08 SD/año (0.049 en la tabla) | La personalización sola no basta. |
| Tutoría a escala | 0.55 SD con <100 alumnos → 0.14 SD con 1,000+ | Hay que medir la caída al escalar el piloto. |
| EEF Toolkit | Metacognición +8 meses, feedback +6, tutoría individual +5 | Priorizar metacognición: es el "superhumano". |
| Información de salarios y empleabilidad (RD, Chile, México, Georgia) | Efectos pequeños pero muy baratos | Respalda el pilar 2: guiar con datos, sin imponer. |
| Coaching docente (Kraft et al.) | +0.49 en práctica docente, +0.18 en aprendizaje | Pilar 3: acompañar, no castigar. |

76 intervenciones están en [`datos/evidencia_intervenciones.csv`](../../datos/evidencia_intervenciones.csv) y 43 modelos de países (Finlandia, Singapur, Estonia, Corea, dual alemán/suizo, Gatsby, P-TECH, Ceibal, Sobral…) en [`datos/modelos_paises.csv`](../../datos/modelos_paises.csv). Corea retiró en ago-2025 el estatus oficial de sus libros de texto con SI, una lección de despliegue apresurado.

## 6. "Superhumanos, no superestudiantes": taxonomía de habilidades
[`datos/taxonomia_habilidades.json`](../../datos/taxonomia_habilidades.json) reúne **20 habilidades** con marco de origen verificado (OCDE Learning Compass 2030, WEF 2025, UNESCO SI 2024, CASEL, funciones ejecutivas de Harvard, DigComp). Cada una trae cómo diagnosticarla e indicadores de primaria a universidad: lectoescritura, razonamiento matemático, **metacognición**, **funciones ejecutivas**, pensamiento crítico (incluida la SI), creatividad, pensamiento computacional, **alfabetización en SI**, datos, autogestión emocional, empatía, colaboración, ética, resiliencia, aprendizaje continuo, liderazgo, **gestión de carrera**, **agencia**, pensamiento sistémico y ciudadanía.
Según el WEF 2025, el 39% de las habilidades cambiará a 2030 (40% en México). Los indicadores por nivel son propuesta de diseño, no descriptores oficiales.

## 7. Para la demo (datos listos)
1. **Mapa de brechas:** [`mapa_brechas_chihuahua.html`](mapa_brechas_chihuahua.html) (48 campos; se regenera con `python3 -I docs/datos/scripts/build_mapa_brechas.py docs/datos/brechas_carreras_chihuahua.csv docs/investigacion/chihuahua/mapa_brechas_chihuahua.html` (desde la raíz del repo)). La matrícula detallada está en [`datos/matricula_anuies_chihuahua.csv`](../../datos/matricula_anuies_chihuahua.csv) (1,198 filas).
2. **Diagnóstico:** [`datos/diagnostico_demo.json`](../../datos/diagnostico_demo.json) trae 20 reactivos originales (primaria alta, secundaria, bachillerato y habilidades del futuro). Cada uno incluye el error típico que detecta, material remedial y su PDA de la NEM.
3. **Ruta profesional:** [`datos/rutas_profesiones.json`](../../datos/rutas_profesiones.json) + [`datos/instituciones_chihuahua.csv`](../../datos/instituciones_chihuahua.csv) + [`datos/certificaciones.csv`](../../datos/certificaciones.csv).
4. **Ética y legal:** [`datos/privacidad_etica.md`](../../datos/privacidad_etica.md). La autoridad sucesora del INAI es la Secretaría Anticorrupción y Buen Gobierno. No hay edad legal de consentimiento para menores en la LFPDPPP, así que conviene pedir consentimiento parental. No hay lineamiento SEP vinculante sobre SI.

## 8. Límites que hay que decir en voz alta
- El índice de brecha usa un stock estatal de profesionistas **estimado**. IMCO no publica datos por entidad.
- No hay vacantes por carrera en Chihuahua, ni salarios oficiales por profesión.
- No se pudo acceder directo al IMSS (503) ni al Observatorio Laboral (certificado vencido).
- PLANEA solo tiene datos de 6º de primaria (2018). No hay datos recientes de aprendizaje por entidad.
- La auditoría de `instituciones_chihuahua.csv` (16 filas al azar) dio 9 correctas, 7 parciales y 0 errores.

## Índice de archivos
- [`01_planes_oficiales.md`](01_planes_oficiales.md) · `02_modelos_internacionales_y_evidencia.md` · `03_mercado_laboral_y_brechas.md` · `04_politicas_programas_y_rutas.md` · `05_resultados_diagnostico_docentes.md` · `mapa_brechas_chihuahua.html`
- `datos/`: brechas_carreras_chihuahua.csv, matricula_anuies_chihuahua.csv, sectores_empleadores_chihuahua.csv, fuentes_datos.csv, instituciones_chihuahua.csv, media_superior_chihuahua.csv, curriculo_sep_estructura.json, programas_politicas.csv, rutas_profesiones.json, certificaciones.csv, evidencia_intervenciones.csv, modelos_paises.csv, taxonomia_habilidades.json, indicadores_educativos_chihuahua.csv, diagnostico_demo.json, privacidad_etica.md
- Scripts de procesamiento: [`datos/scripts/`](../../datos/scripts/). Las descargas originales (PDF, XLSX) y los borradores de los agentes no se copian al repo; cada cifra cita su URL de origen.
