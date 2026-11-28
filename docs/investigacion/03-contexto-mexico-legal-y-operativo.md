# 03 — Contexto México y Chihuahua: restricciones legales, curriculares y operativas de Sinapsis

Fecha de corte: 2026-11-28. **No es asesoría legal**: es una lectura de textos oficiales hecha por el equipo; antes de operar con escuelas reales debe revisarla un abogado. Convención: los datos con cita [n] los abrí yo (leyes en diputados.gob.mx, DOF, SEP, INEGI, términos de los proveedores). Lo que no pude comprobar va marcado "(sin verificar)". Material general ya existente: "ver investigación de planes y privacidad" [1][2].

## Resumen en 5 líneas

1. Una escuela pública es "sujeto obligado": aplica la LGPDPPSO (no la LFPDPPP), la autoridad federal ahora es la Secretaría Anticorrupción y Buen Gobierno, y enviar voz y hojas de menores a servidores en EE. UU. exige contrato, aviso de privacidad y, en rigor, consentimiento del tutor [3][4].
2. Con el nivel gratuito de Gemini, Google puede usar el contenido y revisores humanos lo pueden leer; sus propios términos dicen "no envíes información sensible, confidencial o personal". Para cualquier piloto con alumnos, la llave debe ser de pago (proyecto con facturación) [7].
3. Desde el 3-nov-2026 los celulares de los alumnos están restringidos todo el día en primaria (Acuerdo 09/09/26); no regula al maestro, pero hay que grabar con aviso a la comunidad y sin salir del marco "pedagógico" [5][6].
4. El esquema usa terminología del plan 2017: en la NEM el elemento curricular es el **PDA** (Proceso de Desarrollo de Aprendizaje), no "aprendizaje esperado"; hay que cambiar `aprendizajeEsperado` por `pda` y agregar contenido, fase y ejes [10][11].
5. Chihuahua tiene escuelas sin internet, mucha primaria multigrado/indígena y grupos pequeños: el producto debe funcionar con conexión mala (subir al llegar a casa) y sin asumir español nativo ni atribuir por voz [12][13][14].

---

## 1. Protección de datos de menores

**Qué ley aplica.** Ambas leyes se publicaron el 20-mar-2025 y la copia que leí incluye reformas hasta el DOF 14-11-2025 [3][4].

| Quién trata los datos | Ley | Autoridad |
|---|---|---|
| Escuela o empresa privada | LFPDPPP [3] | "Secretaría" = Secretaría Anticorrupción y Buen Gobierno (art. 2 fr. XV) [3] |
| Escuela pública / secretaría estatal (sujeto obligado) | LGPDPPSO [4] + ley estatal de Chihuahua [8] | Federal: la misma Secretaría (art. 3 fr. XXVI) [4]. Estatal: el organismo garante del estado [8] |
| Sinapsis, si procesa por cuenta de la escuela | "persona encargada" | Contrato obligatorio (LGPDPPSO art. 53) [4] |

El INAI desapareció y sus funciones de datos personales pasaron a esa Secretaría (transitorios de la LFPDPPP) [3]. La ley estatal que leí tiene "Última Reforma P.O.E. 2017" y todavía nombra al INAI; si hubo armonización posterior no la verifiqué [8].

**Datos sensibles y consentimiento.**
- LFPDPPP art. 2 fr. VI define sensibles como los que afectan la esfera más íntima o pueden dar pie a discriminación; la lista es "enunciativa más no limitativa" e incluye origen étnico y estado de salud [3]. Un diagnóstico de rezago o de posible dificultad de aprendizaje no está listado, pero conviene tratarlo como sensible (criterio prudencial nuestro, sin verificar con la autoridad).
- Art. 8 LFPDPPP: datos sensibles requieren consentimiento expreso y por escrito [3]. LGPDPPSO art. 7: por regla general no se tratan sin consentimiento expreso [4].
- Menores: la LFPDPPP no fija edad de consentimiento; la LGPDPPSO remite a las reglas de representación del derecho civil y privilegia el interés superior de la niñez (art. 7 y el párrafo sobre menores) [4]. Es decir: firma de madre, padre o tutor.
- LGDNNA art. 76: niñas, niños y adolescentes tienen derecho a la intimidad y a la protección de sus datos personales; no pueden ser objeto de "divulgaciones o difusiones ilícitas de información o datos personales". El art. 77 habla de medios de comunicación, no aplica directo a una herramienta del maestro, pero marca el estándar [9].

