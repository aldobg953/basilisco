// Datos de arranque para que el panel nunca se vea vacío en el demo.
// Están diseñados para que cada alumno caiga en un cuadrante distinto.
import type { Analisis, RevisionPapel, SesionClase } from "./tipos";

// Dos semanas de datos para que se vea el progreso de cada alumno contra su propio punto de partida.
export const SESIONES_DEMO: SesionClase[] = [
  {
    id: "demo-sesion-0",
    fecha: "2026-11-20T09:00:00.000Z",
    temas: ["Fracciones: qué es un medio", "Doblar hojas en partes iguales"],
    dudasGrupo: [{ tema: "Fracciones", texto: "¿Si doblo la hoja chueco también es un medio?" }],
    participaciones: [
      { alumnoId: "sofia", intervenciones: 2, calidad: "parcial", evidencia: "Medio es cuando la parto en dos." },
      { alumnoId: "mateo", intervenciones: 3, calidad: "parcial", evidencia: "Este pedazo es más grande, entonces es el medio." },
    ],
    resumen: "Primera clase de fracciones: doblar hojas en medios. Varios alumnos aún no ven que las partes deben ser iguales.",
    transcripcion:
      "Maestra: Sofía, ¿qué es un medio?\nSofía: Medio es cuando la parto en dos.\nMaestra: Mateo, ¿cuál es el medio?\nMateo: Este pedazo es más grande, entonces es el medio.\nAlumno sin identificar: Son dos pedazos.",
  },
  {
    id: "demo-sesion-1",
    fecha: "2026-11-27T09:00:00.000Z",
    temas: ["Fracciones: medios y cuartos", "Repartir una pizza en partes iguales"],
    dudasGrupo: [
      { tema: "Fracciones", texto: "¿Por qué 1/4 es más chico que 1/2 si el 4 es más grande?" },
    ],
    participaciones: [
      { alumnoId: "sofia", intervenciones: 3, calidad: "correcta", evidencia: "Si la parto en cuatro, cada pedazo es un cuarto." },
      { alumnoId: "mateo", intervenciones: 4, calidad: "parcial", evidencia: "Un cuarto es más grande porque cuatro es más que dos." },
      { alumnoId: "diego", intervenciones: 1, calidad: "correcta", evidencia: "Medio es la mitad." },
    ],
    resumen:
      "Se introdujeron medios y cuartos con el ejemplo de la pizza. La confusión principal del grupo: creer que un denominador más grande es una fracción más grande.",
    transcripcion:
      "Maestra: Sofía, si parto la pizza en cuatro, ¿cuánto es cada pedazo?\nSofía: Si la parto en cuatro, cada pedazo es un cuarto.\nMaestra: Mateo, ¿qué es más grande, un medio o un cuarto?\nMateo: Un cuarto es más grande porque cuatro es más que dos.\nMaestra: Diego, ¿qué es un medio?\nDiego: Medio es la mitad.",
  },
];

export const REVISIONES_DEMO: RevisionPapel[] = [
  { id: "demo-r0-1", fecha: "2026-11-20T12:00:00.000Z", alumnoId: "sofia", tema: "Fracciones", aciertos: 7, total: 10, errores: [{ tipo: "Representación", descripcion: "Sombrea partes desiguales en dos ejercicios" }] },
  { id: "demo-r0-2", fecha: "2026-11-20T12:00:00.000Z", alumnoId: "mateo", tema: "Fracciones", aciertos: 3, total: 10, errores: [{ tipo: "Representación", descripcion: "Sombrea partes desiguales" }, { tipo: "Comparación", descripcion: "Elige el pedazo más grande como \"el medio\"" }] },
  { id: "demo-r0-3", fecha: "2026-11-20T12:00:00.000Z", alumnoId: "valentina", tema: "Fracciones", aciertos: 8, total: 10, errores: [{ tipo: "Lectura", descripcion: "Leyó mal una instrucción" }] },
  { id: "demo-r0-4", fecha: "2026-11-20T12:00:00.000Z", alumnoId: "diego", tema: "Fracciones", aciertos: 3, total: 10, errores: [{ tipo: "Representación", descripcion: "No divide la figura en partes iguales" }] },
  { id: "demo-r0-5", fecha: "2026-11-20T12:00:00.000Z", alumnoId: "camila", tema: "Fracciones", aciertos: 2, total: 10, errores: [{ tipo: "Lectura", descripcion: "Invierte numerador y denominador" }] },
  { id: "demo-r1", fecha: "2026-11-27T12:00:00.000Z", alumnoId: "sofia", tema: "Fracciones", aciertos: 9, total: 10, errores: [{ tipo: "Comparación", descripcion: "Confundió 3/8 con 3/4 en un ejercicio" }] },
  { id: "demo-r2", fecha: "2026-11-27T12:00:00.000Z", alumnoId: "mateo", tema: "Fracciones", aciertos: 4, total: 10, errores: [{ tipo: "Comparación", descripcion: "Considera que denominador mayor = fracción mayor" }, { tipo: "Representación", descripcion: "Sombrea partes desiguales" }] },
  { id: "demo-r3", fecha: "2026-11-27T12:00:00.000Z", alumnoId: "valentina", tema: "Fracciones", aciertos: 9, total: 10, errores: [] },
  { id: "demo-r4", fecha: "2026-11-27T12:00:00.000Z", alumnoId: "diego", tema: "Fracciones", aciertos: 5, total: 10, errores: [{ tipo: "Representación", descripcion: "No divide la figura en partes iguales" }] },
  { id: "demo-r5", fecha: "2026-11-27T12:00:00.000Z", alumnoId: "camila", tema: "Fracciones", aciertos: 3, total: 10, errores: [{ tipo: "Lectura", descripcion: "Invierte numerador y denominador" }, { tipo: "Comparación", descripcion: "No identifica la fracción mayor" }] },
];

