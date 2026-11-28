# 10. Cuánto cuesta Sinapsis por grupo y por alumno

Fecha de consulta de todas las fuentes: **2026-11-28**. Esta es la fuente oficial del costo.

**Marcas.** (V) = se abrió la página y se vio el dato. (B) = viene de un resultado de búsqueda. (est.) = cálculo o estimación nuestra. (sin verificar) = no se pudo confirmar. Los (V) de los puntos [6] a [16] los leyeron subagentes de apoyo; no se reabrieron al consolidar.
**Tipo de cambio:** USD 1 = **MXN 19.6598** (FIX de Banxico del 27-nov-2026, el dato más reciente publicado) (V) [6].

---

## 1. Resumen

| Concepto | Versión **actual** (cara) | Versión **optimizada** | Versión **mínima** (sin probar) |
|---|---:|---:|---:|
| Modelos | Gemini 3.8 Flash (clase) + Opus 5.5 (papel y análisis) | Gemini 2.5 Flash-Lite en lote (clase) + Sonnet 5.5 en lote | Gemini 2.5 Flash-Lite en lote + Haiku 5.5 en lote |
| **Primaria**, 1 grupo de 30, por mes (est.) | **MXN 603** (USD 30.68) | **MXN 132** (USD 6.73) | MXN 14 (USD 0.69) |
| **Primaria**, por alumno al mes, solo modelos (est.) | **MXN 20.10** | **MXN 4.41** | MXN 0.45 |
| **Primaria**, por alumno al mes, con copias (est.) | **MXN 23.57** (USD 1.20) | **MXN 7.88** (USD 0.40) | MXN 3.92 (USD 0.20) |
| **Universidad**, 40 alumnos, por alumno al mes, con copias (est.) | MXN 10.95 (USD 0.56) | MXN 3.70 (USD 0.19) | MXN 1.96 (USD 0.10) |

- El papeleo en Word **no cuesta nada**: `app/api/papeleo/route.ts` arma el `.docx` en el servidor, sin llamar a ningún modelo.
- En la versión actual, **revisar las hojas es el 78 % del gasto** (MXN 468 de 603 al mes en primaria) (est.). Las fotos y el modelo Opus pesan más que el audio.
- En la versión optimizada, **las copias son casi la mitad** del costo (MXN 3.47 de 7.88 por alumno al mes) (est.).
- Todo está en tokens estimados (est.). Se afinan con `response.usage` en un piloto (ver Pendiente).

---

## 2. Qué consume el producto de verdad

Leído en el código del repo.

| Llamada | Archivo | Modelo y parámetros | Qué entra | Qué sale |
|---|---|---|---|---|
| **Clase** | `app/api/clase/route.ts` → `lib/gemini.ts` | `gemini-3.8-flash` (variable `GEMINI_MODEL`); salida JSON con esquema | Audio en línea (`inlineData`) + instrucciones (~400 tokens con la lista de alumnos) | `SesionClase`: temas, dudas, participaciones, resumen y **transcripción completa** |
| **Revisión** | `app/api/revision/route.ts` → `lib/claude.ts` | `claude-opus-5-5` (variable `CLAUDE_MODEL`), `max_tokens: 16000`, `effort: "medium"`, salida con esquema Zod, `fallbacks: "default"` | Una imagen por hoja + system (~600 tokens) + "Revisa estas N hojas" | `RevisionPapel[]`: alumno, tema, aciertos, total, errores |
| **Análisis** | `app/api/analisis/route.ts` → `lib/claude.ts` | Igual que revisión | System (~600 tokens + lista de alumnos) + JSON de sesiones (sin transcripción) y revisiones | `Analisis`: diagnóstico y misión por alumno + planeación de 5 días |
| **Papeleo** | `app/api/papeleo/route.ts` | Ninguno (paquete `docx`) | El `Analisis` ya generado | Archivo `.docx` |

Datos clave del código:
- El modelo de Claude por defecto es `claude-opus-5-5`. Con él, el razonamiento no se puede apagar y el esfuerzo por defecto es `medium` (el código lo fija explícito). El razonamiento **se cobra como salida** y **cuenta contra `max_tokens`**.
- `betas: ["server-side-fallback-2026-07-01"]` con `fallbacks: "default"`: si un filtro rechaza la petición, el servidor la repite con otro modelo. No cambia el costo normal.
- El audio llega a Gemini a 16 kbps (límite de la petición en línea: 20 MB) y las fotos a Claude a 2,576 px; ver `docs/investigacion/04` [5].

### 2.1 Fórmulas