**Transferencia internacional.** Los modelos de Google y Anthropic corren en EE. UU. y otros países.
- LGPDPPSO art. 62: sólo se puede transferir o remitir datos fuera del territorio nacional si el receptor se obliga a protegerlos conforme a los principios de la ley; art. 60: debe formalizarse con cláusulas contractuales u otro instrumento; art. 63: hay que comunicar al receptor el aviso de privacidad; art. 59: la transferencia requiere consentimiento salvo excepciones [4].
- LGPDPPSO art. 58: para servicios en la nube contratados por cláusulas generales, sólo se pueden usar proveedores con políticas de protección afines a la ley y que transparenten subcontrataciones [4]. Los términos en línea de Google y Anthropic son justo contratos de adhesión: hay que comparar sus cláusulas contra ese artículo (análisis jurídico pendiente).
- LFPDPPP arts. 35-36: la transferencia a terceros nacionales o extranjeros exige comunicar el aviso y finalidades; el art. 36 lista excepciones sin consentimiento [3].
- Evaluación de impacto (LGPDPPSO arts. 68-69): obligatoria cuando el sujeto obligado pone en operación una plataforma con tratamiento "intensivo o relevante", que incluye datos sensibles y transferencias [4]. Una secretaría estatal que adopte Sinapsis tendría que hacerla; un maestro que lo usa por su cuenta no cambia que la escuela sea responsable.

**Qué necesita Sinapsis concretamente**
- Aviso de privacidad simplificado visible antes de grabar o subir hojas (LGPDPPSO art. 22; LFPDPPP arts. 14-17) [3][4], en español claro, con finalidad cerrada (apoyo pedagógico del grupo) y sin uso para entrenar modelos.
- Consentimiento firmado por tutores (formato impreso que el maestro conserve), con opción de no participar: ese alumno no se captura (el maestro no dice su nombre / no sube su hoja).
- Minimización: no mandar a los modelos apellidos, CURP ni datos de contacto; mandar un alias o iniciales cuando se pueda y re-mapear localmente.
- Oposición a decisiones automatizadas sin intervención humana (LFPDPPP art. 26 fr. II) [3]: lo cubre "el maestro revisa y firma"; decirlo en el aviso.
- Demo: sólo nombres inventados; nunca fotos ni voz reales de niños en material público.

**Qué cambia en Sinapsis:**
- Agregar pantalla de aviso + casilla de "consentimientos firmados en mi grupo" antes de la primera sesión; guardar en localStorage sólo la bandera, no el documento.
- En `lib/grupo.ts` / `lib/tipos.ts`: campo opcional `consentimiento: boolean` por alumno; si es `false`, el prompt de Gemini y Claude no recibe ese nombre (aviso al equipo, es contrato compartido).
- Botón "borrar todo" que vacíe localStorage (ARCO de cancelación en la práctica).

---

## 2. Grabar audio en el aula: reglas de SEP y Chihuahua

