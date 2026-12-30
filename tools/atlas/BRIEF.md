# Encargo: construir el Architecture Atlas de este repositorio

## 0. Datos

- DESTINO (repositorio): <RUTA DEL REPO>
- Rama base: <RAMA DE INTEGRACIÓN, por ejemplo develop>
- Rama de trabajo: `piece/atlas`, creada desde la base actualizada
- REFERENCIA (solo lectura): `/Users/jchavira/Desktop/Tarjeto/HG-ADMIN-AGENCIES`,

  carpeta `tools/atlas` en el commit `2778cd1` de `develop`

Lee la referencia desde ese commit (`git show 2778cd1:tools/atlas/README.md`,
`git archive 2778cd1 tools/atlas`), no desde el árbol de trabajo: ahí hay otro trabajo en curso.
No modifiques nada en REFERENCIA.

## 1. Objetivo

Una herramienta interna, visual e interactiva, que permita entender este repositorio completo
sin leer código. Debe responder tres preguntas:

1. **Qué tenemos:** lo que existe hoy, demostrado por el código.
2. **Qué haremos:** lo decidido y lo que falta decidir, con fuente citada.
3. **Qué solucionaremos:** errores, riesgos, deuda y huecos conocidos, con evidencia y estado.

La usan dos lectores: una persona que no programa y es muy visual, y los agentes que
continúan el trabajo sin contexto previo.

## 2. Reglas que no se negocian

1. **No inventes.** Lo que no se pueda comprobar aparece como «Sin evidencia» o «Pendiente».
2. **La estructura se extrae; el significado se declara.** Rutas, funciones, tablas, imports y

   pruebas salen solos del código. Propósito, reglas y planes se escriben en TOML y citan evidencia.
3. **Declarar algo no lo vuelve cierto.** El estado se calcula a partir de la evidencia.
4. **Presente, futuro y problema se distinguen a simple vista** y nunca se mezclan.
5. **Todo plan o problema cita su fuente**: decisión, documento, issue, PR o `archivo:línea`.
6. El Atlas no forma parte de la aplicación: no la importa, no la ejecuta, no se conecta a sus

   bases de datos y no agrega dependencias a su `package.json` o `pyproject.toml`.
7. No leas, muestres ni guardes secretos, archivos `.env` ni datos personales. Los ejemplos son

   ficticios y se indica que lo son.
8. Recicla primero. Copia y ajusta la referencia; crea una pieza nueva solo si ninguna sirve, y

   justifícalo. Mínimo código viable.
9. Textos en español sencillo, con ortografía correcta y sin emojis. Código, identificadores y

   commits en inglés. Los agentes razonan en inglés.
10. Respeta `AGENTS.md` y `CLAUDE.md` de DESTINO. Sin push, merge, despliegue, borrados ni

    `force` sin autorización explícita.

## 3. Fase 1: diagnóstico, sin escribir código

1. Revisa `git status`, ramas, worktrees y PR abiertas. No toques cambios ajenos.
2. Comprueba si DESTINO ya tiene `tools/atlas`. Si existe, compáralo con la referencia y

   actualízalo; no crees un segundo Atlas.
3. Lee `AGENTS.md`, `CLAUDE.md`, `README.md`, las decisiones, el estado y los traspasos.
4. Lee completo el `README.md` de la referencia y su motor (`atlas_engine/`).
5. Identifica lenguajes, frameworks, puntos de entrada, rutas, datos, servicios externos,

   pruebas, CI y despliegue.
6. Haz el inventario de reciclaje: qué se copia igual, qué se ajusta, qué se crea y por qué.
7. Haz la lista de fuentes de planes y problemas: documentos, issues, PR, `TODO`/`FIXME`,

   revisiones y pruebas omitidas.

**Entrega y detente una sola vez:** un resumen corto con la tabla de tecnologías, los dominios
propuestos, las vistas que aplican, el inventario de reciclaje, los archivos que vas a crear o
cambiar y las dudas que solo el Usuario puede resolver, cada una con opciones igual de
detalladas y una recomendada. Con su visto bueno, continúa hasta terminar.

## 4. Qué se reutiliza de la referencia

- `atlas.py`: comandos `build`, `history`, `branch`, `diff`, `check`, `context`, `iteration`, `serve`.
- `atlas_engine/`: `extract` (código), `trace` (recorrido de una petición), `dbschema`,

  `dbaccess` y `database` (datos), `knowledge` (declaraciones y estados), `snapshot`
  (historial) y `context` (texto para agentes).
- `web/`: React, TypeScript, Vite, `d3` y `three` con `@react-three/fiber`.
- El formato de `knowledge/`: `domains/*.toml`, `system.toml`, `database.toml`,

  `proposed.toml` e `iterations/*.toml`.