| Dato | Fórmula | Fuente |
|---|---|---|
| Audio (Gemini) | **32 tokens por segundo** (50 min = 3,000 s = 96,000 tokens; 60 min = 115,200) | doc 04, fuente [2] (V en ese doc) |
| Imagen (Claude) | tokens = ⌈ancho/28⌉ × ⌈alto/28⌉, con **tope de 4,784 tokens** por imagen en los modelos 4.7 en adelante (lado largo máximo 2,576 px). Los modelos anteriores topan en 1,568 | [2] (V) |
| Una hoja carta fotografiada y reducida a 2,576 px (≈ 2576×1990) | ⌈2576/28⌉ × ⌈1990/28⌉ = 92 × 72 = 6,624 → **tope: 4,784 tokens** | [2] y cálculo (est.) |
| Misma hoja a 1,456 px (≈ 1456×1125) | 52 × 41 = **2,132 tokens** (45 % menos; falta probar que la letra se lea igual) | cálculo (est.) |
| Costo en USD | (tokens de entrada × precio entrada + tokens de salida × precio salida) ÷ 1,000,000 | [1] |

### 2.2 Tokens por llamada (est.)

Todo esto son estimaciones nuestras. El tokenizador de Claude 4.7 en adelante saca ~30 % más tokens que el anterior con el mismo texto [1], así que conviene medir.

| Llamada | Entrada | Salida (incluye razonamiento) | Cómo se llegó |
|---|---:|---:|---|
| Clase de primaria, 50 min | 96,400 | 13,000 | Audio 96,000 + 400 de texto. Salida: transcripción ~9,000 + participaciones de 30 alumnos ~1,800 + razonamiento ~2,000 + resto |
| Clase de universidad, 60 min | 115,600 | 16,000 | Igual, con 60 min de audio |
| Revisión, 1 petición de 3 hojas (primaria) | 14,952 | 2,500 | 3 × 4,784 + 600; salida ~150 por hoja + ~2,000 de razonamiento |
| Revisión, examen de 1 alumno de cálculo (3 hojas) | 14,952 | 4,600 | Hay que resolver cada ejercicio, el razonamiento pesa más |
| Análisis semanal, primaria (30 alumnos) | 32,000 | 12,500 | Entrada: 5 sesiones ~12,500 + 150 hojas ~18,000 + system ~1,500. Salida: 30 × ~300 + planeación + razonamiento |
| Análisis semanal, universidad (40 alumnos) | 25,000 | 15,500 | Igual con 40 alumnos |
| Papeleo | 0 | 0 | Se arma en el servidor |

> **Riesgo técnico (Walter).** El análisis de 30 alumnos (~12,500 tokens) y el de 40 (~15,500) **rozan `max_tokens: 16000`**. Como el razonamiento cuenta contra ese tope, la respuesta puede cortarse y el JSON quedar inválido (`stop_reason: max_tokens`). Subir el tope, usar streaming o partir el análisis en grupos de 10 alumnos. Mandar las 30 hojas en una sola petición (≈144,000 tokens de entrada y ~25,000 de salida) también rebasaría ese tope; por eso se calcula en peticiones de 3 hojas, como ya recomienda doc 04 por el límite de 4.5 MB de Vercel.

---

## 3. Precios oficiales (USD por millón de tokens)

### 3.1 Claude (Anthropic) [1] (V)

| Modelo | Entrada | Salida | Lote (−50 %) entrada / salida | Lectura de caché | Escritura de caché (5 min) |
|---|---:|---:|---:|---:|---:|
| **Opus 5.5** (el del código) | 4.00 | 20.00 | 2.00 / 10.00 | 0.20 | 5.00 |
| **Sonnet 5.5** | 2.00 | 10.00 | 1.00 / 5.00 | 0.10 | 2.50 |
| **Haiku 5.5** (prompt hasta 100,000 tokens) | 0.10 | 0.50 | 0.05 / 0.25 | 0.01 | 0.125 |
| Haiku 5.5 (prompt de más de 100,000 tokens) | 0.50 | 2.50 | 0.25 / 1.25 | 0.05 | 0.625 |

- **Haiku 5.5 cobra más si el prompt pasa de 100,000 tokens**, y cuenta también lo que viene de la caché. Una petición con 30 fotos (~144,000 tokens) cae en la tarifa alta y sale **169 % más cara** al mes que mandar peticiones de 3 hojas (est.).
- **Caché de prompts:** escribir cuesta 1.25× y leer 0.05× (Opus y Sonnet 5.5) o 0.1× (otros). Aquí **no ayuda** (est.): el system de revisión mide ~600 tokens, por debajo del mínimo que se puede cachear, las fotos cambian cada vez y el análisis corre una vez por semana. Ahorro máximo ≈ USD 0.
- **Lote (Batch API):** 50 % menos, resultados en cuestión de horas (hasta 24 h). Sirve para revisión y análisis, que no son en vivo. **Se puede combinar con la caché.** Ojo: la API de lotes rechaza el parámetro `fallbacks` (según la guía de la API que usamos, (sin verificar) en la página oficial) y `messages.parse` no se usa con lotes; habría que cambiar `lib/claude.ts` (Walter).
- Anthropic no tiene nivel gratuito de API para uso continuo; da créditos de prueba a cuentas nuevas [1]. Las llaves de Claude son de pago.