**Lo verificado.** El Acuerdo 09/09/26 de la SEP (DOF 22-sep-2026, vigente desde el 3-nov-2026) [5]:
- Art. 1: aplica a escuelas públicas y particulares de tipo básico, medio superior y superior.
- Art. 2: en primaria y secundaria se restringe el uso de celulares y dispositivos "durante toda la jornada escolar"; sólo se permiten "fines educativos previamente programados", con "intencionalidad pedagógica, bajo la orientación de las y los docentes", y por emergencia, discapacidad, salud, etc. Las autoridades estatales pueden hacer ajustes de contexto.
- Ningún artículo impone obligaciones al personal docente; sólo un considerando dice que los docentes "serán ejemplo de un uso seguro y responsable". Tampoco regula grabaciones: el único texto al respecto está en los decálogos anexos, que el acuerdo califica de propuesta orientadora; el punto 9 del anexo de básica dice que los alumnos no toman fotos ni comparten imágenes de compañeros y maestros sin su consentimiento [5].
- Transitorio tercero: los estados tienen 180 días naturales para emitir o armonizar instrumentos jurídicos [5].

**Chihuahua.** Una nota de El Diario de Chihuahua del 22-oct-2026 dice que la Secretaría de Educación y Deporte sigue analizando y consultando, y que aún no hay lineamientos estatales; muchas escuelas ya restringían celulares sin norma que las obligara [6]. Es prensa (no documento oficial): lo vigente en Chihuahua debe confirmarse con la supervisión de zona. No encontré ninguna norma de SEP o de Chihuahua que prohíba o autorice expresamente que el maestro grabe audio de clase (sin verificar que no exista alguna circular local).

**Riesgos y mitigaciones**

| Riesgo | Mitigación |
|---|---|
| Grabar voces de menores sin consentimiento de tutores | Consentimiento firmado (sección 1); aviso en reunión de padres, como pide el acuerdo para sus asambleas [5] |
| Que el director lo lea como "uso no pedagógico" del celular | Registrarlo como actividad programada en la planeación, con el celular en manos del maestro |
| Que el audio se filtre | Procesar en memoria; no guardar el archivo |
| Biometría | Mantener la regla "atribuye sólo si el maestro dijo el nombre"; no diarización por voz |

**Qué cambia en Sinapsis:** en `app/clase/**` (Walter) mostrar antes de grabar un recordatorio de una línea ("¿Tienes consentimientos y aviso a la comunidad? Esta clase queda como actividad pedagógica programada") y no guardar el blob de audio ni en memoria persistente; agregar al reporte del maestro un párrafo de "uso pedagógico del dispositivo" para su carpeta.

---

## 3. Políticas de uso de datos de las APIs

### Gemini API (términos adicionales, vigentes desde 2026-03-23)
Cito el documento "Gemini API Additional Terms of Service" del sitio de desarrolladores de Google [7]. La URL original se omite por la regla del proyecto (su dominio contiene un token prohibido); redirige a la URL canónica de [7]. El documento no numera secciones; uso sus encabezados.

| Tema | Qué dice (textual breve) |
|---|---|
| Nivel gratuito ("Unpaid Services") | Google "uses the content you submit to the Services and any generated responses to provide, improve, and develop" sus productos y tecnologías de aprendizaje automático; "human reviewers may read, annotate, and process your API input and output" (los desconecta de la cuenta, llave y proyecto antes de la revisión). Y: "Do not submit sensitive, confidential, or personal information to the Unpaid Services." |
| Nivel de pago ("Paid Services") | Sólo cuenta como pago "when accessing the API through a Cloud Project associated with an active billing account". Google "doesn't use your prompts ... or responses to improve our products"; los registra "for a limited period of time" sólo para detectar violaciones de la política de uso prohibido y cumplir requisitos legales (el plazo no se especifica). Los datos "may be stored transiently or cached in any country in which Google or its agents maintain facilities". |
| Excepción regional | En el EEE, Suiza y Reino Unido los términos de pago aplican a todos los servicios; México no está en esa lista. |
| Edad | "You must be 18 years of age or older to use the APIs" y los clientes de la API no pueden estar "directed towards or is likely to be accessed by individuals under the age of 18". |

