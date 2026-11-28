# 03 - Mercado laboral, matrícula y brechas de talento (Chihuahua)

> Fecha de corte: 2026-11-28. Versión 1 con datos estatales. Cada cifra lleva su fuente y URL. Las marcadas **[prensa]** vienen de notas periodísticas que citan a INEGI/IMSS y no se verificaron en el tabulado oficial. Las marcadas **[cálculo propio]** son cálculos del proyecto con datos abiertos y se pueden reproducir con los scripts de [`datos/scripts/`](../../datos/scripts/). El índice de brecha es una **guía de orientación, no un pronóstico ni una prescripción**.

## 0. Resumen para la demo

1. **Oferta (ANUIES, ciclo 2025-2026).** Chihuahua tiene **142,586** estudiantes de licenciatura y TSU (+5.8% frente a 134,827 en 2024-2025), **36,813** de primer ingreso y **21,139** egresados. Juárez concentra 62,686 (44.0%) y Chihuahua capital 53,948 (37.8%). Fuente: https://anuario.anuies.mx/
2. **Estructura económica (ENOE 3T 2026, cálculo propio).** El 28.6% de los ocupados de Chihuahua trabaja en manufactura, frente a 16.2% nacional (cociente de localización 1.77). Para ocupados con licenciatura o más, el cociente es 1.97, y en Ciudad Juárez 2.93. Fuente: https://www.inegi.org.mx/programas/enoe/15ymas/
3. **La demanda formal se enfrió.** Los asegurados IMSS en Chihuahua pasaron de 967,878 (dic 2023) a 955,112 (dic 2025), y el empleo manufacturero cayó 6.7% desde su pico (502,009 en dic 2022 a 468,286 en dic 2025). En 2026 hay recuperación leve: 972,447 asegurados en oct 2026. Fuente: Prontuarios CIES, https://www.chihuahua.com.mx/contenido/informes/PRONTUARIOS/ESPA%C3%91OL/2026/2026%20-%2011%20-%20Prontuario%20Estad%C3%ADstico%20Chihuahua.pdf
4. **Mapa de brechas.** Según el índice v1 (sección 6), las carreras con más señal de faltar en Chihuahua son Contabilidad y fiscalización, Construcción e ingeniería civil, Ingeniería de procesos químicos, Electricidad y Ciencias políticas. Las que más señal de sobrar tienen son Terapia y rehabilitación, Criminología, Nutrición, Negocios y comercio y Gastronomía. **Ingeniería industrial y Electrónica salen en equilibrio, no en déficit**, y el caso Vehículos/aeronáutica sale como "sobra" pero con un resultado frágil (sección 7).
5. **No existe un dato oficial de "vacantes por carrera en Chihuahua".** Lo que hay son indicadores de contexto (ManpowerGroup nacional, ferias de empleo, notas locales). Se listan en la sección 4.

## 1. Fuentes y acceso

| Fuente | Estado | Acceso | Granularidad |
|---|---|---|---|
| IMCO Compara Carreras 2026 | Descargada y procesada | Fichas HTML en https://comparacarreras.imco.org.mx/ (datos embebidos); metodología en https://comparacarreras.imco.org.mx/metodologia/ | Nacional, 65 campos detallados CMPE 2016. ENOE 2T2025-1T2026; matrícula ANUIES 2024-2025 |
| ANUIES Anuario Estadístico | **Consultada** (ciclos 2024-2025 y 2025-2026) | POST multipart a https://anuario.anuies.mx/ con `action=consulta` (JSON). Parámetros reales: `includeMuns`, `includeInstitucion`, `includePrograma`, `includeCampoDetallado`, `ents=["CHIHUAHUA"]`. Scripts: [`datos/scripts/anuies_consulta.py`](../../datos/scripts/anuies_consulta.py), [`datos/scripts/anuies_prog_build.py`](../../datos/scripts/anuies_prog_build.py) | Estado, municipio, institución, programa, campo CMPE |
| INEGI ENOE microdatos 3T 2026 | **Procesada** (cálculo propio) | https://www.inegi.org.mx/contenidos/programas/enoe/15ymas/datosabiertos/2026/conjunto_de_datos_enoe_2026_3t_csv.zip. Script: [`datos/scripts/enoe_nac_comparativo.py`](../../datos/scripts/enoe_nac_comparativo.py) | Nacional, estado (ent 08), Chihuahua capital (cd_a 09) y Ciudad Juárez (cd_a 20); campo de formación (`cs_p14_c`) |
| INEGI ENOE boletín Chihuahua 1T 2026 | Leído | https://en.www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/enoe/enoe2026_05_Chih.pdf | Estado |
| CIES (Gobierno de Chihuahua), Prontuarios Estadísticos | Leídos (ediciones 2020 a nov 2026) | PDFs mensuales en https://www.chihuahua.com.mx/contenido/informes/PRONTUARIOS/ESPA%C3%91OL/ | Estado, regiones, municipios; IMSS por división, IMMEX, exportaciones |
| IMSS datos abiertos | **No accesible** (HTTP 503, Incapsula) | http://datos.imss.gob.mx/ | Se usó CIES como fuente secundaria de IMSS |
| Data México | Parcial | API https://www.economia.gob.mx/apidatamexico/tesseract/ | No tiene cubo IMSS; su cubo ENOE no coincide con los boletines INEGI. No se usa para cifras |
| Observatorio Laboral | **No accesible** (certificado TLS vencido) | https://www.observatoriolaboral.gob.mx/ | Pendiente |
| ManpowerGroup | Leído en blog (PDF binario) | https://blog.manpowergroup.com.mx/manpowergroup/escasez-de-talento-2026-mx | Nacional y sector, sin estados |
| OCC / Computrabajo / Indeed | Sin cifras abiertas por estado o ciudad | — | — |

