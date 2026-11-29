# Sinapsis · Flujos y movimiento

Tokens en `motion.css`. **Duraciones:** `instant` 120, `fast` 200, `base` 320, `slow` 560, `climb` 1100, `scan` 1600, `pulse` 1400 ms.
**Easings:** `out` = `cubic-bezier(.22,1,.36,1)`, `in` = `(.55,0,1,.45)`, `in-out` = `(.65,0,.35,1)`, `spring` = `(.34,1.56,.64,1)`, `climb` = `(.45,.05,.2,1)`.
**RM (movimiento reducido):** nada se desplaza ni rebota; los loops se quedan quietos; el estado se comunica con texto, color u opacidad (fundido de 160 ms).
Cambio de pantalla: `document.startViewTransition?.(() => setStep(n))`.

---

## 1 · Panel de papás (celular)

**Referencias**
- [GoHenry · Home (flujo)](https://mobbin.com/flows/1bb6b40e-33c2-4d8f-86d6-282321351c51): feed de tarjetas por prioridad y aviso en lenguaje humano arriba.
- [GoHenry · tareas del hijo](https://mobbin.com/screens/8c96f881-62da-4f5f-842d-0325a3e06555): barra segmentada y tarea con check → "Misión en casa".
- [Kit · Earn](https://mobbin.com/screens/2a72461a-e6ec-47b4-97aa-01622355c411): sello "Done today" sobre la tarea → estado "Cumplida".
- [Wolt · nivel](https://mobbin.com/screens/08bb18ff-6ff5-47cd-8c5d-5f1e78cf1e2a): progreso de nivel y vacío amable.
- [WHOOP · resultados del plan](https://mobbin.com/screens/2f82e79e-543d-43c6-b74c-14248de208b0): copy de coach pegado al dato.

**Flujo:** Hola, Carolina → **Hoy en la escuela** → **Dónde necesita ayuda** → **Misión en casa** (CTA "Subir foto de la misión") → **La montaña de Mateo**.

| Estado | Qué se ve |
|---|---|
| Vacío | "Hoy no hubo clase grabada. Mañana le cuento." |
| Cargando | Skeleton (`.m-skeleton`) con la forma de las 4 tarjetas. |
| Éxito | Tarjetas con stagger. La misión cumplida cambia su tag a "Cumplida ✓". |
| Error | Tarjeta gris: "No pude traer lo de hoy. Jale hacia abajo para reintentar." |

**Animación**
| Qué | ms | Easing | Disparador | RM |
|---|---|---|---|---|
| Tarjetas entran (`.m-card-in`, y 12→0, opacidad 0→1, `--i`×60) | 320 | out | montaje | fundido |
| Escalador por el path SVG (`offset-distance`), rastro (`.m-trail`) y % que cuenta | 1100 | climb | regreso de "misión cumplida" | valor final |
| Tap en botón (`.m-press`, escala .96) | 120 | out | `:active` | sin escala |

**Copy:** "Cuando lo dice en voz alta, lo sabe. Al escribirlo se le cruza la tabla del 7. Es práctica, no es que no entienda."

---

## 2 · Subir evidencia → misión cumplida

**Referencias**
- [monday.com · subir foto (flujo)](https://mobbin.com/flows/fdfe42af-95ce-4d06-99f4-4f6d2aee65f8): barra de subida inline con miniatura y sin modal.
- [Airbnb · encuadre de ID](https://mobbin.com/screens/8a989178-714f-4505-a9bd-fb7da882e63b): marco y una sola instrucción en frase corta.
- [YouTube · Lens analizando](https://mobbin.com/screens/905e6a7d-c33f-436f-bfa7-5adbdbb19601): brillo sobre la foto mientras se procesa → barrido de escaneo.
- [Duolingo · completar lección (flujo)](https://mobbin.com/flows/c199f9a9-7a91-4795-8ba5-5a3c24847009): celebración escalonada (sello → recompensa → racha).
- [Duolingo · error en lección (flujo)](https://mobbin.com/flows/706ba483-579e-4628-9903-ba0809870d18): error en hoja inferior, un CTA, sin culpa.

**Flujo**
1. **Cámara:** marco con esquinas y "Que se vea toda la hoja. Sin prisa."
2. **Obturador:** flash.
3. **Vista previa:** "¿Se lee bien?" con [Enviar a la maestra] y [Tomar otra].
4. **Enviando:** barrido sobre la foto, copy rotativo y barra.
5. **Misión cumplida** o **Error**.
6. "Ver la montaña": vuelve al panel, hace scroll a la montaña y el escalador sube.

| Estado | Qué se ve |
|---|---|
| Vacío | Sin permiso de cámara: "Necesito la cámara para ver la hoja. [Dar permiso] o [Elegir de galería]". |
| Cargando | Barrido y frases: "Subiendo la hoja… / Contando los goles de Mateo… / Avisándole a la maestra…" (700 ms c/u). |
| Éxito | Celebración (abajo). |
| Error | Foto atenuada; la tarjeta se sacude: "Tranqui, la foto sigue aquí. Dale otra vez y listo." [Reintentar] |

**Animación**
| Qué | ms | Easing | Disparador | RM |
|---|---|---|---|---|
| Esquinas que "atrapan" la hoja (`.m-corners.is-locking`) | 320 | spring | abrir cámara | estáticas |
| Flash blanco | 280 | out | obturador | sin flash; corte directo |
| Pantalla → pantalla (View Transition, x ±24; la foto viaja como `mision-foto`) | 200 / 320 | in / out | cada paso | corte |
| Barrido (`.m-scan`, banda de 28% de arriba a abajo, loop) | 1600 | in-out | enviando | tinte fijo sobre la foto |
| Frase de carga entra (y 8→0) | 200 | out | cada 700 ms | fundido |
| **Celebración:** dos brazos se acercan (x ±46→±14) | 420 | out | éxito | ya en posición |
| Insignia hace pop (0.4→1.12→1), delay 380 | 520 | spring | éxito | fundido |
| 10 chispas salen en radial (`--a`), delay 400 | 640 | out | éxito | ocultas |
| Check se dibuja (`.m-check`), delay 700 | 360 | out | éxito | dibujado |
| Título, texto y CTA entran (delay 700→940) | 320 | out | éxito | fundido |
| Error: sacudida x ±6 | 360 | in-out | fallo | sin sacudida |

La chispa entre dos brazos es el guiño a *La creación de Adán*.

**Copy de éxito:** "¡Misión cumplida! Mateo hizo los 6 penales y sumó 42 sin equivocarse. Eso es practicar la tabla del 7 sin darse cuenta."

---

## 3 · Rutina universitaria (vista de visión)

**Referencias**
- [Hevy · registro de series](https://mobbin.com/screens/fa1b4fe1-5d63-4e97-ac9a-ccdf41b86d7c): fila por serie con check → series de problemas.
- [Hevy · calculadora de discos](https://mobbin.com/screens/e2755e30-4cac-4ec1-b931-ce8f73ed4376): discos visibles en la barra → "peso" que se pierde con cada pista.
- [Ladder · protector de racha](https://mobbin.com/screens/b7167e07-c883-4e49-8648-9717878c1a22): racha con progreso al siguiente hito.
- [Headway · racha semanal](https://mobbin.com/screens/11c1d1b2-5997-4946-a1ee-d3f0fcaef959): semana con días marcados y regla explícita.
- [stoic · racha de 1 día](https://mobbin.com/screens/f91b2b37-2d67-4e22-bb93-00e775cb5cdb): copy que celebra sin exagerar.

**Flujo:** encabezado con racha → 3 series (hecha, activa, bloqueada) → problema activo con peso (20 kg = 4 discos) → [Pista · −5 kg] o [Lo resolví] → fuerza por tema.

**Regla de la SI:** cada pista es una **pregunta guía** y nunca da la respuesta. Hay un máximo de 3 pistas y cada una quita un disco.

| Estado | Qué se ve |
|---|---|
| Vacío | "Hoy es día de descanso. El músculo también crece así." |
| Cargando | Skeleton de las series. |
| Éxito | Serie completa: la racha rueda y el ícono late. |
| Error | "No guardé tu serie. Tu avance sigue aquí; reintento solo." |

**Animación**
| Qué | ms | Easing | Disparador | RM |
|---|---|---|---|---|
| Punto de serie se llena (escala 1.15) | 200 | spring | Lo resolví | color sin escala |
| Disco sale volando (y −18, rotación −25°) | 380 | in | Pista | desaparece |
| Pista entra (`.m-card-in`) | 320 | out | Pista | fundido |
| Barra de fuerza crece (`.m-fill`, scaleX) | 560 | out | montaje y al resolver | valor final |
| Racha rueda 11→12 (`.m-counter`) e ícono late (`.m-bump`) | 480 | spring | última serie | número final |

**Copy:** "+20 kg levantados. Sin pistas. Bestia." · "Pregunta guía 1. ¿Qué función está adentro de cuál? Nómbralas antes de derivar." · "Racha de 12 días. Nadie te la regaló."

---

## 4 · Panel de la maestra

**Referencias**
- [5 Minute Journal · grabando](https://mobbin.com/screens/8e6b4db2-01af-4cff-8b41-779db7096c50): onda, timer y stop grande en un solo bloque.
- [stoic · grabación](https://mobbin.com/screens/60923051-3d0d-40a6-b64d-2123526c3840): onda enorme; "en vivo" imposible de ignorar.
- [IKEA Kreativ · procesando](https://mobbin.com/screens/d90e1d51-b03d-48cc-8105-5a258c0a3c22): checklist de pasos con tiempo estimado → "revisando hojas".
- [Canva · reporte de curso](https://mobbin.com/screens/d56d6989-f0da-417c-8b70-9969fb6d1252): resumen en tarjetas con número grande → cuadrantes.
- [Google Classroom · inicio](https://mobbin.com/screens/aa370228-dde6-4234-9c50-257d4ef13888): estado vacío ilustrado y calmado.

**Flujo:** [micrófono] **Escuchando la clase** → [stop] **Cruzando voz con hojas** → **Revisando hojas** (barrido por hoja y contador "Hoja 7 de 24") → **Voz × Papel** en 4 cuadrantes → [Descargar reporte (.docx)].

**Cuadrantes**
- Lo dice y lo escribe: van sobrados.
- Calladitos, pero lo saben.
- Lo dice, no lo escribe.
- **Necesitan apoyo ya.** Es el único con acento de color.

| Estado | Qué se ve |
|---|---|
| Vacío | "Cuando termine de grabar, aquí cruzo lo que dijeron con lo que escribieron." (borde punteado) |
| Cargando | Skeleton en cuadrantes; botón Word: "Armando el documento…" con barra interna. |
| Éxito | Cuadrantes con stagger; botón → "Descargado" ✓ y "Ya está en Descargas: 3B_28nov.docx". |
| Error | Micrófono sin permiso: "Necesito el micrófono para escuchar la clase." Hoja ilegible: chip "Hoja 12: tómela otra vez". |

**Animación**
| Qué | ms | Easing | Disparador | RM |
|---|---|---|---|---|
| 2 anillos salen del micrófono (escala 1→2.1, opacidad .35→0, desfase ½) | 1400 loop | out | grabando | halo fijo |
| Barras de onda (scaleY .15→`--h`, desfase −137 ms) | 900 loop | in-out | grabando | barras quietas |
| Barrido por hoja; entra chip de resultado | 1600 loop / 320 | in-out / out | cada hoja | tinte fijo |
| Cuadrantes entran (stagger 60) | 320 | out | fin del proceso | fundido |
| Botón Word se llena (scaleX) y check se dibuja | 1500 + 360 | in-out / out | clic | solo texto |

**Copy:** "Escuchando la clase. Usted enseñe, yo tomo nota." · "Listo, maestra. Cruzando voz con hojas…" · "Clase guardada. 24 niños, 24 hojas."