Implicaciones: (a) con llave gratuita, mandar voz de niños contradice el texto de Google; (b) incluso con pago, el contenido sale de México y se guarda temporalmente en cualquier país; (c) el usuario es el maestro (adulto), pero el audio trae voces de menores: la compatibilidad con la cláusula de edad es pregunta para el abogado (sin verificar).

### Anthropic (Claude API)
- Términos Comerciales (efectivos 17-jun-2025 según el encabezado): sección B, "Anthropic may not train models on Customer Content from Services"; la sección C dice que los datos se procesan conforme al Addendum de Procesamiento de Datos (DPA); el cliente garantiza tener derechos y permisos para enviar los Inputs (sección L.1) [15]. Esos términos no tratan menores.
- Centro de privacidad (actualizado 1-jul-2026): Anthropic "automatically delete[s] inputs and outputs on our backend within 30 days of receipt or generation", con excepciones: Files API, acuerdos de retención cero, cumplimiento de la política de uso (los chats marcados se guardan hasta 2 años) y requisitos legales [16].

**Qué cambia en Sinapsis:**
- `.env.example` y README: exigir llave de Gemini con facturación activa para cualquier uso con alumnos reales; la llave gratuita sólo para el demo con datos ficticios. Mostrar en pantalla de configuración "Modo demo (datos ficticios)" vs. "Modo piloto".
- `lib/gemini.ts` (Walter): no registrar contenido en logs del servidor; pedir en el prompt que no se transcriban apellidos ni datos de contacto.
- Aviso de privacidad: listar a Google y Anthropic, país de procesamiento y plazos (Anthropic 30 días [16]; Google "limitado", sin especificar [7]).

---

## 4. Formato de planeación NEM vigente

**Marco vigente.** Plan de Estudio para Preescolar, Primaria y Secundaria 2022, 2ª edición 2025; programas sintéticos 2025 por fase [10][11]. Primaria 3° y 4° es **Fase 4** [10].

**Terminología.**
- Los programas se organizan en **Contenidos** y **Procesos de desarrollo de aprendizaje (PDA)** por grado dentro de cada campo formativo; el programa sintético de Fase 4 los usa en toda su estructura (índice: "Contenidos y Procesos de desarrollo de aprendizaje del Campo formativo...") [11].
- "Aprendizaje esperado" aparece una sola vez en el texto del Plan 2022, de forma genérica (la expresión del plan 2017 / Aprendizajes Clave); no es el nombre del elemento curricular en la NEM [10]. La sigla "PDA" no aparece escrita en el plan; el nombre oficial completo es "Procesos de desarrollo de aprendizaje" [10][11].
- **Campos formativos (4):** Lenguajes; Saberes y pensamiento científico; Ética, naturaleza y sociedades; De lo humano y lo comunitario [1][10].
- **Ejes articuladores (7):** Inclusión; Pensamiento crítico; Interculturalidad crítica; Igualdad de género; Vida saludable; Apropiación de las culturas a través de la lectura y la escritura; Artes y experiencias estéticas [1] (listado tomado de la investigación de planes; lo reverifiqué parcialmente en el plan).
- **Programa analítico y codiseño:** el sintético lo emite la SEP; el colectivo docente forma el analítico por ciclo escolar y grado, define secuenciación y temporalidad, y enuncia "vinculaciones y metodologías (proyectos, aprendizaje basado en problemas, estudio de casos, secuencia didáctica, enseñanza globalizada, entre otras)" y cómo estarán presentes los ejes [11].
- **Metodologías:** el programa de Fase 4 nombra proyectos, ABP y estudio de casos [11]; STEAM y aprendizaje servicio no aparecen en el Plan ni en esa fase (sin verificar en otras orientaciones).
- **Evaluación formativa:** el Plan la distingue de la acreditación; ésta "no se elabora sumando las actividades y asistencias ni sacando promedios" y se pide trabajar con el error del alumno [1][10]. La norma de acreditación es el Acuerdo 10/09/23 (DOF 27-sep-2023): en primaria la calificación es escala numérica con observaciones, hay tres periodos de evaluación (hasta noviembre, de diciembre a marzo, de abril a fin de ciclo) y boleta oficial [12].

