# SInapsis · La chispa en la cumbre

**Concepto:** un grabado renacentista en tinta azul rey sobre papel hueso: la chispa entre dos manos es el momento en que un niño aprende, y cada misión es un tramo hacia la cumbre.

## Por qué esta combinación
- **De A (Renacimiento grabado):** el hero. Las manos de Miguel Ángel en duotono con trama, el remolino puntillista, Inter 300 y la banda azul curva de Lonser.
- **De B (Montaña monumental):** el producto. La matriz Voz × Papel con ejes, los glifos, la misión como ruta de subida y el pie con las Barrancas del Cobre.
- **Descarté** de A el pie con un segundo recorte del fresco, que repetía la imagen, y de B la sierra en el hero, que tapaba el gesto de las manos.
- **Agregué** el ámbar, solo para "Rezago oculto", para que la alerta no dependa del eje rojo-verde.

## Paleta (escala 50 → 950)
- **Azul rey:** #eef1fd #dde3fb #bcc7f5 #8e9fec #5f76e0 #3a55d4 **#2340c8** #1c33a3 #192c80 #172661 **#0e1740**
- **Gris frío:** #f3f5f8 #e6e9ef #cfd5df #aeb7c5 #8792a4 #667186 **#4d586b** #3c4555 #2a313d #1b2029
- **Verde lago:** #e6f8f4 #c6efe6 #92e0cf #5bcdb6 **#25bda2** #189c86 #0f7f6d **#0b6b5c** #0a5449 #08443c
- **Hueso:** #fbf8f1 **#f4ecdc** #ebdfc6 #dccca9 #c6b189
- **Ámbar (solo rezago):** #fdf0dc #f8dcb0 #e0952b #8a4706 #6e3905

## Tokens semánticos
primary #2340c8 · primary-hover #1c33a3 · on-primary #fbf8f1 · accent #25bda2 (solo relleno) · accent-texto #0b6b5c · progreso #0f7f6d · fondo #f4ecdc · superficie #fbf8f1 · borde #dccca9 · texto #0e1740 · texto-2 #4d586b · noche #172661 · alerta #8a4706

## Cuadrantes Voz × Papel (color + glifo + relleno + etiqueta)
- ▲ **Participa y domina**: relleno sólido azul #2340c8, texto hueso (7.50:1).
- ◐ **Callado pero bien en papel**: tinte lago #c6efe6, texto #0b6b5c (5.16:1).
- ◇ **Habla pero falla en papel**: papel con borde punteado, texto #3c4555 (9.10:1).
- ■ **Rezago oculto**: ámbar #f8dcb0 achurado, borde de 2.5 px y "EMPEZAR AQUÍ", texto #8a4706 (5.31:1).

Daltonismo simulado en `contraste.mjs` (Machado 2009): los acentos se separan (ΔE OKLab ≥ 0.09 en protanopia y deuteranopia); los fondos claros quedan cerca (ΔE ≥ 0.04), así que el relleno y el glifo hacen el trabajo.

## Inter
Display 300 · 96–108 px · −0.055em · 0.95. Sección 300 · 64 px · −0.045em. Tarjeta 600–700 · 15–24 px · −0.015em. Cuerpo 400 · 17 px · −0.01em · 1.55. Etiqueta 600 · 12 px · +0.14em · MAYÚSCULAS. Logo: **SI** en 800 y napsis en 300.

## Tratamiento de imagen
Solo imágenes de dominio público, nunca a color. Grabado azul con filtro SVG (gris y luego tabla de 6 pasos de #172661 a #fbf8f1), trama halftone de 4 px y grano `feTurbulence`. Encima, SVG propio: remolino puntillista, curvas de nivel y la chispa ✦.

## Movimiento
- Easing: `subida` (.2,.7,.2,1) en entradas; `tinta` (.65,0,.35,1) en trazos.
- 160 ms hover · 320 ms UI · 800 ms entradas (escalón 90 ms) · 2.4–3.4 s trazos · chispa 2.4 s · remolino 120 s · niebla 60 s.
- **Se anima:** la chispa, el remolino, la ruta de la misión, las curvas de nivel y las barras de progreso.
- **No se anima:** datos de alumnos, números, cambios de cuadrante, texto de lectura ni el botón de Word.
- `prefers-reduced-motion` deja todo en su estado final.

## 5 reglas de uso
1. El verde lago #25bda2 nunca es texto ni va solo sobre hueso (2.0:1). Va sobre azul o con tinta #0e1740 encima.
2. Una sola chispa animada por pantalla, sobre el momento importante.
3. Ámbar solo para "Rezago oculto". Nunca para errores del sistema ni para decorar.
4. Los titulares van en 300. El peso fuerte se reserva para **SI**, el grupo y una palabra clave.
5. Cada cuadrante lleva siempre glifo y etiqueta, también en móvil, en Word y en impresión.

## Copy de coach
- "Prende la chispa en cada alumno."
- "Tu grupo ya va subiendo. Hoy toca reforzar fracciones con Diego."
- "Callado y con la hoja a medias. Nadie lo notaba; hoy sí."
- "Ya casi, Diego. Un tramo más y llegas a la cumbre."
- "Cada misión, un tramo. Cada tramo, una chispa."
