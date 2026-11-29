# 14 · El gimnasio como modelo de progreso

Fecha de consulta de todas las fuentes: 2026-11-28. Hilo de investigación de Sinapsis. Responde a una pregunta de `docs/alcance.md` ("qué mide el gimnasio: el progreso en 2 o más sesiones") y completa la fila "Progreso en el tiempo" de `investigacion/07`, tabla D.

**Marcas de las fuentes:** (V) abierta y leída. (B) solo resultado de búsqueda. (est.) estimación nuestra. (sin verificar) no confirmada. "No encontré" = se buscó y no apareció. (V; en el repo) = cifra ya verificada en otro archivo de `docs/`, con su ruta.

**Aviso de uso (regla 3 de `AGENTS.md`):** ninguna cifra de este archivo va a la UI ni al pitch con la marca (B), (est.) o (sin verificar). Casi todas las páginas se leyeron con un lector automático que resume. Una cifra (V) debe releerse en la fuente antes de decirla en voz alta. Los umbrales de la §10.2 son (est.) y se calibran en el piloto.

**Qué es y qué no es este archivo:** son ideas y una propuesta. Los cambios a `lib/tipos.ts` y `lib/almacen.ts` son **propuestas para Walter**. Nada de aquí está implementado.

---

## 0. En diez líneas

1. Hoy Sinapsis **no mide progreso**: `calcularMetricas` (`lib/almacen.ts`) promedia todas las hojas y todas las clases sin mirar la fecha. Un alumno que sube de 3/10 a 7/10 sigue cayendo en el mismo cuadrante que uno que se queda en 5/10.
2. El demo ya tiene dos fechas (20 y 27 de noviembre en `lib/demo.ts`) y `app/_lib/progreso.ts` ya arma la línea de tiempo por alumno. Lo que falta son **tres fórmulas con umbral** y **un papel** que cierre el ciclo.
3. De los sistemas que funcionan (gimnasio, cinturones, música, ajedrez, scouts) se repite un patrón: **una marca propia, un adulto que mira el proceso, un reto que sube un escalón y una prueba de dominio**. Ninguno necesita un ranking para funcionar.
4. La evidencia más firme para Sinapsis no viene del deporte. Viene de la **retroalimentación**: efecto medio d = 0.48 en 435 estudios (V; en el repo) y, a la vez, más de un tercio de las intervenciones **empeoran** el desempeño (Kluger y DeNisi, B). Diseñarla mal sí daña.
5. La **comparación social** tiene un costo medido: el efecto "pez grande, estanque chico" promedia β = −0.28 sobre el autoconcepto (Fang et al., 2018: 33 estudios, N = 1,276,838) (V) [49]. Es el argumento más sólido de "sin ranking".
6. La **mentalidad de crecimiento** se queda fuera del pitch como promesa: los efectos de las intervenciones son pequeños y, según Macnamara y Burgoyne (2023), dejan de ser significativos al corregir el sesgo de publicación (B, sin cifra confirmada).
7. Lo que se descarta: ELO, tablas de posiciones, puntos visibles entre alumnos, rachas de días seguidos y cinturones visibles para el grupo.
8. Lo que se adopta: **ficha de entrenamiento** semanal en papel (§10.1), **tres métricas contra uno mismo** (§10.2) y un **panel sin orden por rendimiento** (§10.3).
9. Los números del ejemplo de Mateo son reales en las dos primeras hojas (20 y 27 de noviembre). Las dos siguientes son **ficticias** y están marcadas así.
10. Todo cabe en el piloto de 8 semanas que pide `alcance.md`: dos ciclos de 3 semanas de carga y 1 de repaso con "jefe final".

---

## 1. Dónde estamos hoy (leído del código, 2026-11-28)

| Pieza | Qué hace hoy | Qué le falta para medir progreso |
|---|---|---|
| `calcularMetricas` (`lib/almacen.ts`) | Promedia `aciertos/total` de **todas** las hojas y `calidad` de **todas** las participaciones. Cuadrante con dos cortes: `intervenciones >= 2` y papel `>= 0.7`. | No ordena por `fecha`. Una sola mala semana pesa igual que una reciente. |
| `SesionClase`, `RevisionPapel` (`lib/tipos.ts`) | Ambas llevan `fecha` (ISO), que añade el almacén. | No hay `causaAlumno`, `confianzaAntes`, `esfuerzo` ni `tipo` de error cerrado. |
| `lib/demo.ts` | Dos clases (20 y 27 nov) y dos hojas por alumno. Mateo: 3/10 y 4/10. | Hojas y clases de Mateo cubren solo 2 puntos. Para ver una curva hacen falta 3 o más. |
| `app/_lib/progreso.ts` | `lineaDeTiempo`, `avancePapel` (primer y último valor), `erroresDe` (conteo total) y `promedioGrupo`. | `avancePapel` compara solo inicio y fin. `erroresDe` no distingue errores recientes de viejos. `promedioGrupo` es una comparación con el grupo (ver §10.3). |
| `app/panel/page.tsx` | Cuadrantes, dudas del grupo, misiones y `HojasImprimibles` (misiones). | No hay hoja semanal del alumno ni vista de trayecto. |

Hecho verificable: con las cuatro hojas de Mateo de la §10.2 (dos reales, dos ficticias) el promedio simple da 0.5 y `calcularMetricas` lo deja en `parece-que-entiende`. Con solo la última hoja (0.7) y su clase, el mismo corte lo pasa a `domina`. **El promedio esconde el avance.**

---

## 2. Cómo leer las tarjetas

Cada sistema trae: **mecanismo**, **evidencia con marca**, **riesgo** y una o más **tarjetas de función**. Una tarjeta tiene:

- **Maestro ve:** lo que aparece en el panel o en el Word.
- **Alumno recibe (papel):** lo que hay en su hoja. Nunca una pantalla.
- **Campo o métrica:** la propuesta para `lib/tipos.ts` o `lib/almacen.ts`. Es solo una propuesta; los schemas compartidos se piden antes de tocarse (`AGENTS.md`, regla 7).
- **Esfuerzo:** **hoy** (solo papel o un cálculo con los campos que ya existen), **piloto** (un campo nuevo y un prompt, probado con un grupo) o **visión** (necesita más datos o más diseño).

Ninguna tarjeta muestra a un alumno junto a otro.

---

## 3. Gimnasio y deporte

### 3.1 Sobrecarga progresiva
- **Mecanismo.** Subir la carga poco a poco para que la adaptación continúe. El reto crece, pero no de golpe.
- **Evidencia.**
  - La posición de ACSM (2009) dice que el resultado depende de cómo se manejan intensidad, volumen, orden, descanso y frecuencia (B) [1][2]. El texto completo dio error 403.
  - Existe una posición de ACSM de 2026 que dice actualizar la de 2009 (B). No se pudo abrir.
  - La evidencia es de **adultos**. Las cifras de frecuencia y de aumento por semana que circulan vienen de resúmenes de terceros (B) [2]; no se usan aquí.
- **Riesgo.** Subir demasiado rápido frustra. Subir lento aburre. No hay evidencia de primaria (sin verificar).
- **Tarjeta G1 · "Un escalón por semana".**
  - Maestro ve: sugerencia de escalón para la próxima ficha (↑ sube, = igual, ↓ baja) con la hipótesis que la sostiene.
  - Alumno recibe (papel): la serie de la semana con **una pista menos** que la anterior. Nunca la respuesta.
  - Campo: `RevisionPapel.escalon?: 1 | 2 | 3` y `Analisis.reportes[].siguienteEscalon?: "sube" | "igual" | "baja"`.
  - Esfuerzo: **piloto**.

