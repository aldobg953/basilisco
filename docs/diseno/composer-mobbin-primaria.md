# Composer de primaria: referencias de Mobbin

El composer de primaria es el espacio del alumno de 3° en el celular de su familia: unos minutos de práctica que lo regresan al papel. No hay chat con el modelo, y el niño no "vive" en la app. Rutas: `/composer/primaria` (la familia elige al niño) → `/composer/primaria/[alumnoId]` (rutina, misión y marca) → `/composer/primaria/[alumnoId]/rutina` (la serie de ejercicios).

Este documento parte de lo que Aldo ya juntó y no lo repite: los flujos de lección de Duolingo, la calculadora de discos de Hevy, las rachas de Headway, Ladder y stoic, las tareas de GoHenry, el sello de Kit y el nivel de Wolt (`movimiento/flujos.md` y `../refinamiento.md`). Aquí van los patrones nuevos que necesita un niño de 8 años con un adulto al lado: elegir perfil, una pregunta por pantalla, un error sin castigo, un cierre de sesión, una racha que no culpa, una marca contra sí mismo y una tarea de la semana.

Cada referencia dice qué patrón tomamos y cómo se adapta a la marca (tinta azul rey sobre hueso, sin rojo, sin emojis, sin rebotes, sin números que cuentan), o qué rechazamos y por qué.

## Entrada: la familia abre el espacio del niño