### 3.2 Gemini (Google) [3] (V, lectura parcial)

La página tiene 118,000 caracteres y se leyeron los primeros 100,000. Se leyó con apoyo de un modelo que resume, así que los precios deben confirmarse en el sitio antes de firmar un presupuesto.

| Modelo | Entrada | Salida | Lote entrada / salida |
|---|---:|---:|---:|
| **gemini-3.8-flash** (el del código) hasta 31-dic-2026 | 0.75 | 3.75 | 0.375 / 1.875 |
| **gemini-3.8-flash** desde 1-ene-2027 | **1.50** | **7.50** | 0.75 / 3.75 |
| **gemini-2.5-flash-lite** (el más barato con audio) | 0.10 texto o imagen · **0.30 audio** | 0.40 | 0.05 / **0.15 audio** / 0.20 |
| gemini-3.1-flash-lite | 0.25 texto · 0.50 audio | 1.50 | no se leyó |
| gemini-3.5-flash-lite | 0.30 todo | 2.50 | 0.15 / 1.25 |

- **`gemini-3.8-flash` no tiene precio aparte para audio.** Su precio **se duplica el 1-ene-2027**. El ciclo escolar 2026-2027 corre casi todo en 2027, por eso las tablas usan el precio de 2027 (con una sensibilidad al de 2026).
- La página no da fecha de retiro para `gemini-2.5-flash-lite`. Otros modelos 2.5 sí tienen avisos de cambio o retiro (p. ej. `gemini-2.5-flash` se redirige a 3.5 Flash-Lite desde el 1-dic-2026) [3]. Habría que vigilarlo.
- Caché de contexto de Gemini: no aplica (cada clase es un audio distinto).

### 3.3 Nivel gratuito contra nivel de pago de Gemini (menores)

| | Gratuito | De pago (proyecto con facturación) |
|---|---|---|
| Precio | "Free of charge" en 3.8 Flash y Flash-Lite [3] | Tabla de arriba |
| Uso de los datos para mejorar productos | **Sí.** Google puede usar lo que se envía y revisores humanos pueden leerlo; sus términos dicen "no envíes información sensible, confidencial o personal" [4] | **No.** Los registra por tiempo limitado, solo para detectar abusos y cumplir requisitos legales [4] |
| Lote (Batch) | **No disponible** [3] | Disponible |

**Implicación:** la llave gratuita **solo sirve para el demo con datos ficticios**. Cualquier piloto con voz de niños necesita llave de pago. El costo de Gemini de las tablas ya es el de pago. Detalle legal en `docs/investigacion/03` §1 [4]. Claude: Anthropic no entrena con contenido de clientes de la API y borra entradas y salidas en 30 días (doc 03 [15] y [16]).

---

## 4. Supuestos de los escenarios

| Supuesto | Primaria | Universidad |
|---|---|---|
| Alumnos | 30 | 40 |
| Clases con audio | 1 de 50 min al día, 5 días a la semana | 3 sesiones de 60 min por semana (est.) |
| Papel | 30 hojas al día, en 10 peticiones de 3 hojas | Examen cada 2 semanas; 3 hojas por alumno; una petición por alumno (40 por examen) |
| Análisis | 1 por semana | 1 por semana |
| Papeleo | 1 por semana (sin costo de modelo) | no aplica |
| Duración del ciclo | **185 días = 37 semanas** (calendario SEP 2026-2027: 31-ago-2026 al 9-jul-2027) (V) [7] | 2 semestres × 16 semanas = **32 semanas** (est.). La UACH organiza el semestre en 16 semanas (B) [16]; la UACJ tuvo unas 18 (est.) |
| Mes | 52 ÷ 12 = 4.333 semanas | igual |
| Fotos | Reducidas a 2,576 px, JPEG 0.8, **4,784 tokens** cada una | igual |
| Tipo de cambio | MXN 19.6598 por USD [6] | igual |

**Tres configuraciones:**
1. **Actual (cara):** clase con Gemini 3.8 Flash (precio 2027); revisión y análisis con Opus 5.5, sin lote.
2. **Optimizada:** clase con Gemini 2.5 Flash-Lite en lote; revisión y análisis con Sonnet 5.5 en lote. Los resultados llegan en horas, no en vivo.
3. **Mínima (sin probar):** igual, pero con Haiku 5.5 en lote para revisión y análisis. **Nadie ha comprobado** que Haiku lea letra de niño ni que Flash-Lite transcriba bien a 30 alumnos en español de Chihuahua. Es un piso de costo, no una recomendación.

La calidad de las versiones 2 y 3 **no está medida**. Antes de usarlas hay que comparar, con 20 o 30 hojas y 1 clase reales (ficticias), contra la versión actual.

---

## 5. Resultados

