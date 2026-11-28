# Pendientes de back para Walter

Cola de trabajo de `lib/**` y `app/api/**`. La mantiene Jorge. Arriba va lo que hace falta para el demo de hoy (cierre a las 19:00). Haz `git pull` y toma el primer punto que no esté marcado. Cuando termines uno, márcalo con ✅ y el hash del commit.

Regla del equipo: el menor código posible y reutilizar lo que ya existe. Las revisiones se hacen al final.

## Para el demo de hoy

1. ✅ `1947d46` **Prompt de misiones** (`app/api/analisis/route.ts`):
   - La evidencia va **en papel** (dibujo, tabla, receta), **nunca en foto del niño**. Hoy pide "que se pueda comprobar con una foto" (línea 16).
   - Duración de unos 15 minutos. Materiales que hay en cualquier casa y nada que cueste dinero.
   - No le da la respuesta al alumno.
   - Cierra con una pregunta de metacognición: "¿cómo lo resolviste?".
   - Cuando encaje, conecta con un oficio de Chihuahua. Las 5 líneas propuestas están en `investigacion/11` §5.
   - Quita la línea 19, que escribe las siglas prohibidas para prohibirlas. Basta con "di SI".
   - Mientras tanto, el front cambia "foto" por "dibuja o escribe en el recuadro" en pantalla, pero el Word sale tal cual.
2. ✅ `4ec72d6` (ya estaba en main) **`max_tokens: 16000`** en `lib/claude.ts`: con 30 o 40 alumnos el análisis llega a 12,500–15,500 tokens y se puede cortar (`investigacion/10` §4). Súbelo.
3. ✅ (28-nov, 17:10: llaves cargadas en `.env.local` y en Vercel) **Llave de Gemini**: sin `GEMINI_API_KEY`, `/api/clase` falla con "Could not load the default credentials". El front ya muestra un mensaje claro y tiene la "clase de ejemplo" como plan B. Para grabar en vivo hace falta la llave en `.env.local`.

3b. ✅ (las 4 rutas de API responden 200 en producción; `GEMINI_MODEL=gemini-3.6-flash` porque `gemini-3.8-flash` daba 503 por alta demanda) **Llaves en Vercel (URL de demo: https://sinapsis-green.vercel.app, proyecto `sinapsis` en la cuenta de Jorge)**: hoy no tiene `ANTHROPIC_API_KEY` ni `GEMINI_API_KEY`. Las pantallas y el Word funcionan con los datos demo, pero `/api/revision`, `/api/clase` y `/api/analisis` fallan. Pásale las llaves a Jorge para que las cargue (`vercel env add … production`) y se redespliega.
3c. ✅ `31ad101` **`grupoId` en las rutas**: el cliente de universidad (`app/universidad/**`, `GRUPO_UNI` en `lib/grupo.ts`) solo corre con datos demo. Para capturar en vivo, `/api/clase`, `/api/revision` y `/api/analisis` tienen que recibir `grupoId` y armar el prompt con ese grupo, en lugar de los `ALUMNOS`, `TEMA_ACTUAL` y `GRUPO` fijos de primaria.

## Si da tiempo

4. ✅ `56d4e59` **Vocabulario de la NEM**: cambiar `aprendizajeEsperado` por `contenido` + `pda` en `lib/tipos.ts` (archivo compartido: avisa antes). Toca también `app/api/papeleo/route.ts:26` y `app/page.tsx`, donde el panel muestra la planeación. Los PDA reales están en `datos/curriculo_sep_estructura.json`.
5. ✅ `85eec0a` **`calcularMetricas`** (`lib/almacen.ts`):
   - El front ya pasa solo los últimos 7 días con `recientes()` en `app/page.tsx`. Si lo mueves al back, el front lo quita.
   - Un alumno sin hojas cae en "rezago oculto". El front ya lo muestra aparte.
   - `calidadOral` se calcula pero no se usa.
6. ✅ `4a95946` **Datos en vivo contra los de demo**: `agregarSesion` y `agregarRevisiones` suman sobre el demo (`investigacion/04` §2.5).
6b. ✅ `7ecf53a` **Líneas del profesor**: los turnos "Profesor:" o "Profesora:" ya no cuentan como "sin identificar" (`app/_lib/progreso.ts`) y el prompt de `/api/clase` pide la etiqueta "Maestro:" o "Maestra:".

## Piloto (no es para hoy)

7. Campos opcionales para metacognición: `causaAlumno` ("no sé" vale), `confianzaAntes` y `serie` por alumno (`investigacion/07` tabla D).
8. Métricas de progreso M1 "mi marca", M2 "errores que se van" y M3 "voz con calidad" (`investigacion/14` §10.2). Por ahora viven en el front (`app/_lib/progreso.ts`).
9. Nivel de pago de Gemini y consentimiento de tutores antes de usar datos reales (`investigacion/03`).
