# HG-ADMIN-AGENCIES Architecture Atlas

Herramienta interna para entender el backend sin leer código: un mapa interactivo de
dominios, capacidades, reglas de negocio, flujos y su evolución, alimentado por el
repositorio real. No forma parte de la aplicación ni la importa: analiza el código como
texto (`ast`) y no toca bases de datos.

## Uso rápido

Desde la raíz del repositorio. Requiere Python ≥ 3.11 (solo biblioteca estándar) y Node ≥ 20.

```bash
npm --prefix tools/atlas/web ci
npm --prefix tools/atlas/web run build
python3 tools/atlas/atlas.py history --ref origin/stage/e15
python3 tools/atlas/atlas.py build
python3 tools/atlas/atlas.py serve   # http://127.0.0.1:8765/
```

`serve --host <ip> --port <puerto>` expone la interfaz en otra interfaz de red (por
ejemplo la IP de Tailscale). Si no existe ningún snapshot, `serve` crea uno. Si un análisis
falla, la interfaz sigue mostrando el último snapshot guardado.

Para desarrollar la interfaz: `npm --prefix tools/atlas/web run dev` con `serve` corriendo
(Vite reenvía `/data` y `/api` al puerto 8765).

## Para agentes

`AGENTS.md` remite aquí. Atlas es memoria compartida entre sesiones: lo que un agente
declara, el siguiente lo lee.

**Antes de cambiar código**, consulta el contexto del área (texto Markdown, sin servidor):

```bash
python3 tools/atlas/atlas.py context                       # mapa de dominios y su estado
python3 tools/atlas/atlas.py context sites                 # dominio: propósito, capacidades, reglas, relaciones, flujos
python3 tools/atlas/atlas.py context sites.site-status     # capacidad: evidencia, pruebas, reglas, flujos
python3 tools/atlas/atlas.py context backend/app/sites/service.py   # el dominio dueño del archivo
```

Es un punto de partida, no la especificación: las descripciones son declaraciones y pueden
estar desactualizadas. Si el código, las pruebas o la documentación dicen otra cosa, sigue las
reglas de `AGENTS.md` sobre discrepancias y corrige la declaración.

**Al terminar un cambio de comportamiento** (no hace falta para arreglos que no cambian qué
hace el sistema):

1. La estructura (endpoints, tablas, imports, pruebas) se recalcula sola; no la declares.
2. Actualiza el significado en `knowledge/domains/<dominio>.toml`: capacidades nuevas o
   cambiadas, `completion` con los huecos que dejas, reglas, flujos y relaciones afectadas. Un
   endpoint nuevo debe citarlo alguna capacidad; un módulo nuevo fuera de los `owns` existentes
   necesita dueño.
3. Planes y trabajo sin integrar solo con fuente citada (`plan_source`, `sources = ["pr:#NN"]`).
   No escribas roadmap que nadie decidió.