### 5.1 Costos unitarios (USD / MXN) (est.)

**Primaria**

| Concepto | Actual | Optimizada | Mínima |
|---|---:|---:|---:|
| **Una clase** de 50 min | 0.2421 / **4.76** | 0.0171 / 0.34 | 0.0171 / 0.34 |
| Petición de revisión (3 hojas) | 0.1098 / 2.16 | 0.0275 / 0.54 | 0.0014 / 0.03 |
| **Una hoja** revisada | 0.0366 / **0.72** | 0.0092 / 0.18 | 0.0005 / 0.01 |
| Un análisis semanal | 0.3780 / 7.43 | 0.0945 / 1.86 | 0.0047 / 0.09 |
| Un minuto de audio | 0.0048 / 0.10 | 0.0003 / 0.007 | 0.0003 / 0.007 |

**Universidad**

| Concepto | Actual | Optimizada | Mínima |
|---|---:|---:|---:|
| **Una clase** de 60 min | 0.2934 / **5.77** | 0.0205 / 0.40 | 0.0205 / 0.40 |
| Una hoja revisada | 0.0506 / 0.99 | 0.0127 / 0.25 | 0.0006 / 0.01 |
| Un análisis semanal | 0.4100 / 8.06 | 0.1025 / 2.02 | 0.0051 / 0.10 |
| **Un examen completo** (40 alumnos, 120 hojas) | 6.07 / **119.38** | 1.52 / 29.85 | 0.08 / 1.49 |

### 5.2 Primaria: 1 grupo de 30 (solo modelos) (est.)

| Periodo | Actual | Optimizada | Mínima |
|---|---:|---:|---:|
| Por semana | USD 7.08 / **MXN 139.17** | USD 1.55 / MXN 30.52 | USD 0.16 / MXN 3.12 |
| **Por mes** | USD 30.68 / **MXN 603.07** | USD 6.73 / **MXN 132.25** | USD 0.69 / MXN 13.52 |
| **Por ciclo** (37 semanas) | USD 261.92 / MXN 5,149.28 | USD 57.44 / MXN 1,129.24 | USD 5.87 / MXN 115.41 |
| **Por alumno al mes** | USD 1.02 / **MXN 20.10** | USD 0.22 / **MXN 4.41** | USD 0.02 / MXN 0.45 |

Desglose de la versión actual por mes (MXN): clase 103 (17 %), revisión de papel 468 (78 %), análisis 32 (5 %).

### 5.3 Universidad: clase de cálculo de 40 (solo modelos) (est.)

| Periodo | Actual | Optimizada | Mínima |
|---|---:|---:|---:|
| Por semana | USD 4.33 / MXN 85.06 | USD 0.92 / MXN 18.15 | USD 0.10 / MXN 2.06 |
| **Por mes** | USD 18.75 / **MXN 368.57** | USD 4.00 / **MXN 78.65** | USD 0.45 / MXN 8.92 |
| **Por ciclo** (32 semanas) | USD 138.44 / MXN 2,721.77 | USD 29.54 / MXN 580.77 | USD 3.35 / MXN 65.87 |
| **Por alumno al mes** | USD 0.47 / **MXN 9.21** | USD 0.10 / **MXN 1.97** | USD 0.01 / MXN 0.22 |

Desglose de la versión actual por mes (MXN): clase 75 (20 %), exámenes en papel 259 (70 %), análisis 35 (10 %).

### 5.4 Sensibilidades (primaria, por mes) (est.)

| Cambio | Actual | Optimizada |
|---|---:|---:|
| Base | MXN 603 | MXN 132 |
| Gemini 3.8 con el precio de 2026 en lugar del de 2027 | MXN 552 (−8.6 %) | no aplica |
| Fotos reducidas a 1,456 px (2,132 tokens) | MXN 468 (−22.5 %) | MXN 98 (−25.6 %) |
| Razonamiento y salida de Claude al doble | MXN 837 (+38.8 %) | MXN 191 (+44.3 %) |
| Mandar 30 hojas en 1 petición con Haiku 5.5 | — | Mínima: MXN 36 contra MXN 14 (+169 %) |

**La palanca más grande es el modelo de revisión** (pasar la revisión de Opus a Sonnet en lote la baja ~75 %; con Flash-Lite en la clase, el total baja ~78 %). La siguiente es el tamaño de la foto.

---

## 6. Costos fuera de la pantalla

### 6.1 Impresión en la escuela (misión + hoja de práctica)

Supuesto (est.): cada semana, 1 hoja de misión y 1 hoja de práctica por alumno = **60 hojas por semana en primaria** (30 alumnos) y 40 en universidad. Cumple la regla de no pedir tareas escritas en casa a 1.° y 2.° y de dejar la evidencia en papel (AGENTS.md).

