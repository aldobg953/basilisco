# Diseño de Sinapsis — guía para orientarse

**Concepto:** un grabado renacentista en tinta azul rey sobre papel hueso. La chispa entre dos manos es el momento en que un niño aprende, y cada misión es un tramo hacia la cumbre de la Sierra Tarahumara.

![Dirección final](marca/captura-preview.jpg)

## Lo esencial en 30 segundos

| | |
|---|---|
| Tinta (primary) | Azul rey `#2340c8` · clases `rey-*`, `bg-primary` |
| Papel (fondo) | Hueso `#f4ecdc` · tarjetas `#fbf8f1` · `bg-fondo`, `bg-superficie` |
| Texto | Tinta `#0e1740` (`text-texto`) · granito `#4d586b` (`text-texto-2`) |
| Chispa | Verde lago `#25bda2`, **solo como relleno**. Verde para texto: `#0b6b5c` (`lago-700`) |
| Alerta | Ámbar, **solo** para "Rezago oculto" |
| Tipografía | **Inter** (Google Fonts, vía `next/font` en `app/layout.tsx`). Titulares en peso 300 con tracking negativo; logo con **SI** en 800 y *napsis* en 300 |
| Motivos | Puntillismo / trama, *La creación de Adán* en duotono azul, Sierra Tarahumara con curvas de nivel |
| Voz | Coach: directo, cálido, mexicano. Sin rankings ni regaños. **Nunca la palabra prohibida: siempre "SI".** |

Los tokens ya están aplicados en `app/globals.css`. Las clases `slate-*`, `violet-*`, `emerald-*` y `sky-*` de Tailwind apuntan a la paleta de marca, así que el código viejo ya hereda la marca. Para código nuevo, usen los nombres de marca.

## Cuadrantes Voz × Papel (nunca solo color)

| Cuadrante | Glifo | Tratamiento |
|---|---|---|
| Participa y domina | ▲ | Relleno sólido azul rey, texto hueso |
| Callado pero bien en papel | ◐ | Tinte verde lago |
| Habla pero falla en papel | ◇ | Borde punteado sobre papel |
| Rezago oculto | ■ | Ámbar achurado, borde grueso, etiqueta **EMPEZAR AQUÍ** |

## Archivos

**`marca/`**, la dirección visual final:
- `preview.html`: ábranlo en el navegador; está animado.
- `propuesta.md`: reglas de uso, escalas y copy de ejemplo.
- `tokens.css`: el bloque `@theme` de Tailwind v4, ya copiado a `app/globals.css`.
- `contraste.mjs` y `contraste-resultado.txt`: contraste WCAG calculado. Todo el texto normal cumple AA.
- `referencias.md`: referencias de Rebrand y licencias de las imágenes (dominio público, Wikimedia Commons).
- `img/`: *La creación de Adán* y las Barrancas del Cobre.

**`movimiento/`**, flujos y animaciones investigados en Mobbin:
- `flujos.md`: las 4 superficies (papás, misión cumplida, Rutina y maestra), con estados, tiempos, easings y copy.
- `motion.css`: keyframes y clases `.m-*` reutilizables.
- `demo.html`: demo clickeable de todos los estados. Con `?s=success|camera|preview|error|quads|climb&end=1` salta a un estado concreto.

![Demo de movimiento](movimiento/captura-demo.jpg)

## Momentos que deben lucir en el demo en vivo
1. **Misión cumplida:** dos manos, la chispa, el check que se dibuja y el escalador que sube la montaña.
2. **Escuchando la clase:** anillos del micrófono y la onda en vivo; al parar, entran los 4 cuadrantes.
3. **Rutina:** cada pista "quita un disco" de la barra, y al terminar la serie la racha sube con un rebote.

## En camino
- `components/ui/` y la página `/estilo`: primitivas pulidas (KPI, chips, barra achurada, botón que se transforma, edición inline, Trama y Sierra) basadas en Clerk, Shopify y la carpeta de inspiración del equipo.
- `/papas/[alumno]` y `/rutina`: el lado del alumno, portado de `movimiento/demo.html` con la marca final.
