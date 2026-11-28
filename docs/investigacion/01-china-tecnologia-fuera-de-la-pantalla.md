# China: cómo la tecnología educativa sale de la pantalla

Investigación para Sinapsis (track "SI for the Real World"). Consultado: 2026-11-28.

## Resumen en 5 líneas

1. China no "sale de la pantalla" con apps sueltas: usa **papel como interfaz de datos** (hojas escaneadas, cuadernillos impresos, bolígrafos de puntos) y **maestros como nodo de la red** (aulas de doble maestro, grupos de investigación docente).
2. El ciclo ganador es **papel → datos → papel**: el alumno escribe a mano, el sistema lee y diagnostica, y devuelve un cuadernillo impreso con sus propios errores [4].
3. Lo que escala es lo que el **Estado pone como infraestructura**: la plataforma nacional pasó de 72.51 millones de registros (ene 2023) a más de 164 millones (abr 2025) [1][3].
4. La conexión con la industria (listas de ocupaciones escasas, semáforo de carreras, orientación vocacional obligatoria) funciona como **señal de mercado hacia la familia y la escuela** [14][15][16].
5. La evidencia independiente de impacto es **escasa**; casi todas las cifras de resultados vienen de las propias empresas, y los excesos de vigilancia (cámaras, EEG, uniformes) generaron rechazo y suspensiones [4][22][24].

---

## 1. Corrección de exámenes en papel escaneados (网上阅卷)

**Mecanismo.** El alumno contesta en hoja de respuestas impresa; un escáner la digitaliza; el sistema califica solo lo objetivo y reparte lo subjetivo a maestros en pantalla. Desde 2018 Anhui usa con iFlytek (科大讯飞) un sistema para el gaokao [5].

**Escala (cifras del proveedor, vía prensa comercial, jun 2025).** iFlytek reporta servicio a 14 gaokao provinciales y más de 30 zhongkao de ciudades, unos 10 millones de examinados al año [5]. En 2024 hizo control de calidad de calificación en 11 provincias [5]. En ensayos, el modelo **no es el calificador principal**: compara su puntaje con el humano como control; en 2025 varias provincias usaron "varios calificadores humanos + control automático" (Beijing, Henan, Shanghai, Tianjin) [5]. Esa nota es publirreportaje (DoNews lo advierte), así que las cifras son (sin verificar de forma independiente).

**Análisis por reactivo.** Las plataformas de aula (p. ej. Zhixue / 智学网, de iFlytek) reportan por pregunta: promedio, número de errores y puntos de conocimiento. No pude abrir una fuente primaria con cifras vigentes (sin verificar).

**Evidencia de impacto:** no encontré estudios independientes de aprendizaje; solo uso y eficiencia.

**Cómo lo usaría Sinapsis:** el maestro toma foto a la hoja de un ejercicio de 5 preguntas; el motor lee la mano escrita, marca errores **por reactivo** y agrega "los 3 reactivos que más fallaron el grupo" para la clase de mañana. El maestro confirma; nunca se asigna calificación final automática.

---

## 2. Cuadernillos de error personalizados impresos (个性化学习手册)

**Mecanismo (ciclo cerrado).** Según la ficha de la enciclopedia Baidu (fuente secundaria, editable) [4]:

1. Entran tareas, quizzes y exámenes rutinarios.
2. Un grafo de conocimientos por materia detecta los puntos débiles.
3. Se imprime un cuadernillo con **sus errores, la causa y 2–3 variantes** por tema, y tareas diarias.
4. El alumno resuelve **en papel**; la hoja se escanea y se califica; OCR lee texto manuscrito y fórmulas.
5. Se actualiza el grafo y se genera el siguiente cuadernillo ("recomendar → hacer → datos → optimizar").
6. El maestro recibe notas de clase y tareas personalizadas.

**Escala.** Más de 4,000 escuelas en 32 provincias y casi 63 millones de tareas personalizadas en 2021 (secundaria y preparatoria) [4]. Es cifra de la empresa, no auditada.