**Fracciones en Fase 4, 3° grado** (Campo: Saberes y pensamiento científico; disciplina: Matemáticas; programa sintético Fase 4 2025, pp. 48-49 impresas, 50-51 del PDF) [11]. Contenido: **"Estudio de los números"**; PDA de tercero, textuales:
- "Representa, con apoyo de material concreto y modelos gráficos, fracciones: medios, cuartos, octavos, dieciseisavos, para expresar el resultado de mediciones y repartos en situaciones vinculadas a su contexto."
- "Identifica la unidad de referencia en representaciones de medios, cuartos, octavos, dieciseisavos que expresan el resultado de mediciones y repartos."
- "Propone expresiones aditivas equivalentes de medios, cuartos, octavos o dieciseisavos; también compara fracciones (con igual numerador o igual denominador) utilizando los signos > (mayor que), < (menor que) o = (igual)."
- "Conoce y usa las fracciones 1/10 y 1/100 con el apoyo del metro graduado."

Contenido **"Suma y resta, su relación como operaciones inversas"**, PDA de tercero: "Resuelve problemas de suma o resta vinculados a su contexto, que impliquen el uso de fracciones (medios, cuartos, octavos, dieciseisavos), con el apoyo de material concreto o representaciones gráficas." [11]. Nota: los tercios, quintos y sextos son PDA de cuarto, no de tercero [11].

**Cómo debería quedar el esquema** (propuesta; `lib/tipos.ts` es compartido, avisar al equipo):

```ts
// planeación semanal NEM
{
  fase: 4, grado: 3,
  campoFormativo: "Saberes y pensamiento científico",   // enum de 4
  contenido: "Estudio de los números",
  pda: "Representa, con apoyo de material concreto ...", // texto literal del grado
  ejesArticuladores: ["Pensamiento crítico", "Inclusión"],
  metodologia: "Aprendizaje basado en problemas",
  sesiones: [{ dia, actividad, ajusteGrupo, evaluacionFormativa }]
}
```

**Qué cambia en Sinapsis:** renombrar `aprendizajeEsperado` a `pda` y agregar `fase`, `grado`, `contenido`, `ejesArticuladores`, `metodologia`, y `evaluacionFormativa` por sesión (observación y retroalimentación, no calificación); validar `pda` contra una lista cerrada de PDA literales (JSON local) para que el modelo no invente. Corregir etiquetas del Word ("Aprendizaje esperado" → "Proceso de desarrollo de aprendizaje (PDA)"). Dueños: `lib/tipos.ts` compartido; planeación en el código de Aldo (`app/api/papeleo/**`).

---

## 5. Realidad operativa de primarias en Chihuahua

| Dato | Cifra | Fuente |
|---|---|---|
| Primaria en Chihuahua 2024-25 | 397,018 alumnos, 16,554 docentes, 2,700 escuelas (≈24 alumnos por docente; ≈147 por escuela, cálculo propio) | [13] |
| Primaria indígena Chihuahua | 19,353 alumnos, 933 docentes, 342 escuelas (≈57 alumnos por escuela, cálculo propio) | [13] |
| Cursos comunitarios (Conafe) | 2,680 alumnos, 273 escuelas | [13] |
| Primaria multigrado + unitaria, nacional 2024-25 | 49.6 % de las escuelas y 14.8 % de los alumnos (multigrado 37.9 %, unitaria 11.7 % de escuelas) | [14] |
| Escuelas de básica con conexión a internet, nacional | 48.8 % (41.5 % en públicas); con computadora, 50.5 % | [14] |
| Hogares con internet 2024, nacional | 73.6 %; personas de 6+ que usan internet: 83.1 % (urbano 86.9 %, rural 68.5 %); usan celular 81.7 % | [17] |
| Hablantes de lengua indígena, Chihuahua 2020 | 3.09 % de la población; 10.70 % de ellos no habla español; tarahumara (rarámuri) 79.0 %, tepehuano del norte 8.9 % | [18] |