### 3.2 Calentamiento
- **Mecanismo.** Activar el cuerpo antes de la carga. El efecto mejor documentado es sobre **lesiones**, no sobre rendimiento.
- **Evidencia.** Un meta-análisis de 2022 sobre el programa FIFA 11+ Kids: 6 estudios de 230 revisados; riesgo relativo de lesión 0.52 (IC 95% 0.44–0.62) (B) [3]. Hay estudios escolares sin efecto (B, sin URL).
- **Riesgo.** Es analogía. No hay evidencia de que un "calentamiento mental" mejore el aprendizaje en primaria (sin verificar). Lo que sí está probado, con otro nombre, es la **práctica de recuperación**: recordar mejora la retención más que releer (Roediger y Karpicke, 2006, B) [35].
- **Tarjeta G2 · "Calentamiento de la ficha".**
  - Maestro ve: aciertos del calentamiento junto a los de la serie.
  - Alumno recibe (papel): 2 preguntas del tema de la semana pasada, sin ayuda, al inicio de la ficha.
  - Campo: `RevisionPapel.calentamiento?: { aciertos: number; total: number }`.
  - Esfuerzo: **hoy** en papel; el campo es **piloto**.

### 3.3 Periodización
- **Mecanismo.** Variar la carga en el tiempo: semanas de empuje y semanas de descarga.
- **Evidencia.** Una revisión de 2026 con 29 estudios y 704 participantes no halló diferencia significativa entre modelo lineal y ondulado: SMD 0.08 (IC 95% −0.15 a 0.31) en empuje (V) [4]. Harries et al. (2015) llegan a lo mismo (B) [5]. Casi todos los participantes eran hombres adultos, con 6 a 28 semanas de intervención (V) [4]. Sobre descargas ("deload") no encontré evidencia.
- **Riesgo.** Vender "periodización" como ciencia dura de aula. No lo es.
- **Tarjeta G3 · "Ciclo 3 + 1".**
  - Maestro ve: en el plan semanal, cada cuarta semana marcada como "repaso y jefe final".
  - Alumno recibe (papel): la cuarta ficha cambia de color (o de encabezado) y no lleva serie nueva.
  - Campo: `Analisis.planeacion.sesiones[].tipo?: "carga" | "repaso"`.
  - Esfuerzo: **piloto**. Lo defendible es el **ritmo**, no la eficacia (est.).

### 3.4 Récord personal y bitácora en papel
- **Mecanismo.** Anotar lo que haces permite ver tu propia curva. El récord personal compara contigo, no con otros.
- **Evidencia.** Meta-análisis de automonitoreo de actividad física (British Journal of Sports Medicine, 2022): 85 estudios, 12,057 participantes. Agregar componentes al automonitoreo sumó unos 1,000 pasos por día; las metas prescritas y el consejo humano superaron al automonitoreo solo (V) [6]. La fuente trae una discrepancia interna (39 de 75 estudios con bajo riesgo de sesgo, frente a 85 incluidos). No se cita ese 39. No encontré evidencia directa de "récord personal" en niños.
- **Riesgo.** La evidencia es de actividad física, no de aprendizaje. Un récord visible a otros se vuelve ranking.
- **Tarjeta G4 · "Mi mejor marca".**
  - Maestro ve: etiqueta "nueva mejor marca", "a la par" o "semana pesada" (métrica M1, §10.2).
  - Alumno recibe (papel): en su ficha, "Mi marca anterior: __/__" impreso por el sistema y una casilla "¿superé mi marca? sí / igual / todavía no".
  - Campo: `Metricas.progreso?.marcaPrevia` y `.avance` (§10.2).
  - Esfuerzo: **hoy** (se calcula con `aciertos/total` y `fecha`).
- **Tarjeta G5 · "Bitácora de entrenamiento".** Es la **ficha** completa, §10.1. Esfuerzo: **piloto**.

### 3.5 La nota del entrenador
- **Mecanismo.** El clima de maestría (TARGET: tarea, reconocimiento, evaluación) premia esfuerzo, progreso y dominio. El clima de desempeño compara entre compañeros.
- **Evidencia.** En fútbol juvenil, el clima de maestría creado por el entrenador se asoció con satisfacción de competencia; el vínculo dependía de si el entrenador era controlador (B) [7]. Los trabajos de Ames, Nicholls y Duda solo se vieron en fuentes secundarias (B). Es correlacional y de deporte, no de aula.
- **Riesgo.** La nota puede ser una calificación disfrazada. Además, **comentar sin calificar** tiene respaldo: Butler (1988) halló más interés con comentarios que con calificaciones (B, ver §9).
- **Tarjeta G6 · "Nota del entrenador".**
  - Maestro ve: en la hoja de revisión, dos renglones por alumno: "lo que hizo bien (proceso)" y "su siguiente paso".
  - Alumno recibe (papel): esa nota manuscrita en su ficha. Nunca una calificación sola.
  - Campo: `RevisionPapel.notaMaestro?: { proceso: string; siguientePaso: string }`. El modelo **no** la redacta como final: puede sugerir un borrador para que el maestro la edite y firme.
  - Esfuerzo: **hoy** (el maestro la escribe a mano); campo **piloto**.

### 3.6 Esfuerzo percibido (RPE)
- **Mecanismo.** Una escala de 0 a 10 con caritas para que el niño diga cuánto le costó.
- **Evidencia.** La escala OMNI está validada en niños de 8 a 12 años para caminar y correr (B) [8]. No está validada para esfuerzo **mental** (sin verificar).
- **Riesgo.** Tratar el número como medición. Es una pista para conversar.
- **Tarjeta G7 · "¿Cuánto me costó?".**
  - Maestro ve: esfuerzo junto a aciertos. Mucho esfuerzo con pocos aciertos: pide ayuda. Poco esfuerzo con pocos aciertos: pide atención.
  - Alumno recibe (papel): una regla de caritas del 0 al 10 al final de la serie.
  - Campo: `RevisionPapel.esfuerzo?: number` (0 a 10).
  - Esfuerzo: **piloto**.

**Lo aterrizable de esta sección:** G4 (mi mejor marca), G6 (nota de proceso) y G2 (calentamiento). Sobrecarga y periodización quedan como **ritmo de trabajo**, no como evidencia de primaria.

---

## 4. Artes marciales

- **Mecanismo.** El cinturón se otorga por **demostrar** una lista de requisitos (técnica, forma, examen) ante un evaluador, no por pasar tiempo. En la práctica los sistemas mezclan ambas cosas: edad y tiempo mínimos en el grado más demostración (B) [14]. El "dominio antes de avanzar" es la idea pedagógica de fondo (*mastery learning*).
- **Evidencia.**
  - Lakes y Hoyt (2004): 207 niños de kínder a quinto; mejoras en autorregulación frente a educación física normal (B) [9]. Una revisión de 2025 en niños de 6 a 12 años halló asociaciones positivas con función ejecutiva y emoción, pero tan heterogéneas que no pudo agrupar efectos (B) [10]. No encontré un meta-análisis con efecto agrupado.
  - *Mastery learning*: Kulik, Kulik y Bangert-Drowns (1990) reportan d = 0.52 en 103 estudios, con menor efecto en pruebas estandarizadas que en las locales (B) [11]. Guskey y Gates (1985) reportan 0.78; Slavin (1990) reporta 0.27 (B) [12]. **El rango es amplio**: se dice "entre 0.27 y 0.78 según la revisión" (B). La cifra de 2 desviaciones de Bloom (1984) es un techo de tutoría uno a uno, no un efecto esperado en salón (B) [13].
- **Riesgo.** El cinturón se vuelve estatus entre niños. Hay anécdotas de promociones por presión y de "medios cinturones" (B, anécdota; el término "belt mill" no apareció en fuentes académicas).
- **Tarjeta A1 · "Cinturón privado de dominio".**
  - Maestro ve: por alumno y por PDA, un estado de dominio: "todavía no", "en camino" o "dominado". No hay colores de cinturón públicos.
  - Alumno recibe (papel): una línea de su ficha: "Lo que ya domino" con los PDA que el maestro firmó. Solo la suya.
  - Campo: `dominio?: Record<string, "todavia-no" | "en-camino" | "dominado">` por `pda` (campo `pda` ya propuesto en `07`, tabla D, fila NEM).
  - Esfuerzo: **piloto**.
- **Tarjeta A2 · "Examen de grado = demostración".**
  - Maestro ve: en la cuarta semana, 3 tareas de demostración con rúbrica de 3 niveles.
  - Alumno recibe (papel): la hoja de "jefe final" (§8.3). El alumno **explica** cómo lo hizo (como la kata: se muestra el procedimiento, no solo el resultado).
  - Campo: `RevisionPapel.tipo?: "practica" | "demostracion"`.
  - Esfuerzo: **piloto**.
