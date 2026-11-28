# Sinapsis · decisiones y contratos del back (registro de evidencia)

> Para quien construye los clientes (maestro y alumno) y para quien implementa el back.
> Estos contratos son **pseudo-contratos**: fijan forma e intención. La versión real, con Zod, vivirá en
> `lib/registro/contrato.ts` en `main`; cuando exista, ese archivo manda sobre este.
> Regla del repo: nunca las siglas prohibidas; se dice "SI", "modelo" o "motor". Sin emojis.

## 1. Decisiones que afectan a los clientes

1. **El back deja de ser `localStorage`.** Hay una base Postgres. Los clientes hablan con rutas bajo `/api/registro/**`. Las rutas actuales (`/api/clase`, `/api/revision`, `/api/analisis`, `/api/papeleo`) y `lib/almacen.ts` siguen funcionando igual mientras tanto: nada se rompe hoy.
2. **Todo lo que el sistema dice de un alumno cita su evidencia.** Una hipótesis ("cree que denominador mayor es fracción mayor") llega con las observaciones que la apoyan y las que la contradicen, y cada observación apunta al recorte de la hoja o al turno de la clase.
3. **Una hipótesis es una hipótesis.** Llega con probabilidad y con el último juicio de la maestra (confirma, refuta, no sé). Nunca se muestra como diagnóstico ni como etiqueta del niño.
4. **Falta de dato no es dato en contra.** Un ejercicio puede venir como *pendiente* (su valoración no corresponde a la versión vigente de la respuesta), *omitido* o *ilegible*. Los tres se muestran como "sin dato", nunca como error. Un alumno sin hojas no tiene cuadrante.
5. **La maestra corrige, y su corrección gana.** Puede corregir qué dice una respuesta, marcarla ilegible u omitida, anularla, decir de quién es una hoja o un turno, y retirar una corrección equivocada. Nada se borra: todo queda registrado.
6. **La maestra acepta antes de que algo llegue al alumno.** Un siguiente problema o una misión solo se puede aplicar a un alumno después de que la maestra aceptó la decisión. El cliente del alumno **solo ve aplicaciones**, es decir, cosas ya aceptadas.
7. **El cliente del alumno nunca recibe** respuestas correctas, hipótesis sobre él, probabilidades, predicciones ni nada de otro alumno. Recibe enunciados, pistas y su propio avance contra sí mismo.
8. **Predicción antes que respuesta.** Cada siguiente problema guarda qué respondería el alumno bajo cada hipótesis, congelado antes de aplicarlo. El cliente del maestro puede mostrarlo después como "lo que esperábamos contra lo que pasó".
9. **Consentimiento por alcance:** `trabajo_escrito`, `audio_clase`, `audio_individual`. Sin consentimiento vigente el back rechaza la captura o la atribución con un error claro; el cliente debe mostrarlo, no reintentar.
10. **Identificadores.** Todo `id` es un UUID opaco. Los alumnos del demo dejan de identificarse por `"mateo"` o `"sofia"`: se usa el `id` que devuelve el back. El nombre de pila viene aparte.
11. **Datos ficticios siempre.** La base de demo se siembra con el grupo ficticio de 3.º B.

## 2. Formas comunes

```ts
type Id = string;            // UUID
type Fecha = string;         // ISO 8601

type Alumno = { id: Id; nombrePila: string; intereses: string[] };

type Constructo = {
  codigo: string;            // "frac.denominador_mayor_es_mayor": distingue un error de otro
  categoria: string;         // etiqueta corta para la maestra: "Comparación", "Representación", ...
  nombre: string;            // "Denominador mayor = fracción mayor"
  familia: string;           // "concepto_erroneo" | "metacognicion" | "dominio" | ...
};

type Observacion = {
  id: Id;
  tipo: "respuesta_escrita" | "turno_oral" | "causa_propia" | "confianza_previa" | string;
  estado: "leida" | "ilegible" | "omitida";
  contenido: unknown;        // según el tipo; respuesta_escrita: { respuesta: string; pasos?: string[] }
  corregida: boolean;        // true si la maestra la corrigió
  confianzaLectura: number | null;   // 0..1, qué tan segura fue la lectura del modelo
  ocurrioEn: Fecha;
  fuente: { artefactoId: Id; clase: "foto_hoja" | "audio_clase" | "audio_individual" | "texto"; region: unknown | null };
  ejercicio: { itemId: Id; orden: number; enunciado: unknown } | null;
};

type Evidencia = { observacion: Observacion; sentido: "apoya" | "contradice"; peso: number | null };

type Hipotesis = {
  constructo: Constructo;
  probabilidad: number;      // 0..1; las hipótesis NO suman 1, puede haber varias a la vez
  previa: number | null;
  evidencia: Evidencia[];    // acumulada: todo lo que fue oportunidad de ver el error
  juicio: { juicio: "confirma" | "refuta" | "no_se"; nota: string | null; en: Fecha } | null;
};

type ErrorApi = { error: string; codigo: "sin_consentimiento" | "no_encontrado" | "no_permitido" | "invalido" | "interno" };
```

## 3. Rutas para el cliente del maestro

