# Hackathon Super Intelligence Chihuahua 2026: reglas, entrega y rúbrica

> Investigación del 28-nov-2026, de 15:50 a 16:20 hora de Chihuahua. Marcas: **(V)** página abierta, **(B)** solo por resultado de búsqueda, **(sin verificar)** no se pudo confirmar. **(est.)** es una conclusión nuestra, no un dato publicado.

## 1. Lo urgente

| Qué | Dato | Marca |
|---|---|---|
| **Cierre de entregas** | **Hoy a las 19:00 hora de Chihuahua** (`submissionsCloseAt` 2026-11-29 01:00 UTC). | (V) [1] |
| **Congelamiento de código** | **También a las 19:00** (`codeFreezeAt` 01:00 UTC). | (V) [1] |
| Inicio del hack | 12:00 (`hackStartsAt` 18:00 UTC). | (V) [1] |
| Evento completo | 12:00 a 21:00, zona horaria `America/Chihuahua` (UTC−6). | (V) [2] |
| Qué pasa de 19:00 a 21:00 | No hay agenda publicada. Lo más probable es que haya presentaciones y premiación. | (sin verificar) |
| Fase actual | `building`, es decir, construcción. | (V) [1] |

**Qué se entrega.** No hay reglas escritas. La plataforma de Escuelita Maker (escuelitamaker.com → Hackathons) sí muestra qué se registra por proyecto:

- Campos: título, frase corta (`oneLiner`), descripción, problema, solución, URL, URL de demo, logo, portada, galería, enlace de GitHub y "tracks de sponsors" (V) [1][3].
- La página pública tiene un botón **"Video Demo"**, así que la URL de demo es para un video (V) [3].
- La plataforma lee el repo de GitHub. Guarda cuántos commits hay, cuántos se hicieron durante el hack (`commitsDuringHack`) y el último commit (V) [3].
- Cada equipo tiene una marca `delivered` (entregado o no). A las 15:53 **ningún equipo de los 39 estaba marcado como entregado** (V) [1].
- No está publicado cómo se marca "entregado". Puede ser un botón dentro de la plataforma (requiere sesión) o una revisión de los organizadores (sin verificar).

**Estado de Sinapsis a las 15:53** (V) [1][3]:

- Registrado como **"SInapsis"**. Equipo **"Basilisco"**, track **SI for the Real World**, 3 integrantes, repo `aldobg953/basilisco`.
- La plataforma vio 5 commits, el último a las 15:38. **`delivered: false`.**
- La descripción, la URL y la URL de demo están **vacías**.
- La frase corta dice "Sistema educativo para entrenar la mente". El problema dice "Sistema educativo obsoleto al momento de publciarse" (con errata). La solución dice "Super intelligence para todos los niveles". Los tres textos son genéricos y no explican qué hace el producto.
- En la copia local hay 2 commits sin subir (`0c67ba2`, `19171c7`) y cambios sin commit. Lo que no esté en GitHub a las 19:00 probablemente no cuente.

**Pitch.** Su duración **no está publicada**, y tampoco las preguntas ni las rondas. El único antecedente es la edición anterior de la misma comunidad (SHDHACKATHON, abril de 2026): "A las 8:00 PM freeze a tu proyecto. **Los mejores presentan en 2-3 minutos** frente a la comunidad" (V) [5]. Si se repite, habrá una selección de finalistas y pitches de 2 a 3 minutos (est.).

---

## 2. Rúbrica

**No hay rúbrica ni criterios publicados.** No aparecen ni en Luma [2], ni en la plataforma [1][3], ni en el sitio [4]. El blog está vacío [10]. Tampoco hay pesos.

Lo que sí está publicado y sirve como rúbrica de facto:

| Señal | Fuente | Qué premia (est.) |
|---|---|---|
| Descripción del track: "Casi todo lo que hace Super Intelligence se queda en la pantalla. Úsala para entender o mejorar lo que pasa afuera: calles, negocios, casas, campo. No hace falta hardware propio." | (V) [1] | Que el producto **salga de la pantalla** y toque el mundo físico. |
| Meta del organizador: "10 horas, 70 builders y una meta: salir con algo funcionando". | (B) [6] | Que haya un **demo que funcione**, no solo diapositivas. |
| Retos pedidos a negocios locales "con un problema muy específico". | (B) [6] | Un problema **concreto y local**. |
| La plataforma cuenta `commitsDuringHack` y congela el código. | (V) [1][3] | Que el código se haya **hecho durante el hack**. |
| Campo "Video Demo" en cada proyecto. | (V) [3] | Que haya un **video** para ver el producto sin el equipo. |
| Premios "Mejor proyecto con ElevenLabs" y "Mejor proyecto con Clerk". | (V) [2] | **Usar las herramientas aliadas** da premios aparte. |
| Antecedente: "lo único que importa es que hagas algo y lo presentes". | (V) [5] | Construir y presentar. |

---

## 3. Tracks (retos)

Cada track tiene un patrocinador y un cupo de 9 equipos (V) [1].

| Track | Patrocina | Descripción oficial (resumida) | Equipos |
|---|---|---|---|
| SI for PyMEs | Sin Azúcar | Que una PyME venda cada semana sin equipo de ventas. | 9/9 |
| **SI for the Real World** | **Escuelita Maker** | Casi todo se queda en la pantalla; úsala para entender o mejorar lo que pasa afuera: calles, negocios, casas, campo. Sin hardware propio. | **9/9** |
| SI for Her | Alquimia | Un problema que viven las mujeres (cuidados, moverse seguras, volver a trabajar). Abierto a todos. | 4/9 |
| SI for Teams | Bambú Code | Planear, dar seguimiento y rendición de cuentas sin perseguir a nadie. | 9/9 |
| SI for Paperwork | Equity Link | Con un nombre y un expediente sale el documento lleno, **con la fuente de cada dato y alertas, listo para que un humano lo firme**. | 7/9 |

**Ojo:** la descripción de *Paperwork* coincide casi palabra por palabra con el papeleo de Sinapsis (Word con línea de firma). Conviene usarla en el pitch como valor extra, sin cambiar de track.

**Competencia en Real World** (V) [1][3]: hay 9 equipos y 6 proyectos registrados. Los más avanzados a las 15:53:

- **NEXUS** (equipo "Los chanekes"): plataforma de análisis de la red vial real de Chihuahua. Tiene 22 commits y descripción, problema y solución completos. Es el rival más fuerte en lo que se ve.
- **Bachenator**: 5 commits, sin descripción. Por el nombre parece detectar baches (sin verificar).
- **Silent Guardian**: app de alertas de peligro por sonido o movimiento. Tiene 1 commit.
- Otros 3 proyectos están vacíos o recién creados, y 3 equipos todavía no registran proyecto.

---

## 4. Reglas

| Tema | Qué se sabe | Marca |
|---|---|---|
| Tamaño del equipo | Máximo **3** (`maxTeamSize: 3`). | (V) [1] |
| Selección de equipos y track | Cerró a las 15:03 (`selection.state: closed`). | (V) [1] |
| Código previo | No publicado. La plataforma mide los commits hechos durante el hack, así que conviene que todo el código sea de hoy. En Sinapsis lo es: el primer commit es de las 15:18. | (V) [1], (est.) |
| APIs y herramientas | No hay restricción publicada. Recomiendan Lovable; las herramientas aliadas son Lovable, ElevenLabs y Clerk. | (V) [2] |
| Datos ficticios | No publicado. | — |
| Propiedad intelectual | No publicado. | — |
| Fotos y video | Al registrarte aceptas que te graben para las redes de Escuelita Maker, Esquina Benjamín Franklin, Alquimia, YLAI e IREX. | (V) [2] |
| Datos de registro | El correo se comparte con los patrocinadores solo para activar créditos. | (V) [2] |
| Cupo | 70 lugares en Luma. La plataforma tiene 102 inscritos, 39 equipos y 69 personas en equipo. | (V) [1][2] |

---

## 5. Premios y patrocinadores

**Premios** (V) [2]. La bolsa es de $23,000 MXN "y sigue creciendo":