- **Regla de diseño.** Reintento sin penalización y sin fecha límite individual: "todavía no" es un estado, no una nota.

---

## 5. Música

### 5.1 Método Suzuki
- **Mecanismo.** Repertorio acumulativo: cada sesión se repasa lo anterior antes de lo nuevo. Aprendizaje por escucha y repetición. Los padres acompañan.
- **Evidencia.** El artículo de The Conversation (McKenry, 2019) dice que la participación de los padres es central en Suzuki, que sus beneficios no son exclusivos del método y que no hay evidencia confiable de que el entrenamiento musical mejore el carácter (V) [15]. Una revisión sistemática de 2024 reporta resultados variables por edad (B) [16].
- **Riesgo.** Exige tiempo y formación de los padres; excluye a familias con menos tiempo. **Sinapsis no pide a los padres que califiquen** (`AGENTS.md`; 双减, cláusula 4, V; en el repo `investigacion/05` l.69). Se toma el repaso acumulativo y se descarta el padre-maestro.
- **Tarjeta M1 · "Repertorio que vuelve".**
  - Maestro ve: qué ejercicios de semanas anteriores volvieron al calentamiento y cuántos salieron bien.
  - Alumno recibe (papel): en el calentamiento, 1 ejercicio de hace 2 o 3 semanas con la marca "ya lo hice antes".
  - Campo: `RevisionPapel.repaso?: { temaOrigen: string; aciertos: number; total: number }`.
  - Esfuerzo: **piloto**.

### 5.2 Grados ABRSM
- **Mecanismo.** Examen por grado (1 a 8) con 4 partes: piezas, escalas, lectura a primera vista y audición. Cada parte tiene criterios escritos. Se evalúa contra el **estándar**, no contra otros candidatos (B) [17]. Las cifras de puntos salen de una guía secundaria; hay que revisar el programa vigente antes de citarlas (B).
- **Riesgo.** Las bandas de "distinción" o "mérito" se leen como ranking.
- **Tarjeta M2 · "Rúbrica de tres partes".**
  - Maestro ve: para cada alumno, 3 criterios con 3 niveles: **Entiende** (concepto), **Resuelve** (procedimiento), **Explica** (dice el porqué).
  - Alumno recibe (papel): la rúbrica con casillas ya marcadas por el maestro, en lenguaje de niño ("Ya sé decir por qué").
  - Campo: `Participacion.explicacion?: { nivel: 0|1|2|3; cita: string }` (ya propuesto en `07`, fila "Explicar el proceso") y `RevisionPapel.rubrica?: { entiende: 0|1|2; resuelve: 0|1|2; explica: 0|1|2 }`.
  - Esfuerzo: **piloto**.

### 5.3 Registro de práctica
- **Mecanismo.** Anotar qué practicas y cómo te fue. La práctica deliberada se enfoca en corregir errores.
- **Evidencia.** Macnamara, Hambrick y Oswald (2014): la práctica deliberada explica 21% de la varianza en música y 4% en educación (B) [18]. Importa, pero menos de lo que se decía. La práctica espaciada mejora la retención: Cepeda et al. (2006) analizan 317 experimentos (B) [19]; la cifra d = 0.40 que circula viene de un resumen de terceros (sin verificar).
- **Riesgo.** Si el registro lo lleva el padre, es vigilancia. Si cuenta días seguidos, causa culpa.
- **Tarjeta M3 · "Bitácora de dos preguntas, sin rachas".**
  - Maestro ve: nada diario. Solo lo que el alumno entrega en la ficha.
  - Alumno recibe (papel): al final de la ficha, dos renglones: "¿Qué me costó?" y "¿Qué hice distinto?".
  - Campo: `RevisionPapel.bitacora?: { costo: string; distinto: string }`. Texto libre, el modelo solo lo transcribe.
  - Esfuerzo: **hoy** en papel; campo **piloto**.

**Lo aterrizable:** M1 (repaso que vuelve), M2 (rúbrica con "explica") y M3 (bitácora sin rachas).

---

## 6. Ajedrez

- **Mecanismo.** Se aprende con **problemas** repetidos y con el **análisis de las propias partidas**. El rating ELO existe, pero es un ranking relativo entre jugadores: lo usamos solo como contraejemplo.
- **Evidencia.**
  - Problemas: el método Woodpecker usa un set fijo de más de 1,100 problemas que se repite en ciclos cada vez más rápidos (V) [21]. La regla de ciclos y mitades de tiempo viene solo de búsqueda; no encontré estudios que midan su efecto.
  - Análisis de partidas: Charness et al. (2005) hallaron que la práctica solitaria seria fue el mejor predictor del nivel (B) [22]. Gobet y Campitelli (2007) reportan una correlación de .42 entre horas de estudio solitario y habilidad, 18% de la varianza (B) [23]. Es correlacional, con jugadores adultos de torneo. No busqué evidencia sobre anotar la partida a mano ni sobre "problemas fallados con repetición espaciada" específicamente.
  - Ajedrez escolar: el meta-análisis de Sala y Gobet (2016) da g = 0.34 con 24 estudios (B) [24]; con grupo de control activo los efectos son modestos (B) [25]. El ensayo del EEF *Chess in Schools* (2016): 100 escuelas, 4,009 alumnos de 5.º de Inglaterra, 30 horas de clase; **sin evidencia de impacto positivo** en matemáticas, lectura ni ciencias (V) [20].
  - ELO: método de rating relativo, usado por FIDE desde 1970 (B) [26]. No encontré un estudio grande en primaria sobre rankings públicos. Los datos de tablas de posiciones están en §8.5.
- **Riesgo.** Vender ajedrez como "sube matemáticas". El ensayo británico lo desmiente. Y el ELO: una cifra única compara personas.
- **Tarjeta C1 · "Set fijo de problemas".**
  - Maestro ve: qué ejercicios de un set fijo (5 a 10) resolvió en el primer intento y cuáles en el segundo.
  - Alumno recibe (papel): los mismos 5 ejercicios en la semana 1 y en la semana 3, con la misma numeración. Cada uno con un recuadro "1.º intento / 2.º intento".
  - Campo: `RevisionPapel.ejercicios?: { numero: number; correcta: boolean; intento: 1 | 2 }[]` (extiende el campo `ejercicios[]` de `07`).
  - Esfuerzo: **piloto**.
- **Tarjeta C2 · "Planilla del error".**
  - Maestro ve: la causa que el alumno escribió **antes** de ver la hipótesis del modelo, junto a la hipótesis, con "confirmo / no / no sé".
  - Alumno recibe (papel): por cada error, "yo creo que me equivoqué porque…" y una casilla "no sé" válida.
  - Campo: `errores[].causaAlumno?: string | null`, `errores[].maestroConfirma?: boolean | null` (tabla D de `07`, fila "Causa del error").
  - Esfuerzo: **hoy** en papel (invariante de producto); campo **piloto**.
- **Tarjeta C3 · "Sin ELO" (restricción).** `Metricas` y el panel **no** exponen ningún número que ordene o compare alumnos. Esto es una regla de revisión de código, no una función.
  - Esfuerzo: **hoy**.

---

## 7. Scouts

- **Mecanismo.** Las insignias se ganan **cumpliendo requisitos** con evidencia y la firma de un adulto. En Scouting America, el consejero firma la "blue card" solo cuando **todos** los requisitos están cumplidos y no puede agregar ni quitar requisitos (B) [28]. En Scouts de México, los documentos hallados piden requisitos de especialidad y un número mínimo de especialidades por sección (4 en manada, 6 en tropa) (B) [27]; son de 2019 o anteriores y falta confirmar con la Asociación. No pude confirmar las etapas de "Adelanto". No busqué "Haz lo mejor que puedas".
- **Evidencia.** Una tesis de 2022 (no revisada por pares) halló que quienes tienen más insignias puntúan más alto en preparación profesional, curiosidad y confianza (B) [29]. Abramovich, Schunn y Higashi muestran que las insignias de **habilidad** se relacionan con motivación interna y las de participación casi no (B) [30]; es un estudio sobre sistemas tutoriales, no sobre Scouts.
- **Riesgo.** Coleccionar insignias por cantidad. Competir por quién tiene más.
- **Tarjeta S1 · "Insignia de dominio con firma".**
  - Maestro ve: por alumno, las insignias firmadas con su evidencia. No hay conteo de grupo.
  - Alumno recibe (papel): un recuadro "Mi insignia" en su ficha, con el PDA, la fecha y la firma del maestro. Es **su** hoja; no hay pared de insignias.
  - Campo: `insignias?: { pda: string; fecha: string; evidencia: string; firmadaPor: "maestro" }[]`. El modelo **sugiere** y el maestro firma (invariante).
  - Esfuerzo: **piloto**.
