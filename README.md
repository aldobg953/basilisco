# Sinapsis

**Un gimnasio para la mente: la clase en voz y papel entra, y sale lo que cada alumno necesita.**

[**Demo en vivo**](https://sinapsis-green.vercel.app) ·
[Portada `/`](https://sinapsis-green.vercel.app/) ·
[Panel del maestro `/panel`](https://sinapsis-green.vercel.app/panel) ·
[Recorrido guiado `/demo`](https://sinapsis-green.vercel.app/demo)

Hackathon Super Intelligence Chihuahua 2026 · track **SI for the Real World** · equipo **Basilisco**:

| Quién | Rol |
|---|---|
| **Aldo** | Marca y producto: cómo se ve, cómo habla y la experiencia |
| **Walter** | Sistema y modelos |
| **Jorge** | Investigación y alcance |

![Portada de Sinapsis](docs/capturas/inicio-hero.png)

## El problema

Un maestro de primaria tiene un grupo completo y una sola cabeza. En clase oye a los que hablan; en papel ve lo que escribieron; casi nunca alcanza a cruzar las dos cosas para cada alumno. Se le escapan el que participa pero falla en la hoja y el callado que sí entiende. Encima, llena a mano la planeación y los reportes.

El contexto: en PISA 2025, México obtuvo **388 puntos en matemáticas; el promedio de la OCDE, 463** (OCDE, *PISA 2025 Results (Volume I)*, Tabla I.1). Más cifras, cada una con su fuente, en [`docs/pitch/cifras.md`](docs/pitch/cifras.md).

## Qué hace

Sinapsis empieza y termina en el aula física. Lo que pasa en voz y papel entra al sistema; sale algo que el maestro puede usar mañana.

- **Voz.** El maestro graba la clase con el celular. Gemini saca temas, dudas del grupo y participaciones. Un turno es de un alumno solo si el maestro dijo su nombre; si no, queda como "Alumno sin identificar".
- **Papel.** El maestro fotografía las hojas escritas a mano. Claude cuenta aciertos y describe el *tipo* de error como hipótesis; el maestro confirma antes de guardar.
- **Cuadrantes voz × papel.** Cada alumno cae en uno: domina, callado pero bien, parece que entiende o rezago oculto.
- **Diagnóstico con metacognición.** Hipótesis de error para confirmar y el espacio donde el alumno escribe primero "yo creo que me equivoqué porque…", antes de ver la hipótesis del modelo.
- **Misiones fuera de la pantalla.** Una por alumno, de unos 15 minutos, con sus intereses y evidencia en papel. Algunas se conectan con un oficio de Chihuahua.
- **Papeleo en Word.** Planeación de la semana y reporte por alumno en `.docx`, como borrador para que el maestro lo revise y lo firme.
- **Compositor.** Desde el panel, el maestro le pide algo a la SI en una frase ("Arma una ficha de 5 ejercicios para Sofía") y recibe un **borrador editable**: ficha, mensaje a la familia, planeación de la semana, para mañana o misión. Lo corrige, lo guarda, lo imprime o lo copia. Sin conexión ofrece un ejemplo armado con lo que ya hay en el panel.
- **Chat del alumno.** El chat es la interfaz (misma estructura que Shopify Sidekick): el alumno escribe o toca un atajo y la conversación le devuelve componentes —tareas, calificaciones, avance, un ejercicio— que el servidor llena con los datos del alumno (ficticios en el demo). En el chat de universidad, al contestar un ejercicio marca qué tan seguro está y escribe cómo lo resolvió; la revisión le contesta solo "Bien" o "Casi", y el navegador nunca recibe la respuesta correcta en claro. En universidad el chat es abierto (`/composer/universidad`). En primaria es una práctica guiada con atajos, sin campo de texto (`/composer/primaria`): el niño dice por qué cree que se equivocó, resuelve un ejercicio parecido al de su hoja con pistas, y cierra con una misión en papel.
- **Fichas en papel.** Ficha semanal, Boleto de salida, Dos rondas, Práctica a la medida y Hoja para la familia, listas para imprimir. La hoja vuelve por `/revision`: el ciclo papel → datos → papel.
- **Grupo, familias y universidad.** Vista de grupo y de Dirección (datos agregados, sin nombres), página por familia y el panel de Cálculo I con alerta temprana y semáforo de carreras.

## Capturas

| | |
|---|---|
| ![Panel con los cuatro cuadrantes](docs/capturas/panel-cuadrantes.png) | ![Compositor: borrador de una ficha](docs/capturas/compositor-resultado.png) |
| **Panel.** Cuadrantes voz × papel y misiones de la semana. | **Compositor.** Borrador editable de una ficha (aquí, el ejemplo armado sin conexión). |
| ![Revisión de hojas en papel](docs/capturas/revision-resultado.png) | ![Fichas en papel](docs/capturas/fichas.png) |
| **Revisión.** Hojas revisadas con el tipo de error como hipótesis (hojas de ejemplo). | **Fichas.** Hojas para imprimir. |
| ![Panel de universidad](docs/capturas/universidad-panel.png) | |
| **Universidad.** Cálculo I con datos de ejemplo. | |

Todos los alumnos son ficticios.

## Cómo funciona

```mermaid
flowchart LR
  subgraph NAV["Navegador del maestro"]
    REC["Clase<br/>MediaRecorder a 16 kbps"]
    FOT["Hojas<br/>fotos reducidas a 2,576 px"]
    PAN["Panel y compositor"]
    LS[("localStorage<br/>lib/almacen.ts")]
  end

  REC --> CL["/api/clase"] --> GEM["Gemini<br/>audio a JSON"]
  FOT --> RE["/api/revision"] --> CLA["Claude<br/>salida estructurada"]
  PAN --> AN["/api/analisis<br/>diagnóstico, misiones, planeación"] --> CLA
  PAN --> CO["/api/componer<br/>borrador editable"] --> CLA
  PAN --> PA["/api/papeleo"] --> DOC["Word .docx<br/>paquete docx, sin modelo"]

  GEM --> LS
  CLA --> LS
  LS --> PAN

  ZOD{{"Contrato Zod<br/>lib/tipos.ts"}} -.- CL
  ZOD -.- RE
  ZOD -.- AN
```

- **Next.js 16** (App Router): páginas en `app/`, rutas de servidor en `app/api/{clase,revision,analisis,componer,papeleo,composer}`. El chat del alumno comparte un motor (`app/composer/_motor/`: caja, conversación y protocolo, más el servidor del chat con modelo) y tiene una carpeta por nivel.
- **Gemini** escucha el audio (`/api/clase`, cliente `lib/gemini.ts`). En producción corre con `gemini-3.6-flash`; el valor de arranque del código es `gemini-3.8-flash` (variable `GEMINI_MODEL`).
- **Claude** (`claude-opus-5-5` por defecto, variable `CLAUDE_MODEL`) lee las hojas, redacta diagnóstico, misiones y planeación, y arma los borradores del compositor. Cliente: `lib/claude.ts`, con salida estructurada validada con Zod.
- **Contrato Zod** en `lib/tipos.ts`: los mismos esquemas son los tipos de TypeScript y el formato de salida del modelo. El borrador del compositor tiene el suyo en `app/_lib/compositor.ts`.
- **Papeleo**: `/api/papeleo` arma el Word con el paquete `docx`; no llama a ningún modelo.
- **localStorage** guarda sesiones y revisiones en el navegador (`lib/almacen.ts`); el panel lee de ahí. Los datos de ejemplo están en `lib/demo.ts`.
- El audio se procesa en memoria y no se guarda. Los límites de Gemini (20 MB por petición, audio a 16 kbps) y de Vercel (4.5 MB de cuerpo) están en [`docs/investigacion/04-que-tenemos-y-que-falta.md`](docs/investigacion/04-que-tenemos-y-que-falta.md).

## Qué corre en vivo y qué es de ejemplo

**En vivo en el demo público** (modelos reales):
- `/clase`: el audio va a Gemini.
- `/revision`: las fotos de las hojas van a Claude.
- Diagnóstico y misiones en el panel ("Actualizar con lo de hoy"): Claude, por `/api/analisis`.
- Compositor: Claude, por `/api/componer`.
- Word para firmar: se genera en el servidor, por `/api/papeleo`.
- Chat del alumno de universidad (`/composer/universidad/[alumnoId]`, por ejemplo [`/composer/universidad/paola`](https://sinapsis-green.vercel.app/composer/universidad/paola)): Claude por `/api/composer/universidad`, con respuesta en streaming. Sin llave de modelo, el mismo chat corre con un guion fijo.

**De ejemplo** (datos ficticios, sin modelo):
- Chat guiado de primaria (`/composer/primaria/[alumnoId]`): el guion corre en el navegador, sin modelo ni red; el tipo de error sale de las hojas de ejemplo de `lib/demo.ts`.
- Botones de respaldo "Usar una clase de ejemplo" y "Usar hojas de ejemplo", por si falla la red o el modelo; y "Ver un ejemplo" en el compositor.
- `/universidad` y `/rutina` ("Tu rutina de hoy"): pantallas con datos de ejemplo fijos; su captura en vivo no está integrada.

**En construcción, fuera del demo:** el repo ya trae un registro de evidencia en Postgres (`lib/registro/`, `db/`, rutas `/api/registro/**`) y un motor de simuladores de errores de fracciones (`lib/motor/`). Ninguna pantalla del demo depende de ellos.

**Visión, no está en el demo:** medir el avance de cada alumno a lo largo de muchas sesiones con un método validado, y llevar las misiones de oficios con adultos del barrio a la práctica real. Detalle en [`docs/alcance.md`](docs/alcance.md).

## Principios

**Privacidad desde el diseño**
- El audio se procesa en memoria y **nunca se guarda**.
- Sin huella de voz, cámaras ni biometría. Un turno es de un alumno solo si el maestro dijo su nombre.
- Sin rankings ni marcadores públicos: el reporte es un espejo privado para el maestro.
- **El maestro revisa y firma.** El modelo nunca pone la calificación final.

**Pedagogía**
- Nunca le da la respuesta al alumno: solo pistas y ejercicios parecidos.
- El tipo de error es una **hipótesis** para que el maestro la confirme; se permite "no sé".
- Metacognición primero: el alumno escribe la causa de su error antes de ver la hipótesis. La metacognición suma +8 meses de progreso según el Teaching and Learning Toolkit de la EEF (355 estudios); la propia EEF advierte que es difícil de lograr en la práctica.
- Misiones de unos 15 minutos, fuera de la pantalla, con evidencia en papel, no fotos del niño. Referencia: la política china de doble reducción (双减) pide nada de tarea escrita en 1.º y 2.º, y en promedio no más de 60 minutos al día (todas las materias) en 3.º–6.º. Sinapsis es más estricta y no pide a los padres que califiquen.
- Vocabulario de la NEM: campo formativo, contenido y PDA.

**El ciclo.** El diseño toma del sistema chino el ciclo **papel → datos → papel** y al maestro como centro, y deja fuera su vigilancia.

## Dónde ver cada cosa

| Ruta | Qué es | Archivo |
|---|---|---|
| `/` (también `/inicio`) | Portada pública | `app/page.tsx` → `app/inicio/page.tsx` |
| `/panel` | Panel: cuadrantes, para mañana, misiones, compositor, Word | `app/panel/page.tsx`, `app/_componentes/` |
| `/demo` | Recorrido guiado del pitch | `app/demo/page.tsx` |
| `/clase` | Grabar la clase | `app/clase/page.tsx`, `app/api/clase/route.ts` |
| `/revision` | Fotos de hojas escritas a mano | `app/revision/page.tsx`, `app/api/revision/route.ts` |
| `/fichas` | Fichas para imprimir | `app/fichas/page.tsx` |
| `/alumno/[id]` | Ficha del alumno y expediente imprimible (`/expediente`) | `app/alumno/[id]/page.tsx` |
| `/grupo` | Grupo y vista de Dirección (`?vista=cte`) | `app/grupo/page.tsx` |
| `/papas` | Familias | `app/papas/page.tsx` |
| `/universidad` | Cálculo I: panel, tutoría, alumno y semáforo | `app/universidad/` |
| `/composer/universidad` | Chat del alumno de universidad (elige alumno; `/composer/universidad/[alumnoId]`) | `app/composer/universidad/`, `app/composer/_motor/` |
| `/composer/primaria` | Práctica guiada del niño, con atajos y sin texto libre | `app/composer/primaria/`, `app/composer/_motor/` |
| `/api/composer/universidad` | Conversación del chat (streaming) | `app/api/composer/universidad/route.ts` |
| `/rutina` | "Tu rutina de hoy" (visión, datos de ejemplo) | `app/rutina/page.tsx` |
| `/estilo` | Guía de estilo de los componentes | `app/estilo/page.tsx` |
| `/api/analisis` | Diagnóstico, misiones y planeación | `app/api/analisis/route.ts` |
| `/api/componer` | Borrador del compositor | `app/api/componer/route.ts` |
| `/api/papeleo` | Word para firmar | `app/api/papeleo/route.ts` |
| Contrato de datos | Esquemas Zod = tipos y formato de salida | `lib/tipos.ts` |
| Almacén y cuadrantes | localStorage y `calcularMetricas` | `lib/almacen.ts` |
| Clientes de modelos | Claude y Gemini (solo servidor) | `lib/claude.ts`, `lib/gemini.ts` |
| Datos de ejemplo | Grupos ficticios y semilla | `lib/grupo.ts`, `lib/demo.ts` |

## Correrlo local

```bash
npm install
cp .env.example .env.local   # llena ANTHROPIC_API_KEY y GEMINI_API_KEY (opcionales: CLAUDE_MODEL, GEMINI_MODEL)
npm run dev                  # http://localhost:3000
```

Sin llaves, el panel y las pantallas de ejemplo funcionan con los datos de `lib/demo.ts`; las rutas `/api/*` que llaman a un modelo fallan. Para probar el flujo completo: `/clase` → `/revision` → `/panel` → "Descargar para firmar" (el Word). Otros comandos: `npm run build`, `npm run lint`.

## Investigación

Toda con fuentes, en [`docs/`](docs/README.md): sistema educativo chino, evidencia sobre voz, papel y misiones, contexto curricular de México, datos de Chihuahua y los límites técnicos del demo.

- [`docs/pitch/`](docs/pitch/): cifras con su fuente, guion del demo y preguntas de los jueces.
- [`docs/alcance.md`](docs/alcance.md): qué entra al demo y qué queda como visión.
- [`docs/entrega.md`](docs/entrega.md): textos de la entrega.