**Evidencia de impacto.** La ficha solo da casos cualitativos (p. ej. una secundaria en Handan agrupa a los alumnos por error y hace "una clase, varios maestros"), sin ganancia en puntaje medida [4]. **No hay evidencia independiente de efecto** que yo haya encontrado.

**Política que lo favorece:** la reforma "doble reducción" pide tareas "por niveles, flexibles y personalizadas" (cláusula 6) [17].

**Cómo lo usaría Sinapsis:** generar un "mini-cuadernillo" en PDF para imprimir en la escuela: por alumno, 3 ejercicios sobre su error más repetido, escritos con **su interés** (futbol, dinosaurios). Vuelve a ser foto del maestro y cierra el ciclo.

---

## 3. Bolígrafos de patrón de puntos (点阵笔) y cuadernos que digitalizan escritura

**Mecanismo.** El papel lleva un patrón de puntos casi invisible; una cámara en la punta de la pluma lee coordenadas. Se captura **el proceso** (orden, borrados, tiempos), no solo el resultado, sin cambiar el hábito de escribir en papel [6].

**Escala.**
- Minhang (Shanghái): desde enero de 2023 en 101 escuelas / 201 campus; más de 900,000 reportes de tarea y 371,000 reportes de clase en poco más de un año [7].
- Jiangxi: "80% de cobertura" en revisión de tarea del lado del maestro, citado por un reporte de iResearch vía prensa financiera (2022) [6] (sin verificar en fuente oficial).

**Fricciones documentadas.** Libretas especiales con puntos, mochila más pesada, no se puede borrar, datos incompletos en la app de los padres; la autoridad educativa reconoció fallas de captura e interferencia entre salones [7]. Además hubo polémica de privacidad: un alumno denunció que el maestro veía **en tiempo real cuándo y qué escribía** durante vacaciones [8].

**Cómo lo usaría Sinapsis:** sin hardware propio no hay pluma; **la foto del celular es el sustituto barato**. Lección: capturar el *proceso* (borrones, tachones) con la foto, y evitar vigilancia en tiempo real: solo revisar después de la clase.

---

## 4. Aulas de doble maestro y las "tres aulas" (三个课堂)

**Política.** El Ministerio de Educación (documento 教科技〔2020〕3号, marzo de 2020) define [9]:

| Aula | Problema que ataca | Rasgo |
|---|---|---|
| 专递课堂 (aula de entrega) | escuelas rurales sin maestros para dar todo el currículo | "especificidad" |
| 名师课堂 (aula de maestros ejemplares) | maestros con poca capacidad | "compartir" |
| 名校网络课堂 (aula en red de escuelas líderes) | brechas entre regiones y escuelas | "apertura" |

Meta: uso regular "según necesidad" en la mayoría de escuelas para 2022 [9]. Exige cerrar el ciclo "planeación, clase, investigación, monitoreo, retroalimentación", contar esas horas en la carga del maestro y premiarlas en ascensos [9]. El Ministerio reportó en 2023 uso de "clase sincrónica, aula de entrega, tareas inteligentes y investigación en red" como escenarios, **sin dar cobertura por escuela** [3].

**Caso Preparatoria No. 7 de Chengdu (成都七中).** Transmite en vivo desde 2002 [10].

| Año | Alcance | Fuente |
|---|---|---|
| 2020 | 310 preparatorias, más de 1,500 grupos, cerca de 100,000 alumnos en tiempo real; unos 1 millón usan indirectamente sus recursos | [10] |
| 2020 | Hasta 144 alumnos de escuelas remotas admitidos en Tsinghua/Peking desde la primera generación (2005) | [11] |

Detalles replicables [11]: cuatro roles (maestro que da la clase, maestro de "control", maestro de la escuela débil, técnico); "cuatro simultáneos" (planear, dar clase, tarea y examen a la vez); equipo residente de la red en la escuela remota; el maestro local sigue a cargo de lo individual.