- **Regla de diseño.** La insignia certifica una **habilidad demostrada**, no asistencia ni cantidad de hojas.

---

## 8. Videojuegos sin pantalla

### 8.1 Rachas
- **Mecanismo.** Una racha crea una pérdida que evitar. Romperla pesa más que lo ganado por seguirla.
- **Evidencia.** Silverman y Barasch (2023, *Journal of Consumer Research* 49(6), siete estudios): destacar una racha intacta aumenta el compromiso posterior frente a destacar una rota (V, abstract) [31a]. Que permitir reparar la racha reduzca el abandono, y los porcentajes que circulan, vienen de blogs (B) [31]. Un ensayo aleatorizado de 2024 en una plataforma de matemáticas del Perú reportaría +2.8 puntos porcentuales por mostrar rachas (B, vía blog). No encontré estudios revisados por pares sobre "ansiedad por racha" en Duolingo.
- **Riesgo.** Culpa, trampa (marcar días sin hacer nada) y presión de casa. Contradice la regla de Sinapsis de una misión de unos 15 min, sin padres que califiquen.
- **Tarjeta V1 · "Regresos, no rachas".**
  - Maestro ve: "volvió 3 de las últimas 4 semanas". Sirve para planear, no para premiar.
  - Alumno recibe (papel): nada. No hay contador de días.
  - Campo: `Metricas.progreso?.regresos` = número de semanas con ficha en las últimas 4 (usa solo `fecha`).
  - Esfuerzo: **hoy**.

### 8.2 XP, puntos y niveles
- **Mecanismo.** Premios por completar tareas.
- **Evidencia.** Deci, Koestner y Ryan (1999, 128 estudios): las recompensas tangibles contingentes reducen la motivación libre; la retroalimentación positiva la sube (d ≈ 0.33) (B) [32]. Lepper, Greene y Nisbett (1973): preescolares que esperaban un premio dibujaron menos después (B) [33]. Mekler et al. (2017): puntos, niveles y tablas subieron la **cantidad** de tareas, no la motivación intrínseca (B) [34].
- **Riesgo.** Cambia la razón por la que el niño hace la tarea.
- **Decisión.** **Se descarta XP.** Lo que sustituye al punto es **información**: la nota de proceso (G6) y la marca propia (G4).

### 8.3 "Jefe final"
- **Mecanismo.** Una prueba que junta lo aprendido en el ciclo, sin ayuda. Es una **práctica de recuperación**.
- **Evidencia.** Roediger y Karpicke (2006): recordar mejora la retención a largo plazo más que releer (B) [35]. Bjork: el esfuerzo de recuperar mejora la retención aunque el desempeño inmediato baje (B) [36]. No investigué flow ni zona de desarrollo próximo.
- **Riesgo.** Convertirlo en examen con presión. La barra de vida y los efectos son decoración.
- **Tarjeta V2 · "Jefe final de recuerdo".**
  - Maestro ve: en la cuarta ficha, 3 tareas del bloque con rúbrica de 3 niveles (misma de A2 y M2).
  - Alumno recibe (papel): una hoja sin ayuda con 3 tareas del bloque y "todavía no / en camino / dominado". Sin puntaje.
  - Campo: `RevisionPapel.tipo = "demostracion"` (igual que A2).
  - Esfuerzo: **piloto**.

### 8.4 Gamificación en educación
- Sailer y Homner (2020): efectos pequeños pero significativos; cognitivo g = 0.49 (k = 19, N = 1,686), motivacional g = 0.36 (k = 16), conductual g = 0.25 (k = 9) (V) [37]. El efecto cognitivo se sostuvo en estudios más rigurosos; el motivacional menos.
- Bai, Hew y Huang (2020): g = 0.504 en 30 intervenciones (B) [38]. No pude confirmar si el nivel escolar fue un moderador significativo. Evidencia específica de primaria: escasa (est.).

### 8.5 Tablas de posiciones y vigilancia
- Hanus y Fox (2015, *Computers & Education* 80): 71 estudiantes universitarios; según el resumen de ACM, la gamificación bajó la motivación intrínseca y, a través de ella, las calificaciones finales (B) [39]. No se abrió el artículo; una fuente secundaria afirma lo contrario, y se usa el resumen. Es universidad, no primaria.
- UNESCO GEM 2023: la tecnología debe apoyar la interacción humana y no reemplazarla (V, página resumen) [40]. Las cifras de vigilancia que circulan (16% de países con ley de protección de datos educativos; 89% de 163 productos con capacidad de monitorear niños) vienen de un resultado de búsqueda (B) [41]; **no se citan** hasta abrir el informe.
- **Decisión.** Sin tablas, sin puntos visibles, sin cronómetros públicos. La hoja es del niño; el papel no registra clics ni tiempos.

**Mecánicas defendibles:** marca propia (G4), jefe final de recuerdo (V2), regresos (V1), insignia de habilidad firmada (S1). **Descartadas:** XP, niveles con ranking, tablas, rachas de días.

---

## 9. Evidencia sobre metas personales y comparación

| Idea | Qué se encontró | Marca | Límite |
|---|---|---|---|
| **Personal best (PB)** | Martin y Elliot (2016, *Educational Psychology* 36(7)) siguieron a 1,160 estudiantes de secundaria: las metas PB predijeron más motivación y compromiso un año después; las metas de desempeño tuvieron un papel "neutral o negativo". Definición de PB (Martin, 2006): meta específica, desafiante, autorreferenciada y de automejora; igualar o superar tu marca anterior. | (V) el estudio de 2016 [43]; (B) la definición de 2006 [42] | Estudios primarios de secundaria. No encontré tamaño de efecto ni meta-análisis de PB. El título exacto del artículo de 2006 no está confirmado. |
| **Mentalidad de crecimiento** | Sisk et al. (2018): meta-análisis con 273 estudios (N = 365,915) sobre la relación mentalidad-logro (relación pequeña, r ≈ .10) y 43 sobre intervenciones. Yeager et al. (2019, *Nature*): unos 12,490 alumnos de noveno grado; efecto pequeño, mayor en bajo rendimiento. Macnamara y Burgoyne (2023): el efecto pequeño desaparece al corregir el sesgo de publicación y no hay efecto significativo en los estudios de mejor calidad. | (B) [44][45][46] | **No hay cifra de efecto confirmada.** El d = 0.08 de las intervenciones que circula viene de otro meta-análisis (Burgoyne et al., 2020), no de Sisk. Las cifras de GPA de Yeager se contradicen entre fuentes (+0.03 en toda la muestra; +0.10 en bajo rendimiento); no se citan. Li y Bates (2019) no replicaron a Mueller y Dweck; Dweck y Yeager discuten el diseño. El elogio al proceso frente al elogio a la persona sigue en controversia. |
| **Comentarios frente a calificación** | Butler (1988): alumnos de 5.º y 6.º en Israel, tres condiciones; las calificaciones redujeron el interés y el desempeño y los comentarios centrados en la tarea no. Ryan y Deci (1989) cuestionan la interpretación. | (B) [47] | No encontré tamaño de efecto estandarizado. |
| **La retroalimentación puede dañar** | Kluger y DeNisi (1996): 131 estudios, 607 tamaños de efecto, d medio .41; **más de un tercio** de las intervenciones bajan el desempeño. | (B) [48] | Meta-análisis viejo; mezcla edades y tareas. |
| **Retroalimentación en general** | Hattie y Timperley (2007): d = 0.79 en 196 estudios. Wisniewski, Zierer y Hattie (2020): d = 0.48, y "se usa 0.48". | (V; en el repo) `investigacion/chihuahua/02`, l.285 | Hay heterogeneidad grande; el blog crítico a Hattie no se verificó. |
| **Comparación social** | Efecto "pez grande, estanque chico": Fang et al. (2018), 33 estudios, 56 tamaños de efecto, N = 1,276,838; β medio = −0.28 sobre el autoconcepto académico. | (V) [49] | β no es comparable con d. Moderadores: edad, lugar y dominio. |
| **Metacognición** | EEF: +8 meses, 355 estudios (V; en el repo, copia archive.org, `investigacion/chihuahua/02` l.99). | (V; en el repo) [50] | Algunas fuentes dan +7; la cifra del EEF se actualiza. |
| **Aprender de los errores** | Metcalfe (2017, *Annual Review of Psychology* 68): corregir un error ayuda, sobre todo si se tenía alta confianza en la respuesta equivocada ("hipercorrección"). | (B) [51] | Es revisión narrativa. La versión con universitarios de Wong (2023) está en `investigacion/05` l.185 (V; en el repo). |
| **Tarea en primaria** | Cooper, Robinson y Patall (2006): el abstract reporta una influencia positiva de la tarea en el logro en los estudios de EE. UU. desde 1987. La relación casi nula en primaria (r ≈ .05, frente a ≈ .20 en secundaria) viene de resúmenes de búsqueda. | (B) [52]; las cifras de r (sin verificar) | Pocos estudios de primaria. No prueba que no sirva. No se usa en el pitch. |