| Precio por hoja carta, blanco y negro | Dato | Marca |
|---|---|---|
| **MXN 0.35 a 0.40** por copia, volumen de 100 a 5,000 | Copimax CDMX, actualizado el 3-oct-2026 [13]; Copias Low Cost: MXN 0.38 [14] | (V) |
| MXN 1.00 a 2.00 por copia suelta en papelería | resultados de búsqueda (varias tiendas) | (B) |
| Imprimir en casa o en la escuela con impresora láser: ~MXN 0.65 a 0.85 por hoja (papel de MXN 0.19 a 0.38 + tóner de MXN 0.46 a 0.88) | cálculo con precios de paquete de 500 hojas (~MXN 139) y de tóner [17] [24] | (B) / (est.) |

| Primaria, 60 hojas por semana | A MXN 0.40 (base) | A MXN 1.00 (caso alto) |
|---|---:|---:|
| Por semana | MXN 24 | MXN 60 |
| Por mes | MXN 104 (USD 5.29) | MXN 260 (USD 13.22) |
| Por ciclo | MXN 888 (USD 45.17) | MXN 2,220 (USD 112.92) |
| **Por alumno al mes** | **MXN 3.47** | MXN 8.67 |

Universidad, 40 hojas por semana: MXN 69 al mes (base) o MXN 173 (caso alto); por alumno, MXN 1.73 o MXN 4.33.

### 6.2 Datos del celular del maestro

- Audio de 50 min a 16 kbps: 16,000 × 3,000 ÷ 8 = **6.0 MB** (est.). De 60 min: 7.2 MB.
- Foto de hoja a 2,576 px, JPEG 0.8: ~0.3 a 0.6 MB, **0.45 MB** como valor central (sin verificar; ver doc 04 §4).
- Primaria, por día: 6.0 + 30 × 0.45 = **19.5 MB** (est.). Por mes de 21.67 días hábiles: ~423 MB.
- Universidad, por mes: ~211 MB (13 sesiones de audio + 2.17 exámenes de 120 fotos) (est.).
- Si el maestro pagara datos prepago de Telcel (paquete de MXN 500 por 8 GB, MXN 62.50 por GB; tabla de Selectra, un tercero) [16]: **~MXN 26 al mes** en primaria y ~MXN 13 en universidad (est.). Con wifi de la escuela es cero. Conviene que las subidas se hagan con wifi.

### 6.3 Total todo incluido por alumno al mes (modelos + copias base)

| | Actual | Optimizada | Mínima |
|---|---:|---:|---:|
| **Primaria**, MXN (USD) | **23.57** (1.20) | **7.88** (0.40) | 3.92 (0.20) |
| **Universidad**, MXN (USD) | 10.95 (0.56) | 3.70 (0.19) | 1.96 (0.10) |
| Grupo de primaria, por mes, MXN | 707 | 236 | 118 |

Por ciclo y por alumno, primaria (modelos + copias, est.): actual **MXN 201 (USD 10.23)**, optimizada **MXN 67 (USD 3.42)**, mínima MXN 33 (USD 1.70). Universidad: actual USD 4.11, optimizada USD 1.39.

**No incluye:** el celular y el internet del maestro, la plataforma de servidor, el tiempo del maestro para revisar y firmar, el desarrollo ni la capacitación.

---

## 7. Comparación

### 7.1 Contra el tiempo del maestro

- **Sueldo de un maestro de primaria:** de ~MXN 13,300 (zona II) a ~MXN 17,350 (zona III) brutos al mes en una plaza federalizada (FONE), nacional (V) [8][9]. **Chihuahua no aparece en esas fuentes** y no se confirmó su zona ni el tabulador estatal (sin verificar). El aumento de 2026 se reporta distinto (9 % o 10 %) según la fuente [10].
- **Costo por hora, con 40 horas a la semana:** MXN 13,322 ÷ 173.3 h = MXN 77; MXN 17,348 ÷ 173.3 h = MXN 100 (est.). Con 30 horas serían MXN 102 a 134. Se usa **MXN 77 a 100 por hora** como rango prudente.
- **Horas de papeleo** (México, primaria, TALIS 2013, vía artículo de 2017 que cita al INEE): planeación ~6 h, calificación ~4 h y trabajo administrativo ~3 h **por semana** (B, vía blog) [11]. Son datos de 2013. No hay cifra de México de TALIS 2024 (sin verificar).
- **Horas que ahorra Sinapsis: aún no medidas.** Hipótesis: 25 % a 50 % de esas 13 horas = **3 a 6.5 h por semana** (est.). Como referencia, calificar a mano 30 hojas al día a 1 o 2 minutos cada una son 30 a 60 minutos al día (est.), alrededor de las 4 h de calificación de TALIS.
- No existe `docs/investigacion/09-papeleo-docente-y-costo.md` al momento de escribir esto. Si aparece, sus horas reemplazan este rango.