**No copies el conocimiento de HG** (dominios, tablas, decisiones, iteraciones). Escribe el de DESTINO.

### Amarres que debes quitar o hacer configurables

- Rutas `backend/app`, `backend/tests`, `backend/migrations/versions` y `frontend/src`

  (`atlas.py`, `context.py`, `dbschema.py`, `extract.py`, `snapshot.py`).
- El esquema SQL `hg.` (`dbschema.py`, `extract.py`) y los módulos `api_admin` y `api_public` (`knowledge.py`).
- La rama `stage/e15` (`snapshot.py`, `atlas.py`, `README.md`).
- Los textos «HG», «HG Admin Agencies», «monolito FastAPI» y los ejemplos «GWM» y «Subaru»

  (`index.html`, `App.tsx`, `Panel.tsx`, `DbPanel.tsx`, `SystemScene.tsx`).
- Los colores por dominio de `theme.ts`, que vienen de otro proyecto.

Pon nombre, rutas, rama y puerto en un solo archivo de configuración. Busca cualquier otro
amarre con `git grep`; esta lista puede estar incompleta.

## 5. Extracción según la tecnología

Implementa solo lo que DESTINO usa. Todos los lectores entregan el mismo formato de snapshot,
para que la interfaz no dependa del lenguaje.

- **Python/FastAPI:** reutiliza el lector actual, basado en `ast`.
- **TypeScript/Next/React:** rutas de `app/` o `pages/`, layouts, route handlers, server actions,

  middleware, componentes, hooks, imports, llamadas a API, esquemas de validación, estado,
  contenido y **nombres** de variables de entorno (nunca sus valores). Usa un analizador de
  sintaxis, no expresiones regulares. Antes de elegirlo, comprueba qué API ofrece la versión de
  TypeScript instalada; si hace falta una dependencia, va solo dentro de `tools/atlas`.
- **Base de datos:** tablas, columnas, llaves, restricciones, índices, vistas, disparadores,

  permisos y RLS, leídos de las migraciones o del esquema, sin conectarse.
- **Sin base propia:** la vista Datos muestra los contratos, tipos y contenidos que consume, y

  de qué sistema viene cada uno.

Cada elemento guarda archivo y línea. Lo que el lector no entienda se reporta como aviso; no se
omite en silencio.

## 6. Contenido obligatorio

### 6.1 Qué tenemos
- Propósito del producto, usuarios y glosario.
- Dominios, responsabilidades y dependencias.
- Capacidades: quién la usa, qué necesita, qué produce y qué la respalda.
- Rutas, pantallas, endpoints, servicios, datos, integraciones y tareas programadas.
- Reglas de negocio con excepciones y nivel de certeza.
- Flujos completos: caso normal, validaciones, errores y casos límite.
- Permisos: quién puede ver y hacer cada cosa.
- Pruebas, CI, entornos y despliegue, solo con lo comprobable.

### 6.2 Qué haremos
- Decisiones tomadas: problema, elección, motivo, consecuencias y fuente.
- Decisiones abiertas: todas las opciones con el mismo detalle y los mismos casos de ejemplo.
- Trabajo planeado: objetivo, orden, dependencias, bloqueos, criterio de terminado y fuente.
- Antes y después de cada cambio importante, con un ejemplo concreto.
- Trabajo en ramas o PR sin integrar, marcado como provisional.

### 6.3 Qué solucionaremos
Un registro por problema con:
- identificador, título y explicación en una frase sencilla;
- tipo: error, seguridad, rendimiento, accesibilidad, datos, deuda, prueba faltante o contradicción;
- gravedad: crítica, alta, media o baja, con su motivo;
- a quién afecta y un ejemplo de lo que pasa;
- evidencia (`archivo:línea`, prueba, issue o documento) y certeza: comprobado o sospecha;
- dominios y capacidades afectados;
- solución propuesta, decisión de la que depende y cómo se comprobará;
- estado: abierto, decidido, en curso, resuelto o descartado con motivo.

Un problema pasa a «resuelto» solo si cita el commit y la comprobación. Conserva los resueltos
en el historial. Un `TODO` del código es una pista: revísalo antes de registrarlo.

## 7. Vistas

Conserva las siete de la referencia y adáptalas: **Sistema** (escena 3D con el recorrido de una
petición o de una navegación), **Datos**, **Páginas**, **Dominios**, **Capacidades**, **Flujos**
y **Evolución**. Si una no aplica, quítala y explica por qué; no dejes vistas vacías.

Agrega dos, reutilizando los componentes existentes:

- **Plan:** hecho, en curso, siguiente y por decidir, con dependencias y bloqueos visibles.
- **Problemas:** filtros por gravedad, tipo, dominio y estado; cada uno enlaza el lugar del mapa

  donde ocurre y el trabajo que lo resolverá.