4. `python3 tools/atlas/atlas.py check --strict` debe terminar sin errores.
5. Registra la iteración (`atlas.py iteration <slug>`, ver [Registrar una
   iteración](#registrar-una-iteración)) y añádela al mismo PR.
6. En la descripción del PR, indica qué declaraciones cambiaron: una persona revisa que el
   texto sea correcto. Atlas solo comprueba que la evidencia existe.

## Qué muestra y de dónde sale

| Perspectiva | Pregunta | Fuente |
|---|---|---|
| Sistema (inicio) | ¿Qué hace el backend con cada petición de cada app? | Escena 3D: las apps cliente al frente (Panel y sitios públicos); el monolito en pisos (endpoints, routers, servicios y guards, modelos) con una franja por dominio; PostgreSQL al fondo con una pieza por tabla; almacenamiento de medios y aviso firmado a los lados. Un simulador por app lista sus endpoints; al elegir uno, la petición viaja al endpoint exacto y recorre, función por función, lo que el código llama hasta las tablas, y vuelve con la respuesta. Endpoints, recorridos y tablas salen del código; apps, infraestructura y asignación de endpoints, de `knowledge/system.toml` |
| Datos | ¿Qué tablas hay, cómo se unen y cómo quedará el modelo acordado? | Las tablas de hoy salen de las migraciones y `knowledge/database.toml`; el modelo acordado y las opciones por decidir, de `knowledge/proposed.toml` |
| Páginas | ¿Qué páginas llaman a qué endpoints? | Rutas `frontend/src/app/**/page.tsx` y `route.ts`. Las llamadas `api.GET`, `api.POST`… se buscan en el archivo de la página y, por imports, en lo que este importa; une página → endpoint → servicio → tabla |
| Dominios | ¿Cómo dependen los dominios entre sí? | Dominios declarados; conexiones derivadas de imports y claves foráneas, explicadas por declaraciones |
| Capacidades | ¿Qué puede hacer hoy? | Capacidades declaradas, con estado calculado a partir de la evidencia |
| Flujos | ¿Cómo se comporta? | Pasos declarados; cada uno enlaza evidencia comprobada. Es reconstrucción estática, no telemetría |
| Evolución | ¿Cómo ha cambiado? | Snapshots por commit, diferencias entre ellos y registros de iteración |

El recorrido de un endpoint empieza en su handler y sigue, en el orden del código, las
llamadas a guards (`app/core/guards`), servicios y modelos, incluidas las que pasan por
instancias de módulo (`instancia.metodo`), por `self` y por parámetros inyectados con
`Depends`. Cada paso marca las tablas cuyos modelos usa. Es reconstrucción estática: muestra
todas las ramas que el código puede tomar, no las de una petición concreta, y no ve llamadas
dinámicas (`getattr`, registros). La franja superior de cada bloque indica qué apps llegan a ese
módulo a través de sus endpoints; la altura, sus líneas de código.

La URL guarda la vista (perspectiva, selección, snapshot, comparación, paso de flujo), así que
cualquier vista se comparte copiando el enlace (botón ⇪).

## Arquitectura analizada

- El código vive en `backend/app`. Capas: API, servicios y modelos. No hay capa de repositorios
  (comprobado por `backend/tests/architecture/test_no_repository_layer.py`).
- Tablas: `backend/migrations/versions` (`CREATE TABLE` y `CREATE VIEW` de `hg.*`), combinadas
  con los modelos SQLAlchemy.
- El SQL se rastrea por `FROM|JOIN|INTO|UPDATE hg.<tabla>` en cuerpos de funciones y en
  constantes de cadena a nivel de módulo.
- `[domain].tables = [...]` asigna tablas que no tienen modelo ORM.

## Cómo se decide el estado de una capacidad

Atlas nunca da algo por bueno porque esté declarado. Cada capacidad cita evidencia
(`endpoint:`, `symbol:`, `table:`, `file:`) y el estado se deriva:

| Estado | Criterio |
|---|---|
| Verificada | Toda la evidencia de código existe, pruebas de integración la cubren, pasaron en la ejecución registrada para esa revisión y no declara huecos (`completion`) |
| Implementada | Código completo, pero falta prueba de integración, ejecución registrada o declara huecos |
| En implementación | Parte del código existe, o se declara `lifecycle = "in_progress"` con fuente (p. ej. un PR abierto) |
| Bloqueada | No implementada y su `blocked_by` tampoco lo está |
| Planeada | `lifecycle = "planned"` con `plan_source` citado; sin código |
| Sin evidencia | Nada resuelve y no hay plan citado. Atlas no inventa roadmap |

Las pruebas se asocian automáticamente: archivos de prueba que llaman a los endpoints de la
capacidad o importan sus módulos, más las que se declaren. La granularidad de resultados es por
archivo de prueba. Las reglas se marcan como confirmadas (su evidencia existe), inferidas,
planeadas o desactualizadas (declaradas como confirmadas pero su evidencia desapareció).

### Registrar una ejecución de pruebas

Sin ejecución registrada nada puede figurar como verificado. Ejecuta `uv run pytest --junitxml=<ruta>`
desde `backend`; las rutas quedan registradas como `backend/tests/...`. Registra los reportes
solo si existen archivos reales, para el `HEAD` actual:

```bash
python3 tools/atlas/atlas.py build \
  --junit tools/atlas/data/junit-unit.xml --junit tools/atlas/data/junit-integration.xml \
  --note "cómo se ejecutó"
```

## Declarar conocimiento

Un archivo por dominio en `knowledge/domains/<id>.toml`. El código aporta la estructura; el
archivo aporta el significado. Referencia completa de ejemplo: `knowledge/domains/sites.toml`.

```toml
[domain]
id = "sites"                     # estable; lo usan las demás declaraciones
name = "Sitios"
kind = "core"                    # core | supporting | foundation
summary = "…"
responsibility = """Párrafos en lenguaje de negocio."""
owns = ["app.sites", "app.api_admin.sites"]  # prefijos de módulo; "app.x!" = solo ese módulo
tables = ["brand", "site"]       # tablas sin modelo ORM, si las hay

[[capabilities]]
id = "sites.sites"
group = "Sitios"
name = "Listar sitios visibles (ADM-23)"
summary = "…"
actors = ["Usuario autenticado del panel"]
requires = ["…"]
produces = ["…"]
depends_on = ["sites.brands"]              # ids de otras capacidades
evidence = ["endpoint:GET /api/admin/v1/sites", "symbol:app.api_admin.sites:sites", "table:site"]
tests = ["backend/tests/integration/test_me_and_listings.py"]
completion = []                            # huecos conocidos; si hay alguno no puede quedar verificada
# lifecycle = "planned" | "in_progress" | "deprecated"; plan_source = "dónde consta"; sources = ["doc:…", "pr:#70"]
# blocked_by = ["…"]

[[rules]]       # id, title, condition, exceptions, outcome, capabilities, domains, certainty, evidence
[[relationships]]  # from, to, kind, mode, title, why, data, operations, failure, evidence
[[flows]]       # id, name, summary, trigger, capabilities, nature + [[flows.steps]] con domain, kind, title, detail, branches, evidence
```

Referencias de evidencia: `endpoint:MÉTODO /ruta/completa`, `symbol:modulo.python:Clase.metodo`,
`table:nombre`, `test:backend/tests/...py::test_nombre`, `file:backend/app/...py:LÍNEA`,
`doc:docs/design/api.md#palabras del encabezado`, `pr:#NN` (fuente externa: se muestra, no cuenta
como evidencia de código).

`python3 tools/atlas/atlas.py check` lista dos cosas: referencias que ya no existen (un
símbolo renombrado, un endpoint eliminado) y código que ninguna declaración explica (ver
abajo). `--strict` termina con error si hay alguna de las dos; es la comprobación previa a un PR.

### Sistema: apps, endpoints e infraestructura

`knowledge/system.toml` declara lo que rodea al backend: el nombre del monolito, los clientes
(`[[clients]]`), la infraestructura (`[[infrastructure]]`) y los endpoints que no llama ninguna
app (`internal`). Cada pieza cita evidencia en `sources` y `check` la comprueba como en los
dominios.

Cada cliente recibe endpoints por reglas (`match.dependencies`: prefijos de guards;
`match.paths`: prefijos de ruta) y por lista explícita (`endpoints`), para lo que las reglas no
deciden. Un endpoint puede pertenecer a varios clientes. Los que nadie reclama aparecen en el
simulador como «Sin asignar»; se pueden simular igual.

### Datos: modelo acordado y opciones por decidir

`knowledge/proposed.toml` guarda cada decisión con sus opciones: tablas, enlaces, cambios a tablas
de hoy y un paso por cada situación de ejemplo. Una decisión tomada (`decided = true`) conserva
solo la opción elegida y las demás se dibujan sobre ella (`base`). `D072` es el modelo acordado.
`check` comprueba que las tablas existan y que toda opción responda a todas las situaciones; no
comprueba SQL. Las secciones del mapa (`zones`) agrupan por tema y no existen en la base.

### Dominios y operaciones nuevas

Los módulos que ningún `owns` reclama aparecen en el mapa como dominio **descubierto, sin
declarar**, agrupados por nombre (`app/services/rewards/*` y `app/api/v1/rewards_router.py`
→ «Rewards»). Los endpoints que ninguna capacidad cita aparecen como **operaciones sin
declarar**. Ninguno de los dos requiere tocar la interfaz; declararlos los explica, y
`check --strict` falla mientras sigan sin declarar.

## Historial y snapshots

- `atlas.py build`: analiza el checkout actual (incluye cambios sin confirmar en `src`, `tests`, `docs`).
- `atlas.py history [--ref origin/stage/e15] [--limit 15] [--rebuild]`: analiza commits de primer
  padre leyendo el código con `git archive`, sin tocar el árbol de trabajo. Cachea por commit y
  rehace los snapshots si cambian las declaraciones. El valor por defecto de `--ref` es
  `origin/stage/e15`; la variable de entorno `ATLAS_REF` lo sustituye.
- `atlas.py branch <rama>`: snapshot de una rama sin integrar; aparece como **provisional**.
- `atlas.py diff <id-a> <id-b>`: diferencias en JSON.

Todos los snapshots aplican las declaraciones **actuales** al código de cada revisión: lo que
cambia entre ellos es lo que el código demuestra. Si un símbolo cambió de módulo, se acepta
cuando su nombre calificado existe en un único módulo. Al comparar una revisión con ejecución
de pruebas registrada contra otra sin ella, «verificada» se trata como «implementada» en
ambos lados.

Los datos generados viven en `tools/atlas/data/` (ignorado por git).

## Cómo trabajo

`knowledge/iterations/*.toml` tiene un registro por pieza y por revisión: agente y modelo,
commits comprobados contra git, evidencia de verificación y pendientes. La perspectiva
Evolución los muestra. Para añadir uno, ejecuta `python3 tools/atlas/atlas.py iteration <slug>`.

## Registrar una iteración

Al terminar una tarea que cambie comportamiento, el agente o la persona responsable puede
dejar un registro:

```bash
python3 tools/atlas/atlas.py iteration <slug>   # crea knowledge/iterations/AAAA-MM-DD-<slug>.toml
```

Los SHAs de `commits` se conocen después de confirmar: se pueden añadir en un commit posterior
del mismo PR. Si se omiten, la iteración figura como declarada sin commits comprobables.

Rellena objetivo, dominios, capacidades (`change = added | modified | status | removed`),
commits, verificación ejecutada y pendientes, actualiza las declaraciones de dominio afectadas
y ejecuta `atlas.py check` y `atlas.py build`. El registro es una declaración: Atlas comprueba
que los commits existen y si están integrados en `origin/stage/e15` (si no, la iteración es
**provisional**) y que dominios y capacidades citados existen, y lo muestra en la perspectiva
Evolución con esas comprobaciones.

## Estructura

```
tools/atlas/{atlas.py, atlas_engine/*, knowledge/*, web/}
```

Dependencias de la interfaz: React para la composición, `d3-force` para un layout estable
calculado una vez, `d3-zoom`/`d3-transition` para navegación y transiciones, `three` y
`@react-three/fiber` para la escena 3D de Sistema. No se añadió
ninguna dependencia al backend.

## Límites conocidos

- No sigue llamadas dinámicas (lambda y closures, como el lector público de `api_public.routes`).
- `ALTER TABLE` no se refleja en las columnas.
- Las llamadas de las páginas por helper dinámico (p. ej. `auditApiPath`) no se detectan.
- La atribución página → endpoint es transitiva por imports y puede sobreatribuir.
