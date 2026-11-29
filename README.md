# Sinapsis

**Un gimnasio para la mente: la clase en voz y papel entra, y sale lo que cada alumno necesita.**

[**Demo en vivo**](https://sinapsis-green.vercel.app) ·
[Portada `/`](https://sinapsis-green.vercel.app/) ·
[Panel `/panel`](https://sinapsis-green.vercel.app/panel) ·
[Chat universidad](https://sinapsis-green.vercel.app/composer/universidad/paola) ·
[Chat primaria](https://sinapsis-green.vercel.app/composer/primaria/sofia) ·
[Recorrido `/demo`](https://sinapsis-green.vercel.app/demo)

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

- **Voz.** El maestro graba la clase con el celular. Gemini saca temas, dudas del grupo y participaciones. Un turno es de un alumno solo si el maestro dijo su nombre; si no, queda como "Alumno sin identificar". El audio no se guarda.
- **Papel.** El maestro fotografía las hojas escritas a mano. Claude cuenta aciertos y propone el *tipo* de error como hipótesis; el maestro confirma antes de guardar.
- **Cuadrantes voz × papel.** Cada alumno cae en uno: "Participa y domina", "Callado pero bien en papel", "Habla pero falla en papel" o "Rezago oculto".
- **Panel del maestro (`/panel`).** Flujo de cinco pasos: Escucha, Revisa, Decide, Envía y Firma. Pestañas "Tu grupo", "Misiones" y "Planeación". La planeación de la semana y el reporte por alumno salen en Word (`.docx`), como borrador para que el maestro lo revise y lo firme.
- **Diagnóstico con metacognición.** Hipótesis de error para confirmar, y el espacio donde el alumno escribe primero "yo creo que me equivoqué porque…", antes de ver la hipótesis del modelo.
- **Misiones fuera de la pantalla.** Una por alumno, de unos 15 minutos, con sus intereses y evidencia en papel. Algunas se conectan con un oficio de Chihuahua.
- **Pídele algo a Sinapsis.** La caja del panel (también en `/alumno/[id]`, `/universidad` y `/universidad/alumno/[id]`) abre un chat en un panel lateral y devuelve un **borrador editable**: ficha, mensaje a la familia, planeación, para mañana o misión. Si la llamada falla, aparece "Ver un ejemplo": un borrador armado sin modelo con lo que ya hay en el panel.
- **Chat de universidad (`/composer/universidad`).** Chat primero, con la misma estructura que Shopify Sidekick. Menús Inicio, Materias, Tareas, Calificaciones y Práctica; los componentes (tareas, calificaciones, ejercicios) aparecen dentro de la conversación, y cada tarjeta tiene "Preguntar a Sinapsis". Al contestar un ejercicio, el alumno marca qué tan seguro está y escribe cómo lo resolvió. La revisión solo responde "Bien" o "Casi", y el navegador nunca recibe la respuesta correcta en claro. Modelo en vivo, con guion fijo de respaldo.
- **Chat de primaria (`/composer/primaria`).** Sin campo de texto: botones guiados. Hipótesis del error → el niño elige su propia causa ("Yo creo que me equivoqué porque…") → ejercicio parecido con pistas → cómo lo resolvió → cierre con una misión en papel → vuelta a la hoja. Corre en el navegador, sin modelo. Se entra también desde `/papas/[alumno]`.
- **Fichas en papel.** Ficha semanal, Boleto de salida, Dos rondas, Práctica a la medida y Hoja para la familia, listas para imprimir. La hoja vuelve por `/revision`: papel → datos → papel.
- **Grupo, familias y universidad.** Vista de grupo y de Dirección (`/grupo?vista=cte`, datos agregados), página por familia (`/papas`) y el panel de Cálculo I con alerta temprana y semáforo de carreras.

## Capturas

| | |
|---|---|
| ![Panel con el flujo de cinco pasos y los cuadrantes](docs/capturas/panel-cuadrantes.png) | ![Chat de la maestra en el panel](docs/capturas/panel-chat-maestra.png) |
| Panel: flujo de cinco pasos y cuadrantes voz × papel. | Chat de la maestra: borrador de un mensaje a la familia, con respuesta del modelo en vivo. |
| ![Chat de universidad: inicio](docs/capturas/composer-universidad-inicio.png) | ![Chat de universidad: respuesta con tarjetas de tareas](docs/capturas/composer-universidad-tareas.png) |
| Chat de universidad: inicio. | Chat de universidad: respuesta con tarjetas de tareas. |
| ![Menú Tareas con Preguntar a Sinapsis](docs/capturas/composer-universidad-menu.png) | ![Chat de primaria en el celular](docs/capturas/composer-primaria-sofia.png) |
| Menú Tareas, con "Preguntar a Sinapsis" en cada tarjeta. | Chat de primaria en el celular, a medio camino: hipótesis, causa propia y ejercicio. |
| ![Revisión de hojas](docs/capturas/revision-resultado.png) | ![Fichas en papel](docs/capturas/fichas.png) |
| Revisión de hojas, con hojas de ejemplo. | Fichas en papel. |
| ![Panel de universidad](docs/capturas/universidad-panel.png) | |
| Panel de universidad: Cálculo I con datos de ejemplo. | |

Todos los alumnos son ficticios.

## Cómo funciona

```mermaid
flowchart LR
  subgraph NAV["Navegador"]
    REC["Clase<br/>MediaRecorder a 16 kbps"]
    FOT["Hojas<br/>fotos reducidas"]
    PAN["Panel y caja Pídele algo"]
    CHA["Chat de universidad"]
    LS[("localStorage<br/>lib/almacen.ts")]
  end

  REC --> CL["/api/clase"] --> GEM["Gemini<br/>audio a JSON"]
  FOT --> RE["/api/revision"] --> CLA["Claude<br/>salida estructurada"]
  PAN --> AN["/api/analisis"] --> CLA
  PAN --> CO["/api/componer"] --> CLA
  PAN --> PA["/api/papeleo"] --> DOC["Word .docx<br/>sin modelo"]
  CHA --> CU["/api/composer/universidad"] --> CLA
  CU -. "sin llave" .-> GUI["Guion fijo"]
  CHA --> DAT["/api/composer/datos<br/>datos de ejemplo"]

  GEM --> LS
  CLA --> LS
  LS --> PAN
```

- **Next.js 16** (App Router): páginas en `app/`; rutas de servidor en `app/api/`.
- **Gemini** escucha el audio de la clase (`/api/clase`, cliente `lib/gemini.ts`). En producción corre con `gemini-3.6-flash`; el valor de arranque del código es `gemini-3.8-flash` (variable `GEMINI_MODEL`).
- **Claude** (`claude-opus-5-5` por defecto, variable `CLAUDE_MODEL`) lee las hojas, redacta diagnóstico, misiones y planeación, arma los borradores y responde en el chat de universidad. Cliente: `lib/claude.ts`.
- **Contrato Zod** en `lib/tipos.ts`: los mismos esquemas son los tipos de TypeScript y el formato de salida del modelo. El borrador de la caja tiene el suyo en `app/_lib/compositor.ts`.
- **Papeleo**: `/api/papeleo` arma el Word con el paquete `docx`; no llama a ningún modelo.
- **localStorage** guarda sesiones y revisiones en el navegador (`lib/almacen.ts`); el panel lee de ahí. Los datos de ejemplo están en `lib/demo.ts`.
- **Motor del chat** `app/composer/_motor/`: caja, conversación, protocolo y servidor del chat (NDJSON). Lo comparten universidad y primaria.
- **Chat de universidad**: primero intenta leer al alumno del registro y, si no responde, usa los datos de ejemplo (`app/composer/universidad/_lib/datos.ts`).
- **Construido, pero sin conectar en producción**:
  - `lib/registro/**`, `app/api/registro/**` y `db/`: registro de evidencia en Postgres. Sus 16 rutas responden 503 sin `DATABASE_URL`, y producción no tiene base de datos. `/api/clase` y `/api/revision` solo registran en la base si existe `DATABASE_URL`.
  - `lib/motor/**`: motor puro en TypeScript con simuladores de errores de fracciones (`npm run motor:probar`).
- El audio se procesa en memoria y no se guarda. Los límites de Gemini (20 MB por petición, audio a 16 kbps) y de Vercel (4.5 MB de cuerpo) están en [`docs/investigacion/04-que-tenemos-y-que-falta.md`](docs/investigacion/04-que-tenemos-y-que-falta.md).

## Qué corre en vivo y qué es de ejemplo

**En vivo en el demo público** (modelos reales):
- `/clase`: el audio va a Gemini.
- `/revision`: las fotos de las hojas van a Claude.
- Panel, pestaña "Misiones", botón "Actualizar": diagnóstico, misiones y planeación con Claude (`/api/analisis`).
- Caja "Pídele algo a Sinapsis": Claude por `/api/componer`.
- Chat de la maestra en el panel.
- Chat de universidad (`/composer/universidad/paola`): Claude por `/api/composer/universidad`, con respuesta en streaming. Sin llave de modelo, el chat corre con su guion fijo.
- Word para firmar: se genera en el servidor, por `/api/papeleo`.

**De ejemplo** (datos ficticios):
- Chat de primaria (`/composer/primaria/[alumnoId]`): guion en el navegador, sin modelo ni red; el tipo de error sale de las hojas de ejemplo de `lib/demo.ts`.
- Botones "Usar clase de ejemplo" (`/clase`) y "Usar hojas de ejemplo" (`/revision`), por si falla la red o el modelo.
- "Ver un ejemplo" en la caja del panel: solo aparece si la llamada al modelo falla.
- `/universidad`, `/rutina`, `/grupo` y `/papas`: pantallas con datos de ejemplo.

**Construido pero sin conectar en producción:** el registro de evidencia en Postgres (`lib/registro/`, `app/api/registro/**`, `db/`) y el motor de simuladores de errores de fracciones (`lib/motor/`). Ninguna pantalla del demo depende de ellos.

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
| **Públicas y demo** | | |
| `/` | Portada (la misma que `/inicio`) | `app/page.tsx` |
| `/inicio` | Portada pública | `app/inicio/page.tsx` |
| `/demo` | Recorrido guiado del pitch | `app/demo/page.tsx` |
| `/estilo` | Guía de estilo de los componentes | `app/estilo/page.tsx` |
| **Maestra** | | |
| `/panel` | Flujo, cuadrantes, misiones, planeación, caja y Word | `app/panel/page.tsx` |
| `/clase` | Grabar la clase | `app/clase/page.tsx` |
| `/revision` | Fotos de hojas escritas a mano | `app/revision/page.tsx` |
| `/grupo` | Grupo y vista de Dirección (`?vista=cte`) | `app/grupo/page.tsx` |
| `/fichas` | Fichas para imprimir | `app/fichas/page.tsx` |
| **Alumnos y familias** | | |
| `/alumno/[id]` | Hoja privada del alumno | `app/alumno/[id]/page.tsx` |
| `/alumno/[id]/expediente` | Expediente imprimible | `app/alumno/[id]/expediente/page.tsx` |
| `/papas` | Índice de familias | `app/papas/page.tsx` |
| `/papas/[alumno]` | Vista de la familia (teléfono) | `app/papas/[alumno]/page.tsx` |
| `/rutina` | "Tu rutina de hoy" (visión, datos de ejemplo) | `app/rutina/page.tsx` |
| **Universidad** | | |
| `/universidad` | Panel de Cálculo I | `app/universidad/page.tsx` |
| `/universidad/tutoria` | Alerta temprana | `app/universidad/tutoria/page.tsx` |
| `/universidad/semaforo` | Semáforo de carreras | `app/universidad/semaforo/page.tsx` |
| `/universidad/alumno/[id]` | Hoja de tutoría del alumno | `app/universidad/alumno/[id]/page.tsx` |
| **Chat del alumno** | | |
| `/composer/universidad` | Elige tu nombre (universidad) | `app/composer/universidad/page.tsx` |
| `/composer/universidad/[alumnoId]` | Inicio del chat | `app/composer/universidad/[alumnoId]/page.tsx` |
| `/composer/universidad/[alumnoId]/materias` | Menú Materias | `app/composer/universidad/[alumnoId]/materias/page.tsx` |
| `/composer/universidad/[alumnoId]/tareas` | Menú Tareas | `app/composer/universidad/[alumnoId]/tareas/page.tsx` |
| `/composer/universidad/[alumnoId]/calificaciones` | Menú Calificaciones | `app/composer/universidad/[alumnoId]/calificaciones/page.tsx` |
| `/composer/universidad/[alumnoId]/practica` | Menú Práctica | `app/composer/universidad/[alumnoId]/practica/page.tsx` |
| `/composer/primaria` | Elige tu nombre (primaria) | `app/composer/primaria/page.tsx` |
| `/composer/primaria/[alumnoId]` | Práctica guiada (la interfaz está en `layout.tsx`) | `app/composer/primaria/[alumnoId]/page.tsx` |
| **API de modelos** | | |
| `/api/clase` (POST) | Audio de la clase a Gemini | `app/api/clase/route.ts` |
| `/api/revision` (POST) | Fotos de hojas a Claude | `app/api/revision/route.ts` |
| `/api/analisis` (POST) | Diagnóstico, misiones y planeación | `app/api/analisis/route.ts` |
| `/api/componer` (POST) | Borrador de la caja del panel | `app/api/componer/route.ts` |
| `/api/papeleo` (POST) | Word para firmar (sin modelo) | `app/api/papeleo/route.ts` |
| `/api/composer/universidad` (POST) | Conversación del chat (NDJSON) | `app/api/composer/universidad/route.ts` |
| `/api/composer/datos` (GET) | Datos de ejemplo del chat | `app/api/composer/datos/route.ts` |
| **API del registro** (Postgres; 503 sin `DATABASE_URL`) | | |
| `/api/registro/**` (16 rutas) | `alumnos/[id]/{evidencia, expediente, hoy, marca, siguiente-problema}`, `aplicaciones/[id]/respuestas`, `correcciones`, `decisiones/[id]/{aplicar, resolucion}`, `entregas`, `grupos/[grupoId]/{decisiones, evaluaciones, hallazgos, hojas}`, `juicios` | `app/api/registro/` |
| **Librerías** | | |
| Contrato de datos | Esquemas Zod = tipos y formato de salida | `lib/tipos.ts` |
| Almacén y cuadrantes | localStorage y `calcularMetricas` | `lib/almacen.ts` |
| Clientes de modelos | Claude y Gemini (solo servidor) | `lib/claude.ts`, `lib/gemini.ts` |
| Datos de ejemplo | Grupos ficticios y semilla | `lib/grupo.ts`, `lib/demo.ts` |
| Contrato del borrador | Tipos y guardado de la caja | `app/_lib/compositor.ts` |
| Motor del chat | Caja, conversación, protocolo y servidor | `app/composer/_motor/` |
| Registro de evidencia | Datos, rutas y contrato del registro | `lib/registro/` |
| Motor de fracciones | Simuladores de errores y estimación | `lib/motor/` |
| Base de datos | Esquema Postgres y pruebas | `db/` |

`/composer` no tiene página: el chat se elige desde `/composer/universidad` o `/composer/primaria`.

## Correrlo local

```bash
npm install
cp .env.example .env.local   # llena ANTHROPIC_API_KEY y GEMINI_API_KEY (opcionales: CLAUDE_MODEL, GEMINI_MODEL)
npm run dev                  # http://localhost:3000
```

Sin llaves, el panel y las pantallas de ejemplo funcionan con los datos de `lib/demo.ts`; las rutas `/api/*` que llaman a un modelo fallan, y el chat de universidad usa su guion fijo. Para probar el flujo completo: `/clase` → `/revision` → `/panel` → "Descargar para firmar" (el Word).

Otros comandos: `npm run build`, `npm run lint`, `npm run motor:probar` (pruebas del motor, sin base).

Registro de evidencia (opcional): `npm run db:levantar && npm run db:esquema && npm run db:sembrar`; guía completa en [`db/README.md`](db/README.md). Sin `DATABASE_URL`, las rutas del registro responden 503 y el chat de universidad usa los datos de ejemplo.

## Documentación

- [`docs/README.md`](docs/README.md): índice de la documentación.
- [`docs/alcance.md`](docs/alcance.md): qué entra al demo y qué queda como visión.
- [`docs/entrega.md`](docs/entrega.md): textos de la entrega.
- [`docs/composer-alumno.md`](docs/composer-alumno.md): referencia del chat del alumno.
- [`docs/pitch/`](docs/pitch/): cifras con su fuente, guion del demo y preguntas de los jueces.

## Investigación

Toda con fuentes, en [`docs/`](docs/README.md): sistema educativo chino, evidencia sobre voz, papel y misiones, contexto curricular de México, datos de Chihuahua y los límites técnicos del demo.