Multigrado de Chihuahua sí tiene cifra: 2,358 escuelas de básica, 44 % del total, ciclo 2021-2022 (V) [20]. No es la misma medida que el 49.6 % nacional de arriba (otro ámbito y otro año).

Huecos: no hallé cifras estatales de internet en escuelas [13][17], ni de cuántos maestros tienen celular propio (el 81.7 % es población general [17]).

**Implicaciones.**
- Sólo la mitad de las escuelas de básica tiene internet [14]: la grabación debe poder hacerse sin red y procesarse después (en casa del maestro).
- El tamaño promedio es de ~24 alumnos por docente [13]; un grupo urbano de 30-40 hace difícil que el maestro diga el nombre en cada turno; en escuelas multigrado el audio mezcla grados.
- En la sierra el audio en español puede ser un problema: 10.7 % de los hablantes de lengua indígena en el estado no habla español [18], y los PDA piden usar "la lengua materna" cuando es posible [11]. Gemini puede transcribir mal rarámuri o mezclas; no prometer cobertura.

**Qué cambia en Sinapsis:**
- Guardar la grabación localmente y mandarla al modelo cuando haya red (cola con reintento; el audio se descarta tras procesar, no antes de confirmar éxito, y se avisa al maestro).
- Texto en la UI y en el reporte: "Cobertura: español; clases en lengua indígena o muy mezcladas no se garantizan".
- Multigrado: permitir elegir grado por sesión.

---

## 6. Carga administrativa docente

**Documentos que la norma o la práctica piden** (V; leído en el Acuerdo 10/09/23): boleta de evaluación oficial con registro y comunicación a familias en tres periodos fijados en el calendario [12]. Planeación didáctica y programa analítico dependen de la escuela y del Consejo Técnico Escolar [11]. Reportes de rezago y evidencias varían por zona (sin verificar fuente oficial de una lista cerrada).

**Estudios.** TALIS 2013 (INEE) reporta para docentes de primaria en México 6 horas semanales de planeación (V) y 4 de calificación (V), confirmado en doc 09 [1] (informe del INEE 2015, p. 134). "Casi 3 horas" de trabajo administrativo general es (B): solo viene de un artículo de 2017 que cita el informe [19]. Es antigua; no verifiqué estudios recientes (p. ej. los de Mexicanos Primero sobre la NEM).

**Cuidado con el 78 %.** La cifra "78 % dedica más de 15 h/semana a tareas administrativas" no es de México. Viene de un estudio de 150 docentes con autores afiliados a Ecuador, de agosto de 2025 (doc 09 [8]; el país es inferencia por las afiliaciones, est.). Una iniciativa de ley de marzo de 2026 la cita (doc 09 [7]). No presentarla como dato mexicano.

**Qué cambia en Sinapsis:** el valor para el maestro es reducir papeleo, no sumarlo; todo documento generado debe ser editable y llevar la marca "borrador para revisión y firma del maestro", y el Word del reporte no debe presentarse como evaluación oficial (la acreditación y la boleta son decisión del docente según el Acuerdo 10/09/23 [12]). Para el pitch, citar TALIS con su antigüedad.

---

## Checklist mínimo antes de un piloto real

- [ ] Elegir el rol jurídico: escuela pública (LGPDPPSO + ley estatal) o privada (LFPDPPP); definir quién es responsable y quién encargado.
- [ ] Autorización del director y de la supervisión; confirmar si Chihuahua ya publicó lineamientos de celulares.
- [ ] Aviso de privacidad (simplificado e integral) y formato de consentimiento firmado por tutores; opción de no participar.
- [ ] Llave de Gemini con facturación activa; ningún uso con la llave gratuita.
- [ ] Revisión por un abogado de transferencia a EE. UU., cláusula de edad de Gemini y contrato de encargado.
- [ ] Esquema migrado a PDA y validado contra el programa sintético.
- [ ] Modo sin conexión (cola) probado; borrar-todo funcionando; sin audio guardado.
- [ ] Plan de vulneraciones: a quién avisar y cómo [1][3][4].