| Un grupo de 30, por mes (est.) | Valor |
|---|---:|
| Valor del tiempo ahorrado (3 a 6.5 h × MXN 77 a 100 × 4.333) | **MXN ~1,000 a 2,800** |
| Costo de Sinapsis, versión actual (modelos + copias) | MXN 707 |
| Costo de Sinapsis, versión optimizada | MXN 236 |
| Valor del tiempo ÷ costo, versión actual | **1.4 a 4.0 veces** |
| Valor del tiempo ÷ costo, versión optimizada | **4.2 a 12 veces** |

Es una **valuación del tiempo**, no un ahorro en efectivo: la maestra gana el mismo sueldo. Lo que se compra es tiempo para planear y atender alumnos. Y solo se cumple si la maestra de verdad revisa y firma más rápido, algo que un piloto debe medir.

**Universidad.** La UACH tiene en su tabulador 2026 una hora-clase de MXN 111 a 140 (B, la moneda no se confirmó en el documento) [12]. Calificar a mano un examen de 3 hojas por alumno en 5 a 10 minutos son 3.3 a 6.7 horas por grupo de 40 (est.) = **MXN ~370 a 940** por examen a ese precio de hora (est.). Sinapsis lo hace por **MXN 119** (actual) o **MXN 30** (optimizada), y el maestro debe revisarlo después.

### 7.2 Contra otras intervenciones (costo por alumno)

| Intervención | Costo por alumno | Marca | Fuente |
|---|---|---|---|
| **Sinapsis, primaria, ciclo completo, actual** | **USD ~10 (MXN ~201)** | (est.) | este doc |
| **Sinapsis, primaria, ciclo completo, optimizada** | **USD ~3.4 (MXN ~67)** | (est.) | este doc |
| Tutor con SI y docente, Nigeria (Banco Mundial), 6 semanas, 0.31 DE | **~USD 48 (≈ MXN 944)**; no incluye electricidad ni infraestructura | (V) PDF p. 19, según `docs/pitch/cifras.md` §2 #10; la moneda no está escrita en el texto (USD supuesto, sin verificar) | [18] |
| Enseñanza al nivel adecuado (*Teaching at the Right Level*), J-PAL | "a menudo menos de USD 10" por niño al año | (V) | [19] |
| Tutoría uno a uno (EEF, Reino Unido), 15 h | GBP 167 a 180 | (B) | [20] |
| Tutoría de alta dosis en EE. UU. | USD 2,000 a 4,000 al año | (B) | [21] |
| Plataforma tutor con SI para escuelas (Khanmigo) | ~USD 10 por alumno al año | (B) (sin verificar: precio de guías de terceros) | [23] |
| Gasto público por alumno de primaria, México | ~USD PPP 2,700 a 3,000 al año (datos 2022) | (B) | [22] |

Lectura honesta:
- Sinapsis cuesta **del orden de TaRL o de una plataforma digital**, y **entre 5 y 14 veces menos** que el tutor de Nigeria (USD 10 o 3.4 contra 48). **No es comparable en alcance:** Nigeria midió aprendizaje con 12 sesiones de 90 minutos; nosotros **no hemos medido ningún efecto**. El costo bajo no prueba que funcione.
- Nuestro costo por alumno **no incluye al maestro, el celular ni el desarrollo**; el de Nigeria excluye electricidad e infraestructura. La comparación sirve para el orden de magnitud, no para decir que "somos más baratos".
- Contra el gasto público por alumno de primaria (USD PPP ~2,700 a 3,000 al año), Sinapsis sería **~0.1 % a 0.4 %** (est.; mezcla USD corrientes con USD PPP, solo orden de magnitud).

---

## Para el pitch

1. **"Con el modelo de hoy, un grupo de 30 alumnos cuesta unos 700 pesos al mes con todo y copias, unos 24 pesos por alumno; optimizado, unos 8 pesos por alumno, menos que una libreta de 100 hojas, que cuesta de 20 a 35 pesos (Profeco, agosto de 2026)."** (est.; costos de modelos y copias, sin celular ni maestro).
2. **"Todo el ciclo escolar de un alumno cuesta unos 201 pesos hoy y 67 optimizado (est.). El tutor con SI de Nigeria costó 48 dólares por alumno, unos 944 pesos, en solo 6 semanas."** (Nigeria: Banco Mundial; no son programas iguales, dilo antes de que pregunten).
3. **"Si le devolvemos a la maestra solo 3 horas a la semana de calificar y planear, su tiempo vale unos 1,000 pesos al mes (est.): de 1.4 a 4 veces lo que cuesta Sinapsis hoy."** Es una hipótesis que el piloto debe medir.

No decir: "más barato que Nigeria" sin la aclaración de alcance; "ahorra X horas" como dato (no está medido); ni cifras de la versión mínima (sin probar).

---

## Pendiente