Guárdalos en `knowledge/plan.toml` y `knowledge/problems.toml`. No dupliques lo que ya cabe en
`lifecycle`, `completion`, `proposed.toml` o `iterations`: enlázalo por identificador.

La portada resume en una pantalla qué hay, qué sigue y qué está roto, con acceso a cada detalle.

### Experiencia
- Primero lo general; el detalle aparece al acercarse o al elegir algo.
- Cada elemento se explica en una frase sencilla antes de mostrar datos técnicos.
- Buscador global, leyenda, migas, tecla Esc para volver y enlaces que guardan la vista exacta.
- El estado se distingue por color **y** por forma o texto.
- Uso con teclado, contraste suficiente y respeto por `prefers-reduced-motion`.
- Se revisa a 1440 px y debe poder leerse en un teléfono.
- Identidad visual sobria, tomada de DESTINO, sin copiar la de HG.

## 8. Estados de una capacidad

Conserva los de la referencia:
- **Verificada:** código completo, sin huecos, con pruebas de integración aprobadas y registradas

  para esa revisión.
- **Implementada:** código completo, pero falta validación o tiene huecos.
- **En implementación:** existe una parte, o está en una rama sin integrar.
- **Bloqueada:** depende de algo que no existe.
- **Planeada:** sin código y con fuente.
- **Obsoleta:** declarada como reemplazada.
- **Sin evidencia:** no hay respaldo ni plan citado.

Si DESTINO no tiene pruebas de integración, nada aparece como «Verificada». No relajes la regla.

## 9. Memoria para agentes

- `atlas.py context` debe devolver en Markdown el resumen general, un dominio, una capacidad, un

  flujo, un problema, un punto del plan o el dueño de un archivo.
- Agrega a `AGENTS.md` una sección breve: consultar el Atlas antes de cambiar código y, al

  terminar, actualizar lo declarado, ejecutar `check --strict` y registrar la iteración.
- Escribe `tools/atlas/README.md` con instalación, uso, fuentes, formato y límites conocidos.
- Todo lo necesario para continuar desde otra computadora queda en el repositorio. Los datos

  generados (`tools/atlas/data/`, `web/dist/`, `node_modules/`) quedan ignorados por git.

## 10. Orden de trabajo

1. Diagnóstico y visto bueno (sección 3).
2. Copia del motor, configuración y eliminación de amarres.
3. Lectores de la tecnología de DESTINO.
4. Conocimiento de un dominio completo, como muestra de calidad.
5. Resto de los dominios, flujos, reglas y datos.
6. Plan y Problemas.
7. Interfaz, portada y textos.
8. Historial de commits, documentación y verificación final.

Haz commits pequeños por etapa. Informa solo de hitos, bloqueos y fin, en una línea.

## 11. Verificación

- `python3 tools/atlas/atlas.py check --strict` termina sin errores.
- La interfaz pasa `typecheck` y `build`.
- Compara los totales extraídos (rutas, endpoints, tablas, páginas) con un conteo independiente

  y explica cada diferencia.
- Elige al azar 10 elementos y comprueba a mano su archivo, su línea y su descripción.
- Prueba negativa: en una copia temporal, renombra un símbolo citado; `check --strict` debe

  fallar. Agrega una ruta sin declarar; también debe fallar.
- Prueba `context` con un dominio, un archivo, un problema y un identificador inexistente.
- Abre cada vista, revisa que no haya errores en la consola y toma capturas a 1440 px y en

  tamaño de teléfono.
- Busca restos de «HG», «GWM», «Subaru» y rutas de la referencia. Solo pueden quedar los que

  sean propios de DESTINO.
- Comprueba que la aplicación y sus dependencias no cambiaron.

Usa un puerto libre distinto del 8765, que ya está ocupado por el Atlas de HG. No detengas
servidores ajenos y apaga los tuyos al terminar.

## 12. Terminado significa

- [ ] Una persona que no programa puede explicar qué hace el sistema, qué sigue y qué está mal

      usando solo el Atlas.
- [ ] Un agente nuevo encuentra con `context` lo necesario para empezar.
- [ ] Toda ruta y todo módulo tienen dueño, o aparecen en la lista de pendientes.
- [ ] Todo plan y todo problema citan su fuente.
- [ ] No hay datos inventados, secretos ni vistas vacías.
- [ ] Pasaron todas las comprobaciones de la sección 11, o se indica cuál falló y por qué.

## 13. Entrega final

Responde en español y de forma breve: resultado, capturas, comando para abrirlo, totales por
vista, problemas más graves encontrados, comprobaciones con su salida, límites conocidos y
decisiones pendientes. Incluye rama y commits. No hagas push ni merge: pide autorización.