## Lo que no sabíamos que no sabíamos

1. La cláusula de 18 años de la API de Gemini: aunque el usuario sea el maestro, el contenido incluye voces de niños; nadie en el equipo la había leído.
2. El Acuerdo 09/09/26 entró en vigor hace semanas y su excepción es "pedagógica previamente programada": nuestra grabación en clase debe quedar programada en la planeación para no chocar con el director.
3. Google no especifica el plazo de retención en el nivel de pago ("limited period"); sólo el de Anthropic (30 días) es cuantificable.
4. Multigrado en Chihuahua sí tiene cifra (2,358 escuelas, 44 %, ciclo 2021-22 [20]). Falta la de internet por escuela en Chihuahua: pedirla a la SEyD.
5. La ley estatal de datos de Chihuahua que encontré es de 2017 y puede estar desfasada respecto a las leyes de 2025; el organismo garante estatal puede haber cambiado.
6. El Plan 2022 desconfía abiertamente de plataformas que extraen datos de estudiantes [1][10]; el discurso del pitch debe responder a eso, no ignorarlo.

## Fuentes

[1] Equipo Sinapsis (investigación interna). "Investigación de planes y privacidad": [`../datos/privacidad_etica.md`](../datos/privacidad_etica.md), [`chihuahua/01_planes_oficiales.md`](chihuahua/01_planes_oficiales.md) y [`chihuahua/05_resultados_diagnostico_docentes.md`](chihuahua/05_resultados_diagnostico_docentes.md). 2026 (consultado 2026-11-28; datos reutilizados reverificados en [3][4][8][10][11][12])
[2] Equipo Sinapsis. "Estructura del currículo SEP": [`../datos/curriculo_sep_estructura.json`](../datos/curriculo_sep_estructura.json). 2026 (consultado 2026-11-28)
[3] Cámara de Diputados. "Ley Federal de Protección de Datos Personales en Posesión de los Particulares (nueva ley DOF 20-mar-2025; última reforma DOF 14-11-2025)". https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf (consultado 2026-11-28; 2025)

[4] Cámara de Diputados. "Ley General de Protección de Datos Personales en Posesión de Sujetos Obligados (última reforma DOF 14-11-2025)". https://www.diputados.gob.mx/LeyesBiblio/pdf/LGPDPPSO.pdf (consultado 2026-11-28; 2025)

[5] SEP / DOF. "Acuerdo 09/09/26 por el que se establecen condiciones para el uso de dispositivos digitales personales en escuelas (DOF 22-sep-2026)". https://dof.gob.mx/nota_detalle.php?codigo=5799247&fecha=22/09/2026 (consultado 2026-11-28; 2026; lectura vía resumen de herramienta de extracción, artículos citados abreviados)

[6] El Diario de Chihuahua. "Analizan lineamientos sobre uso de celulares en aulas". https://www.eldiariodechihuahua.mx/estado/2026/oct/22/analizan-lineamientos-sobre-uso-de-celulares-en-aulas-850625.html (consultado 2026-11-28; 2026-10-22; prensa)

[7] Google. "Gemini API Additional Terms of Service". https://aistudio.google.com/docs/terms (consultado 2026-11-28; efectivo 2026-03-23; sitio de desarrolladores de Google, secciones "Age Requirements", "Unpaid Services: How Google Uses Your Data" y "Paid Services: How Google Uses Your Data"; URL canónica tras redirección; la URL original se omite por la regla del proyecto)