// Diagnóstico y misiones de arranque: el panel, la ficha del alumno y las hojas imprimibles
// funcionan sin llaves de API. Al generar uno nuevo en el panel, este se reemplaza.
// Misiones de oficios de Chihuahua (docs/investigacion/11 §2–§4): 15 min, fuera de la pantalla, materiales de casa,
// evidencia en papel, el niño solo observa y pregunta (no trabaja ni toca herramientas), sin precios ni sueldos,
// pregunta de metacognición, una pista y nunca la respuesta, misión alternativa, y el adulto no califica.
export const ANALISIS_DEMO: Analisis = {
  reportes: [
    {
      alumnoId: "sofia",
      diagnostico:
        "En voz pasó de una respuesta parcial (20 nov: \"medio es cuando la parto en dos\") a una correcta (27 nov: \"si la parto en cuatro, cada pedazo es un cuarto\"). En papel subió de 7/10 a 9/10 y ya no sombrea partes desiguales. Hipótesis por confirmar: al comparar fracciones con igual numerador confunde 3/8 con 3/4. Está lista para un reto más.",
      mision: {
        titulo: "La cola más larga (como la costurera)",
        instrucciones:
          "15 min · Oficio: costurera de la familia o del barrio. Pregúntale: \"Cuando mide tela, ¿cómo ubica medio metro, un cuarto o un octavo de metro?\" Observa, sin tocar tijeras ni máquina, cómo están las marcas de la cinta. Luego haz dos colas de dinosaurio con dos tiras de papel del mismo largo: divide una en 4 partes iguales y pinta 3; divide la otra en 8 partes iguales y pinta 3. Escribe > o < entre 3/4 y 3/8. Antes de comparar, escribe: \"Yo creo que me equivoqué porque…\" (o \"no sé\"); al final: \"¿Cómo lo resolví?\". Pista: mira cuántas partes tiene cada tira; ¿una parte de cuál tira es más larga? Si no hay costurera cerca o nadie puede, dobla las dos tiras en cuartos y en octavos y compara 3 pedazos de cada una.",
        evidencia: "Las dos tiras pegadas en una hoja, el signo entre 3/4 y 3/8 y su frase \"¿cómo lo resolví?\"",
      },
    },
    {
      alumnoId: "mateo",
      diagnostico:
        "Participa mucho (3 y 4 intervenciones), pero en papel va de 3/10 a 4/10. En clase dijo \"un cuarto es más grande porque cuatro es más que dos\" y en la hoja repite la idea. Hipótesis por confirmar con él: cree que un denominador mayor es una fracción mayor; además sombrea partes desiguales en las dos hojas. Habla con seguridad, así que conviene pedirle que lo compruebe con material antes de responder.",
      mision: {
        titulo: "¿Qué pedazo es más grande? (como en la quesería)",
        instrucciones:
          "15 min · Oficio: quesería menonita de Cuauhtémoc o quesería del barrio. Pregúntale a un adulto que compre o venda queso: \"Cuando reparten un queso en pedazos, ¿cómo saben que todos quedan del mismo tamaño?\" Observa de lejos, sin tocar. Luego dibuja dos canchas de futbol iguales (usa una tira de papel para medirlas): en una pinta 1/4 y en la otra 1/8. Escribe > o < entre 1/4 y 1/8 y por qué lo elegiste. Antes, escribe: \"Yo creo que me equivoqué porque…\" (o \"no sé\"); al final: \"¿Cómo lo resolví?\". Pista: si la cancha se corta en 8 partes iguales, ¿cuántas juntas forman la mitad? Revisa que las partes pintadas midan lo mismo. Si no hay quesería cerca, dobla tres tiras de papel iguales en 2, 4 y 8 partes y compara los pedazos.",
        evidencia: "Las dos canchas dibujadas con el signo entre 1/4 y 1/8 y su razón escrita",
      },
    },
    {
      alumnoId: "valentina",
      diagnostico:
        "No tiene turnos con su nombre en las dos clases, pero en papel sube de 8/10 a 9/10 y el 27 nov no tuvo errores; el error de lectura del 20 nov no se repitió. Domina medios y cuartos por escrito. La hipótesis es que sabe más de lo que dice: darle la palabra con su nombre puede ayudarla a ella y al grupo.",
      mision: {
        titulo: "Medidas de precisión (como un técnico aeroespacial)",
        instrucciones:
          "15 min · Oficio: técnico aeroespacial de Chihuahua (solo por entrevista; si no hay uno en la familia, cualquier adulto que mida en su trabajo). Pregúntale: \"¿Para qué necesitas medir partes iguales en tu trabajo?\" Luego toma una tira de papel como la \"ala\" de una nave: dóblala en medios, cuartos y octavos y marca cada doblez. Encuentra en tu tira dos fracciones que midan lo mismo y escríbelas. Antes, escribe: \"Yo creo que me equivoqué porque…\" (o \"no sé\"); al final: \"¿Cómo lo resolví?\". Practica explicarle a alguien de casa, en voz alta, cómo lo encontraste. Pista: pon una marca de cuartos junto a una de octavos; ¿caen en el mismo lugar? Si nadie puede platicar contigo, haz solo la parte de la tira.",
        evidencia: "La tira con las marcas de medios, cuartos y octavos y las dos fracciones que miden lo mismo",
      },
    },
    {
      alumnoId: "diego",
      diagnostico:
        "Habló una vez con su nombre (27 nov: \"medio es la mitad\", correcta). En papel subió de 3/10 a 5/10, pero en las dos hojas no divide la figura en partes iguales. Hipótesis por confirmar: sabe nombrar el medio, pero aún no comprueba que las partes sean del mismo tamaño. Con material concreto puede avanzar rápido.",
      mision: {
        titulo: "Partes iguales, como en la tortillería",
        instrucciones:
          "15 min · Oficio: tortillería o panadería del barrio, o quien cocine en casa. Pregúntale: \"Cuando parte una tortilla o un pan en mitades, cuartos u octavos, ¿cómo le hace para que todas las partes queden iguales?\" Observa desde un lugar seguro, sin tocar comal, máquina ni cuchillo. Luego dibuja tres círculos con un plato como molde y divídelos en 2, 4 y 8 partes; pinta 1/2, 2/4 y 4/8. Escribe o dicta: \"Estas partes son iguales porque…\". Antes, escribe: \"Yo creo que me equivoqué porque…\" (o \"no sé\"); al final: \"¿Cómo lo resolví?\". Pista: dobla el círculo a la mitad y otra vez; ¿las partes se ven del mismo tamaño? Si no hay tortillería cerca, reparte 8 frijoles en 2, 4 y 8 montones iguales y dibuja el resultado.",
        evidencia: "Los tres círculos divididos y pintados, con su frase \"estas partes son iguales porque…\"",
      },
    },
    {
      alumnoId: "camila",
      diagnostico:
        "No tiene turnos con su nombre en las dos clases y en papel va de 2/10 a 3/10. Hipótesis por confirmar con ella: invierte numerador y denominador (aparece en las dos hojas) y el 27 nov también falló al identificar la fracción mayor. Es quien más atención necesita esta semana; conviene preguntarle primero cómo lee una fracción.",
      mision: {
        titulo: "El corral repartido (como en el rancho)",
        instrucciones:
          "15 min · Oficio: ganadería, con un adulto de la familia o del barrio que cuide animales (solo platicar; no te acerques a los animales grandes). Pregúntale: \"¿Cómo reparten el corral o el alimento en partes iguales?\" Luego dibuja 4 vacas y colorea 1; escribe arriba cuántas coloreaste y abajo cuántas hay en total. Repite con 8 borregos coloreando 2. Antes, escribe: \"Yo creo que me equivoqué porque…\" (o \"no sé\"); al final: \"¿Cómo lo resolví?\". Pista: el número de abajo cuenta todas; el de arriba, solo las que pintaste. Si nadie puede platicar contigo, haz los dibujos con perritos o gatos de tu casa o de tu calle.",
        evidencia: "La hoja con los dibujos y las dos fracciones escritas, arriba las coloreadas y abajo el total",
      },
    },
  ],
  planeacion: {
    campoFormativo: "Saberes y pensamiento científico",
    contenido: "Estudio de los números",
    pda: "Representa con material concreto y modelos gráficos medios, cuartos y octavos para expresar mediciones y repartos de su contexto; compara fracciones con igual numerador o igual denominador con >, < o =.",
    sesiones: [
      { dia: "Lunes", actividad: "Doblar tiras y hojas en medios, cuartos y octavos; encimar pedazos para comprobar que son iguales.", ajusteGrupo: "Atender la duda del grupo: ¿por qué 1/4 es más chico que 1/2 si el 4 es más grande?" },
      { dia: "Martes", actividad: "Repartos con material concreto (círculos de papel, frijoles) por equipos.", ajusteGrupo: "Diego y Camila trabajan con material; Mateo comprueba con las tiras antes de responder." },
      { dia: "Miércoles", actividad: "Leer y escribir fracciones: arriba las partes que tomo, abajo las partes del entero.", ajusteGrupo: "Revisar con Camila la inversión de numerador y denominador (hipótesis por confirmar)." },
      { dia: "Jueves", actividad: "Comparar fracciones con igual numerador y con igual denominador usando >, < y =.", ajusteGrupo: "Sofía y Valentina hacen el reto de 3/4 contra 3/8; Valentina explica en voz alta." },
      { dia: "Viernes", actividad: "Revisión de las misiones de oficios en papel: cada quien lee primero su \"yo creo que me equivoqué porque…\".", ajusteGrupo: "Agrupar por tipo de error, no por calificación." },
    ],
  },
};

