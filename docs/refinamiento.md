# Refinamiento visual · los detalles

La marca no cambia (azul rey sobre hueso, chispa lago, Inter 300, trama y sierra); este documento solo pule. Las primitivas están en `components/ui/` (`import { … } from "@/components/ui"`) y la guía viva en **`/estilo`**. Inspiración: `branding/inspo/` (img = imagen, frames = video).

## 1. Tipografía
- **Números tabulares en todo dato.** `text-sm` → `text-sm tabular`. Las columnas no bailan. Ref.: franja de Pedidos de [Shopify](https://mobbin.com/screens/fb87b68d-8192-495b-913b-e103e73aa7bb) · `img/dashboard-page.png`.
- **KPI grande en peso light, no bold.** `text-2xl font-bold` → `text-[2rem] font-light tracking-[-0.035em] leading-none tabular`. Denominador en gris: `4 <span class="text-xl text-granito-500">/ 5</span>`. Ref.: `img/credit-card-app.jpg`.
- **Sin "eyebrows".** Nada de etiqueta en MAYÚSCULAS espaciadas encima del titular ("PANEL DE LA MAESTRA"), ni chispa de adorno junto a ella. El titular solo dice el contexto: `3° B · Fracciones` → `Fracciones en 3° B`. La utilidad `.etiqueta` ya es texto en oración (13 px · 500); `uppercase tracking-wide` a mano → bórralo.
- **Sin separadores "·".** `Guía viva · Refinamiento`, `Diego · fracciones`, `Esc · Ctrl+Enter` → una frase normal o una coma. El punto medio solo en el pie legal, si acaso.
- **Títulos de tarjeta.** `text-lg font-semibold` → `text-[0.9375rem] font-semibold tracking-[-0.015em]`. El 300 grande se reserva para los titulares de sección (`<EncabezadoSeccion>`).
- **Saltos de línea equilibrados:** ya es global (`h1–h4 { text-wrap: balance }` y `p { text-wrap: pretty }`). Ref.: `frames/balanced-line-breaks.jpg`.

## 2. Bordes, sombras y radios
- **Lámina = borde de 1 px + sombra en capas**, nunca solo sombra. `rounded-xl border border-slate-200 bg-white` → `<Tarjeta>` (`rounded-tarjeta border-hueso-300 bg-hueso-50 shadow-lamina`). Ref.: [Clerk · Complete user management](https://mobbin.com/sites/sections/6e0c0584-dd5f-498e-b413-f56d153cce2b).
- **Radios: 4 px las láminas y píldora los controles.** `rounded-lg` / `rounded-xl` en tarjetas → `rounded-tarjeta`; botones, chips y tabs → `rounded-full`. Los menús flotantes llevan 10 px.
- **KPIs en una sola lámina con divisores de 1 px**, no cuatro tarjetas sueltas: `<FranjaMetricas>` (`gap-px bg-hueso-300`). Ref.: [Shopify · Pedidos](https://mobbin.com/screens/fb87b68d-8192-495b-913b-e103e73aa7bb).
- **Tarjeta dentro de tarjeta** para el detalle de la misión (panel hueso dentro del bloque noche). Ref.: `img/dashboard-page.png` y `img/credit-card-app.jpg`.
- **Divisor punteado** entre la cabecera y la acción: `border-t border-dashed border-hueso-300`. Ref.: `img/invite-to-project.jpg`.

## 3. Espaciado y densidad
- Relleno de tarjeta: `p-4` / `p-3` → `p-5` (datos) o `p-6 sm:p-8` (narrativa). Entre bloques, `gap-6`; entre secciones, `space-y-16`.
- Filas de tabla: `py-2` → `py-2.5`, con `hover:bg-hueso-100`. Ref.: tabla de [Clerk](https://mobbin.com/screens/36e592d0-c695-4e66-a41b-bb7f1f5d9e20).
- Botones de 40 px (`h-10`) o 32 px (`h-8`); chips de 22 px. Nada de alturas que se definan por el texto.

## 4. Estados
- **Hover:** en tarjetas clicables, `hover:-translate-y-px hover:shadow-lamina-alta`; en botones secundarios, `hover:ring-hueso-400`.
- **Pressed:** `active:translate-y-px` en todos los botones. Es un hundimiento de 1 px, no un cambio de escala.
- **Focus:** global, `outline 2px rey-600 offset 2px`. Sobre fondo noche, la clase `sobre-noche` lo cambia al verde chispa. Quita `focus:outline-none` de las páginas.
- **Disabled:** `opacity-45` + `pointer-events-none`. Nunca gris distinto.
- **Cargando:** `<Boton cargando>Leyendo hojas…</Boton>`, en gerundio y con elipsis.
- **Edición inline antes de firmar:** el lápiz aparece al hover y las acciones son *Cancelar* / *Listo* (Esc / Ctrl+Enter): `<EdicionEnLinea>`. Ref.: `frames/tab-row-edit.jpg`.
- **Menú "⋯":** crece desde su botón (`origin-top-right animate-aparecer`), va en `z-50` con `shadow-lamina-alta` y la acción destructiva queda al final, separada. `<MenuMas>`. Ref.: `frames/more-menu.jpg`, `frames/dropdown-z-index.jpg`.

## 5. Datos y progreso
- **Delta en chip** junto al número (`↑ +1`, en lago si es bueno y en granito si no). Nunca rojo: el ámbar es solo para el rezago. Ref.: `img/dashboard-page.png`.
- **Sparkline de 72×28** con el último punto como chispa. Ref.: [Shopify · Home](https://mobbin.com/screens/f18701c2-d09a-43a9-a3ba-f060475c638e).
- **Barra con lo pendiente achurado:** `h-2 bg-slate-200` → `<Progreso>`, con lo hecho sólido y lo que falta en diagonal (`achurado`). La variante `rezago` es ámbar. Ref.: `img/credit-card-app.jpg` › Card Limits.
- **Los números no cuentan al entrar.** Lo pedía `frames/charts-kpi-animations.jpg`, pero el conteo es un tic de plantilla y la marca prohíbe animar números; se quitó. Lo que sí entra es el llenado de la barra.
- **Racha con palabras:** "2 días seguidos", sin fuego ni chispa. Día hecho lleno de lago, hoy en tinta, día fallido achurado, sin rojo ni culpa y sin palomitas en círculos: `<Racha>`. Ref.: `img/calendar-app.jpg`.

## 6. Vacíos, carga y toasts
- **Vacío = qué pasa + siguiente paso + un botón.** `"No hay datos"` → `<EstadoVacio titulo="Todavía no hay clases grabadas" accion={…}>`, con la viñeta de la cumbre y trama tenue. Ref.: [Shopify · Metaobjects](https://mobbin.com/screens/ff7792e0-ec4c-49fe-9209-23dcddc183fa).
- **Dentro de una tarjeta, versión `compacto`** y sin ilustración. Ref.: [Shopify · Analytics](https://mobbin.com/screens/fe9d86af-7e48-43a6-9849-df0a1289cee7).
- **Skeleton con la forma real** del contenido (avatar + 2 líneas, y la última más corta), envuelto en `<Cargando texto="…">`.
- **Toast:** píldora oscura abajo al centro con *Deshacer*. Ref.: [Shopify · Metric updated](https://mobbin.com/screens/cefd2d6b-6f00-4e5c-8037-b105fabd7ef2).

## 7. Controles nuevos
- **Pestañas en píldora** con indicador que se desliza: `<TabsPill>`. La variante `flotante` es la tab bar oscura para móvil. Ref.: `img/calendar-admin.jpg`, `img/credit-card-app.jpg`.
- **Botón que se vuelve campo:** `<BotonSubir>` ("Subir foto de la misión" → foto + nota + Enviar). Crece con `ease-subida`, **sin rebote**. Ref.: `frames/notify-me-bouncy.jpg`.
- **Chips sin borde, sin punto y en oración:** solo relleno (`<Insignia tono="lago">Firmado</Insignia>`). Ref.: `img/calendar-admin.jpg`.

## 8. Iconografía
- **Un solo set:** `<Icono nombre="…">` (Material Symbols Rounded, regla #2 de `AGENTS.md`). Cero emojis, también en el copy de las misiones. Los únicos SVG propios son la marca: `Sierra`, `Trama`, `Chispa`, `GlifoCuadrante` y la viñeta de la cumbre.
- Ícono solo donde explica algo (descargar, cámara, editar). No en cada botón ni dentro de un cuadrito teñido.
- **Estilo de alumno = ícono propio:** `<GlifoCuadrante cuadrante={q}>` (cumbre con chispa, mitad puntos y mitad renglones, rombo con voz y papel roto, cuadro achurado con mirilla). En chip: `<Insignia cuadrante={q}>`. En Word e impresión sigue el texto ▲ ◐ ◇ ■ (`CUADRANTES[q].glifo`).

## 9. Microcopy de coach
- Sobre el alumno, no sobre el sistema. `"Error al procesar"` → `"No pude leer esta hoja. ¿Le tomas otra foto con más luz?"`.
- En éxitos, el dato concreto y sin signos de admiración: `"¡Guardado con éxito!"` → `"Tramo registrado. Diego ya va en el 4 de 4."`.
- En ayuda, decir cuánto falta: `"Cargando…"` → `"Leyendo 5 hojas… suele tardar 20 segundos."`.
- Cuando la maestra decide: `"Tú decides; Sinapsis solo propone."`.

## 10. Trama y sierra sin saturar
- **Una trama por pantalla y siempre desvanecida** (`<Trama desvanecer="radial|esquina|abajo">`, opacidad 0.14–0.3). Nunca detrás de tablas ni números. Ref.: fondo de circuito de [Clerk](https://mobbin.com/sites/sections/f3e8e9dd-4753-4d37-b38f-d4ad653771a6), que se desvanece hacia el centro.
- **`<Sierra>` solo en tres lugares:** cierre del héroe, bloque de misión (`tono="noche" ruta progreso`) y pie. Las curvas de nivel se dibujan una vez al entrar.
- **La chispa no es un ícono de "inteligente".** Una sola por pantalla, en el momento de logro (la cumbre de la misión). Nunca junto a una etiqueta, un número o un botón.
- El grano viene apagado (`grano` es opcional): solo en el héroe.

## 11. Anti-slop: lo que delata una plantilla generada
Auditoría contra las listas públicas de "tells": [checklist unslop (20 trucos)](https://www.murphmaxxing.com/vault/20-ui-tricks-fix-ai-slop-website), [catálogo avoid-ai-design](https://github.com/funboy322/avoid-ai-design), [sameness-lint](https://dev.to/polydraft/every-vibe-coded-site-looks-the-same-i-wrote-a-linter-for-the-default-look-2g0p), [SCALR, 20 señales](https://scalr.sg/blog/20-signs-a-website-was-made-by-ai/) y la [guía de estética de Anthropic](https://platform.claude.com/cookbook/coding-prompting-for-frontend-aesthetics).

**Ya corregido en las primitivas:** conteo de números, rebote, chispa como sparkle junto a texto, palomitas en círculos teñidos, íconos dentro de cuadritos, MAYÚSCULAS espaciadas por todos lados, monoespaciada decorativa, cadenas "A · B · C", flechas pegadas a los CTA, grano encima de todo y SVG mezclados con otro set de íconos.

**Reglas para las páginas:**
- Nada de degradados (ni en fondos ni en texto), brillos de color, orbes, `backdrop-blur` ni modo oscuro que nadie pidió.
- Un botón primario por vista; el resto, secundario o fantasma. Sin "Comenzar" genérico: el verbo de la tarea ("Grabar mi clase").
- Sin cifras inventadas ni "+10,000 maestros". Cada número dice de dónde sale (`ayuda` en `<Metrica>`).
- Sin palabras de folleto: transforma, potencia, revoluciona, sin esfuerzo, de otro nivel. Una frase concreta sobre el niño.
- No todo entra con fade-up y no toda tarjeta se levanta al hover: solo la que se puede abrir.
- Secciones con ritmo distinto (`space-y-16` entre secciones, `gap-6` entre tarjetas, `gap-2` dentro).

**Riesgo consciente:** Inter y el papel beige aparecen en esas listas (Inter como "la fuente por defecto" y el "crema + acento" como el gusto genérico que llegó después del morado). Se quedan porque son la marca. Lo que nos separa de la plantilla es el grabado: tinta azul rey, puntillismo, la sierra con curvas de nivel y los glifos de Voz × Papel. Si una pantalla no tiene nada de eso, se ve genérica.