- $10,000 en efectivo, de Equity Link.
- $10,000 en tarjetas de Amazon, de Bambú Code / eleventa.
- $3,000 en efectivo, de Sin Azúcar.
- En especie:
  - Equipo ganador: 3 meses de ElevenLabs Pro por integrante.
  - Mejor proyecto con ElevenLabs: 3 meses de ElevenLabs Scale por integrante.
  - Mejor proyecto con Clerk: caja de swag de Clerk.

**No está publicado cómo se reparte el efectivo.** Cada premio en efectivo viene de un patrocinador que también patrocina un track (Equity Link → Paperwork, Bambú Code → Teams, Sin Azúcar → PyMEs). Si cada uno premia a su track, **Real World (de Escuelita Maker) no tendría premio en efectivo propio** (est.). **Hay que preguntarlo a los organizadores.**

**Quiénes son:**

| Organización | Perfil | Marca |
|---|---|---|
| Escuelita Maker | Aceleradora gratuita y presencial en Chihuahua ("ALL IN IRL"). La fundaron Magio Bustillos y Bart López. | (V) [4], (B) [9] |
| Super Happy Dev House MX | Comunidad de developers, indie makers y solopreneurs que presenta el evento en Luma. | (V) [2] |
| Equity Link | Fintech de Chihuahua (SOFOM) de factoraje y financiamiento de cadena de suministro para PyMEs exportadoras. Su CEO es Mario Antúnez. | (B) [7] |
| Bambú Code / eleventa | Patrocina SI for Teams. Se cree que eleventa es un software de punto de venta para tiendas. | (sin verificar) |
| Sin Azúcar | Repostería sin azúcar; da los pastelitos del evento. | (V) [2] |
| Alquimia | Comunidad que coorganiza y patrocina SI for Her. | (V) [1][2] |
| La Esquina Benjamín Franklin | Espacio dentro de la Mediateca Municipal y coorganizador. | (V) [2] |
| YLAI / IREX | El Departamento de Estado de EE. UU. financia comida, sede y logística a través de YLAI, que implementa IREX. | (V) [2], (B) [6] |

---

## 6. Jueces y mentores

- **No están publicados los jueces ni los mentores.** Luma solo promete "mentoría durante todo el evento" (V) [2].
- Los "invitados destacados" de Luma son asistentes, no jueces (V) [2].
- El host es **Magio Bustillos** (`magiobus` en Instagram, X, TikTok y LinkedIn), CEO de Escuelita Maker (V) [2], (B) [6]. Como Escuelita Maker patrocina Real World, es probable que su gente juzgue este track (est.).
- Lo que le importa, según sus publicaciones (B) [6]: salir con algo funcionando, problemas reales y específicos de Chihuahua y el trabajo en persona ("IRL").
- No se encontraron entrevistas de los jueces.

---

## 7. Ediciones anteriores

La plataforma registra 4 hackathons (V) [3]. **Ninguno tiene ganadores publicados** (la lista `winners` está vacía en todos).

| Edición | Fecha | Sede | Inscritos | Proyectos |
|---|---|---|---|---|
| SHDHACKATHON (edición 035) | 11-abr-2026 | Living Lab Chihuahua | 48 | 24 |
| Innovathon 1 | 12 al 14-jun-2026 | UTCH | 90 | 23 |
| Innovathon 2026 | 26 al 28-sep-2026 | Parque Tecnológico Orión | 47 | 21 |
| **Super Intelligence** | **28-nov-2026** | **Mediateca Municipal** | **102** | **26 (en curso)** |

Qué tenían en común (V) [3][5]:

- En abril el hackathon duró 5 horas, con "freeze" a las 20:00 y pitch de 2–3 minutos solo para "los mejores".
- En septiembre, **12 de 21 proyectos declararon un track de patrocinador**, casi todos con n8n (la herramienta aliada de esa edición). Usar la herramienta del patrocinador es lo común.
- Muchos proyectos de septiembre explican cómo usan la herramienta en una nota corta ("Orquesta los incidentes vía webhook…").