1. **Medir de verdad.** Correr 1 clase de 50 min (ficticia) y 30 hojas, y leer `usage` de cada respuesta (Claude: `input_tokens`, `output_tokens`; Gemini: `usageMetadata`). Reemplaza todos los (est.) de §2.2. Walter debe registrar los tokens por llamada en `lib/claude.ts` y `lib/gemini.ts` sin guardar el contenido.
2. **Medir calidad antes de bajar de modelo.** Comparar Opus 5.5, Sonnet 5.5 y Haiku 5.5 en lectura de letra de niño; Gemini 3.8 Flash contra 2.5 Flash-Lite en atribución por nombre. Sin eso, la versión optimizada y la mínima son hipótesis.
3. **Subir `max_tokens` o partir el análisis** (riesgo de corte, §2.2).
4. **Lote:** requiere cambiar `lib/claude.ts` y `lib/gemini.ts` (la API de lotes rechaza `fallbacks`) y una pantalla de "resultados en unas horas". Es de Walter.
5. **Confirmar los precios** de Gemini directo en su sitio (se leyeron con resumen y la página quedó cortada), y estar atentos al cambio del 1-ene-2027 y a los retiros de modelos.
6. **Confirmar el sueldo en Chihuahua:** tabulador FONE (SEP) y estatal 2026, y la zona de Chihuahua. Pedirlo a la Sección 42 o a la Secretaría de Educación y Deporte.
7. **Horas de papeleo:** la cifra más reciente de México es TALIS 2013 (México no aparece en la lista de participantes de TALIS 2024; ver doc 09). Y medir el ahorro con 1 maestra en un piloto.
8. **PDF del Banco Mundial** (WPS 11125): la p. 19 ya se leyó (V, `docs/pitch/cifras.md` §2 #10); la moneda no está escrita en el texto. Falta confirmar el desglose. El rango de EE. UU. del hilo coordinador (USD 1,000 a 2,500) no se confirmó; las fuentes dan 2,000 a 4,000.
9. **Precio de Khanmigo** y de otras plataformas: pedirlo a su equipo; el dato es de guías de terceros.
10. **Costos que no se calcularon:** servidor (Vercel o equivalente), mantenimiento, capacitación, celular del maestro, consentimiento y aviso de privacidad (doc 03).
11. **Gasto por alumno en MXN** de la SEP o INEGI (solo hay USD PPP de la OCDE).

---

## Fuentes

[1] Anthropic (documentación de la plataforma Claude). "Pricing". https://platform.claude.com/docs/en/about-claude/pricing (consultado 2026-11-28) (V). Precios de Opus 5.5, Sonnet 5.5, Haiku 5.5, lote, caché y tokenizador.

[2] Anthropic. "Vision". https://platform.claude.com/docs/en/build-with-claude/vision (consultado 2026-11-28) (V; sección "Resolution and token cost"). Fórmula ⌈ancho/28⌉ × ⌈alto/28⌉, tope de 4,784 tokens y 2,576 px para los modelos 4.7 en adelante.

[3] Google. Página de precios de Gemini API, en el sitio de desarrolladores de Google. Se omite la URL por la regla de nombres del proyecto; se encuentra buscando "Gemini API pricing" (consultado 2026-11-28) (V, lectura parcial de los primeros 100,000 de 118,365 caracteres, con apoyo de un modelo que resume).

[4] `docs/investigacion/03-contexto-mexico-legal-y-operativo.md`, §1 y fuentes [7], [15], [16] (términos adicionales de Gemini, vigentes desde 2026-03-23; términos comerciales y centro de privacidad de Anthropic).

[5] `docs/investigacion/04-que-tenemos-y-que-falta.md`, §4 y fuente [2] (audio de Gemini: 32 tokens por segundo, 16 kbps, 20 MB en línea) y fuente [5] (visión de Claude).

[6] Banxico. "Serie CF373, tipo de cambio FIX". https://www.banxico.org.mx/SieInternet/consultarDirectorioInternetAction.do?accion=consultarCuadro&idCuadro=CF373&sector=6&locale=es (consultado 2026-11-28) (V, leído por un subagente; valores: 25-nov 19.7040; 26-nov 19.7203; **27-nov-2026 19.6598**). El DOF no se pudo abrir; no se confirmó el valor publicado el 28-nov.

[7] SEGOB/DOF. Acuerdo 07/07/26, publicado el 15-jul-2026: 185 días de clase; inicio el 31-ago-2026 y fin el 9-jul-2027 en educación básica. Dominio dof.gob.mx, nota 5793645 (consultado 2026-11-28) (V, leído por un subagente). El calendario propio de Chihuahua no se revisó (sin verificar).

[8] Calcu. "¿Cuánto gana un maestro?" (página del 25-oct-2026): plaza FONE de primaria, zona III, MXN 17,348 brutos al mes (mediana de 21 estados). Dominio calcu.mx (consultado 2026-11-28) (V, leído por un subagente). Cita el DOF del 23-jul-2026 para el aumento, que no se abrió (B).

[9] Mextudia. "¿Cuánto gana un maestro de primaria?": zona II, MXN 13,322 brutos al mes (FONE, 2.º trimestre de 2026). Dominio mextudia.com (consultado 2026-11-28) (V, leído por un subagente).

[10] El Informador. Nota del 25-ago-2026 sobre el ciclo 2026-2027 y el aumento salarial; Quadratín Chihuahua, nota del 15-may-2026 sobre el aumento de 9 %. Dominios informador.mx y quadratin.com.mx (consultados 2026-11-28) (V, leídos por un subagente). Las fuentes no coinciden entre 9 % y 10 %.

[11] Educación Futura. "El trabajo invisible de los maestros mexicanos" (25-sep-2017), con datos de TALIS 2013 del INEE para primaria en México (planeación ~6 h, calificación ~4 h, administración ~3 h por semana). Dominio educacionfutura.org (consultado 2026-11-28) (V, leído por un subagente). Son datos de 2013.

[12] Universidad Autónoma de Chihuahua. "Tabulador de sueldos y salarios 2026" (hora-clase serie J: MXN 123 y 140; serie C: 111 y 128). Dominio transparencia.uach.mx, sección de transparencia proactiva (consultado 2026-11-28) (B; el PDF no se pudo leer y la moneda no se confirmó).

[13] Copimax. "Precios de copias por volumen CDMX". https://copimax.store/blog/copias-por-volumen-precio-cdmx (consultado 2026-11-28) (V, leído por un subagente; actualizado el 3-oct-2026: MXN 0.40 por copia a una cara y 0.35 a doble cara).

[14] Copias Low Cost. MXN 0.38 por página en blanco y negro. https://copiaslowcost.mx/ (consultado 2026-11-28) (V, leído por un subagente).

[15] Profeco (boletín del 20-ago-2026). "Quién es quién en los útiles escolares". https://www.gob.mx/profeco/prensa/quien-es-quien-en-los-utiles-escolares-profeco-informa-precios-minimos-y-maximos (consultado 2026-11-28) (V, leído por un subagente; cuaderno Scribe espiral de 100 hojas de MXN 20.44 a 35.00).

[16] Selectra. "Planes prepago de Telcel". https://selectra.mx/companias/telcel/prepago (consultado 2026-11-28) (V, leído por un subagente; actualizado el 23-nov-2026: MXN 500 por 8 GB; es un tercero, no Telcel). Semestre de 16 semanas en la UACH: Reglamento General Académico, fragmento de búsqueda (B); el PDF no se pudo leer (sin verificar).

[17] Precio del paquete de 500 hojas carta: Office Depot (SKU 6891) MXN 139; Mercado Libre de MXN 95 a 160. Se busca en officedepot.com.mx y mercadolibre.com.mx por "papel bond carta 500 hojas" (consultados 2026-11-28) (B).

[18] De Simone et al. (2025), Banco Mundial, documento de trabajo WPS 11125 (Nigeria). https://documents.worldbank.org/curated/en/099548105192529324/pdf/IDU-c09f40d8-9ff8-42dc-b315-591157499be7.pdf (consultado 2026-11-28). La cifra de ~USD 48 por alumno viene de `docs/investigacion/chihuahua/00_resumen_ejecutivo.md` y `02` (allí figura como (V)); el PDF se leyó en la p. 19 (V, `docs/pitch/cifras.md` §2 #10); la moneda no está escrita en el texto.

[19] J-PAL. "Teaching at the Right Level". https://www.povertyactionlab.org/evidence-effect/teaching-at-the-right-level (consultado 2026-11-28) (V, leído por un subagente; costo "a menudo menos de USD 10 por niño"; sin año ni país).

[20] Education Endowment Foundation (Reino Unido). "One to one tuition": GBP 167 a 180 por alumno. Dominio educationendowmentfoundation.org.uk (consultado 2026-11-28) (B; la página dio error 403).

[21] K12 Evidence. Sección de tutoría de alta dosis: USD 2,000 a 4,000 por alumno al año; efecto agrupado de 0.288 DE (Nickow et al.). Dominio k12evidence.org (consultado 2026-11-28) (B).

[22] OCDE. "Education at a Glance 2025", nota de país de México: ~USD PPP 2,790 por alumno (primaria hasta posbachillerato no terciario, datos 2022). Dominio oecd.org (consultado 2026-11-28) (B).

[23] Khan Academy. Plan de distritos de Khanmigo: ~USD 10 por alumno al año. Dominio khanacademy.org, sección de precios para escuelas (consultado 2026-11-28) (B; sin verificar: viene de guías de terceros).

[24] Cyberpuerta y Papeamigos. Precios de tóner y cálculo de costo por página: MXN 0.46 a 0.88 por hoja. Dominios cyberpuerta.mx y papeamigos.com (consultados 2026-11-28) (B).