// ---- Grupo universitario ficticio (Cálculo I, GRUPO_UNI en lib/grupo.ts) ----
// En las transcripciones el profesor sigue como "Maestro:" a propósito: progreso.ts (turnosSinIdentificar) lee esa etiqueta; la UI dice "profesor".
// Dos semanas: límites (16 y 18 nov) y derivadas (23 y 25 nov). Ventana de 7 días: solo cuenta la semana 2.
export const SESIONES_DEMO_UNI: SesionClase[] = [
  {
    id: "demo-uni-sesion-0",
    fecha: "2026-11-16T15:00:00.000Z",
    temas: ["Límites por evaluación directa", "Indeterminación 0/0 y factorización"],
    dudasGrupo: [{ tema: "Límites", texto: "Si al evaluar sale 0/0, ¿el límite ya es cero?" }],
    participaciones: [
      { alumnoId: "ximena", intervenciones: 2, calidad: "parcial", evidencia: "Si sale cero entre cero, ya no se puede, ¿no?" },
      { alumnoId: "emilio", intervenciones: 2, calidad: "correcta", evidencia: "Hay que factorizar y se cancela el de abajo." },
      { alumnoId: "jesus", intervenciones: 1, calidad: "incorrecta", evidencia: "Da cero arriba, entonces el límite es cero." },
      { alumnoId: "daniela", intervenciones: 1, calidad: "parcial", evidencia: "Se puede cancelar el de abajo y ya." },
    ],
    resumen:
      "Se introdujo la evaluación directa de límites y la indeterminación 0/0. Varios alumnos cancelan factores sin revisar si valen cero.",
    transcripcion:
      "Maestro: ¿Qué pasa si evaluamos (x² − 4) / (x − 2) cuando x tiende a 2?\nXimena: Si sale cero entre cero, ya no se puede, ¿no?\nMaestro: Buena duda. Emilio, ¿qué harías?\nEmilio: Hay que factorizar y se cancela el de abajo.\nMaestro: Jesús, ¿y tú?\nJesús: Da cero arriba, entonces el límite es cero.\nAlumno sin identificar: ¿Y si el de abajo no se cancela?\nMaestro: Daniela, ¿qué dices de cancelar?\nDaniela: Se puede cancelar el de abajo y ya.",
  },
  {
    id: "demo-uni-sesion-1",
    fecha: "2026-11-18T15:00:00.000Z",
    temas: ["Límites laterales", "Continuidad en un punto"],
    dudasGrupo: [{ tema: "Límites", texto: "Si los límites laterales no coinciden, ¿el límite no existe?" }],
    participaciones: [
      { alumnoId: "paola", intervenciones: 2, calidad: "correcta", evidencia: "Si por la izquierda da 2 y por la derecha da 3, no hay límite." },
      { alumnoId: "fernanda", intervenciones: 1, calidad: "parcial", evidencia: "Creo que es el mismo número de los dos lados." },
      { alumnoId: "luis", intervenciones: 1, calidad: "parcial", evidencia: "¿Entonces la función sí existe en ese punto?" },
    ],
    resumen:
      "Se revisaron límites laterales y la idea de continuidad en un punto. El grupo dudó sobre qué pasa cuando los dos lados coinciden pero la función no está definida.",
    transcripcion:
      "Maestro: Si por la izquierda la función tiende a 2 y por la derecha a 3, ¿qué pasa en el punto?\nPaola: Si por la izquierda da 2 y por la derecha da 3, no hay límite.\nMaestro: Fernanda, ¿y en un punto donde los dos lados coinciden?\nFernanda: Creo que es el mismo número de los dos lados.\nMaestro: Luis, ¿qué sigue?\nLuis: ¿Entonces la función sí existe en ese punto?\nAlumno sin identificar: Eso es lo de continuidad, ¿no?\nMaestro: Sí. La continuidad pide que el límite, el valor de la función y el punto coincidan.",
  },
  {
    id: "demo-uni-sesion-2",
    fecha: "2026-11-23T15:00:00.000Z",
    temas: ["Derivada como razón de cambio", "Regla del producto y del cociente"],
    dudasGrupo: [{ tema: "Derivadas", texto: "En la regla del cociente, ¿el orden de la resta sí importa?" }],
    participaciones: [
      { alumnoId: "ximena", intervenciones: 2, calidad: "correcta", evidencia: "Primero la de arriba por la de abajo, y luego la resta en ese orden." },
      { alumnoId: "emilio", intervenciones: 3, calidad: "correcta", evidencia: "Lo de abajo se eleva al cuadrado y se queda así." },
      { alumnoId: "paola", intervenciones: 2, calidad: "parcial", evidencia: "La derivada del producto es nada más multiplicar las derivadas." },
      { alumnoId: "fernanda", intervenciones: 1, calidad: "correcta", evidencia: "La derivada de x al cuadrado es 2x." },
      { alumnoId: "luis", intervenciones: 1, calidad: "parcial", evidencia: "¿Eso es la pendiente de la curva en un punto?" },
    ],
    resumen:
      "Se introdujo la derivada como razón de cambio y las reglas del producto y del cociente. Varios alumnos tratan la regla del producto como si fuera multiplicar derivadas, y el signo de la resta en el cociente sigue confundiendo.",
    transcripcion:
      "Maestro: ¿Qué es la derivada en un punto, para ustedes?\nLuis: ¿Eso es la pendiente de la curva en un punto?\nMaestro: Sí, y también la razón de cambio. Emilio, ¿cómo va el cociente?\nEmilio: Lo de abajo se eleva al cuadrado y se queda así.\nMaestro: Ximena, ¿y el orden de la resta?\nXimena: Primero la de arriba por la de abajo, y luego la resta en ese orden.\nMaestro: Paola, ¿y el producto?\nPaola: La derivada del producto es nada más multiplicar las derivadas.\nMaestro: Fernanda, ¿cuánto es la derivada de x al cuadrado?\nFernanda: La derivada de x al cuadrado es 2x.\nAlumno sin identificar: ¿Y por qué no se multiplican nomás?",
  },
  {
    id: "demo-uni-sesion-3",
    fecha: "2026-11-25T15:00:00.000Z",
    temas: ["Regla de la cadena", "Derivada de funciones compuestas"],
    dudasGrupo: [{ tema: "Regla de la cadena", texto: "¿Por qué también hay que derivar lo de adentro?" }],
    participaciones: [
      { alumnoId: "ximena", intervenciones: 2, calidad: "correcta", evidencia: "La de afuera se queda igual y luego multiplico por la derivada de adentro." },
      { alumnoId: "jesus", intervenciones: 2, calidad: "incorrecta", evidencia: "Solo derivo lo de afuera y ya, el 2 de adentro se queda." },
      { alumnoId: "adrian", intervenciones: 1, calidad: "parcial", evidencia: "¿Y el 3 de adentro dónde queda?" },
    ],
    resumen:
      "Se trabajó la regla de la cadena con funciones compuestas. Persiste el olvido de multiplicar por la derivada de lo de adentro; se propone un ejercicio corto para la siguiente clase.",
    transcripcion:
      "Maestro: Derivemos (3x + 2) elevado a la quinta. ¿Qué hacemos primero?\nXimena: La de afuera se queda igual y luego multiplico por la derivada de adentro.\nMaestro: Jesús, ¿tú qué harías?\nJesús: Solo derivo lo de afuera y ya, el 2 de adentro se queda.\nMaestro: Adrián, ¿y el 3 de adentro?\nAdrián: ¿Y el 3 de adentro dónde queda?\nAlumno sin identificar: ¿Entonces siempre hay que multiplicar por algo?\nMaestro: Sí, por la derivada de lo de adentro. Ahora háganlo con (x² + 1) elevado a la cuarta.",
  },
];