Hay un aviso en Reu.mx que pone este hackathon el 2-dic a las 18:00. Está desactualizado y contradice Luma y la plataforma (B) [8].

---

## 8. Qué significa para Sinapsis

> **Reemplazado:** los borradores de esta sección ya fueron sustituidos por [`../entrega.md`](../entrega.md) (textos finales campo por campo y checklist de entrega). Se conservan solo como historial.

Cotejo con el código actual (`app/`, `lib/`) y con `04-que-tenemos-y-que-falta.md`. Como no hay rúbrica oficial, uso los criterios de la sección 2.

| Criterio (de facto) | Qué tiene hoy Sinapsis | Qué falta para el puntaje máximo | Dueño |
|---|---|---|---|
| **1. Entregado a tiempo** | Proyecto registrado, `delivered: false`. Campos vacíos y con errata. Hay 2 commits sin subir. | Antes de las 19:00: `git push`, llenar descripción, problema, solución, URL y video, y confirmar con los organizadores cómo se marca "entregado". Abajo hay textos propuestos. | Todos (quien tenga la sesión en la plataforma) |
| **2. Sale de la pantalla** (corazón del track) | **Entrada** física: voz de la clase y hojas en papel. **Salida**: solo en pantalla (misiones, diagnóstico y Word). No hay nada que imprimir ni que mandar por WhatsApp (no hay `print` ni `wa.me` en el código). | Un botón **"Imprimir misiones"** (tarjetas por alumno con un recuadro de evidencia en papel) y un **enlace de WhatsApp** a la familia. Así el ciclo queda papel → datos → papel. En el escenario hay que enseñar **la hoja física**. | Aldo (UI), Walter (texto de la misión) |
| **3. Algo que funciona** | El flujo funciona: `/clase` → `/revision` → panel → Word. Riesgos: tamaño del audio y de las fotos, y datos en vivo mezclados con los del demo (doc 04 §2 y §4). | Grabar a 16 kbps y clips de 1–3 min, reducir fotos en el navegador y arrancar el grupo en vivo vacío. Tener un **video de respaldo** por si falla la red. | Aldo, Walter |
| **4. Problema concreto y local** | El pitch es general ("todos los niveles"). `alcance.md` decide primaria y universidad. | En 2–3 min solo cabe una historia: **un maestro de primaria de Chihuahua, 5 alumnos y una clase de fracciones**. Universidad en una sola frase de visión. Un dato local con fuente (`chihuahua/`). | Jorge (alcance), Aldo (pitch) |
| **5. Hecho durante el hack** | Todo el código es de hoy (primer commit a las 15:18). | Hacer push antes de las 19:00. Después del freeze, no subir cambios que se vayan a presentar como parte del proyecto. | Todos |
| **6. Video demo** | No hay. | Video de 60–90 s: grabar la clase → foto de la hoja → diagnóstico → misión impresa → Word firmado. Subirlo sin listar y pegarlo en la URL de demo. | Aldo |
| **7. Pitch de 2–3 min** (si hay finalistas) | Hay investigación, pero no un guion cronometrado. | Guion de 2 min y uno de 30 s. Abrir con el papel, no con la pantalla. Cerrar con la privacidad (sin biometría, el maestro firma). Llevar listas las respuestas del README §5. | Aldo, Jorge |
| **8. Herramientas aliadas** (premios aparte) | No usa Lovable, ElevenLabs ni Clerk. | Opcional y solo si sobra tiempo: ElevenLabs para **leer la misión en voz alta** a la familia (audio por WhatsApp). Encaja con "fuera de la pantalla" y con familias que leen poco. Declararlo solo si de verdad está en el demo. | Walter |
| **9. Valor de Paperwork** | Ya hace el Word con línea de firma. | Decirlo en el pitch con las palabras del reto de Equity Link: "documento lleno, con la fuente de cada dato, listo para que un humano lo firme". Mejor aún si cada dato del reporte dice de qué hoja o turno salió. | Walter (Word), Aldo (pitch) |

### (REEMPLAZADO) Textos propuestos para la plataforma (revisar antes de pegar)