**Lectura para Sinapsis.** Tres decisiones salen de aquí: (1) la marca propia es una meta **de dominio**, no de desempeño; (2) la nota del maestro es **comentario**, no calificación; (3) el panel **no compara** alumnos, porque la comparación social tiene un costo medido y la mejor evidencia de efecto positivo (retroalimentación) también advierte que mal hecha daña.

---

## 10. La propuesta concreta

### 10.1 La ficha de entrenamiento (papel, semanal)

**Qué es.** Una hoja carta, por alumno, impresa cada semana por el panel. Se llena en clase (para 1.° y 2.° nada se escribe en casa: 双减, V; en el repo `investigacion/05` §1.4). Es del alumno. Se llama **"Mi entrenamiento"**. Reutiliza el mecanismo de `HojasImprimibles` (`app/panel/page.tsx`), que ya imprime las misiones. Diseño visual: Aldo.

**Cara 1 · Mi entrenamiento (escribe el alumno)**

| # | Sección | Qué trae impreso | Qué escribe el alumno |
|---|---|---|---|
| 1 | **Encabezado** | Nombre, semana, código corto (`mateo-s4`), cuatro cuadros negros en las esquinas. | Nada. (Comprueba su nombre.) |
| 2 | **Calentamiento** (G2, M1) | 2 preguntas del tema pasado; 1 ejercicio de hace 2 o 3 semanas. | Respuestas. |
| 3 | **Mi marca** (G4) | "Mi marca anterior: 4/10." (la calcula el sistema). | Cuenta sus aciertos al final y los anota. Marca "superé / igual / todavía no". |
| 4 | **Serie de la semana** (G1, C1) | 5 ejercicios numerados, con una pista menos que la semana anterior. | Respuesta. Antes de corregir: cara de confianza (😟 😐 🙂) y "no sé" válido. |
| 5 | **Planilla del error** (C2) | Por cada ejercicio fallado: "Yo creo que me equivoqué porque…" | La causa, **antes** de ver la hipótesis. "No sé" cuenta como respuesta. |
| 6 | **¿Cuánto me costó?** (G7) | Regla de caritas 0 a 10. | Marca una. |
| 7 | **Mi meta y mi misión** | Título de la misión (de `Analisis`). Tres metas posibles y un renglón libre. | Marca meta. Anota "la hice / a medias / no pude" (las tres son respuestas válidas). Dibuja o dice la evidencia (sin escritura en casa en 1.° y 2.°). |
| 8 | **Bitácora** (M3) | "¿Qué me costó?" y "¿Qué hice distinto?". | Dos renglones. |

**Cara 2 · Notas del entrenador (escribe el maestro)**

| # | Sección | Qué escribe el maestro |
|---|---|---|
| 9 | **Hipótesis del error** | Por cada error: ✓ confirmo, ✗ no, ? no sé. Invariante: el tipo de error es una hipótesis que el maestro confirma. |
| 10 | **Nota del entrenador** (G6) | 2 renglones: lo que hizo bien (proceso) y su siguiente paso. Sin calificación sola. |
| 11 | **Escalón** (G1) | ↑ sube, = igual, ↓ baja para la próxima ficha. |
| 12 | **Insignia** (S1) | Si el alumno demostró un PDA: PDA, fecha y firma. |
| 13 | **Jefe final** (V2, A2), solo en la cuarta ficha | Tres tareas de demostración, con "todavía no / en camino / dominado". |

**Ciclo.** Semanas 1 a 3: ficha normal, el escalón sube o se mantiene. Semana 4: ficha de **repaso y jefe final** (G3). En 8 semanas, dos ciclos. Coincide con el piloto que pide `alcance.md`. Duración de llenado: por probar en el piloto (sin verificar).

**Cómo regresa al sistema.** Una foto por cara, con la hoja sobre la mesa, luz natural y los cuatro cuadros de las esquinas visibles. **Sin fotos del niño** (`AGENTS.md`). El navegador reduce a JPEG ~0.8 y lado largo ≤ 2,576 px (límite de Claude, `AGENTS.md`). Una cara por petición, porque el cuerpo máximo de Vercel es 4.5 MB (`AGENTS.md`). Entra por `/revision`; el modelo lee las casillas y devuelve `RevisionPapel`, con `aciertos`, `errores[]`, `causaAlumno`, `confianzaAntes` y `esfuerzo`. El maestro revisa en pantalla y firma. El modelo **no** decide la calificación final. Los cuadros de esquina y el código corto son una propuesta (est.); su utilidad para leer la hoja hay que probarla.

**Privacidad.** La ficha se queda con el alumno y con el maestro. Se imprime por alumno, sin tablas del grupo. Sin voz ni cámaras.

### 10.2 Las tres métricas de progreso

Se calculan con datos que ya existen: `fecha`, `aciertos/total`, `errores[].tipo`, `intervenciones` y `calidad`. Cada una compara a un alumno **solo contra sí mismo**. Con menos de 2 puntos no hay métrica: se muestra "aún no hay con qué comparar", nunca 0.

Datos de Mateo (`lib/demo.ts`): las hojas del 20 y del 27 de noviembre y las dos clases **son reales del demo**. Las filas marcadas **(ficticia)** son para ilustrar; no son datos.

| Hoja | `fecha` | Aciertos | p | Errores (`tipo`) | Clase: intervenciones y `calidad` |
|---|---|---|---|---|---|
| 1 | 20-nov | 3/10 | 0.3 | Representación, Comparación | 3, parcial |
| 2 | 27-nov | 4/10 | 0.4 | Comparación, Representación | 4, parcial |
| 3 (ficticia) | 4-dic | 6/10 | 0.6 | Comparación | 3, parcial |
| 4 (ficticia) | 11-dic | 7/10 | 0.7 | Comparación | 3, correcta |

#### M1 · Mi marca (papel)
- **Fórmula.** Para cada hoja i (varias del mismo día se promedian, como en `lineaDeTiempo`):
  `p_i = aciertos_i / total_i`
  `marcaPrevia_n = max(p_1 … p_(n−1))`
  `avance_n = p_n − marcaPrevia_n`
  `desdeInicio_n = p_n − p_1`
- **Etiqueta** (umbrales (est.); con total = 10, un ejercicio vale 0.1, por eso 0.2 es el mínimo para llamar "marca nueva"): `avance ≥ +0.2` → **nueva mejor marca**. `−0.2 < avance < +0.2` → **a la par**. `avance ≤ −0.2` → **semana pesada** (pide hablar con él; no es alarma). Comparar con tolerancia de 1e-9 por redondeo.
- **Mateo.**

