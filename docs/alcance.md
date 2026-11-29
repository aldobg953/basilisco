# Alcance de Sinapsis

Decisiones de producto de Jorge (dueño de alcance según `AGENTS.md`). Si algo aquí contradice el código o el pitch, gana este archivo. Para cambiarlo, habla con Jorge.

Última actualización: 2026-11-28.

## Decidido

| Tema | Decisión | Base |
|---|---|---|
| Niveles | **Primaria** (la base) y **universidad** (gimnasio + vocación). El sistema podría servir para todos los niveles, pero el demo y el pitch se enfocan en estos dos. | Jorge |
| Modelo de referencia | El diseño se basa **principalmente en el sistema chino**: papel → datos → papel, maestro como nodo y escuela–industria. Se descarta su vigilancia: sin cámaras, sin biometría y sin rankings. | `investigacion/01`, `china-aula.md`, `05` |
| Qué mide el gimnasio | **Materia + metacognición**: qué domina el alumno y si sabe explicar cómo lo resolvió. Se muestra el progreso en 2 o más sesiones. | EEF: metacognición +8 meses (`investigacion/chihuahua/02`) |
| Pilar 2 en universidad | **Ruta de complemento + semáforo.** El alumno ve qué complementar con demanda local (certificación, programa dual, proyecto con empresa; modelo 订单班). La institución ve un semáforo de carreras (modelo 红黄牌). | `datos/rutas_profesiones.json`, `certificaciones.csv`, `programas_politicas.csv`, `brechas_carreras_chihuahua.csv` |
| Pilar 2 en primaria | **Misiones de oficios**: algunas misiones conectan el tema con un oficio real de Chihuahua y un adulto del barrio o de la familia. No se habla de carreras ni de salarios (modelo 劳动教育). | `investigacion/01` §7–8 |
| Datos de brechas | Se presentan como **prototipo de metodología**, no como dato oficial. Las cifras marcadas (est.), (B) o "sin verificar" no se usan en el pitch sin confirmarlas. | `investigacion/chihuahua/03` §5–7 |
| Universidad: qué entra al gimnasio | **Clase de Cálculo I (Cálculo Diferencial) de unos 40 alumnos**: la voz es la clase y el papel son los ejercicios y exámenes. Es el mismo flujo de primaria, aplicado a una clase universitaria (prototipo con datos de ejemplo; sin institución piloto). La ruta de complemento y el semáforo van encima, como pilar 2. La universidad SÍ entra al demo, con datos de ejemplo: las pantallas de /universidad existen (panel, tutoría, el alumno con su ruta de complemento y el semáforo de carreras filtrado para la institución). | `investigacion/08` (ITCH: 56.19 % reprobó Cálculo Diferencial en ene–jun 2023, V) |
| Mapa de brechas en el demo | **No se abre en pantalla.** En el pitch se dice en una frase como "prototipo de metodología para la institución". El HTML queda en `docs/` como respaldo si un juez pregunta. Razones: en 3 minutos no cabe una segunda historia; Aeronáutica sale como lo que más "sobra" (est.) en el estado del clúster aeroespacial; y no hay vacantes por carrera en Chihuahua. | `investigacion/chihuahua/03`, `pitch/cifras.md` §3 |
| Petición final del pitch | **Un grupo piloto de 8 semanas**, con consentimiento de los tutores y llave de pago. Las métricas son las de `investigacion/02`. | `pitch/guion-demo.md` |
| Límite de tarea (双减) | El 双减 fija un promedio de 60 min al día (todas las materias) de tareas escritas, para 3.º–6.º, y nada escrito en casa en 1.º–2.º. Sinapsis es más estricto: una misión de unos 15 min y evidencia en papel. | `investigacion/05` §1.4 |
| Demo sin llaves de modelo | El demo corre con datos de ejemplo: clase de ejemplo (/clase), hojas de ejemplo (/revision) y diagnóstico de ejemplo (panel). La captura en vivo con modelo necesita llaves (Claude, Gemini). | Jorge |
| Clientes construidos | Maestro de primaria (panel `/panel`, con su chat); alumno de primaria en papel (/fichas: Ficha semanal, Boleto de salida, Dos rondas, Práctica a la medida, Hoja para la familia); familia (WhatsApp desde el panel, índice `/papas` con una vista por alumno en `/papas/[alumno]`, y la carta en /fichas); Dirección/CTE (/grupo); alumno de universidad (chat en `/composer/universidad/[alumnoId]`); universidad: profesor (/universidad), tutoría (/universidad/tutoria), alumno (/universidad/alumno/[id]) y semáforo (/universidad/semaforo). | Jorge |
| Portada y panel | La portada es `/` (re-exporta la misma página que `/inicio`). El panel del maestro vive en `/panel`, y el logo de la barra lateral lleva a `/panel`. | Jorge; `app/page.tsx` |
| Chat del alumno (composer) | **Entra al demo.** Universidad: chat primero, en vivo con el modelo (`/composer/universidad/[alumnoId]`), con un guion fijo de respaldo si no hay llave. Menús Inicio, Materias, Tareas, Calificaciones y Práctica; las tarjetas tienen "Preguntar a Sinapsis". La revisión de respuestas solo devuelve "Bien" o "Casi", y el navegador nunca recibe la clave. Primaria: práctica guiada con botones y sin texto libre (`/composer/primaria/[alumnoId]`), sin modelo: hipótesis del error, causa que escribe el propio niño, ejercicio con pistas, cómo le salió, "Mi marca", misión en papel y regreso a la hoja. Datos ficticios. | Jorge; `docs/composer-alumno.md` |
| Chat de la maestra | **Entra al demo.** En `/panel`, la caja "Pídele algo a Sinapsis…" abre un chat en un panel lateral (Compositor) que devuelve borradores editables: ficha, mensaje a la familia, planeación, para mañana y misión. Funciona en vivo con el modelo (Claude, `/api/componer`). "Ver un ejemplo" arma un borrador sin conexión solo cuando la llamada falla. | Jorge; `app/_componentes/Compositor.tsx` |
| Registro y motor (back) | **No entra al demo.** `lib/registro`, `app/api/registro/**`, `db/` y `lib/motor` están construidos y con pruebas (`npm run motor:probar`, `npm run db:probar`), pero no están conectados al demo ni a producción: las rutas responden 503 sin `DATABASE_URL`, y según el comentario de `app/api/clase/route.ts`, producción no tiene base de datos. Es visión e infraestructura. El chat de universidad intenta leer el registro y, si no responde, usa datos de ejemplo. | Jorge; `db/README.md`, `lib/registro/` |
| Regla #2: sin emojis | Ni en la interfaz ni en los textos de Sinapsis. Los iconos son Material Symbols (`<Icono />`). | Jorge; `AGENTS.md`, regla #2 |
| Ciclo fuera de la pantalla | Imprimir las misiones (botón Imprimir en `/panel`) + /fichas + la hoja vuelve por /revision | Jorge; `investigacion/05` (ciclo papel → datos → papel) |

## Pendiente

- Nada pendiente de decisión hoy.