export const REVISIONES_DEMO_UNI: RevisionPapel[] = [
  // Semana 1 · Límites
  { id: "demo-uni-r1-1", fecha: "2026-11-16T18:00:00.000Z", alumnoId: "ximena", tema: "Límites", aciertos: 6, total: 10, errores: [
    { tipo: "Álgebra al simplificar", descripcion: "Cancela términos sueltos en (x² − 4) / (x − 2)" },
    { tipo: "Indeterminación 0/0", descripcion: "Escribe 0/0 y se detiene sin factorizar" },
  ] },
  { id: "demo-uni-r1-2", fecha: "2026-11-16T18:00:00.000Z", alumnoId: "emilio", tema: "Límites", aciertos: 7, total: 10, errores: [
    { tipo: "Álgebra al simplificar", descripcion: "Factoriza bien, pero el signo del segundo factor queda mal" },
  ] },
  { id: "demo-uni-r1-3", fecha: "2026-11-16T18:00:00.000Z", alumnoId: "paola", tema: "Límites", aciertos: 8, total: 10, errores: [
    { tipo: "Notación de límite", descripcion: "Escribe lim sin indicar hacia qué valor tiende x" },
  ] },
  { id: "demo-uni-r1-4", fecha: "2026-11-16T18:00:00.000Z", alumnoId: "jesus", tema: "Límites", aciertos: 4, total: 10, errores: [
    { tipo: "Indeterminación 0/0", descripcion: "Evalúa, obtiene 0 y concluye que el límite es 0" },
    { tipo: "Notación de límite", descripcion: "Omite \"lim\" en varios renglones" },
  ] },
  { id: "demo-uni-r1-5", fecha: "2026-11-16T18:00:00.000Z", alumnoId: "daniela", tema: "Límites", aciertos: 4, total: 10, errores: [
    { tipo: "Indeterminación 0/0", descripcion: "Cancela x − 2 sin revisar que no valga cero" },
    { tipo: "Álgebra al simplificar", descripcion: "Distribuye mal el signo menos" },
  ] },
  { id: "demo-uni-r1-6", fecha: "2026-11-16T18:00:00.000Z", alumnoId: "adrian", tema: "Límites", aciertos: 7, total: 10, errores: [
    { tipo: "Álgebra al simplificar", descripcion: "Saca mal el factor común" },
  ] },
  { id: "demo-uni-r1-7", fecha: "2026-11-18T17:00:00.000Z", alumnoId: "fernanda", tema: "Límites", aciertos: 5, total: 10, errores: [
    { tipo: "Notación de límite", descripcion: "Pone \"=\" en lugar de \"lim\" en un renglón" },
    { tipo: "Indeterminación 0/0", descripcion: "No intenta factorizar cuando sale 0/0" },
  ] },
  { id: "demo-uni-r1-8", fecha: "2026-11-18T17:00:00.000Z", alumnoId: "luis", tema: "Límites", aciertos: 3, total: 10, errores: [
    { tipo: "Notación de límite", descripcion: "Omite la flecha x → 2" },
    { tipo: "Álgebra al simplificar", descripcion: "Pierde un término al desarrollar el paréntesis" },
  ] },
  // Semana 2 · Derivadas
  { id: "demo-uni-r2-1", fecha: "2026-11-23T18:00:00.000Z", alumnoId: "ximena", tema: "Derivadas", aciertos: 9, total: 10, errores: [
    { tipo: "Signo en la regla del cociente", descripcion: "Resta en el orden contrario en un ejercicio" },
  ] },
  { id: "demo-uni-r2-2", fecha: "2026-11-25T18:00:00.000Z", alumnoId: "ximena", tema: "Derivadas", aciertos: 9, total: 10, errores: [
    { tipo: "Signo en la regla del cociente", descripcion: "Vuelve a invertir la resta en el segundo ejercicio" },
  ] },
  { id: "demo-uni-r2-3", fecha: "2026-11-23T18:00:00.000Z", alumnoId: "emilio", tema: "Derivadas", aciertos: 8, total: 10, errores: [
    { tipo: "Signo en la regla del cociente", descripcion: "Invierte el orden de la resta en un cociente" },
  ] },
  { id: "demo-uni-r2-4", fecha: "2026-11-23T18:00:00.000Z", alumnoId: "paola", tema: "Derivadas", aciertos: 5, total: 10, errores: [
    { tipo: "Regla de la cadena", descripcion: "Deriva la función de afuera y olvida multiplicar por la de adentro" },
    { tipo: "Signo en la regla del cociente", descripcion: "Resta en el orden equivocado" },
  ] },
  { id: "demo-uni-r2-5", fecha: "2026-11-25T18:00:00.000Z", alumnoId: "paola", tema: "Derivadas", aciertos: 6, total: 10, errores: [
    { tipo: "Regla de la cadena", descripcion: "Sigue sin multiplicar por la derivada de lo de adentro" },
    { tipo: "Signo en la regla del cociente", descripcion: "Usa el signo de menos al revés" },
  ] },
  { id: "demo-uni-r2-6", fecha: "2026-11-25T18:00:00.000Z", alumnoId: "jesus", tema: "Derivadas", aciertos: 6, total: 10, errores: [
    { tipo: "Regla de la cadena", descripcion: "Deriva solo la función de afuera" },
    { tipo: "Indeterminación 0/0", descripcion: "Sustituye h = 0 antes de simplificar la definición de derivada" },
  ] },
  { id: "demo-uni-r2-7", fecha: "2026-11-23T18:00:00.000Z", alumnoId: "fernanda", tema: "Derivadas", aciertos: 8, total: 10, errores: [
    { tipo: "Regla de la cadena", descripcion: "Olvida la derivada de lo de adentro en un ejercicio" },
  ] },
  { id: "demo-uni-r2-8", fecha: "2026-11-23T18:00:00.000Z", alumnoId: "adrian", tema: "Derivadas", aciertos: 7, total: 10, errores: [
    { tipo: "Regla de la cadena", descripcion: "Multiplica por la derivada de adentro, pero con el coeficiente equivocado" },
  ] },
  { id: "demo-uni-r2-9", fecha: "2026-11-25T18:00:00.000Z", alumnoId: "adrian", tema: "Derivadas", aciertos: 8, total: 10, errores: [
    { tipo: "Regla de la cadena", descripcion: "Usa 2 en vez de 3 como derivada de lo de adentro" },
  ] },
  { id: "demo-uni-r2-10", fecha: "2026-11-23T18:00:00.000Z", alumnoId: "daniela", tema: "Derivadas", aciertos: 3, total: 10, errores: [
    { tipo: "Indeterminación 0/0", descripcion: "Sustituye h = 0 antes de simplificar la definición de derivada" },
    { tipo: "Regla de la cadena", descripcion: "No deriva lo de adentro" },
  ] },
  { id: "demo-uni-r2-11", fecha: "2026-11-25T18:00:00.000Z", alumnoId: "luis", tema: "Derivadas", aciertos: 4, total: 10, errores: [
    { tipo: "Álgebra al simplificar", descripcion: "Pierde un término al desarrollar el producto" },
    { tipo: "Signo en la regla del cociente", descripcion: "Resta en el orden contrario" },
  ] },
];