| Hoja | p | marcaPrevia | avance | Etiqueta | desdeInicio |
|---|---|---|---|---|---|
| 1 | 0.3 | — | — | línea base | — |
| 2 | 0.4 | 0.3 | +0.1 | a la par | +0.1 |
| 3 (ficticia) | 0.6 | 0.4 | +0.2 | **nueva mejor marca** | +0.3 |
| 4 (ficticia) | 0.7 | 0.6 | +0.1 | a la par | +0.4 |

  Lectura para el maestro: "Mateo pasó de 3 a 7 aciertos de 10 en tres semanas (ficticio); su marca de la semana 3 se sostiene."
- **Qué reemplaza.** `avancePapel` (`app/_lib/progreso.ts:48`) compara solo primer y último valor.

#### M2 · Errores que se van
- **Fórmula.** Para cada `tipo` t, `E_i(t) = 1` si t aparece en la hoja i. Con las últimas 3 hojas:
  - **persistente**: t aparece en al menos 2 de las últimas 3 y en la última.
  - **superado**: t apareció alguna vez antes y no aparece en las 2 hojas más recientes (se necesitan 3 hojas).
  - **nuevo**: aparece en la última y nunca antes.
  - Con menos de 3 hojas: se muestra "se repite (2 de 2)" sin etiqueta.
- **Mateo.** Hoy, con datos reales: Comparación 2 de 2 y Representación 2 de 2 ("se repite"). Con las hojas 3 y 4 (ficticias): **Representación → superado** (ausente en las hojas 3 y 4). **Comparación → persistente** (4 de 4; la confusión "denominador mayor = fracción mayor" del diagnóstico). Eso orienta la misión: reforzar Comparación.
- **Hipótesis, no veredicto.** Cada etiqueta se muestra como "el modelo sugiere" y el maestro la confirma. Si el maestro marca ✗ en la hipótesis (cara 2 de la ficha), ese error no cuenta.
- **Condición técnica.** `errores[].tipo` es una cadena libre generada por el modelo. Para que M2 compare entre semanas hace falta una **lista cerrada** (Representación, Comparación, Lectura, Cálculo…) en el schema, o un mapa de sinónimos en `lib/almacen.ts`. Los datos del demo usan hoy tres valores consistentes. Es un cambio a `lib/tipos.ts` (compartido): se pide a Walter y Aldo.
- **Qué reemplaza.** `erroresDe` (`app/_lib/progreso.ts:55`) cuenta veces en total; no distingue lo viejo de lo reciente.

#### M3 · Voz con calidad
- **Fórmula.** Por clase s: `q_s = peso(calidad)`, con `correcta = 1`, `parcial = 0.5`, `incorrecta = 0` (mismos pesos que `calcularMetricas`; promedio si hay varias participaciones). Con n clases:
  `base_n = promedio(q_1 … q_(n−1))`
  `mejoraVoz_n = q_n − base_n`
  Las **intervenciones no se premian**: hablar más no es el objetivo (un alumno `callado-bien` no es un problema). Solo dan contexto, y la frase textual (`evidencia`) es lo que el maestro lee.
- **Mateo.** `q` = 0.5, 0.5, 0.5, 1.0 (las dos primeras reales; la tercera y la cuarta ficticias). En la clase 4: `base = 0.5`, `mejoraVoz = +0.5`. Cita ficticia en la clase 4: "Un cuarto es más chico porque el pedazo sale de partir en más partes."
- **Trayecto de cuadrante.** Con las funciones existentes y **sin cambiar código**: `calcularMetricas(sesionesDeLaSemana, revisionesDeLaSemana)` por ventana. Hoja 2 de Mateo: `parece-que-entiende` (4 intervenciones, 0.4). Hoja 4 (ficticia): `domina` (3 intervenciones, 0.7). El promedio de las 4 hojas es 0.5, así que el cálculo global lo deja en `parece-que-entiende`: un cuadrante global esconde ese avance. Cuidado: el corte en 0.7 es un precipicio; un solo ejercicio mueve al alumno de cuadrante. Por eso se muestra el trayecto junto a M1, no solo el cuadrante.

**Resumen para Walter (propuesta, no implementada).**

```ts
// lib/almacen.ts (propuesta)
export type ProgresoAlumno = {
  alumnoId: string;
  hojas: number;                       // hojas con total > 0
  marcaPrevia: number | null;          // M1
  avance: number | null;               // M1
  desdeInicio: number | null;          // M1
  etiquetaMarca: "linea-base" | "nueva-marca" | "a-la-par" | "semana-pesada" | null;
  errores: { tipo: string; estado: "se-repite" | "persistente" | "superado" | "nuevo"; hojasConEl: number }[]; // M2
  mejoraVoz: number | null;            // M3
  regresos: number;                    // semanas con ficha en las últimas 4 (usa fecha)
};
export function calcularProgreso(sesiones: SesionClase[], revisiones: RevisionPapel[]): ProgresoAlumno[];
```

Campos nuevos en `lib/tipos.ts` (todos opcionales, para no romper nada): `causaAlumno`, `maestroConfirma`, `confianzaAntes`, `esfuerzo`, `escalon`, `calentamiento`, `rubrica`, `notaMaestro`. Cinco de ellos ya están propuestos en `07`, tabla D.

### 10.3 Cómo se ve en el panel (sin rankings)

**Principio.** El panel muestra **un alumno a la vez contra su propio pasado**. No existe una vista que ponga dos alumnos en la misma gráfica ni una lista ordenada por rendimiento.

```
Mateo · 3.° B                                  Fracciones (Semana 4)
┌─ Mi marca (papel) ─────────────────────────────────────────────┐
│  100% ┤                                                        │
│   70% ┤                                          ●  a la par   │
│   60% ┤                                 ●  nueva mejor marca   │
│   40% ┤                    ●                                   │
│   30% ┤          ●  línea base                                 │
│       └──── 20-nov ── 27-nov ── 4-dic ── 11-dic ───────────────┘
│  Desde su primera hoja: +4 de 10 (ficticio)
├─ Errores ──────────────────────────────────────────────────────┤
│  Comparación        persistente (4 de 4)  → misión de esta semana
│  Representación     superado (ausente en las 2 últimas)
│  (el modelo sugiere; tú confirmas)
├─ Voz ──────────────────────────────────────────────────────────┤
│  Dijo: "Un cuarto es más chico porque el pedazo sale de        │
│  partir en más partes." (parcial → correcta)
│  Trayecto: parece-que-entiende  →  domina
├─ Regresos: volvió 4 de las últimas 4 semanas ──────────────────┤
└────────────────────────────────────────────────────────────────┘
```

**Reglas para Aldo (diseño) y Walter (datos):**

1. **Orden fijo.** Los alumnos salen en el orden de la lista del grupo. Nunca por marca, por avance ni por cuadrante dentro de una lista.
2. **Una serie por gráfica.** Cada gráfica tiene su propia escala de 0 a 100% y solo la serie del alumno. **Sin línea de grupo.** `promedioGrupo` (`app/_lib/progreso.ts:33`) existe; se recomienda no dibujarlo junto a un alumno: una línea de promedio pone a la mitad "debajo". Si hace falta una vista del grupo, que sea de **dudas y errores** (qué explicar mañana), no de personas.
3. **Poco que comparar = nada que mostrar.** Con una sola hoja: "aún no hay con qué comparar".
4. **Lenguaje de hipótesis.** "A la par", "semana pesada", "el modelo sugiere". Nunca "estancado", "retraso" ni "bajo".
5. **Sin semáforo comparable.** La "semana pesada" no es roja. Sin una paleta de bueno y malo que dé la apariencia de un orden.
6. **Sin exportar tablas.** El Word (`/api/papeleo`) trae una página por alumno. No hay una tabla con todas las marcas.
7. **Regresos para planear, no para premiar.** El alumno no ve el número.
8. **El maestro manda.** Puede ocultar una etiqueta o corregir un error. Nada va al alumno sin que el maestro lo firme.

**Qué se calcula hoy y qué espera:**

