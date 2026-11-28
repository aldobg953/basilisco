# Sinapsis — un gimnasio para la mente

Hackathon Super Intelligence Chihuahua 2026 · track **SI for the Real World** · equipo **Basilisco**.

Sinapsis empieza y termina en el aula física. El maestro graba su clase y toma foto de las hojas escritas a mano.
Sinapsis cruza lo que cada alumno **dijo** con lo que **escribió**, y propone un diagnóstico y una misión fuera de la pantalla.
El maestro recibe la planeación y el reporte en Word, los revisa y los firma.

## El ciclo

```
 voz de la clase ─┐
                  ├─► diagnóstico por alumno ─► misiones fuera de la pantalla ─► de vuelta al aula
 hojas en papel ──┘   (cuadrante voz × papel)    + papeleo en Word para firmar      (casa, patio, papel)
```

- **Voz.** Gemini saca temas, dudas del grupo y participaciones. Un turno es de un alumno solo si el maestro dijo su nombre; si no, queda como "Alumno sin identificar".
- **Papel.** Claude lee el nombre, cuenta aciertos y describe el *tipo* de error, como hipótesis para el maestro.
- **Voz × Papel.** Cada alumno cae en un cuadrante: domina, callado pero bien, parece que entiende o rezago oculto.
- **Misiones.** Actividades en casa, cocina o patio, armadas con los intereses de cada niño.
- **Papeleo.** Planeación semanal y reporte por alumno en `.docx`, marcados como borrador y con espacio para la firma.

Demo con un grupo **ficticio** de 3° de primaria (5 alumnos, tema fracciones). Lo que es visión y no está en el demo (progreso medido en varias sesiones) está en [`docs/alcance.md`](docs/alcance.md). La universidad SÍ entra al demo, con datos de ejemplo.

## Cómo correrlo

```bash
npm install
cp .env.example .env.local   # llena ANTHROPIC_API_KEY y GEMINI_API_KEY (opcionales: CLAUDE_MODEL, GEMINI_MODEL)
npm run dev                  # http://localhost:3000
```

Sin llaves, el panel funciona con los datos de demo y las rutas `/api/*` fallan. El demo público (https://sinapsis-green.vercel.app) ya corre en vivo con las llaves cargadas.

## Páginas

| Ruta | Qué hace |
|---|---|
| `/` | Panel del maestro: cuadrantes voz × papel, dudas del grupo, diagnóstico, misiones y descarga del Word |
| `/clase` | Graba la clase con el micrófono y la manda a analizar |
| `/revision` | Toma o sube fotos de las hojas y las manda a revisar |

Flujo para probar: `/clase` → `/revision` → `/` → "Descargar planeación + reporte (Word)". "Reiniciar demo" regresa a los datos de arranque.

## Arquitectura

- **Next.js 16** (App Router): páginas en `app/`, rutas de servidor en `app/api/{clase,revision,analisis,papeleo}`.
- **Claude** lee las hojas (`/api/revision`) y redacta diagnóstico, misiones y planeación (`/api/analisis`). Cliente: `lib/claude.ts`.
- **Gemini** escucha el audio de la clase (`/api/clase`). Cliente: `lib/gemini.ts`.
- **localStorage** guarda sesiones y revisiones en el navegador (`lib/almacen.ts`); no hay base de datos.
- **Contrato Zod** en `lib/tipos.ts`: los mismos esquemas son tipos de TypeScript y formato de salida del modelo. El Word se arma con `docx`.

## Privacidad

- El audio se procesa en memoria y **no se guarda**.
- Sin huella de voz, sin cámaras y sin biometría.
- Sin rankings ni marcadores públicos: el reporte es un espejo privado para el maestro.
- **El maestro revisa y firma.** El modelo nunca pone la calificación final.
- Todos los datos de alumnos son ficticios.

## Equipo

| Quién | Rol |
|---|---|
| **Aldo** | Marca, identidad y producto: cómo se ve, cómo habla y la experiencia |
| **Walter** | Técnica: sistema, datos, modelos y la medición del progreso |
| **Jorge** | Investigación, documentación y alcance del demo |

## Investigación

La evidencia está en [`docs/`](docs/README.md): sistema educativo chino, evidencia sobre voz, papel y misiones, contexto legal de México, datos de Chihuahua con fuentes y los límites técnicos del demo. Textos de la entrega: [`docs/entrega.md`](docs/entrega.md).