**Evidencia.** El Ministerio solo da resultados cualitativos ("de transfusión a producir sangre propia") [10]. Un estudio exploratorio de Stanford REAP en escuelas rurales de Sichuan (2019) encontró que el maestro a distancia atiende 10–15 grupos a la vez, casi no hay interacción individual y **los alumnos rezagados "se esconden"**; algunos maestros locales resisten [12]. Nota: es cualitativo y con muestra pequeña.

**Cómo lo usaría Sinapsis:** el rol del maestro local ("quien ve a cada niño") es justo el que Sinapsis potencia: avisa **qué niños se quedaron callados** en la clase, para que el maestro los atienda.

---

## 5. Plataforma Nacional de Educación Inteligente (国家智慧教育平台)

**Qué ofrece.** Recursos para primaria y secundaria, vocacional y superior, con funciones de transmisión en vivo, evaluación de recursos y analítica de uso, y nueve escenarios: autoestudio, preparación de clase, doble maestro, tareas, tutoría, servicio extraescolar, formación docente, comunicación casa-escuela y gestión regional [3]. También grupos de preparación colaborativa entre escuelas (sin verificar la fuente de 2025: aparece solo en resumen de búsqueda).

**Escala.**

| Fecha | Dato | Fuente |
|---|---|---|
| 31 ene 2023 | 72.51 millones de registrados | [3] |
| abr/may 2025 | más de 164 millones de registrados; 61,300 millones de visitas; usuarios en más de 220 países | [1] |
| ene 2026 | más de 72,600 millones de visitas; unas 52 millones de visitas diarias; más de 130,000 recursos de básica | [2] |

**Contexto de infraestructura:** 100% de escuelas con internet (incluidos puntos de enseñanza), 99.5% con aulas multimedia (2023) [3]. Es decir, **primero se conectó la escuela, luego se volvió "plataforma"**.

**Cómo lo usaría Sinapsis:** no competir con una plataforma de contenidos. Sinapsis se alinea con el currículo oficial (NEM) y manda las misiones al celular de la familia como enlace/imprimible.

---

## 6. Análisis de clase para retroalimentar al maestro

**Base cultural.** Los 教研组 (grupos de investigación docente) existen en todas las escuelas chinas; en Shanghái se reúnen **cada semana**, observan clases de otros, diseñan lecciones, escriben exámenes y revisan trabajos [19]. En una encuesta nacional citada, 57% había participado en observación de clases o actividades similares en dos años; cerca de 75% de los maestros de Shanghái han publicado al menos un estudio [19] (datos de 2010, viejos).

**Análisis automático (nuevo).**
- Estudio de ECNU (2024) sobre 1,008 clases de lengua con análisis automático: 51.9% del tiempo es explicación del maestro, 30.5% interacción, 12.3% tarea individual, 5.3% trabajo en grupo [21].
- Piloto en el condado de Gulin, Sichuan (mayo de 2025): salón con cámaras y grabadoras; un maestro de arte recibe un PDF de más de 10 páginas **minutos después de la clase**, con más de 140 indicadores en más de 20 categorías de conducta y discurso. El maestro dice sentirse "inquieto" al abrirlo y se pone 80 puntos [20]. Se usa de forma rutinaria en 9 escuelas del condado [20].

**Cómo lo usaría Sinapsis:** **tiempo de habla maestro/alumnos y preguntas abiertas**, solo con audio, con el reporte de 1 página al final del día como "espejo privado" del maestro, no como evaluación. Privacidad: sin huella de voz; solo se atribuyen turnos si el maestro dice el nombre.

---

## 7. Vínculo escuela–industria