| Tarjeta | Esfuerzo | Depende de |
|---|---|---|
| G4 Mi mejor marca, M1 | **hoy** | `fecha`, `aciertos`, `total` |
| V1 Regresos | **hoy** | `fecha` |
| C3 Sin ELO | **hoy** | revisión de código |
| Trayecto de cuadrante (M3) | **hoy** | `calcularMetricas` por ventana |
| G6 Nota del entrenador, M3 bitácora, C2 Planilla (en papel) | **hoy** | solo el papel |
| M2 Errores que se van | **piloto** | lista cerrada de `tipo` |
| G1 Escalón, G2 Calentamiento, G7 Esfuerzo, C1 Set fijo, M1 Repertorio | **piloto** | campos nuevos y prompt de `/api/revision` |
| A1 Cinturón privado, S1 Insignia, A2 y V2 Jefe final, G3 Ciclo 3 + 1, M2 Rúbrica | **piloto** | `pda` en el schema y rúbrica |
| Escalón automático por modelo | **visión** | historial largo y calibración con maestros |

---

## Para el pitch

**Sí (con la fuente a la mano):**
- "Comparamos a cada alumno solo contra sí mismo." Respaldo: efecto "pez grande, estanque chico" β = −0.28 (Fang et al., 2018, 33 estudios) (V) [49]. Las tablas de posiciones [39] quedan como apoyo secundario (B).
- "La retroalimentación funciona, pero mal hecha daña." Respaldo: d = 0.48 en 435 estudios (V; en el repo) y Kluger y DeNisi: más de un tercio de las intervenciones bajan el desempeño (B) [48].
- "La metacognición suma +8 meses (EEF)." (V; en el repo, `docs/datos/evidencia_intervenciones.csv` l.36: copia archive.org; la página viva dio 403 y otra versión dice +7. Releer antes de decirlo.)
- "El ajedrez no prometió matemáticas: lo medimos con 4,009 alumnos y no hubo efecto" (V) [20]. Sirve para mostrar que no vendemos milagros.
- "No hay XP ni rachas: usamos la marca propia y el 'jefe final' de recuerdo." Respaldo: Deci et al. (1999) (B) [32] y Roediger y Karpicke (2006) (B) [35].

**No decir:**
- "La mentalidad de crecimiento mejora las calificaciones." Efecto pequeño y debatido, sin cifra confirmada [44][45][46].
- "Los récords personales mejoran el logro." Solo hay estudios de secundaria (B) [43].
- "La tarea en primaria no sirve." Evidencia escasa; no es prueba de ausencia [52].
- Cualquier cifra marcada (B), (est.) o (sin verificar) como hecho. Tampoco las cifras de vigilancia de UNESCO [41].
- "Sinapsis mejora el aprendizaje un X%." No tenemos un estudio propio. Lo que sí podemos decir es que el **piloto de 8 semanas** lo medirá.

---

## Pendiente

- Fuentes sin abrir (todo lo (B)): ACSM 2009 y 2026, meta-análisis FIFA 11+ (PMC bloqueado), textos originales de Ames, Nicholls, Robertson, Kulik, Macnamara, Deci, Mekler, Hanus y Fox, el programa vigente de ABRSM, el Kodokan y los documentos de Scouts de México. Hay que abrirlos antes de usar una cifra en el pitch.
- No busqué: Hamari 2014, Zainuddin 2020, Landers, flow, zona de desarrollo próximo ni Festinger (1954).
- La ficha y los umbrales de M1 son diseño nuestro, sin validación. El piloto de 8 semanas es el lugar para calibrar el 0.2 y el 3 de las últimas 3 hojas.
- Faltan por confirmar con Walter: lista cerrada de `tipo`, campos de la ficha en `RevisionPapel` y el prompt de `/api/revision` para leer la ficha completa. Con Aldo: el diseño de la ficha y las reglas de la §10.3.
- Nota de coherencia: `alcance.md` todavía dice que `investigacion/05` "espera"; ese archivo ya existe.

---

## Fuentes

Todas consultadas el 2026-11-28.

**Gimnasio y deporte**
- [1] ACSM. "Progresión en entrenamiento de resistencia", 2009. https://acsm.org/wp-content/uploads/2025/01/Progression-Models-in-Resistance-Training-for-Healthy-Adults.pdf (consultado 2026-11-28) (B; 403)
- [2] Resumen de IDEA: https://www.ideafit.com/progression-models-in-resistance-training-for-healthy-adults/ (consultado 2026-11-28) (B)
- [3] Meta-análisis FIFA 11+ Kids, 2022: https://pubmed.ncbi.nlm.nih.gov/36231344/ (consultado 2026-11-28) (B)
- [4] Revisión de periodización, 2026: https://pmc.ncbi.nlm.nih.gov/articles/PMC12999919/ (consultado 2026-11-28) (V)
- [5] Harries et al., 2015: https://www.ovid.com/jnls/nsca-jscr/abstract/10.1519/jsc.0000000000000712~systematic-review-and-meta-analysis-of-linear-and-undulating?redirectionsource=fulltextview (consultado 2026-11-28) (B)
- [6] Resumen del meta-análisis de automonitoreo, BJSM 2022: https://www.2minutemedicine.com/self-monitoring-of-physical-activity-may-be-enhanced-through-additional-interventions/ (consultado 2026-11-28) (V)
- [7] Clima de maestría en fútbol juvenil: https://www.researchgate.net/publication/321742722_A_Conditional_Process_Analysis_of_the_Coach-Created_Mastery_Climate_Task_Goal_Orientation_and_Competence_Satisfaction_in_Youth_Soccer_The_Moderating_Role_of_Controlling_Coach_Behavior (consultado 2026-11-28) (B)
- [8] Escala OMNI, caminar y correr: https://pubmed.ncbi.nlm.nih.gov/11782659/ (consultado 2026-11-28) (B)

**Artes marciales y música**
- [9] Lakes y Hoyt, 2004: https://www.researchgate.net/publication/222414629_Promoting_self-regulation_through_school-based_martial_arts_training (consultado 2026-11-28) (B)
- [10] Revisión sistemática de artes marciales en primaria: https://sportpedagogy.org.ua/index.php/ppcs/article/view/3752 (consultado 2026-11-28) (B)
- [11] Kulik, Kulik y Bangert-Drowns, 1990: https://www.uky.edu/~gmswan3/575/kulik_kulik_Bangert-Drowns_1990.pdf (consultado 2026-11-28) (B)
- [12] Guskey, Slavin: https://files.eric.ed.gov/fulltext/ED382567.pdf (consultado 2026-11-28) (B)
- [13] Bloom, 1984: https://www.educationnext.org/two-sigma-tutoring-separating-science-fiction-from-science-fact/ (consultado 2026-11-28) (B)
- [14] Requisitos de grado en judo: https://www.britishjudo.org.uk/wp-content/uploads/2025/07/Dan-Grade-Promotion-Syllabus-July-2025-V2.pdf (consultado 2026-11-28) ; https://www.usatkj.org/minimum-age--time-in-grade-standards.html (consultado 2026-11-28) (B)
- [15] McKenry, The Conversation, 2019: https://theconversation.com/does-the-suzuki-method-work-for-kids-learning-an-instrument-parental-involvement-is-good-but-other-aspects-less-so-111995 (consultado 2026-11-28) (V)
- [16] Revisión sistemática del método Suzuki, 2024: https://journals.sagepub.com/doi/10.1177/21582440241297265 (consultado 2026-11-28) (B)
- [17] Guía de exámenes ABRSM (secundaria): https://www.newschool.ie/wp-content/uploads/2018/08/Your-Guide-to-ABRSM-Music-Exams.pdf (consultado 2026-11-28) (B)
- [18] Macnamara, Hambrick y Oswald, 2014: https://gwern.net/doc/psychology/2014-macnamara.pdf (consultado 2026-11-28) (B)
- [19] Cepeda et al., 2006: https://www.yorku.ca/ncepeda/publications/CPVWR2006.html (consultado 2026-11-28) (B)

