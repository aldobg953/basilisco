# Atlas de arquitectura de Sinapsis

Herramienta interna para entender este repositorio sin leer código. Responde tres preguntas: qué tenemos, qué haremos y qué está roto. No forma parte de la aplicación: lee el código como texto, no lo ejecuta y no se conecta a ninguna base.

La estructura (rutas, endpoints, tablas, funciones, imports y pruebas) se extrae sola del código. El significado se declara en `knowledge/` y cita evidencia. Declarar algo no lo vuelve cierto: el estado se calcula a partir de esa evidencia.

## Uso

Requiere Python 3.11 o posterior y Node 20 o posterior. Desde la raíz del repositorio:

```bash
npm --prefix tools/atlas/web ci
npm --prefix tools/atlas/web run build
python3 tools/atlas/atlas.py history     # versiones anteriores, para la vista Evolución
python3 tools/atlas/atlas.py build       # analiza el código actual
python3 tools/atlas/atlas.py serve       # http://127.0.0.1:8777/
```

`serve` vuelve a analizar cuando cambian el código o las declaraciones. `serve --host <ip>` lo expone en la red: la vista Problemas describe fallas abiertas, así que solo úsalo en una red de confianza.

## Para agentes

**Antes de cambiar código**, consulta el área. Responde en Markdown y no necesita servidor:

```bash
python3 tools/atlas/atlas.py context                          # resumen general
python3 tools/atlas/atlas.py context sheets                   # un dominio
python3 tools/atlas/atlas.py context sheets.read-with-model   # una capacidad
python3 tools/atlas/atlas.py context sheets.cycle             # un flujo
python3 tools/atlas/atlas.py context P-04                     # un problema
python3 tools/atlas/atlas.py context plan.mvp-approval        # un punto del plan
python3 tools/atlas/atlas.py context lib/registro/captura.ts  # el dueño de un archivo
```

Es un punto de partida. Si el código dice otra cosa, manda el código: corrige la declaración.

**Al terminar un cambio de comportamiento:**

1. Actualiza lo declarado: capacidades, `completion` (huecos), reglas, flujos, plan y problemas.
2. Un problema pasa a `resolved` solo con `resolved_commit` y `resolved_check`.
3. Ejecuta `python3 tools/atlas/atlas.py check --strict`. Debe terminar sin errores.
4. Registra la iteración con `python3 tools/atlas/atlas.py iteration <nombre>` y rellena el archivo.

## Vistas

| Vista | Pregunta | Fuente |
|---|---|---|
| Portada | ¿Qué hay, qué sigue y qué está roto? | Resumen de las demás |
| Sistema | ¿Qué recorre una petición o una pantalla? | Código y `knowledge/system.toml` |
| Datos | ¿Dónde se guarda cada dato? | `db/esquema.sql`, claves del navegador, contratos Zod y `knowledge/database.toml` |
| Páginas | ¿Qué pantalla llama a qué? | Código |
| Dominios, Capacidades y Flujos | ¿Qué partes hay, qué hacen y cómo? | `knowledge/domains/*.toml`, comprobado contra el código |
| Plan | ¿Qué está hecho, en curso, sigue o falta decidir? | `knowledge/plan.toml` |
| Problemas | ¿Qué falla, a quién afecta y qué lo resolverá? | `knowledge/problems.toml` |
| Evolución | ¿Qué cambió? | Versiones por commit y `knowledge/iterations/*.toml` |

El enlace guarda la vista exacta, incluidos los filtros.

## Archivos

| Ruta | Qué contiene |
|---|---|
| `atlas.toml` | Nombre, puerto, ramas, carpetas, capas y avisos aceptados. Es el único lugar para cambiarlos |
| `extract/extract.mjs` | Lector de TypeScript. Usa el analizador de TypeScript 5.9.3 instalado en `web/` |
| `atlas_engine/` | Lector SQL, cálculo de estados, versiones y texto para agentes |
| `knowledge/` | Todo lo declarado: `product`, `system`, `database`, `plan`, `problems`, `domains/` e `iterations/` |
| `web/` | Interfaz: React, d3 y three.js |
| `data/` | Generado; git lo ignora |

Pruebas del motor: `cd tools/atlas && python3 -m unittest discover -s atlas_engine/tests -t .`

## Referencias de evidencia

`endpoint:POST /api/revision` · `page:/alumno/{id}` · `symbol:lib/registro/captura:registrarHoja` · `table:persona` · `function:borrar_persona` · `env:DATABASE_URL` · `storage:sinapsis:revisiones` · `file:lib/almacen.ts:28` · `doc:docs/alcance.md#Decidido` · `test:lib/motor/estimar.test.ts` · `commit:8f2aa12` · `pr:#2` · `issue:#1`

`pr` e `issue` se muestran como fuente, pero no cuentan como evidencia de código. Cada archivo de `knowledge/domains/` sirve de ejemplo del formato; `sheets.toml` es el más completo.

## Estados de una capacidad

| Estado | Cuándo |
|---|---|
| Verificada | Código completo, sin huecos y con pruebas de integración aprobadas y registradas para esa versión |
| Implementada | Código completo, pero falta validación o declara huecos |
| En implementación | Existe una parte, o vive en una rama sin integrar |
| Bloqueada | Depende de algo que no existe |
| Planeada | Sin código y con fuente |
| Obsoleta | Declarada como reemplazada |
| Sin evidencia | No hay respaldo ni plan citado |

Hoy nada puede aparecer como «Verificada»: la app no tiene pruebas de integración. Las del motor son unitarias y `db/prueba.sql` prueba solo el esquema. Para registrar una ejecución:

```bash
node --test --test-reporter=junit lib/motor/*.test.ts > tools/atlas/data/junit.xml
python3 tools/atlas/atlas.py build --junit tools/atlas/data/junit.xml --note "cómo se ejecutó"
```

## Qué hace fallar a `check --strict`

- Una referencia que ya no existe, como un símbolo renombrado.
- Una ruta, un endpoint, un módulo o una tabla que nadie declara.
- Un plan o un problema sin fuente, o que enlaza algo inexistente.
- Una decisión cuyas opciones no responden todos los casos.
- Un problema resuelto sin commit o sin comprobación.
- Un registro de iteración ilegible, o que cita algo inexistente.
- Un aviso del lector que nadie aceptó en `atlas.toml`.

## Límites conocidos

- Los recorridos son una lectura del código, no telemetría: muestran todo lo que el código puede hacer.
- No sigue llamadas dinámicas. Los recorridos muy largos se cortan y lo indican.
- El esquema crea 87 disparadores con bloques dinámicos. Se reportan como aviso y no aparecen tabla por tabla.
- Comprueba que la evidencia existe, no que el texto sea correcto: una persona debe leerlo.
- Las versiones anteriores se evalúan con las declaraciones actuales.