**Mecanismos y datos.**
- **产教融合 (integración producción-educación).** Al cierre de 2024: 34 consorcios nacionales de ciudad, más de 200 provinciales, y más de 1,000 "comunidades sectoriales" de empresas, escuelas e institutos; ejemplo: la del sector metales no ferrosos tiene 157 miembros [13]. **订单班 (clases por pedido):** el Ministerio las usa como indicador de evaluación de las comunidades, pero no encontré el total nacional (sin verificar).
- **"最缺工的100个职业" (100 ocupaciones más escasas).** Lista trimestral del Ministerio de Recursos Humanos desde el tercer trimestre de 2019, con datos de servicios públicos de empleo de 102 ciudades; mide la razón demanda/solicitantes [14]. Cifras de ejemplo (4T 2020): vacantes 1.418 millones, brecha 929,000 y razón 2.90 [14].
- **红黄牌专业 (carreras con tarjeta roja/amarilla).** MyCOS (麦可思), publica cada año con base en tasa de colocación, sueldo y satisfacción más demanda nacional. En 2025 las rojas fueron Administración pública, Interpretación musical, Pintura, Derecho y Bellas Artes; Derecho y Pintura llevan cinco años seguidos [15]. Entre 2014 y 2023, 150 programas de Administración pública fueron cancelados [15]. El Ministerio pidió "controlar estrictamente" las carreras de arte [15]. Aviso: es promedio nacional.
- **Orientación vocacional (生涯规划).** El documento 国办发〔2019〕29号 exige que la preparatoria dé "orientación en ideales, psicología, estudio, vida y **planeación de carrera**" para que el alumno elija materias y carrera, mediante cursos, pláticas y **experiencias profesionales**, con apoyo de empresas, universidades y familias [16]. Así se conecta con la reforma del gaokao (3+1+2).

**Cómo lo usaría Sinapsis:** en primaria, "misiones de oficios" con un adulto real del barrio (taller, clínica, tienda en Chihuahua), ligadas al interés del niño; y una nota para el maestro con ocupaciones locales. Ojo: la cifra china sirve a secundaria/prepa, no a primaria.

---

## 8. Tareas con la familia tras la "doble reducción" (双减, 2021)

**Reglas.** Primero y segundo: **sin tarea escrita en casa**; tercero a sexto: promedio máximo de 60 minutos al día (todas las materias); prohibido pedir a los padres que revisen o corrijan [17]. Alumnos deben dedicar tiempo libre a "tareas del hogar a su alcance, ejercicio físico, lectura y actividades artísticas" (cláusula 8); el servicio extraescolar abarca ciencia, deporte, arte, **trabajo** y clubes (cláusula 10) [17]. No aparece "práctica social" como término; lo más cercano es el uso de centros comunitarios (cláusula 11) [17].

**Educación para el trabajo (劳动教育).** Desde otoño de 2022 es materia propia, mínimo 1 clase por semana, con 10 grupos de tareas: 4 de vida diaria (limpieza, orden, cocina, uso de aparatos), 4 de producción y 2 de servicio [18]. Ejemplos por grado: 1.º–2.º ayudar a escoger y lavar verduras; 3.º–4.º ensaladas y cocer al vapor; 5.º–6.º 2–3 platillos caseros y diseñar un menú nutritivo [18]. **Crítica:** una madre se queja de que todo se hace en casa y exige fotos o videos, "carga extra" [18].

**Cómo lo usaría Sinapsis:** misiones fuera de la pantalla de 15 minutos con material de casa (cocina, medición, ahorro) y **evidencia mínima**: una foto o una frase, no un video. Respeta el hallazgo de que la carga para los padres es el punto de fricción.

---

## 9. Riesgos y críticas (apartado corto)

La vigilancia con tecnología generó rechazo y paros: la escuela es parte del problema cuando mide a niños sin consentimiento ni precisión. Casos:

- **Hangzhou No. 11 (2018):** sistema de Hikvision con cámaras que calificaban atención y emociones (felicidad, enojo, confusión) en tiempo real; un internauta lo llamó "campo de concentración" [22].
- **Guizhou (2016–2018):** más de 800 alumnos en una escuela con uniformes con chips para registrar entradas y salidas; alarma si salen; el director dice que no revisa la ubicación después de clases [23].
- **Diademas EEG de BrainCo (2019):** una primaria de Zhejiang las usó; las autoridades locales **ordenaron suspenderlas**; la empresa dice que no vigila el pensamiento [24].
- **Plumas inteligentes:** críticas de privacidad y de "monitoreo disfrazado" [8].

Lección: **medir al sistema o al maestro, no al niño; sin consentimiento no hay dato.**

---