> **Reemplazados por [`../entrega.md`](../entrega.md).** Estos borradores mencionan misiones impresas y WhatsApp, que todavía no están en el código. Usa los textos de `entrega.md`.

- **Frase corta:** "Un gimnasio para la mente: la clase en voz y papel entra, y salen el diagnóstico de cada alumno, misiones impresas para casa y el papeleo listo para firmar."
- **Problema:** "En primaria, el maestro no alcanza a saber qué entiende cada uno de sus alumnos. El que habla mucho puede fallar en papel y el callado puede ir bien, y nadie se entera a tiempo. Además, el maestro pierde horas en planeaciones y reportes."
- **Solución:** "El maestro graba la clase con su celular y toma foto de las hojas. Sinapsis cruza lo que cada alumno dijo con lo que escribió y detecta su tipo de error. Luego le da una misión fuera de la pantalla con sus intereses, que se imprime o se manda por WhatsApp, y deja el reporte en Word listo para que el maestro lo revise y lo firme. Sin biometría: un turno se atribuye a un alumno solo si el maestro dijo su nombre. Datos ficticios."

### (REEMPLAZADO) Las 3 acciones más importantes

1. **Entregar bien antes de las 19:00.** Hacer push, llenar los campos de la plataforma con los textos de arriba (y corregir "publciarse"), pegar el video y preguntar a los organizadores cómo se marca "entregado" y cuánto dura el pitch.
2. **Cerrar el ciclo fuera de la pantalla y enseñarlo en papel.** Imprimir misiones con un recuadro de evidencia, más el enlace de WhatsApp. Es lo que pide el track palabra por palabra.
3. **Blindar el demo y grabar el video de respaldo.** Audio a 16 kbps y clips cortos, fotos reducidas y grupo en vivo vacío. Video de 60–90 s por si falla la red.

---

## Fuentes

Todas consultadas el 2026-11-28.

[1] Escuelita Maker. "Estado del hackathon (equipos, retos, fechas límite, actividad), endpoint público de la plataforma". https://escuelitamaker.com/api/hackathons/super-intelligence-hackathon-chihuahua-2026/live (consultado 2026-11-28) (V; leído a las 15:53; los datos cambian en vivo)

[2] Luma. "Super Intelligence Hackathon · Chihuahua 2026". https://luma.com/4kcmnyg7 (consultado 2026-11-28) (V; la descripción y los horarios se leyeron de los datos de la página)

[3] Escuelita Maker. "Lista pública de hackathons y proyectos". https://escuelitamaker.com/api/hackathons/public/list (consultado 2026-11-28) (V). Página del evento: https://escuelitamaker.com/hackathons/super-intelligence-hackathon-chihuahua-2026 (V; carga con JavaScript, así que se leyó su código)

[4] Escuelita Maker. "Inicio". https://escuelitamaker.com/ (consultado 2026-11-28) (V). Hackathons: https://escuelitamaker.com/hackathons (V; contenido dinámico)

[5] Luma. "SHDHACKATHON", edición 035, Living Lab Chihuahua, 11-abr-2026. https://luma.com/m4z1p1sa (consultado 2026-11-28) (V)

[6] Publicaciones de Magio Bustillos en LinkedIn sobre el hackathon (perfil: https://www.linkedin.com/in/magiobus). Se conocen por resultados de búsqueda; no se abrió la publicación (B).

[7] Equity Link. "Entrevista a Mario Antúnez en BBVA Spark". https://www.bbvaspark.com/en/news/interview-mario-antunez-equity-link/ (consultado 2026-11-28) (B); LinkedIn: https://mx.linkedin.com/company/equity-link-sofom/ (B)

[8] Reu.mx. "MakeX México 2026". https://reu.mx/eventos/makex-mexico-2026 (consultado 2026-11-28) (B; aviso desactualizado)

[9] Municipio de Chihuahua. "Presentan emprendimientos tecnológicos e innovadores en programa Escuelita Maker" (sala de prensa de municipiochihuahua.gob.mx; se encuentra buscando ese título) (B).

[10] Escuelita Maker. "Blog". https://escuelitamaker.com/blog (consultado 2026-11-28) (V; sin publicaciones)