// Diagnóstico y misiones de arranque para el grupo universitario (hipótesis para confirmar, nunca calificación).
// Misiones: fuera de la pantalla, ~15 min, con materiales de casa; evidencia en papel, sin fotos de personas.
export const ANALISIS_DEMO_UNI: Analisis = {
  reportes: [
    {
      alumnoId: "ximena",
      diagnostico: "En papel tiene 9/10 en sus dos exámenes de derivadas y responde bien en clase. La hipótesis a confirmar con ella: el signo de la resta en el numerador se le invierte cuando trabaja rápido. Está lista para un ejercicio de nivel más.",
      mision: {
        titulo: "La cubeta de la cocina",
        instrucciones: "Con la llave de la cocina abierta a un flujo parejo, llena una cubeta graduada o una jarra medidora. Cada 10 segundos anota el volumen acumulado en litros (o mililitros), durante 2 minutos. Con esa tabla, calcula cuánto aumentó el volumen en los primeros 10 segundos y en los últimos 10. Pista: ¿el volumen aumenta igual de rápido en cada intervalo de 10 segundos?",
        evidencia: "Tabla de tiempo y volumen, la gráfica (tiempo en horizontal, volumen en vertical) y una frase: \"el volumen aumenta más rápido cuando…\"",
      },
    },
    {
      alumnoId: "emilio",
      diagnostico: "Participa con seguridad en clase y en papel va de 7/10 a 8/10 en la semana de derivadas. El error nuevo es el signo en la regla del cociente, que aparece una sola vez; conviene confirmar si fue prisa o falta de práctica.",
      mision: {
        titulo: "La rampa del balero",
        instrucciones: "Apoya una tabla o una regla larga (de unos 100 cm) sobre un libro para formar una rampa de pendiente fija. Suelta un balero o una canica desde la parte alta y pide a alguien que cuente los segundos en voz alta. Marca con cinta la posición al final de cada segundo y mide con cinta métrica la distancia recorrida en cada uno. Pista: ¿en cada segundo avanza la misma distancia que en el anterior?",
        evidencia: "Tabla de tiempo y distancia, la gráfica de distancia contra tiempo y una frase: \"en el segundo… avanzó más porque…\"",
      },
    },
    {
      alumnoId: "paola",
      diagnostico: "Habla con confianza en clase, pero en papel bajó de 8/10 en límites a 5/10 y 6/10 en derivadas. La hipótesis a confirmar: aplica la regla de la cadena sin multiplicar por la derivada de lo de adentro, y también se le invierte el signo del cociente.",
      mision: {
        titulo: "La sombra de la lámpara",
        instrucciones: "Como en un estudio de fotografía improvisado, enciende una lámpara de escritorio en un cuarto con poca luz y pon un objeto de unos 10 cm (un vaso o un lápiz) frente a una hoja blanca pegada a la pared. Acerca el objeto a la lámpara en pasos de 5 cm y mide con regla la longitud de su sombra en cada paso. Dibuja la gráfica de la sombra contra la distancia. Pista: ¿la sombra crece igual en cada paso de 5 cm?",
        evidencia: "Tabla de cinco mediciones, la gráfica y una frase: \"la sombra crece más cuando…\"",
      },
    },
    {
      alumnoId: "jesus",
      diagnostico: "Participa en clase, pero en papel va de 4/10 a 6/10. La hipótesis a confirmar: en la regla de la cadena deriva solo la función de afuera, y en la definición de derivada sustituye h = 0 antes de simplificar. El avance en el último examen es real.",
      mision: {
        titulo: "El rebote de la pelota",
        instrucciones: "Suelta una pelota de tenis desde 1 metro de altura sobre una superficie dura. Con una regla pegada a la pared o una cinta métrica, mide la altura máxima de cada uno de sus primeros 4 rebotes y anótalas en una tabla con el número de rebote. Pista: ¿cuánto cambia la altura de un rebote al siguiente? ¿Ese cambio es igual en todos?",
        evidencia: "Tabla de los 4 rebotes con la variación entre uno y otro, la gráfica (número de rebote contra altura) y una frase: \"cada rebote pierde… porque…\"",
      },
    },
    {
      alumnoId: "fernanda",
      diagnostico: "En clase responde con precisión y en papel sube de 5/10 a 8/10 en derivadas. La hipótesis a confirmar: en la regla de la cadena olvida la derivada de lo de adentro, error que aparece en su último examen. Conviene pedirle que lo explique en voz alta.",
      mision: {
        titulo: "El té que se enfría",
        instrucciones: "Sirve agua caliente de un termo en una taza y mide su temperatura con un termómetro de cocina cada 2 minutos, durante 10 minutos. Dibuja la gráfica de temperatura contra tiempo. Pista: ¿la temperatura baja igual de rápido al principio que al final?",
        evidencia: "Tabla de temperaturas, la gráfica y una frase: \"al principio baja más rápido porque…\"",
      },
    },
    {
      alumnoId: "adrian",
      diagnostico: "Participa poco en clase, pero en papel está en 7/10 y 8/10 en derivadas. Su pregunta sobre el coeficiente de lo de adentro es un buen indicio: la hipótesis a confirmar es que no tiene claro qué derivada toca en la regla de la cadena.",
      mision: {
        titulo: "La bici en el tramo",
        instrucciones: "En una calle sin tráfico o en un estacionamiento vacío, marca con cinta un tramo recto de 20 m. Pedalea la bici con casco, de inicio a fin, mientras alguien mide el tiempo con cronómetro. Repite 3 veces con ritmos distintos: suave, medio y fuerte. Calcula la rapidez de cada recorrido como distancia entre tiempo. Pista: ¿qué cambió en la rapidez cuando pedaleaste más fuerte?",
        evidencia: "Tabla de los 3 recorridos con su rapidez y una frase: \"el recorrido más rápido fue… porque…\"",
      },
    },
    {
      alumnoId: "daniela",
      diagnostico: "Casi no habla en clase y en papel va de 4/10 a 3/10. La hipótesis a confirmar: sustituye h = 0 o x = 2 antes de simplificar, y la indeterminación 0/0 aparece en las dos semanas. El error de álgebra del primer examen ya no aparece.",
      mision: {
        titulo: "Gotas al ritmo",
        instrucciones: "Usa una botella de agua reciclada con un orificio pequeño en la tapa y llénala con agua. Pega en el costado una tira de papel milimétrico para leer el nivel. Mide cuánta agua queda cada 30 segundos, durante 3 minutos. Dibuja la gráfica del nivel contra el tiempo. Pista: ¿el nivel baja igual de rápido cuando la botella está llena que cuando casi está vacía?",
        evidencia: "Tabla de las mediciones y la gráfica del nivel contra el tiempo",
      },
    },
    {
      alumnoId: "luis",
      diagnostico: "Participa poco en clase y en papel va de 3/10 a 4/10. El error que persiste es el álgebra al simplificar (pierde términos al desarrollar), y en su último examen aparece el signo de la regla del cociente. Conviene confirmarlo con él en un ejercicio corto.",
      mision: {
        titulo: "Las vueltas del ventilador",
        instrucciones: "Con el ventilador de mesa apagado, pega una tira de cinta de color en una de sus aspas. Enciéndelo en la velocidad baja y cuenta cuántas vueltas da la cinta en 10 segundos, mirándola desde un costado y sin tocar las aspas. Repite en la velocidad media y en la alta. Divide las vueltas entre 10 para obtener las vueltas por segundo en cada velocidad. Pista: ¿la rapidez de giro sube igual al pasar de baja a media que de media a alta?",
        evidencia: "Tabla con las 3 velocidades, las vueltas en 10 segundos y las vueltas por segundo, la gráfica (velocidad contra vueltas por segundo) y una frase: \"al subir de velocidad, el giro cambia más cuando…\"",
      },
    },
  ],
  planeacion: {
    campoFormativo: "Cálculo I · Ingeniería",
    contenido: "Derivadas: regla de la cadena y razón de cambio",
    pda: "Aplica la regla de la cadena para calcular la razón de cambio de una cantidad que depende de otra.",
    sesiones: [
      { dia: "Lunes", actividad: "Repaso de límites: evaluación directa y factorización en 0/0.", ajusteGrupo: "Atender la duda: si sale 0/0, ¿el límite ya es cero?" },
      { dia: "Martes", actividad: "Razón de cambio con tablas: pendiente de la secante y de la tangente.", ajusteGrupo: "Emilio y Ximena presentan sus tablas; Paola revisa la regla del cociente con un ejemplo corto." },
      { dia: "Miércoles", actividad: "Reglas del producto y del cociente con ejercicios cortos en el pizarrón.", ajusteGrupo: "Revisar el orden de la resta en el cociente con Ximena, Emilio y Paola." },
      { dia: "Jueves", actividad: "Regla de la cadena: funciones compuestas capa por capa.", ajusteGrupo: "Jesús y Adrián trabajan con tarjetas de \"lo de afuera\" y \"lo de adentro\"." },
      { dia: "Viernes", actividad: "Revisión de misiones en papel y ejercicios cortos de práctica.", ajusteGrupo: "Daniela y Luis con ejercicios guiados; Fernanda explica la regla de la cadena al grupo." },
    ],
  },
};
