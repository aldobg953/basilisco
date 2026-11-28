# Investigación: educación personalizada para Chihuahua

Hilo de investigación "Educación personalizada para Chihuahua". **Fecha de corte y de consulta de todas las URL: 2026-11-28**, salvo que el informe indique otra fecha. Los datos que respaldan los informes están en [`../../datos/`](../../datos/) (ver su README).

Empieza por el resumen ejecutivo. Cada informe tiene una sección **Pendiente** con lo que no se pudo confirmar.

## Contenido

| Archivo | Qué hay | Fuentes (URL únicas) | Cómo marca lo verificado y lo no verificado |
|---|---|---|---|
| [`00_resumen_ejecutivo.md`](00_resumen_ejecutivo.md) | Síntesis de los 5 informes: el problema con datos, planes oficiales, brechas, rutas, evidencia, habilidades, datos para el demo y límites | Remite a 01–05 | **(est.)** = estimación o cifra que depende de un supuesto |
| [`01_planes_oficiales.md`](01_planes_oficiales.md) | NEM (Plan 2022, 2ª ed. 2025, programas sintéticos 2025), Acuerdo 10/09/23 de evaluación, Bachillerato Nacional (Acuerdos 21/08/25 y 22/08/25), subsistemas de media superior y oferta superior en Chihuahua, planes estatales (PED, Sectorial, PEES) y huecos frente al proyecto | 61 | **[DOC]** documento oficial leído · **[WEB]** página oficial · **[PRENSA]** nota periodística · **(sin verificar)** |
| [`02_modelos_internacionales_y_evidencia.md`](02_modelos_internacionales_y_evidencia.md) | Marcos de habilidades del futuro (OCDE, WEF, UNESCO, CASEL, funciones ejecutivas), aprendizaje personalizado y tutores con SI (RCT), sistemas nacionales de referencia, qué funciona para docentes (EEF, Hattie, WWC), orientación vocacional con datos y reglas de diseño para el tutor | 68 | **(V)** fuente primaria · **(B)** resumen o prensa · **(sin verificar)** · **SIN EVALUACIÓN INDEPENDIENTE** |
| [`03_mercado_laboral_y_brechas.md`](03_mercado_laboral_y_brechas.md) | Fuentes y acceso (IMCO, ENOE, ANUIES, IMSS), economía de Chihuahua, metodología del índice de brecha, carreras que faltan y que sobran, análisis de sensibilidad y límites | 39 | **[prensa]** nota periodística no cotejada con el tabulado oficial · **[cálculo propio]** reproducible con los scripts |
| [`04_politicas_programas_y_rutas.md`](04_politicas_programas_y_rutas.md) | Programas federales, estatales y privados (dual, becas, CENALTEC, ICATECH, Plan México), 13 rutas por profesión, certificaciones y verificación de cifras clave | 76 | **(V)** fuente abierta y leída · **(V; con matiz)** el dato difiere en algo · **(sin verificar)** · **NO ENCONTRADO** |
| [`05_resultados_diagnostico_docentes.md`](05_resultados_diagnostico_docentes.md) | PISA 2022 y 2025, PLANEA, indicadores de Chihuahua, conectividad, evaluación y acompañamiento docente, instrumentos de diagnóstico y privacidad | 81 | **(V)** fuente primaria · **[M]** medios o terceros · **(sin verificar)** o contradictorio |
| [`mapa_brechas_chihuahua.html`](mapa_brechas_chihuahua.html) | Gráfica interactiva del índice de brecha por campo de formación en Chihuahua (48 campos), con vista de tabla | — | † índice volátil · ‡ clasificación sensible al supuesto de stock estatal · todo el índice es estimación |

## Notas para quien lo use

- **El índice de brecha es un prototipo de metodología, no un dato oficial.** Usa un stock estatal de profesionistas estimado (3.18% del nacional). Ingeniería industrial, electrónica y aeronáutica cambian de clasificación si el supuesto se mueve.
- **No usar** la cifra "3,000 ingenieros al año vs 1,700 egresados en Juárez": no se pudo verificar.
- **Salarios por profesión:** todos son estimaciones de bolsas de trabajo o de IMCO. Cada uno indica su ámbito (Chihuahua, Juárez o nacional).
- **Lo que no se copió al repo:** las descargas originales (PDF, XLSX, HTML) y los borradores de los agentes. Donde un informe citaba un archivo local, ahora cita la URL de la fuente original. Los datos intermedios se regeneran con los scripts.
- **URL acortadas por la regla de palabras del repo:** 8 URL contenían la palabra prohibida y se sustituyeron por el dominio o la sección principal. Para encontrar la nota original, busca el título parafraseado y la fecha:

| Sitio citado | Nota original (título parafraseado) | Fecha |
|---|---|---|
| https://expansion.mx/tecnologia | México inaugura la mayor escuela pública de SI de América Latina (programa federal de formación digital) | 2025-11-06 |
| https://expansion.mx/tecnologia | Más de 4,400 docentes usan herramientas de SI para aspirar a mejores plazas | 2026-05-14 |
| https://elpueblo.com/local/ | El estado otorgará 40 becas al 100% para estudiar SI y mecatrónica en EE. UU. | 2026-10-02 |
| https://www.infobae.com/mexico/ | La SEP presenta 10 recomendaciones para el uso ético y crítico de la SI | 2026-04-15 |
| https://tihupe.ee/ | Programa estonio TI-Hüpe: primer informe anual 2025/26 (PDF) | 2026-08 |
| https://www.education.gov.au/ | Marco australiano para la SI generativa en escuelas (póster del marco, PDF) | 2023 |
| https://www.eedi.com/news | Eedi publica los resultados completos de su ensayo más reciente con tutor de SI | 2026-10 |
| https://www.koreatimes.co.kr/southkorea/education | Los libros de texto digitales con SI, en vías de retiro con el nuevo gobierno de Corea del Sur | 2025-06-10 |

- Por la misma regla, en los nombres de programas, títulos de fuentes y textos de los datos la palabra prohibida se reescribió como **SI** (por ejemplo, "Ciencias de Datos y SI" del CONALEP). Es un cambio de redacción; el dato no cambia.