**Ajedrez y scouts**
- [20] EEF. "Chess in Primary Schools" (registro ERIC). https://eric.ed.gov/?id=ED581100 (consultado 2026-11-28) (V)
- [21] *The Woodpecker Method*: https://forwardchess.com/product/the-woodpecker-method (consultado 2026-11-28) (V)
- [22] Charness et al., 2005: https://clinica.ispa.pt/sites/default/files/11_-_the_role_of_dp_in_chess_expertise.pdf (consultado 2026-11-28) (B)
- [23] Gobet y Campitelli, 2007: https://bura.brunel.ac.uk/bitstream/2438/611/1/Gobet_DevPsyc_Final.pdf (consultado 2026-11-28) (B)
- [24] Sala y Gobet, 2016: https://www.semanticscholar.org/paper/Do-the-benefits-of-chess-instruction-transfer-to-A-Sala-Gobet/4170854b9cca54f19950a98ac689874050ba509c (consultado 2026-11-28) (B)
- [25] Sala y Gobet, 2017: https://link.springer.com/article/10.3758/s13420-017-0280-3 (consultado 2026-11-28) (B)
- [26] Sistema de rating Elo: https://en.wikipedia.org/wiki/Elo_rating_system (consultado 2026-11-28) (B)
- [27] ASMAC. "Manual de uniforme ASMAC" (fecha incierta). https://anasmac.org/wp-content/uploads/2021/12/FS_034-Manual-del-uniforme-ASMAC.pdf (consultado 2026-11-28) (B; 403)
- [28] Scouting America. "Guía de Scouting America". https://filestore.scouting.org/filestore/pdf/gta-section-7.pdf (consultado 2026-11-28) (B; PDF ilegible)
- [29] Tesis sobre insignias, 2022: https://eric.ed.gov/?id=ED621491 (consultado 2026-11-28) (B)
- [30] Abramovich, Schunn y Higashi: https://www.lrdc.pitt.edu/SCHUNN/papers/Abramovich-Schunn-Higashi.pdf (consultado 2026-11-28) (B)

**Gamificación**
- [31a] Silverman y Barasch, 2023, *Journal of Consumer Research* 49(6), 1095–1117: https://academic.oup.com/jcr/article/49/6/1095/6623414 (consultado 2026-11-28) (V, abstract)
- [31] Rachas: https://mobbin.com/blog/streaks-are-about-losing-a-study-of-859-streak-designs (consultado 2026-11-28) ; https://yukaichou.com/gamification-study/master-the-art-of-streak-design-for-short-term-engagement-and-long-term-success/ (consultado 2026-11-28) (B; blogs que citan el estudio)
- [32] Deci, Koestner y Ryan, 1999: https://pubmed.ncbi.nlm.nih.gov/10589298 (consultado 2026-11-28) (B)
- [33] Lepper, Greene y Nisbett, 1973: https://files.eric.ed.gov/fulltext/ED084210.pdf (consultado 2026-11-28) (B)
- [34] Mekler et al., 2017: https://www.researchgate.net/publication/264310429_Do_points_levels_and_leaderboards_harm_intrinsic_motivation_An_empirical_analysis_of_common_gamification_elements (consultado 2026-11-28) (B)
- [35] Roediger y Karpicke, 2006: https://journals.sagepub.com/doi/abs/10.1111/j.1745-6916.2006.00012.x (consultado 2026-11-28) (B)
- [36] Bjork. "Dificultades deseables". https://researchschool.org.uk/durrington/news/bjorks-desirable-difficulties (consultado 2026-11-28) (B)
- [37] Sailer y Homner, 2020: https://eric.ed.gov/?id=EJ1245270 (consultado 2026-11-28) (V)
- [38] Bai, Hew y Huang, 2020: https://files.eric.ed.gov/fulltext/EJ1312894.pdf (consultado 2026-11-28) (B)
- [39] Hanus y Fox, 2015, *Computers & Education* 80, 152–161: https://linkinghub.elsevier.com/retrieve/pii/S0360131514002000 (consultado 2026-11-28) (B; no abierto; DOI 10.1016/j.compedu.2014.08.019). Primero se leyó un trabajo de estudiantes de NTNU que lo resume (no es el original): https://www.ntnu.edu/documents/139799/1279149990/04+Article+Final_camildah_fors%C3%B8k_2017-12-06-13-53-55_TPD4505.Camilla.Dahlstr%C3%B8m.pdf (consultado 2026-11-28)
- [40] UNESCO. "Informe GEM 2023, página resumen". https://www.unesco.org/en/articles/2023-global-education-monitoring-report-technology-education-tool-whose-terms (consultado 2026-11-28) (V)
- [41] UNESCO. "Informe GEM 2023, resumen en PDF". https://www.unesco.at/fileadmin/Redaktion/Bildung/2023GE-Report_TechEd_Summary.pdf (consultado 2026-11-28) (B; cifras sin verificar)

**Metas personales y comparación**
- [42] Martin (2006), "Personal bests (PBs): A proposed multidimensional model and empirical analysis", *British Journal of Educational Psychology* 76(4), 803–825 (B; no encontré URL ni el texto). No confundir con Martin (2011), "Personal best (PB) approaches to academic development", *Educational Practice and Theory* 33(1), 93–99 (B).
- [43] Martin y Elliot (2016), *Educational Psychology* 36(7), 1282–1299: https://eric.ed.gov/?id=EJ1106874 (consultado 2026-11-28) (V, abstract). Del mismo equipo, *Learning and Individual Differences* 45, 222–227: https://www.sciencedirect.com/science/article/abs/pii/S1041608015300376 (consultado 2026-11-28) (B).
- [44] Sisk et al. (2018), *Psychological Science* 29(4), 549–571: https://doi.org/10.1177/0956797617739704 (consultado 2026-11-28) (B; 403). Cifras de estudios y de N desde Semantic Scholar (B).
- [45] Yeager et al. (2019), *Nature* 573, 364–369: https://doi.org/10.1038/s41586-019-1466-y (consultado 2026-11-28) (B; no abierto).
- [46] Macnamara y Burgoyne (2023), *Psychological Bulletin* 149(3–4), 133–173: https://doi.org/10.1037/bul0000352 (consultado 2026-11-28) (B; no abierto). Las cifras de estudios y de d no se confirmaron en una segunda búsqueda; no se citan.
- [47] Butler (1988), *British Journal of Educational Psychology* 58, 1–14: https://eric.ed.gov/?id=EJ380489 (consultado 2026-11-28) (B) ; https://bpspsychub.onlinelibrary.wiley.com/doi/10.1111/j.2044-8279.1988.tb00874.x (consultado 2026-11-28) (B; 403)
- [48] Kluger y DeNisi (1996), *Psychological Bulletin* 119(2), 254–284: https://doi.apa.org/doi/10.1037/0033-2909.119.2.254 (consultado 2026-11-28) (B; fragmento de abstract)
- [49] Fang et al. (2018), *Frontiers in Psychology*: https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2018.01569/full (consultado 2026-11-28) (V, abstract: 33 estudios, 56 tamaños de efecto, N = 1,276,838, β medio = −0.28)
- [50] EEF. "Metacognición y autorregulación". https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/metacognition-and-self-regulation (consultado 2026-11-28) (B; 403). La cifra de +8 meses y 355 estudios es (V; en el repo): `docs/datos/evidencia_intervenciones.csv` l.36.
- [51] Metcalfe (2017), *Annual Review of Psychology* 68, 465–489: https://doi.org/10.1146/annurev-psych-010416-044022 (consultado 2026-11-28) (B; 403)
- [52] Cooper, Robinson y Patall (2006), *Review of Educational Research* 76(1), 1–62: https://eric.ed.gov/?id=EJ751143 (consultado 2026-11-28) (B)

**Archivos del repo usados**
- `docs/investigacion/05-china-ciclo-completo-primaria-y-universidad.md` l.69 (双减, cláusulas 4 y 5) y l.185 (Wong, 2023).
- `docs/investigacion/07-necesidades-y-competencias-del-alumno.md`, tabla D.
- `docs/investigacion/chihuahua/02_modelos_internacionales_y_evidencia.md` l.99 (EEF metacognición, +8 meses) y l.285 (Hattie y Timperley; Wisniewski, Zierer y Hattie). Con sus URLs ya verificadas en el repo (yo no las abrí): https://assess.ucr.edu/sites/default/files/2019-02/hattietimperley_2007.pdf y https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2019.03087/full (`docs/datos/evidencia_intervenciones.csv` l.50–51).
- `lib/almacen.ts`, `lib/tipos.ts`, `lib/demo.ts`, `app/_lib/progreso.ts`, `app/panel/page.tsx`.
