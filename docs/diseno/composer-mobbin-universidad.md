# Composer universitario: chat primero (referencias de Mobbin)

El composer **es** la interfaz: el alumno escribe y Sinapsis arma la pantalla dentro de la conversación (tareas, calificaciones, materia, avance, pasos y ejercicios interactivos). Los menús de la app (Materias, Tareas, Calificaciones, Práctica) son páginas delgadas hechas con los mismos componentes que el chat. El modelo de referencia es el composer Sidekick de Shopify, con la marca de Aldo (superficies blancas, líneas finas, azul rey como único acento, color en la foto).

## Patrones que tomamos

| Patrón (fuente) | Cómo quedó en Sinapsis |
|---|---|
| Barra lateral con los menús de la app y, abajo, "Sidekick conversations" ([Shopify, conversación a página completa](https://mobbin.com/screens/1e1a7c4f-cff3-447b-ac21-16d287925cd5)) | Barra con Inicio, Materias, Tareas, Calificaciones y Práctica; debajo, "Conversaciones", de la más nueva a la más vieja. En celular se vuelve cajón. |
| Inicio con saludo, un composer al centro y fichas con conteos ([Shopify, inicio](https://mobbin.com/screens/a14400bb-6617-4890-af09-01c012c69998)) | Portada con la foto de las Barrancas del Cobre desenfocada, "¿Qué entrenamos hoy?", composer de dos capas y fichas "Tareas pendientes 3" y "Práctica de hoy 2", sacadas de sus datos. |
| Al mandar algo, el área principal se vuelve la conversación con el composer fijo abajo ([Shopify](https://mobbin.com/screens/1e1a7c4f-cff3-447b-ac21-16d287925cd5)) | Igual. El historial vive en `localStorage` (`sinapsis:composer-uni:conversaciones`). |
| Lista de pendientes para palomear dentro del chat ([Shopify, To-dos](https://mobbin.com/screens/afb11e9d-3397-4f53-83a1-7cbafb3cc26b)) | Componente `pasos`: anillo de avance, "1 de 4 pasos", cada paso se palomea. |
| "+" que adjunta entidades de la app como fichas ([Shopify, selector de recursos](https://mobbin.com/screens/a864d63d-4ba9-44c7-9f83-2278c6751347)) | "+" con pestañas Tareas, Materias, Calificaciones y Ejercicios. Lo elegido entra como ficha en la caja. |
| Seleccionar algo de la página para preguntar por eso ([Shopify](https://mobbin.com/screens/4711589b-f3dd-458c-97a0-db8afa4e9505)) | Cada tarjeta y cada tema trae "Preguntar a Sinapsis", que abre la conversación con esa ficha adjunta. |
| Panel lateral del asistente ([Shopify Sidekick](https://mobbin.com/screens/f18701c2-d09a-43a9-a3ba-f060475c638e)) | Descartado: aquí el chat no es un panel al costado, es la pantalla. |
| Lo que el usuario elige en un widget se vuelve su turno, como ficha compacta ([Navan](https://mobbin.com/screens/39b5baf9-e66c-4fce-9daf-21681c538d15)) | La respuesta de un ejercicio aparece como su turno: lo que eligió, su confianza, cuántas pistas usó y cómo lo resolvió, con el veredicto "Bien" o "Casi". |
| Pregunta de opciones dentro de la conversación ([Productboard](https://mobbin.com/screens/a4aa36d8-9151-4cc1-bec6-704a1bb846ce), [n8n](https://mobbin.com/screens/6bc98265-b7c3-436a-8a07-4064b7907721)) | Ejercicio de opción múltiple con letras; también respuesta corta, hueco en una fórmula y ordenar pasos. |
| Tarjetas en línea dentro de la respuesta ([Jasper](https://mobbin.com/screens/3adeb750-a508-4297-b329-deef50a572ad)) | Texto y componentes se intercalan en el orden en que llegan del stream. |

La caja de escribir usa la anatomía de PromptInput (Body, Textarea, Footer, Tools, Button, Submit), con el mismo aspecto que la "caja de pedidos" del Compositor del maestro: así los dos se sienten del mismo producto.

## Qué no tomamos
- El gris de Shopify: aquí el fondo es blanco, las superficies son `#f7f7f8` y las líneas `#e6e6e9`.
- Calificar o predecir: el componente de calificaciones solo muestra las hojas que firmó el profesor.