1. **[Duolingo ABC · ¿Quién aprende?](https://mobbin.com/screens/9d952a8b-7e1e-43a5-b034-041e84f78c49)**
   *Tomamos:* un perfil por niño como círculo grande con el nombre abajo, y un solo toque para entrar.
   *Adaptación:* en `/composer/primaria`, la inicial en un círculo de tinta (el mismo tratamiento que `/papas`) en lugar de una mascota. Quitamos "Agregar niño" porque el enlace lo manda la maestra, no la familia.

2. **[Spotify Kids · ¿Quién escucha?](https://mobbin.com/screens/cb418d1c-f0d3-47d3-909e-983b89c22029)**
   *Tomamos:* lo de los adultos ("Grown-ups") va aparte y en voz baja, lejos de los botones del niño.
   *Adaptación:* una sola línea para la persona adulta arriba del selector ("En la vida real, la maestra le manda a cada familia su propio enlace") y, ya dentro, un bloque plegable "Para la persona adulta" en la misión.

3. **[Duolingo ABC · Hola, adultos (candado de números)](https://mobbin.com/screens/e6128e52-cdb4-42ed-9f4a-b489881650c2)**, *rechazado.*
   Un candado con PIN o dictado de números protege compras y ajustes. Aquí no hay ni una cosa ni otra: el enlace de la maestra ya es la llave, y cada paso extra le cuesta a una familia con poca práctica digital. No hay candado.

## Rutina: una pregunta por pantalla, con pistas y sin castigo

4. **[Duolingo ABC · Completar una lección del abecedario (flujo)](https://mobbin.com/flows/f7cb5d59-e2de-4d7d-b4b4-d512c8d327dd)**
   *Tomamos:* un ejercicio por pantalla, una barra de avance arriba, una X para salir y opciones como botones enormes.
   *Adaptación:* la barra se parte en segmentos, uno por ejercicio (son de 3 a 5, no un porcentaje abstracto). Las opciones son píldoras de 56 px de alto, con números tabulares. La X regresa al inicio sin preguntar "¿seguro?".

5. **[Duolingo ABC · Antes de empezar: "deletrea 5 palabras para ganar una estrella"](https://mobbin.com/screens/b09a8657-046e-4b1a-a85f-fb7262d1b6a1)**
   *Tomamos:* una pantalla previa que dice cuánto dura y qué se gana.
   *Adaptación:* "Rutina de hoy: 5 ejercicios. Ten a la mano tu hoja y un lápiz." Lo que se gana no es una estrella: es la barra cargada. Explicamos la regla de los discos una sola vez.

6. **[Mimo · "Almost there!" con ayuda y reintento](https://mobbin.com/screens/2d8d62b7-fabc-4909-96f9-7b09efa22106)**
   *Tomamos:* el error abre una hoja abajo con dos salidas: pedir ayuda o intentar otra vez. Nunca muestra la respuesta.
   *Adaptación:* la hoja es papel hueso con el texto "Casi. Mira tu dibujo otra vez." y dos botones: "Ver una pista" (se quita un disco de la barra) e "Intentar otra vez". Rechazamos el rojo del titular de Mimo: aquí el error no tiene color.

7. **[Coinbase · "Incorrect. Let's try again"](https://mobbin.com/screens/90d03299-7194-44df-bba1-cb1430f7a192)**, *rechazado.*
   El triángulo de advertencia y la palabra "Incorrecto" son un veredicto. Un niño de 8 años lo lee como "me equivoqué yo", no como "esto todavía no sale". Usamos voz de coach y hablamos de la hoja, no del niño.

8. **[CapWords · "Le estás echando ganas, intenta otra vez"](https://mobbin.com/screens/f42babbc-d249-4893-89c8-6b569abff84f)**
   *Tomamos:* elogiar el esfuerzo justo en el momento del reintento.
   *Adaptación:* cuando un ejercicio se queda sin resolver, no se marca como malo: "Este lo platicas en clase con tu maestra. El intento cuenta." Queda guardado como "para clase", que también le sirve a la maestra.

9. **[Duolingo ABC · Ganaste una estrella](https://mobbin.com/screens/d8be5cf1-d19b-4593-b9f2-6b7dcf8e4482)**
   *Tomamos:* el cierre de sesión con un solo símbolo, la barra completa y un solo botón.
   *Adaptación:* una chispa animada (la única de la pantalla), la tira de la racha con el día de hoy lleno y el resumen en palabras ("4 sin pistas, 1 con pista"). Rechazamos el "¡INCREÍBLE!" en mayúsculas, la mascota y los números que cuentan. El botón no dice "continuar": regresa al papel ("Ir a mi misión").

## Racha y marca: solo contra sí mismo

10. **[Numo · Racha de 4 días con "pausa sin perder la racha"](https://mobbin.com/screens/cae1eb96-5ca5-4496-9dc4-9aa305c289ef)**
    *Tomamos:* la tira de la semana debajo del número y la regla dicha en una frase.
    *Adaptación:* usamos `<Racha>` de `components/ui`, que dice la racha con palabras ("3 días seguidos"). Un día sin rutina se achura, sin rojo. Los días anteriores a la primera rutina del niño no cuentan como fallos: quedan en papel, neutros. Rechazamos la flama y el botón de compartir.

11. **[Alma · Modo vacaciones: la racha se pausa y no se reinicia](https://mobbin.com/screens/2896a542-97ea-43e8-a264-79ecb4ac0615)**
    *Tomamos:* la idea de que descansar no borra lo que ya hiciste.
    *Adaptación:* además de la racha actual mostramos "tu mejor racha", que nunca baja, y el copy de un día sin rutina dice "Un día sin rutina no borra lo que ya entrenaste". No construimos el modo vacaciones: para 3 a 5 ejercicios al día sería sobreingeniería.

12. **[Strava · Mejores esfuerzos](https://mobbin.com/screens/6a3e641c-be4f-4ae4-b394-87ed736b0330)**
    *Tomamos:* el récord personal es una lista tuya, sin tabla de posiciones.
    *Adaptación:* "Mi marca" compara la hoja más reciente con su mejor marca anterior (`miMarca` de `app/_lib/progreso.ts`) en dos barras, "Tu mejor marca anterior" y "Tu hoja más reciente". Debajo van los tipos de error en palabras de niño: "ya lo dejaste atrás", "sigues entrenando" o "reto nuevo". Las barras se llenan una vez y los números no cuentan.

13. **[Hevy · Comparación contra otro usuario ("STRONGER")](https://mobbin.com/screens/0f91d578-7a46-466f-897c-08a505b17507)** y **[Tonal · Benchmark contra el 70% de los miembros](https://mobbin.com/screens/49ae5a2d-ee5d-47e2-85be-6b72bba9db43)**, *rechazados.*
    Son exactamente lo que el producto prohíbe: ponerte contra otra persona, con flechas rojas o percentiles. En el composer no aparece el nombre de ningún otro niño ni el promedio del grupo.

## Mi misión: la tarea de la semana

14. **[GoHenry · Tareas del hijo con fecha de pago](https://mobbin.com/screens/8c96f881-62da-4f5f-842d-0325a3e06555)**, sobre la referencia que Aldo ya tenía.
    *Tomamos esta vez:* la tarea es una tarjeta con título, cuánto tiempo lleva y un solo estado (pendiente o entregada). No es una lista de pasos interminable.
    *Adaptación:* la tarjeta noche de la misión (la misma de `/papas`) lleva el título, "unos 15 minutos" y los pasos partidos en frases cortas. La pista va escondida detrás de "¿Te atoraste?" para que primero lo intente. Si no se puede hacer, hay un plan B. Y siempre dice "En tu hoja:" con la evidencia. No hay dinero ni recompensa.

15. **[Jomo · "Sube una foto como prueba, revisada por el modelo"](https://mobbin.com/screens/83a6a17a-8e25-4d0c-a597-b20b1711257c)** y **[Duolingo · Puntos de misión con cofres](https://mobbin.com/screens/60b2c7e0-b3c5-4ebe-ae99-976f7cb8ece6)**, *rechazados.*
    La foto como prueba de la actividad del niño, verificada por un modelo, choca con la privacidad del pitch: la evidencia es la hoja, la revisa la maestra y nunca hay foto del niño. Los cofres y las monedas convierten la práctica en una economía, cuando lo que queremos es que el niño regrese al papel.

## Lo que esto decide en el código

| Decisión | Referencias | Dónde |
|---|---|---|
| Selector de niño con inicial en círculo y una línea para el adulto; sin candado | 1, 2, 3 | `app/composer/primaria/page.tsx` |
| Un ejercicio por pantalla, barra segmentada y X sin confirmación | 4, 5 | `_componentes/RutinaFlujo.tsx` |
| Error en hoja de papel: "Casi", pista que quita un disco, reintento; nunca la respuesta y nunca rojo | 6, 7, 8 | `_componentes/RutinaFlujo.tsx` |
| Cierre: una chispa, la racha con palabras y un botón que regresa al papel | 9, 10 | `_componentes/RutinaFlujo.tsx` |
| Mejor racha que nunca baja; los días antes de empezar no son fallos | 10, 11 | `_lib/rutina.ts` |
| Marca contra sí mismo, sin otros nombres ni promedios | 12, 13 | `_componentes/MiMarca.tsx` |
| Misión como tarjeta de tarea, con la pista escondida y la evidencia en papel | 14, 15 | `_componentes/TarjetaMision.tsx` |