## Lo que no sabíamos que no sabíamos

1. **El papel no es nostalgia, es el sensor más barato.** Hojas con puntos o respuestas estructuradas convierten el aula en datos sin pantalla por alumno. La foto del celular puede hacer lo mismo.
2. **La fricción es de logística, no de algoritmo:** libretas especiales, mochilas pesadas y apps de padres incompletas fueron lo que más molestó en Minhang [7].
3. **Quien da la clase sigue importando:** en el doble maestro, los alumnos callados se pierden; el valor está en el maestro local [12].
4. **El análisis de clase en China sí produjo reportes en minutos** (Gulin), pero el maestro lo vive con ansiedad; el diseño debe ser **espejo privado**, no ranking [20].
5. **Los datos de impacto son casi todos de la empresa.** No encontré un estudio independiente de ganancias de aprendizaje de los cuadernillos o los lectores de exámenes: no prometer cifras así al jurado.
6. **Las listas del mercado laboral son nacionales y poco útiles en primaria:** hay que traducirlas a oficios locales.

---

## Fuentes

[1] Gobierno de China / Diario del Pueblo. "国家智慧教育平台注册用户超1.64亿". https://www.gov.cn/lianbo/bumen/202505/content_7023361.htm (consultado 2026-11-28; gov.cn, 2025)

[2] ECNS (China News Service). "Chinese e-platform pushing education globally". http://www.ecns.cn/news/sci-tech/2026-01-05/detail-iheyrzrv3834542.shtml (consultado 2026-11-28; ecns.cn, 2026-01-05; título abreviado)

[3] Ministerio de Educación de China. "基础教育数字化工作进展情况". http://www.moe.gov.cn/jyb_xwfb/xw_fbh/moe_2606/2023/cfh_0209/cailiao/202302/t20230209_1043117.html (consultado 2026-11-28; moe.gov.cn, 2023-02-09; sesión informativa)

[4] Baidu Baike. "iFLYTEK Personalized Learning Handbook". https://baike.baidu.com/en/item/iFLYTEK%20Personalized%20Learning%20Handbook/3369938 (consultado 2026-11-28; ficha editable, fecha no indicada)

[5] DoNews. "这些高考……黑科技背后，都有同一家公司的身影". https://www.donews.com/news/detail/4/5372431.html (consultado 2026-11-28; 2025-06-11; nota patrocinada)

[6] Lanjinger (蓝鲸财经). "教育智能硬件升级，智能手写笔或将规模化应用". https://www.lanjinger.com/d/193353 (consultado 2026-11-28; 2022-09-29; cita informe de iResearch)

[7] People's Daily Shanghai / Jiefang Daily. "闵行教育部门回应“智慧笔”争议". http://sh.people.com.cn/n2/2024/0530/c176737-40862730.html (consultado 2026-11-28; people.com.cn, 2024-05-30)

[8] Nandu (南方都市报). "智能笔：科技弄潮儿还是隐私刺客?". https://ipaper.oeeee.com/ipaper/G/html/2022-08/23/content_19406.htm (consultado 2026-11-28; Nandu Digital, 2022-08-23)

[9] Ministerio de Educación de China. "教育部关于加强“三个课堂”应用的指导意见 (教科技〔2020〕3号)". https://www.gov.cn/gongbao/content/2020/content_5519953.htm (consultado 2026-11-28; Gaceta del Consejo de Estado, 2020)

[10] Xinhua. "聚焦教育网络扶贫扶智 “双师教学”广受关注". http://www.xinhuanet.com/politics/2020-12/21/c_1126888260.htm (consultado 2026-11-28; Xinhuanet, 2020-12-21)

[11] Yi Guodong (entrevista, Red de Comunicación). "成都七中：“全日制直播教学”如何改变边远地区教育？". https://www.thepaper.cn/newsDetail_forward_10356728 (consultado 2026-11-28; The Paper (澎湃), 2020-12-10)