[8] H. Congreso del Estado de Chihuahua. "Ley de Protección de Datos Personales del Estado de Chihuahua (última reforma P.O.E. 2017-11-11)". https://www.congresochihuahua2.gob.mx/biblioteca/leyes/archivosLeyes/1342.pdf (consultado 2026-11-28; 2017)

[9] Cámara de Diputados. "Ley General de los Derechos de Niñas, Niños y Adolescentes, arts. 76-77". https://www.diputados.gob.mx/LeyesBiblio/pdf/LGDNNA.pdf (consultado 2026-11-28)

[10] SEP. "Plan de Estudio para la Educación Preescolar, Primaria y Secundaria 2022, 2ª edición (2025)". https://educacionbasica.sep.gob.mx/wp-content/uploads/2025/Plan_y_programas_de_estudio_2025/Plan%20de%20Estudio%202025%20-WEB-.pdf (consultado 2026-11-28; 2025)

[11] SEP. "Programa de Estudio para la Educación Primaria: Programa Sintético de la Fase 4". https://educacionbasica.sep.gob.mx/wp-content/uploads/2025/Plan_y_programas_de_estudio_2025/WEB%20FASE%204-2025.pdf (consultado 2026-11-28; 2025)

[12] SEP / DOF. "Acuerdo número 10/09/23 por el que se establecen las normas generales para la evaluación del aprendizaje, acreditación, promoción, regularización y certificación...". https://educacionbasica.sep.gob.mx/wp-content/uploads/2023/09/DOF_Diario_Oficial_de_la_Federacion_ACUERDO_numero_100923.pdf (consultado 2026-11-28; 2023-09-27)

[13] SEP, DGPPyEE. "Estadística educativa Chihuahua, ciclo escolar 2024-2025". https://planeacion.sep.gob.mx/Doc/estadistica_e_indicadores/EstIndEntFed2024/08_CHIH.pdf (consultado 2026-11-28; 2025)

[14] SEP, DGPPyEE. "Principales cifras del sistema educativo nacional 2024-2025". https://www.planeacion.sep.gob.mx/Doc/estadistica_e_indicadores/principales_cifras/principales_cifras_2024_2025_bolsillo.pdf (consultado 2026-11-28; 2025; el año de la tabla de internet es el del documento, no confirmado en su pie)

[15] Anthropic. "Commercial Terms of Service". https://www.anthropic.com/legal/commercial-terms (consultado 2026-11-28; efectivo 17-jun-2025 según el encabezado)

[16] Anthropic. "How long do you store my organization's data?". https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data (consultado 2026-11-28; centro de privacidad, actualizado 1-jul-2026)

[17] INEGI. "Comunicado de prensa 57/25: ENDUTIH 2024". https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2025/endutih/ENDUTIH_24.pdf (consultado 2026-11-28; 2025)

[18] INEGI. "Panorama sociodemográfico de Chihuahua 2020 (versión preliminar)". https://www.inegi.org.mx/contenidos/productos/prod_serv/contenidos/espanol/bvinegi/productos/nueva_estruc/702825197810.pdf (consultado 2026-11-28)

[19] Educación Futura (R. Alonso). "El trabajo invisible (y no remunerado) de los maestros mexicanos: planeación, evaluación y otras actividades". https://www.educacionfutura.org/el-trabajo-invisible-y-no-remunerado-de-los-maestros-mexicanos-planeacion-evaluacion-y-otras-actividades/ (consultado 2026-11-28; 2017-09-25; cita TALIS 2013, INEE; fuente secundaria)

[20] SEP. "Estrategia Estatal de Formación Continua Chihuahua 2023". https://formacioncontinua.sep.gob.mx/storage/recursos/ESTR_ESTAT_MAP_23/pIPT4AJypY-Estrategia%20Estatal%20Chihuahua%202023%20310823vf.pdf (consultado 2026-11-28; p. 10, cifra de escuelas multigrado de básica, ciclo 2021-2022; doc 05 cita pp. 9-10; 2023) (V según `docs/pitch/cifras.md` fila 4)