El catálogo completo está en [`datos/fuentes_datos.csv`](../../datos/fuentes_datos.csv).

## 2. Panorama económico de Chihuahua (con cifras)

### 2.1 Empleo formal IMSS (asegurados, estado de Chihuahua)

Fuente: CIES con base en IMSS, Prontuarios Estadísticos. URLs: [nov 2026](https://www.chihuahua.com.mx/contenido/informes/PRONTUARIOS/ESPA%C3%91OL/2026/2026%20-%2011%20-%20Prontuario%20Estad%C3%ADstico%20Chihuahua.pdf), [mar 2026](https://www.chihuahua.com.mx/contenido/informes/PRONTUARIOS/ESPA%C3%91OL/2026/2026%20-%2003%20-%20Prontuario%20Estad%C3%ADstico%20Chihuahua.pdf), [dic 2025](https://www.chihuahua.com.mx/contenido/informes/PRONTUARIOS/ESPA%C3%91OL/2025/2025%20-%2012%20-%20Prontuario%20Estad%C3%ADstico%20Chihuahua.pdf), [ene 2020 (dic 2019)](https://www.chihuahua.com.mx/contenido/informes/PRONTUARIOS/ESPA%C3%91OL/2020/Prontuario%20Estad%C3%ADstico%20Enero%202020.pdf).

| Corte | Total | Transformación (manufactura) | Comercio | Servicios | Construcción |
|---|---:|---:|---:|---:|---:|
| dic 2019 | 892,899 | 450,769 | 134,301 | 177,080 | 43,332 |
| dic 2020 | 903,594 | 477,480 | 132,153 | 166,498 | 39,291 |
| dic 2021 | 930,477 | 482,409 | 146,991 | 175,454 | 43,385 |
| dic 2022 | 962,905 | 502,009 | 150,212 | 181,950 | 46,727 |
| dic 2023 | 967,878 | 489,629 | 159,789 | 186,511 | 48,637 |
| dic 2024 | 965,998 | 481,968 | 163,738 | 188,674 | 46,492 |
| dic 2025 | 955,112 | 468,286 | 166,197 | 190,010 | 45,008 |
| oct 2026 | 972,447 | 472,607 | 170,121 | 194,013 | 48,038 |

- Crecimiento del total: +3.0% (2021), +3.5% (2022), +0.5% (2023), −0.2% (2024), −1.1% (2025) [cálculo propio]. De dic 2019 a oct 2026: +8.9%.
- Manufactura: −6.7% de dic 2022 a dic 2025 y +0.9% de dic 2025 a oct 2026 [cálculo propio]. Pesa 49.0% del empleo formal estatal (468,286 de 955,112).
- Comercio y servicios crecen más que la manufactura: dic 2020 a dic 2025, comercio +25.8% y servicios +14.1%.
- Minería (extractiva): 11,545 asegurados en oct 2026; −4.9% de dic 2020 a dic 2025.
- Por municipio, oct 2026: Juárez 478,724; Chihuahua 304,157; Cuauhtémoc 46,495; Delicias 38,095; Hidalgo del Parral 21,035 (claves municipales verificadas: 037, 019, 017, 021, 032).
- La caída de 18,484 puestos reportada para diciembre de 2025 es el cambio de un solo mes (973,596 en nov a 955,112 en dic, Prontuarios dic 2025 y mar 2026) y coincide con la nota de https://circuitofrontera.com/2026/10/22/chihuahua-recupera-13-mil-empleos-pero-la-maquiladora-sigue-rezagada/ **[prensa]**. Es parcialmente estacional.
- Limitación: la zonificación CIES de 2019 no es comparable con las regiones 2021-2026 (solo se usan estado y sectores). El IMSS directo no estuvo accesible.

### 2.2 Maquila / IMMEX (INEGI, vía CIES y prensa)

| Indicador | Cifra | Periodo | Fuente |
|---|---|---|---|
| Personal IMMEX, Chihuahua | 372,537 (13.2% del nacional) y 491 establecimientos | sep 2026 | CIES/INEGI, Prontuario nov 2026 (URL arriba) |
| Personal IMMEX, Chihuahua | 374,219; −9.6% anual (−39,788; unos 414 mil en oct 2024) | oct 2025 | CIES/INEGI, Prontuario dic 2025 |
| Personal IMMEX nacional | 3,202,594 (−2.4% anual); Chihuahua 12.4% | jun 2025 | INEGI, https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2025/immex/immex2025_08.pdf |
| Personal IMMEX, Ciudad Juárez | 253,863 (pico 326,388 en jun 2023; −22.2% [cálculo propio]) | jun 2026 | **[prensa]** Alto Nivel, https://www.altonivel.com.mx/ciudad-juarez-nearshoring-manufactura-avanzada-semiconductores-maquila/ ; Norte Digital, https://nortedigital.mx/respiro-al-empleo-maquilador-se-recuperan-2-mil-617-puestos-laborales/ |
| Personal IMMEX, Ciudad Juárez | 258,759 (−6.2% vs 275,892 en dic 2024) | dic 2025 | **[prensa]** El Bordó, https://elbordo.com.mx/reportajes/enfrenta-juarez-fuerte-contraccion-en-la-industria-de-arneses-20260807-118935.html |
| Plantas activas en Juárez | 330 en 26 giros | fin de 2025 | **[prensa]** Alto Nivel (cita autoridades municipales) |

Se descartó la cifra de ~604 establecimientos IMMEX de Chihuahua (derivada de un total nacional del boletín que no es comparable con el del Prontuario). Las tablas del Prontuario dan 483 a 496 de forma consistente.

### 2.3 Economía, comercio exterior e inversión

| Indicador | Cifra | Periodo | Fuente |
|---|---|---|---|
| Participación en el PIB nacional | 3.8%; valor agregado −1.1% real (industria −2.9%, primarias −5.1%, terciarias +1.1%) | 2024 | INEGI PIBE, https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2025/pibent/PIBE2024_RR.pdf |
| Manufactura en el valor agregado estatal | 35% (estimación trimestral ITAEE, no PIBE anual) | 3T 2025 | CIES/INEGI, Prontuario mar 2026 |
| Exportaciones totales | 76,459 millones de USD, +38.3% anual, 17.7% del total nacional (433,165) | ene-sep 2025 | CIES/INEGI, Prontuario mar 2026 |
| Exportaciones, lugar nacional | 26,230.5 millones de USD, 17.8%, 1er lugar, +43.2% anual | 2T 2025 | INEGI, https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2025/exporta_ef/etef2025_09.pdf |
| Inversión extranjera directa | 896.4 millones de USD, −28.8% vs 1,258.8 | ene-sep 2025 | **[prensa]** El Diario de Chihuahua, cita SE, https://eldiariodechihuahua.mx/economia/2025/nov/29/cae-ied-casi-30-en-un-ano-752802.html |
| Clúster aeroespacial | 45 empresas certificadas, 5 OEM | jun 2025 | **[prensa]** El Diario de Chihuahua, https://eldiariodechihuahua.mx/economia/2025/jun/06/viaja-cluster-de-la-industria-aeroespacial-de-chihuahua-a-francia-706144.html |
| Empleo aeroespacial | 16,000 (misma nota, sin año) y más de 17,000 a oct 2025 (advertorial), **sin conciliar** | 2025 | **[prensa]** https://www.altonivel.com.mx/chihuahua-acelera-su-economia-con-la-industria-automotriz-y-aeroespacial/ |
| Minería 2025 | Valor de producción +26%; 4o en oro, 3o en plata, 3o en zinc, 2o en plomo | 2025 | **[prensa]** Omnia, https://www.omnia.com.mx/noticia/411819/aumenta-casi-26-el-valor-de-la-produccion-minera-en-chihuahua-durante-2025 (cifras de funcionaria estatal) |
| Agro (SIAP) | 1er lugar en nuez (60% del volumen), manzana (84%), alfalfa (63%), algodón hueso (80%) | ciclo 2025 | **[prensa]** Diario de Chihuahua, https://diario.mx/estado/2026/sep/17/alcanza-397-mil-mdp-produccion-agricola-1138735.html |

No se pudo fijar el **monto del PIB estatal 2024** (los snippets daban 930,855 y 880,877 millones de pesos, incompatibles con el 3.8% del PIB nacional) ni las **exportaciones anuales de 2025** (109,505 millones de USD aparece solo en un snippet de El Heraldo de Juárez; el sitio dio 403). No se usan en el índice.

### 2.4 Aranceles, nearshoring y T-MEC

- **Revisión conjunta del T-MEC (1 de julio de 2026):** EE.UU. no aceptó la extensión de 16 años; el tratado sigue vigente hasta 2036 con revisiones anuales. El 22-nov-2026 el canciller Ebrard esperaba un acuerdo más definitivo en diciembre; no hay anuncio de retiro. Fuentes secundarias: https://www.comce-sur.org.mx/blog/croce-7/resultados-de-la-revision-conjunta-del-t-mec-01-julio-2026-25 y https://www.icpainc.org/usmca-joint-review-steel-aluminum/. El texto oficial (USTR, Art. 34.7) **no se pudo abrir**.
- **Aranceles de EE.UU. (Sección 232):** acero y aluminio al 50% desde el 4-jun-2025; para bienes T-MEC, 25% sobre el contenido no estadounidense (mínimo 15%) del 8-jun-2026 al 31-dic-2027 (Proclamación 11032). Autos que no cumplen reglas T-MEC: 25% (solo snippet). Los aranceles "fentanilo" de 25% a bienes no T-MEC **ya no están vigentes** (EO 14389, 20-feb-2026; solo snippet de Justia).
- **Efecto en Chihuahua:** inversión extranjera en manufactura de 800 a 348 millones de USD en el primer semestre de 2025 (−56%) y empleo maquilador a la baja en Juárez (sección 2.2) **[prensa]**: https://forbes.com.mx/en-ciudad-juarez-miles-de-empleos-se-pierden-por-los-aranceles-de-trump/. No hay cifra verificada del empleo perdido atribuible a los aranceles.
- **Nearshoring en marcha:** Pegatron anunció 330 millones de USD para 2026-2029 y unos 1,000 empleos en Juárez (proyecto, no ejecutado). Safran inauguró su quinta planta de cableado en julio de 2026 (https://mexicoindustry.com/noticia/industria-aeroespacial-en-mexico-empresas-plantas-y-principales-estados).

Detalle por sector y empresa: [`datos/sectores_empleadores_chihuahua.csv`](../../datos/sectores_empleadores_chihuahua.csv).

## 3. Oferta educativa de Chihuahua (ANUIES 2025-2026)

Fuente: https://anuario.anuies.mx/, consulta del 2026-11-28. Datos completos: [`datos/matricula_anuies_chihuahua.csv`](../../datos/matricula_anuies_chihuahua.csv) (1,198 programas-institución-municipio). Verificación: la suma por municipio y por programa coincide con el total estatal (142,586 de matrícula).

| Ciclo | Matrícula | Primer ingreso | Egresados |
|---|---:|---:|---:|
| 2024-2025 | 134,827 | 33,738 | 20,795 |
| 2025-2026 | 142,586 | 36,813 | 21,139 |
| Variación | +5.8% | +9.1% | +1.7% |

- Por nivel (2025-26): licenciatura 129,323; TSU 13,263. Sostenimiento público: 80.5% de la matrícula.
- Por municipio: Juárez 62,686; Chihuahua 53,948; Hidalgo del Parral 6,056; Cuauhtémoc 5,381; Delicias 4,584; resto (14 municipios) 9,931.
- Instituciones con más matrícula: UACJ 37,721; UACH 26,289; UT Ciudad Juárez 9,476; ITCJ 6,591; ITCH 4,772; Universidad Vizcaya de las Américas 4,336; UPN Estado de Chihuahua 4,253.

Campos detallados con más matrícula en 2025-2026:

| Campo detallado | Matrícula | Primer ingreso | Egresados | Crecimiento vs 2024-25 |
|---|---:|---:|---:|---:|
| Ingeniería industrial | 12,951 | 3,348 | 1,881 | +10.6% |
| Administración de empresas | 10,614 | 2,732 | 1,554 | +6.1% |
| Derecho | 10,134 | 2,359 | 1,409 | +8.2% |
| Electrónica, automatización y mecánica-eléctrica | 9,065 | 2,538 | 1,429 | +7.4% |
| Negocios y comercio | 8,330 | 2,786 | 1,159 | +17.7% |
| Psicología | 6,814 | 1,869 | 705 | +17.7% |
| Contabilidad y fiscalización | 6,419 | 1,727 | 929 | +3.8% |
| Desarrollo de software | 5,504 | 1,487 | 528 | +12.6% |
| Arquitectura y urbanismo | 4,059 | 1,000 | 459 | +9.2% |
| Mecánica y trabajo metálico | 3,822 | 1,148 | 662 | +5.8% |

Caídas de matrícula: Planes generales de manufacturas y procesos (−560), Estomatología (−300), Enfermería (−255), Medicina general (−175). La categoría Vehículos, barcos y aeronaves motorizadas suma 2,166 de matrícula (+15.9%) y solo 199 egresados.

Por sector de programas (aproximado, por palabras clave): ingeniería industrial 12,951; electrónica/mecatrónica/automatización/mecánica 12,887; sistemas/software/TIC 6,596 (Telecomunicaciones excluida). El detalle por municipio e institución se reconstruye desde [`datos/matricula_anuies_chihuahua.csv`](../../datos/matricula_anuies_chihuahua.csv).

## 4. Mercado laboral por campo de formación y señales de escasez

### 4.1 ENOE 3T 2026 (cálculo propio con microdatos)

Fuente: INEGI ENOE 3T 2026, https://www.inegi.org.mx/programas/enoe/15ymas/. Ingreso = ingreso mensual reportado (`ingocup`) de ocupados con ingreso positivo; informalidad = TIL1 (`emp_ppal`). Una sola muestra trimestral, sin control por edad, sexo ni horas. Hay 46% de registros de licenciatura con ingreso 0 (excluidos de las medianas).

| Ámbito | Ocupados | Informalidad | Mediana de ingreso mensual |
|---|---:|---:|---:|
| Chihuahua, todos los ocupados | 1,868,968 | 35.9% (INEGI 1T 2026: 34.9%) | 12,470 (nacional: 9,675) |
| Chihuahua, licenciatura o más | 420,694 (3.18% del nacional) | 18.0% | 16,000 |
| Ciudad Juárez, licenciatura o más | 151,777 | 19.9% | 17,200 |
| Chihuahua capital, licenciatura o más | 159,780 | 13.5% | 19,000 |

Por nivel educativo en Chihuahua (3T 2026): informalidad de 78.2% (primaria incompleta), 59.5% (primaria), 38.9% (secundaria) y 24.4% (medio superior y superior). Medianas de ingreso: 8,600; 10,750; 12,000 y 13,000.

Campos de formación con muestra suficiente (n ≥ 30), licenciatura o más, estado de Chihuahua:

| Campo (CMPE) | n | Ocupados | Informalidad | Mediana | Razón vs nacional |
|---|---:|---:|---:|---:|---:|
| Ingeniería mecánica, eléctrica, electrónica, química y afines | 354 | 85,978 | 14.4% | 20,000 | 1.25 |
| Administración y gestión | 227 | 59,115 | 19.0% | 15,000 | 1.07 |
| Negocios y contabilidad | 182 | 45,326 | 12.2% | 17,200 | 1.14 |
| Ciencias de la educación y pedagogía | 110 | 29,853 | 14.3% | 16,000 | 1.14 |
| Ciencias sociales y estudios del comportamiento | 99 | 22,290 | 18.0% | 14,000 | 1.08 |
| Innovación en TIC | 81 | 19,833 | 23.2% | 15,050 | 0.97 |
| Formación docente | 64 | 20,295 | 12.4% | 14,000 | 1.00 |
| Artes | 38 | 8,205 | 39.0% | 18,000 | 1.40 |

Lectura: los ingenieros de Chihuahua ganan 25% más (mediana) que el promedio nacional de su campo, un premio que respalda la señal de demanda manufacturera. Los profesionistas en TIC no muestran premio regional (0.97).

Concentración sectorial (cociente de localización, Chihuahua frente a nacional, ocupados con licenciatura o más): manufactura 1.97 (Juárez 2.93); construcción 1.17; comercio 0.89; salud 0.90; educación 0.79; servicios profesionales 0.59; agropecuario 0.77; minería 0.55 (n pequeña).

### 4.2 Señales de escasez y vacantes (contexto; no es un conteo de vacantes por carrera)

| Indicador | Cifra | Fecha | Fuente |
|---|---|---|---|
| Empleadores en México con dificultad para cubrir vacantes | 70% (2025); 67% (2026, el nivel más bajo en cuatro años) | ene 2025; feb 2026 | ManpowerGroup, https://blog.manpowergroup.com.mx/manpowergroup/escasez-talento-2025-mx y .../escasez-de-talento-2026-mx |
| Escasez por sector (México) | Automotriz 81%, manufactura 71% (2026); TI 77% (2025) | 2025-2026 | ManpowerGroup (mismas URL) |
| Expectativa de contratación 3T 2026 (México) | Tendencia neta 28% (−13 puntos); manufactura 37% | 2026 | https://blog.manpowergroup.com.mx/manpowergroup/eos3q2026 |
| Juárez, "déficit de 15% de perfiles STEM" | "hay más vacantes que profesionales disponibles"; atribución general al CIES, sin año ni metodología | ene 2026 | **[prensa]** https://diario.mx/juarez/2026/jan/11/dominan-ingenierias-interes-estudiantil-1101183.html |
| Juárez y Chihuahua, "20 mil ingenieros" | Es la **demanda conjunta de las 4 principales empresas** (IMIP), no un déficit regional; sin metodología publicada | jun 2026 | **[prensa]** https://cdj.com.mx/%F0%9F%93%94%F0%9F%8F%97-video-radiografia-del-imip-revela-deficit-de-20-mil-ingenieros-en-juarez-y-chihuahua/ |
| Juárez, feria municipal | "Alrededor de 1,500 vacantes reales y disponibles" (Foxconn, Pegatron, Wistron) | 24-feb-2026 | https://www.juarez.gob.mx/noticia/30537/con-1500-vacantes-listas-para-contratar-anuncian-mega-feria-del-empleo |
| Juárez, feria estatal | Más de 4,500 vacantes | jun 2026 | https://www.chihuahua.gob.mx/index.php/prensa/invita-stps-feria-de-empleo-en-ciudad-juarez-con-oferta-de-4-mil-500-empleos |
| Chihuahua, feria de inclusión | Más de 2,000 puestos y más de 80 empresas (nota posterior: 3,800) | oct 2026 | https://chihuahua.gob.mx/prensa/invita-trabajo-y-prevision-social-feria-de-empleo-de-la-inclusion |
| Técnicos en Juárez | La industria evalúa reclutar en otros estados por escasez (sin cifra) | jul 2026 | **[prensa]** https://portaldelnorte.mx/analiza-industria-maquiladora-reclutar-tecnicos-de-otros-estados-ante-escasez-de-talento-en-juarez/ |

Las cifras de ferias son ofertas puntuales de eventos, no inventario de vacantes. Hay cifras contradictorias sin resolver (1,500 vs "menos de 800 urgentes", 2,000 vs 3,800). No existe en fuentes abiertas un ranking de carreras más solicitadas en Chihuahua ni salarios ofertados por ciudad (OCC, Computrabajo e Indeed no publican datos estatales).

## 5. Metodología del índice de brecha (v1 con datos de Chihuahua)

Scripts: [`datos/scripts/indice_brecha_chih.py`](../../datos/scripts/indice_brecha_chih.py) y [`datos/scripts/post_brechas.py`](../../datos/scripts/post_brechas.py). Los insumos intermedios (tabla nacional de IMCO 2026, matrícula por campo 2024-25 y 2025-26, ENOE nacional vs Chihuahua y el detalle de cada componente por carrera) se regeneran con los scripts y no se incluyen en el repo.

```
demanda_nacional  = promedio( z(ln salario IMCO), z(tasa de ocupación IMCO), z(100 − informalidad IMCO) )
ajuste_ingreso    = n/(n+50) · ln(razón de ingreso mediano Chihuahua/nacional del campo ENOE)   (0 si n<30)
ajuste_sector     = pct_manufactura·(CL_manuf−1) + pct_extractiva·(CL_extr−1) + pct_agro·(CL_agro−1)
demanda_chih      = demanda_nacional + 0.25·z(ajuste_ingreso) + 0.25·z(ajuste_sector)
stock_chih_est    = personas_que_estudiaron_la_carrera (IMCO nacional) · 0.0318   [Chihuahua = 3.18% de ocupados con licenciatura]
presion_chih      = matrícula Chihuahua 2025-26 (ANUIES) / stock_chih_est
indice_chih       = demanda_chih − z(presion_chih)
falta: índice ≥ 0.5 · sobra: índice ≤ −0.5 · equilibrio: en otro caso
```

- **Ponderación por demanda estatal:** los dos ajustes mueven el índice según (a) el premio salarial regional del campo (ENOE) y (b) la exposición de la carrera a sectores en los que Chihuahua está especializado (manufactura 1.97, minería 0.55, agro 0.77, cociente de localización de ocupados con licenciatura).
- **Docentes aparte (corrección del sesgo):** las 11 carreras docentes y de educación quedan fuera de los parámetros z y de las listas; se les calcula el índice pero se clasifican `docente_aparte`. Las normales y la formación docente tienen mucho stock histórico y poca matrícula actual, y eso las infla artificialmente. Por esa corrección, los valores nacionales del CSV cambian un poco frente a la versión 0.
- **Oferta marginal:** carreras con menos de 100 estudiantes en el estado quedan como `oferta_estatal_marginal` y las de 0 como `sin_oferta_estatal`.
- **Reproducibilidad:** las z de cada componente tienen media 0 y desviación 1 sobre 51 carreras no docentes (50 para la presión estatal). Un chequeo manual de Vehículos reproduce la presión (0.8585).

## 6. Resultados: mapa de brechas de Chihuahua

Base: 48 carreras no docentes con matrícula estatal ≥ 100. Fiabilidad: **alta** (matrícula ≥ 1,000 y ENOE n ≥ 30), **media** (matrícula ≥ 400, o n ≥ 30), **baja** (matrícula < 400, o n muy pequeña). Datos: [`datos/brechas_carreras_chihuahua.csv`](../../datos/brechas_carreras_chihuahua.csv) (65 filas nacionales y 65 de Chihuahua; las de Chihuahua tienen `es_estimacion` = "si").

### 6.1 TOP 10 que faltan en Chihuahua

| # | Carrera | Índice Chih | Índice nac. | Matrícula 2025-26 | Egresados / matrícula | Mediana ENOE del campo (n) | Fiabilidad |
|---|---|---:|---:|---:|---:|---:|---|
| 1 | Matemáticas | 2.15 | 1.56 | 124 | 0.16 | sin dato (n=1) | Baja |
| 2 | Ingeniería de procesos químicos | 2.08 | 0.63 | 973 | 0.25 | 20,000 (354) | Media |
| 3 | Contabilidad y fiscalización | 1.45 | 1.69 | 6,419 | 0.15 | 17,200 (182) | Alta |
| 4 | Química | 1.41 | 2.09 | 387 | 0.16 | 15,000 (12) | Baja |
| 5 | Industria de la alimentación | 1.40 | 0.26 | 300 | 0.11 | 14,000 (11) | Baja |
| 6 | Construcción e ingeniería civil | 1.40 | 0.73 | 1,775 | 0.10 | 25,800 (64) | Alta |
| 7 | Informática | 1.36 | 1.13 | 335 | 0.15 | 12,900 (20) | Baja |
| 8 | Electricidad y generación de energía | 1.15 | 0.96 | 922 | 0.15 | 20,000 (354) | Media |
| 9 | Ciencias computacionales | 1.10 | 2.23 | 304 | 0.13 | 15,050 (81) | Baja |
| 10 | Ciencias políticas | 0.98 | 0.72 | 1,027 | 0.15 | 14,000 (99) | Alta |

Evidencia estatal que respalda la lista: Chihuahua tiene un premio de ingreso de 25% en ingeniería (n=354) y concentra manufactura 1.97 veces más que el promedio nacional. Desarrollo de software (índice 0.59) también cae en "falta". **Para la demo conviene usar las filas de fiabilidad alta y media** (Contabilidad, Construcción e ing. civil, Ingeniería de procesos químicos, Electricidad, Ciencias políticas); las de baja fiabilidad señalan carreras con muy poca oferta estatal que podrían ser simplemente carreras que casi no se imparten.

### 6.2 TOP 10 que sobran en Chihuahua

| # | Carrera | Índice Chih | Índice nac. | Matrícula 2025-26 | Egresados / matrícula | Fiabilidad |
|---|---|---:|---:|---:|---:|---|
| 1 | Terapia y rehabilitación | −4.04 | −4.43 | 1,723 | 0.05 | Media |
| 2 | Vehículos, barcos y aeronaves motorizadas | −2.85 | −1.85 | 2,166 | 0.09 | **Frágil** (ver 7) |
| 3 | Deportes | −2.73 | −1.75 | 942 | 0.08 | Media |
| 4 | Nutrición | −2.29 | −3.44 | 1,921 | 0.16 | Media |
| 5 | Criminología y criminalística | −2.01 | −3.53 | 1,742 | 0.19 | Alta |
| 6 | Veterinaria | −1.89 | −1.69 | 1,667 | 0.09 | Media |
| 7 | Industria de la minería, extracción y metalurgia | −1.69 | −0.46 | 771 | 0.22 | Media |
| 8 | Gastronomía y servicios de alimentos | −1.58 | −1.71 | 1,896 | 0.18 | Media |
| 9 | Estomatología y odontología general | −1.15 | −1.33 | 2,726 | 0.15 | Media |
| 10 | Negocios y comercio | −1.09 | −0.39 | 8,330 | 0.14 | Alta |

Lectura: "sobra" significa que, con salario, ocupación y formalidad nacionales y una matrícula estatal grande para el tamaño del stock estimado, la presión de oferta supera a las señales de demanda. No significa que no haya empleo para esas personas, ni que se deba cerrar el programa. Psicología queda en −0.70 (sobra, con matrícula 6,814).

### 6.3 Carreras docentes (aparte)

| Carrera | Índice Chih | Matrícula Chih 2025-26 |
|---|---:|---:|
| Formación docente básica secundaria | 2.06 | 0 (sin fila ANUIES mapeada) |
| Formación docente en educación superior | 1.96 | 0 (sin fila ANUIES mapeada) |
| Formación docente básica primaria | 1.80 | 162 |
| Formación docente básica preescolar | 1.48 | 64 |
| Ciencias de la educación | 1.39 | 3,236 |
| Diseño curricular y pedagogía | −0.45 | 3,145 |
| Orientación e intervención educativa | −1.18 | 538 |

No se concluye sobre la docencia con este índice. En ANUIES Chihuahua no aparece ninguna escuela normal (no es prueba de que no existan; los datasets de ANUIES a veces no las incluyen). La UPN Estado de Chihuahua tiene 4,253 estudiantes y la formación docente por ANUIES suma 1,270.

### 6.4 Cambios de clasificación al usar datos estatales

- **De nacional a Chihuahua** (17 carreras): pasan a **falta** Medicina general (índice −0.04 a 0.94), Arquitectura y urbanismo, Economía, Industria de la alimentación, Idiomas extranjeros y Administración pública; pasan de falta a **equilibrio** Finanzas, banca y seguros (1.78 a −0.19), Ingeniería industrial, Electrónica y Mecánica y trabajo metálico; pasan a **sobra** Minería, Negocios y comercio, Agrícola y ganadera y Sociología.
- **Efecto de la demanda estatal:** sin los ajustes de demanda, Ingeniería industrial (−0.72), Electrónica (−0.83) y Mecánica (−0.60) saldrían como "sobra"; con los ajustes pasan a equilibrio (0.48, 0.20 y 0.41). Los ajustes pesan.

## 7. Casos que se pidió revisar

| Componente | Vehículos y aeronaves | Ingeniería industrial | Electrónica y automatización | Mecánica y trabajo metálico | Desarrollo de software |
|---|---:|---:|---:|---:|---:|
| Matrícula Chihuahua 2025-26 | 2,166 | 12,951 | 9,065 | 3,822 | 5,504 |
| Presión estatal | 0.86 | 0.57 | 0.63 | 0.56 | 0.30 |
| Presión nacional | 0.50 | 0.34 | 0.36 | 0.22 | 0.31 |
| Demanda nacional | −0.59 | 0.67 | 0.85 | 0.73 | 0.83 |
| Demanda Chihuahua (con ajustes) | 0.01 | 1.86 | 1.88 | 1.73 | 0.58 |
| Índice nacional | −1.85 (sobra) | 0.59 (falta) | 0.61 (falta) | 1.51 (falta) | 0.98 (falta) |
| Índice Chihuahua | −2.85 (sobra) | 0.48 (equilibrio) | 0.20 (equilibrio) | 0.41 (equilibrio) | 0.59 (falta) |
| Índice Chihuahua sin ajuste de demanda | −3.44 | −0.72 | −0.83 | −0.60 | 0.84 |

**Ingeniería industrial y Electrónica.** Sí tienen mayor demanda estatal: premio de ingreso de 25% (ENOE n=354) y manufactura 1.97 veces más concentrada. Pero también tienen presión de oferta alta (12,951 y 9,065 estudiantes, +10.6% y +7.4% en un año), y por eso quedan en **equilibrio** y no en "falta". El resultado depende del supuesto del stock: si Chihuahua tuviera 1.5 veces más profesionistas de estas carreras que la proporción simple (algo plausible con una manufactura 1.97 veces más concentrada), el índice sube a 1.46 (Ingeniería industrial) y 1.29 (Electrónica), es decir, "falta". Cálculo propio de sensibilidad con los mismos parámetros z. Lectura honesta: **señal de demanda fuerte, pero la oferta estatal también crece rápido; es la carrera donde el trabajo de calibración del stock estatal más importa.**

**Vehículos, barcos y aeronaves (incluye aeronáutica y automotriz).** El índice dice "sobra" (−2.85), pero **no hay que mostrarlo así sin matices**:
- Pesa que el índice usa el salario, la ocupación y la informalidad *nacionales* de este campo (informalidad 33.7%, salario 20,700) y estima que el stock de profesionistas en Chihuahua es 3.18% del nacional. Con un clúster aeroespacial y automotriz concentrado en el estado, el stock real probablemente es mayor. Con un stock 2 veces mayor, el índice sube de −2.85 a −0.63, casi en equilibrio.
- Los programas son pocos y pequeños: 18 programas, 2,166 estudiantes, el 1.5% de la matrícula estatal. Los mayores son Ingeniería Aeroespacial de la UACH (462), Ingeniería en Sistemas Automotrices de la UACJ (447), TSU en Diseño y Manufactura Automotriz de la UP Chihuahua (321) e Ingeniería en Aeronáutica de la UACJ (317). Fuente: ANUIES 2025-26, [`datos/matricula_anuies_chihuahua.csv`](../../datos/matricula_anuies_chihuahua.csv).
- Solo 199 personas egresaron del campo en 2025-26, frente a 16,000 a 17,000 empleos aeroespaciales (cifras de prensa sin conciliar) y 165,175 empleos automotrices (advertorial). La comparación no es directa (hay técnicos, bachillerato y otras ingenierías que alimentan esos empleos, y 2,382 estudiantes están en programas de mantenimiento industrial, no aeronáutico), pero sugiere que la oferta específica de aeronáutica es pequeña.
- **Conclusión para la demo:** presentar Vehículos/aeronáutica como "señal contradictoria; requiere datos de empleo por ocupación (no solo por carrera)", no como un campo que sobra.

**Software e informática.** Desarrollo de software queda en "falta" en las tres versiones (nacional 0.98, Chihuahua 0.59, sin ajuste 0.84). El campo TIC no muestra premio regional de ingreso (razón 0.97) y el estado tiene menos servicios profesionales (cociente 0.59), de modo que la señal viene del salario, la ocupación y la formalidad nacionales.

## 8. Limitaciones

1. **El stock estatal de profesionistas es una estimación.** Se asume que cada carrera tiene en Chihuahua la proporción (3.18%) del stock nacional. Esto subestima las carreras que se concentran en Chihuahua (manufactura, aeronáutica) y sobreestima la presión de oferta que se les atribuye. Para quitar este supuesto hace falta un conteo estatal de ocupados por carrera con n suficiente (ENOE por campo detallado tiene n pequeño en el estado).
2. **Salario, ocupación e informalidad del índice son nacionales (IMCO).** La parte estatal es un ajuste (ingreso ENOE por campo específico y estructura sectorial), no una medición directa por carrera. Varios campos ENOE tienen n < 30 y su ajuste se fijó en 0.
3. **ENOE: un solo trimestre,** 46% de registros de licenciatura con ingreso 0 excluidos, ingreso reportado y no contractual, sin controles. Las medianas de Chihuahua y Juárez son más confiables que las de campos pequeños.
4. **Oferta ≠ demanda efectiva.** No hay cifras oficiales de vacantes por carrera en Chihuahua. Las señales de escasez (ManpowerGroup, ferias de empleo, notas del IMIP o del CIES) son contextuales y varias son de prensa.
5. **IMSS y IMMEX** vienen de los Prontuarios CIES (fuente secundaria) porque los datos abiertos IMSS dieron 503. Los datos IMMEX de Juárez son de prensa. La serie IMMEX 2019-2023 en niveles no se obtuvo.
6. **Cifras contradictorias o sin fuente primaria** que no se usan en el índice: monto del PIB estatal 2024, exportaciones 2025 anuales, empleo del clúster aeroespacial (16,000 vs 17,000), IED anual 2025.
7. **Docentes y salud.** Las carreras docentes se reportan aparte. El índice no refleja que parte de la demanda de salud y educación es pública y regulada.
8. **Uso en la demo.** El mapa es una **guía para conversar con el estudiante, no una prescripción**. Cada resultado debe mostrarse junto con su nivel de fiabilidad.

## PENDIENTE

1. **IMSS directo.** Replicar la serie con los datos abiertos del IMSS (`cve_entidad=8`) cuando el portal responda, y obtener servicios profesionales por separado y la estructura nacional por sector.
2. **IMMEX.** Serie anual 2019-2023 del estado y de Juárez desde INEGI BIE (EMIMEX), para reemplazar las cifras de prensa de Juárez.
3. **Observatorio Laboral.** Ingreso por carrera en Chihuahua (el sitio tiene el certificado vencido). Podría complementar al IMCO en un cálculo estatal.
4. **Stock estatal por carrera.** Probar ENOE con varios trimestres combinados (2T 2025 a 3T 2026) para tener muestra suficiente por campo específico.
5. **Vacantes por ocupación.** Gestionar datos con OCC, Computrabajo o el Servicio Estatal de Empleo; ninguno publica cifras por estado.
6. **Cifras macro.** Monto del PIB estatal 2024 (cuadro del PIBE), exportaciones anuales 2025 (INEGI EMEF o SE), IED anual 2025 (SE) y empleo aeroespacial (Secretaría de Innovación y Desarrollo Económico del Estado).
7. **T-MEC y aranceles.** Confirmar con USTR y Federal Register el estatus y las Proclamaciones; no se pudieron abrir.
8. **TSU de IMCO** (14 campos) y **matrícula de ANUIES histórica** (series largas) no se procesaron.
9. **Escuelas normales.** Confirmar si no aparecen en ANUIES por cobertura o porque no se reportan.

## Archivos de este informe

- [`datos/brechas_carreras_chihuahua.csv`](../../datos/brechas_carreras_chihuahua.csv) (130 filas: 65 nacionales recalculadas y 65 de Chihuahua; incluye `es_estimacion`).
- [`datos/matricula_anuies_chihuahua.csv`](../../datos/matricula_anuies_chihuahua.csv) (1,198 filas; 13 columnas: las 11 pedidas más `campo_detallado` y `sostenimiento`).
- [`datos/fuentes_datos.csv`](../../datos/fuentes_datos.csv), [`datos/sectores_empleadores_chihuahua.csv`](../../datos/sectores_empleadores_chihuahua.csv).
- Borradores y tablas intermedias (detalle del índice, serie completa IMSS, ENOE nacional vs Chihuahua, versión anterior del índice): no se incluyen en el repo; se regeneran con los scripts.
