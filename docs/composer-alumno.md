# Compositor del alumno: referencia para el equipo

Lo escribe Walter el 2026-11-28. Úsalo como guía para los compositores que estamos haciendo. El compositor del maestro (`app/_componentes/Compositor.tsx`, `POST /api/componer`) es otra superficie y no cambia.

## Qué es el compositor del alumno

**La interfaz principal es un chat.** El compositor arma la pantalla dentro de la conversación con lo que va respondiendo el alumno: manda ejercicios como componentes HTML interactivos, el alumno los contesta ahí mismo y su respuesta regresa por el chat. Los menús de la web (Materias, Tareas, Calificaciones, Práctica) no compiten con el chat, el chat los consume.

No es una página con paneles y un chat al lado. Esa fue la primera versión y no es lo que buscamos.

**Referencia principal:** Shopify con Sidekick, en Mobbin ([app](https://mobbin.com/apps/shopify-web-2c0bd6a1-d9cd-4467-8e7b-214f748ea467)).

| Pantalla de Shopify | Qué tomamos |
|---|---|
| [Inicio](https://mobbin.com/screens/a14400bb-6617-4890-af09-01c012c69998) | Un saludo, un solo campo al centro y chips con conteos ("Tareas pendientes 2", "Práctica de hoy"). |
| [Conversación a página completa](https://mobbin.com/screens/1e1a7c4f-cff3-447b-ac21-16d287925cd5) | Al mandar algo, la conversación ocupa el área principal. Los menús se quedan a la izquierda y el historial de conversaciones va abajo. |
| [Componente dentro del chat](https://mobbin.com/screens/afb11e9d-3397-4f53-83a1-7cbafb3cc26b) | Una lista de pasos (3/5) en medio de la conversación. En Sinapsis serían ejercicios, tareas, calificaciones y avance. |
| [El "+" del campo](https://mobbin.com/screens/a864d63d-4ba9-44c7-9f83-2278c6751347) | Adjuntar una entidad de la app como contexto. Para nosotros es una materia, una tarea o un ejercicio. |
| [Buscar conversaciones](https://mobbin.com/screens/17110d6c-bdf8-4e0d-9a6f-fa8603d9a051) | Historial que se puede buscar, con guías. |

Se toma la estructura y la interacción, no el gris de Shopify. La marca sigue siendo la de Aldo (`docs/diseno/`, `docs/refinamiento.md`, `/estilo`, reglas #2 y #3 de `AGENTS.md`). El campo de texto usa el mismo estilo que la "caja de pedidos" del compositor del maestro, para que se sienta un solo producto.

## Cómo funciona

1. **Un solo catálogo de componentes.** Los mismos componentes (ejercicio, tareas, calificaciones, materia, avance, lista de pasos) se ven en el chat y en las páginas de cada menú. Cada tarjeta trae "Preguntar a Sinapsis", que abre la conversación con esa tarjeta adjunta.
2. **El modelo elige el componente, el servidor pone los datos.** Claude llama herramientas (`mostrar_tareas`, `mostrar_calificaciones`, `mostrar_materia`, `mostrar_avance`, `mostrar_pasos`, `proponer_ejercicio`). El servidor llena cada componente con datos reales y el modelo nunca los inventa. La respuesta llega por streaming como texto y bloques `{ tipo, props }` mezclados.
3. **El ejercicio va y vuelve por el chat.** El alumno contesta dentro del componente y su respuesta aparece como su turno. El servidor la revisa y solo responde "bien" o "casi". Luego Sinapsis sigue con una pista en forma de pregunta, el siguiente ejercicio o una frase que reconoce el esfuerzo. La barra con discos de la Rutina se queda dentro del componente.
4. **Sin llave también funciona.** Si falta `ANTHROPIC_API_KEY`, un guion fijo responde a chips y palabras clave con los mismos componentes. El demo nunca se queda en blanco.

## Reglas que no se rompen

Las formas de los datos están en `lib/registro/contrato.ts` y las rutas en `db/contratos.md`. Ese contrato manda.

- **El alumno solo ve lo que la maestra aceptó.** Lo que le toca sale de `GET /api/registro/alumnos/:id/hoy`. Todo lo demás se presenta como **práctica libre**, separado de lo asignado.
- **El navegador nunca recibe la respuesta correcta**, ni hipótesis sobre el alumno, probabilidades o datos de otro alumno. La revisión es en el servidor.
- **Lo que el alumno contesta en el celular es autorreporte.** Se manda a `POST /api/registro/aplicaciones/:id/respuestas` con tres tipos: `respuesta_en_pantalla`, `causa_propia` ("¿cómo lo resolviste?", que se pregunta antes de mostrar cualquier corrección) y `confianza_previa`. Nunca se presenta como calificación.
- **Una falta de dato no cuenta en contra.** Pendiente, omitido o ilegible se muestran como "sin dato", nunca como error ni en rojo.
- **Los ids son UUID opacos.** El nombre de pila viene aparte.
- **Si el back responde `sin_consentimiento`**, se dice con claridad y no se reintenta.
- **Si las rutas responden 503** (no hay base de datos), se usan datos de ejemplo con la misma forma.
- **La SI no da ni predice calificaciones**, no hace rankings y no da la respuesta final de una tarea asignada. Sí puede resolver completo un problema *distinto* como ejemplo.
- **El chat es conversación, no registro.** Al registro solo entra lo que el alumno hace sobre una tarea asignada.

## Primaria y universidad: mismo motor, dos compositores

- **Universidad** (`/composer/universidad`): chat libre con todo lo de arriba.
- **Primaria** (`/composer/primaria`, propuesta): el mismo motor, pero guiado. Sinapsis le habla al niño y a su familia, que responden tocando chips en lugar de escribir. La rutina, la misión en papel y su marca aparecen como componentes en la conversación, y cada sesión termina mandándolo de regreso a la hoja ("fuera de la pantalla"). Falta confirmarlo.

## Dónde está el código

| Rama / PR | Qué hay | Estado |
|---|---|---|
| `composer/universidad`, [PR #4](https://github.com/aldobg953/basilisco/pull/4) | Motor del compositor (chat con streaming, expediente armado en el servidor, catálogo de componentes, revisión de respuestas en el servidor) y `lib/composer.ts` | Se está rehaciendo como chat-first |
| `composer/primaria`, [PR #3](https://github.com/aldobg953/basilisco/pull/3) | Primera versión de primaria (Rutina, Mi misión, Mi marca) y el banco compartido en `app/_lib/practica.ts` | Versión 1, todavía sin chat. Las piezas sirven como componentes. |

Referencias de Mobbin de la primera ronda: `docs/diseno/composer-mobbin-primaria.md` y `docs/diseno/composer-mobbin-universidad.md`, en sus ramas.

Para verlas: `git fetch && git checkout composer/universidad` (o `composer/primaria`) y `npm run dev`.