| Ruta | Para qué | Respuesta |
|---|---|---|
| `GET /api/registro/grupos/:grupoId` | Lista del grupo | `{ grupo: { id, nombre, grado, ciclo }, alumnos: Alumno[] }` |
| `GET /api/registro/alumnos/:id/expediente?dominio=mat.fracciones` | Lo que el sistema cree de un alumno y por qué | `{ alumno, formulacion: string \| null, evaluadoEn: Fecha \| null, alDia: boolean, hipotesis: Hipotesis[] }` |
| `GET /api/registro/alumnos/:id/evidencia?al=<Fecha>` | Evidencia vigente (o la de una fecha pasada) | `{ observaciones: Observacion[] }` |
| `GET /api/registro/grupos/:grupoId/hallazgos?dominio=` | "¿Quién más?": hipótesis compartidas en el grupo | `{ hallazgos: { constructo, alumnos: { alumno: Alumno; probabilidad: number }[] }[] }` |
| `GET /api/registro/grupos/:grupoId/hojas` | Hojas del grupo, con y sin dueño | `{ hojas: { artefactoId, fecha, alumnoId: Id \| null, tema, aciertos, total, omitidos, ilegibles, pendientes, errores: { tipo, codigo, descripcion }[] }[] }` |
| `POST /api/registro/correcciones` | La maestra corrige una lectura | cuerpo: `{ artefactoId, itemId, tipo, accion: "contenido" \| "anular", contenido?, estado? }` o `{ artefactoId, lecturaId, orden, accion: "hablante" \| "anular" \| "contenido", hablanteId?, ... }` o `{ artefactoId, accion: "retirar", retiraId }` → `{ correccionId }` |
| `POST /api/registro/entregas` | Decir de quién es una hoja | `{ artefactoId, alumnoId }` → `{ entregaId }` |
| `POST /api/registro/juicios` | Confirmar o refutar una hipótesis | `{ alumnoId, constructo: string, juicio, nota? }` → `{ juicioId }` |
| `GET /api/registro/grupos/:grupoId/decisiones?estado=propuesta` | Lo que el sistema propone y espera aprobación | `{ decisiones: Decision[] }` |
| `POST /api/registro/decisiones/:id/resolucion` | Aceptar o rechazar | `{ resolucion: "aceptada" \| "rechazada" }` → `{ decision: Decision }` |
| `POST /api/registro/decisiones/:id/aplicar` | Entregarla al alumno (solo si está aceptada) | → `{ aplicacionId, codigo: string }` (el código se imprime en la hoja) |

```ts
type Decision = {
  id: Id;
  clase: "siguiente_problema" | "mision" | "accion_grupo" | "planeacion";
  alumno: Alumno | null;                 // null si es del grupo
  contenido: unknown;                    // qué se propone
  razon: unknown;                        // por qué: candidatos y criterio
  problemas: { itemId: Id; orden: number; enunciado: unknown }[];
  predicciones: { itemId: Id; constructo: Constructo; respuesta: unknown; probabilidad: number }[];
  resolucion: "aceptada" | "rechazada" | null;
  creadaEn: Fecha;
};
```

Captura (ya existe en el prototipo y se conecta por dentro al registro, sin cambiar su forma hacia el cliente):
`/api/clase` y `/api/revision` siguen recibiendo lo mismo. Cuando el registro esté conectado, además de su respuesta actual devolverán `artefactoId`.

## 4. Rutas para el cliente del alumno (composers)

| Ruta | Para qué | Respuesta |
|---|---|---|
| `GET /api/registro/alumnos/:id/hoy` | Lo que le toca: su rutina y su misión, ya aceptadas por la maestra | `{ alumno: Alumno, pendientes: Tarea[] }` |
| `GET /api/registro/alumnos/:id/marca?dominio=` | Su avance contra sí mismo | `{ puntos: { fecha: Fecha; aciertos: number; total: number; pendientes: number }[], erroresQueSeVan: { categoria: string; estado: "en_entrenamiento" \| "ya_no_aparece" \| "nuevo" }[] }` |
| `POST /api/registro/aplicaciones/:id/respuestas` | Lo que el alumno hizo en el celular (autorreporte de un ejercicio en papel, respuesta de un toque, "¿cómo lo resolviste?") | cuerpo: `{ respuestas: { itemId: Id; tipo: "respuesta_en_pantalla" \| "causa_propia" \| "confianza_previa"; contenido: unknown; pistasUsadas?: number }[] }` → `{ recibidas: number }` |

```ts
type Tarea = {
  aplicacionId: Id;
  clase: "hoja" | "mision" | "defensa";
  proposito: "diagnostico" | "practica" | "mision" | "defensa";
  titulo: string;
  codigo: string | null;                 // el que va impreso en su hoja
  lugar: "aula" | "casa" | "otro";
  problemas: { itemId: Id; orden: number; enunciado: unknown; pistas: string[] }[];   // nunca la respuesta
  asignadaEn: Fecha;
  devuelta: boolean;
};
```

Reglas para el cliente del alumno:

- `marca` no trae nombres ni códigos de constructo: solo la categoría corta, en palabras de niño cuando es primaria.
- `erroresQueSeVan` puede venir vacío mientras el motor no esté conectado. Qué significa exactamente "ya no aparece" es una decisión de producto pendiente con Jorge.
- Lo que el alumno responde en el celular entra como evidencia de menor peso que una hoja fotografiada (es autorreporte); el cliente no necesita saberlo, pero no debe presentarlo como calificación.
- Sin `aplicacionId` no hay nada que responder: el cliente no inventa ejercicios. Si `pendientes` viene vacío, se muestra "hoy no hay rutina", o el banco sin conexión que ya existe (`app/_lib/practica.ts`) marcado como práctica libre.
- Mientras estas rutas no estén en `main`, se construye contra datos de ejemplo con estas mismas formas.

## 5. Lo que todavía no está decidido

- **Dónde vive la base compartida** (para producción en Vercel y para que Jorge y Aldo la usen). Sin ella, las rutas `/api/registro/**` responden 503 con un mensaje claro y los clientes siguen con datos de ejemplo.
- **Qué significa "error superado".**
- **Contenido y PDA** del programa oficial: por ahora, texto dentro de la planeación.