[12] Abbey, C. et al. (Stanford REAP / FSI). "EdTech for Equity in China: Can Technology Improve Teaching for Millions of Rural Students?". https://fsi-live.s3.us-west-1.amazonaws.com/s3fs-public/edtech_for_equity_landscape_working_paper_oct2019_0.pdf (consultado 2026-11-28; working paper, oct 2019)

[13] Ministerio de Educación de China. "2024职业教育改革与发展报告". http://www.jyb.cn/rmtzgjyb/202412/t20241231_2111290341.html (consultado 2026-11-28; China Education News (jyb.cn), 2024-12-31)

[14] China News Service. "全国最缺工100个职业排行" (4T 2020). https://www.chinanews.com/cj/2021/01-26/9396850.shtml (consultado 2026-11-28; chinanews.com, 2021-01-26)

[15] China Education Online / MyCOS. "2025年本科红牌专业公布". https://www.eol.cn/news/yaowen/202506/t20250630_2678129.shtml (consultado 2026-11-28; eol.cn, 2025-06-30)

[16] Consejo de Estado (Oficina General). "关于新时代推进普通高中育人方式改革的指导意见 (国办发〔2019〕29号)". http://www.moe.gov.cn/jyb_xxgk/moe_1777/moe_1778/201906/t20190619_386539.html (consultado 2026-11-28; moe.gov.cn, 2019-06)

[17] Oficina General del PCCh y del Consejo de Estado. "关于进一步减轻义务教育阶段学生作业负担和校外培训负担的意见" (双减). https://www.csdp.edu.cn/article/7676.html (consultado 2026-11-28; reproducción del Ministerio de Educación, 2021-07)

[18] Beijing Daily. "教育部发布义务教育劳动课程标准：家庭清洁、烹饪等纳入学段目标". https://news.bjd.com.cn/2022/05/06/10082522.shtml (consultado 2026-11-28; bjd.com.cn, 2022-05-06)

[19] Darling-Hammond, L. et al. "Empowered Educators: How High-Performing Systems Shape Teaching Quality Around the World". https://hub.mlrc.wisc.edu/wp-content/uploads/2024/08/Empowered-Educators_How-High-Performing-Systems-Shape-Teaching-Quality-Around-the-World-Ch-4.pdf (consultado 2026-11-28; cap. 4, Jossey-Bass/Wiley, 2017)

[20] Sichuan Observer (川观新闻). "下课不到二十分钟，古蔺这位老师拿到一份《课堂分析报告》". https://cbgc.scol.com.cn/news/6328369 (consultado 2026-11-28; 2025-05-20)

[21] Yang, X., Liu, X., Wang, R. "中小学课堂教学时间分配与互动模式研究——基于1008节课堂视频的智能分析". https://pure.ecnu.edu.cn/en/publications/%E4%B8%AD%E5%B0%8F%E5%AD%A6%E8%AF%BE%E5%A0%82%E6%95%99%E5%AD%A6%E6%97%B6%E9%97%B4%E5%88%86%E9%85%8D%E4%B8%8E%E4%BA%92%E5%8A%A8%E6%A8%A1%E5%BC%8F%E7%A0%94%E7%A9%B6%E5%9F%BA%E4%BA%8E1008%E8%8A%82%E8%AF%BE%E5%A0%82%E8%A7%86%E9%A2%91%E7%9A%84%E6%99%BA%E8%83%BD%E5%88%86%E6%9E%90/ (consultado 2026-11-28; 教育发展研究, 2024)

[22] Reuters (vía VentureBeat). "Chinese school installs facial recognition cameras to monitor students". https://venturebeat.com/2018/05/17/chinese-school-installs-facial-recognition-cameras-to-monitor-students/ (consultado 2026-11-28; 2018-05-17)

[23] Liu Caiyu. "Chinese schools monitor students activities, targeting truancy with 'intelligent uniforms'". https://www.globaltimes.cn/page/201812/1132856.shtml (consultado 2026-11-28; Global Times, 2018-12-20)

[24] China Daily. "School stops using brain monitors for students". https://global.chinadaily.com.cn/a/201911/01/WS5dbb6df7a310cf3e35574c70.html (consultado 2026-11-28; 2019-11-01)
