# Auditoría del 30 de diciembre de 2026

Revisión de `main` en `8f2aa12` y de producción. Es una foto de esa fecha: el estado vivo de cada hallazgo está en el Atlas (`tools/atlas/knowledge/problems.toml`).

## Hallazgos comprobados con ejecución
**Modelos**
- Claude: 401 en `/api/analisis`. El chat `/api/composer/universidad` da 200 con «Se me cortó la idea. ¿Me lo repites?»: como hay llave, no cae al guion de respaldo. Revisión de hojas y compositor usan el mismo cliente; que fallen es inferencia.
- Gemini funciona, pero con 2 s de silencio inventó el resumen de una clase; tardó 17.75 s.

**API y seguridad**
- Las rutas de modelos respondieron a peticiones anónimas. No hay `proxy.ts`/`middleware.ts`, sesiones ni límite de uso.
- Un cuerpo inválido en `/api/analisis` y `/api/papeleo` da 500; el primero devuelve el error interno al cliente.
- Producción no tiene base: `/api/registro/**` da 503.
- De las cabeceras de seguridad buscadas solo aparece HSTS.
- `/alumno/noexiste` da 200 en vez de 404.

**Base** (Postgres 17 desechable, ya borrado)
- `db:probar`, `db:esquema` y `db:sembrar` pasan.
- RLS en 0 de 30 tablas; 52 de 65 llaves foráneas sin índice.
- Evidencia de un alumno: 4.4 ms con 222 observaciones y 2.38 s con 44,622 (unos 1,000 alumnos). `v_revision_papel`: de 5.7 ms a 2.39 s. Causa probable, sin `EXPLAIN`: `evidencia_al` calcula todo antes de filtrar al alumno.

**Código en Fedora**
- `tsc` limpio, lint con 0 errores y 1 aviso (`scripts/sembrar.ts:13`), 22/22 pruebas del motor, `npm audit --omit=dev` sin vulnerabilidades. No hallé llaves en el historial de git con los patrones buscados.

## Hallazgos por lectura
**Back**
- Escuela, maestra, grupo, tema y alumnos fijos en `lib/grupo.ts:4-16`; los prompts solo aceptan `primaria` o `universidad` (`lib/grupo-prompt.ts`).
- `/api/registro/**` no comprueba identidad; `docenteDeGrupo` (`lib/registro/ciclo.ts:30`) atribuye todo a la primera docente del grupo.
- `analisis`, `componer` y `papeleo` no validan el cuerpo con Zod.
- No hay altas de escuela, grupo, alumno ni consentimiento: solo en `scripts/sembrar.ts`.
- La evaluación con modelo (`app/api/registro/grupos/[grupoId]/evaluaciones/route.ts`) llama al modelo dentro de una transacción; el pool es de 5 (`lib/registro/db.ts`).
- Sin almacén de objetos en Vercel (`lib/registro/almacen-objetos.ts`): aun con base, fotos y audio no se registrarían.
- El motor solo cubre fracciones: 7 códigos en `lib/motor/catalogo.ts`.

**Base**
- Fuerte: consentimiento exigido por la base, historial inmutable, purga y borrado de personas.
- `purgar_artefacto`, `borrar_persona` y la cola `borrado_objeto` no tienen quien las llame.
- `docente` sin correo ni credencial; no hay roles de dirección o familia.
- Sin migraciones: `scripts/db.mjs` no vuelve a cargar si el esquema existe.

**Privacidad**
- La portada promete que el audio no se guarda (`app/inicio/page.tsx:513`), pero `registrarClase` (`lib/registro/captura.ts`) sí lo guarda si hay base y almacén.
- El audio va a Gemini antes de revisar el consentimiento (`app/api/clase/route.ts`).
- No encontré aviso de privacidad. Las vistas de familia usan URL adivinables (`/papas/sofia`), hoy con datos ficticios.
- `docs/datos/privacidad_etica.md` trata los diagnósticos como datos sensibles, con consentimiento expreso y por escrito.

**Front**
- Todo vive en localStorage; `lib/almacen.ts` parte de datos de ejemplo y suma los reales encima.
- Si falla el envío, la grabación se pierde (`app/clase/page.tsx:116`).
- En `/panel`, el paso «Firma» nunca se marca hecho.
- Cuadrantes: «habla» es 2 o más intervenciones, aunque sean incorrectas; `calidadOral` se calcula y no se usa. Quien no tiene hojas cae en «rezago oculto».
- `/clase?vista=...` deja estados de prueba accesibles.
- `lib/tipos.ts` aún pide «qué foto o producto», contra la regla de no pedir fotos.
- Sin `error.tsx`, `global-error.tsx` ni `loading.tsx`.

**Proceso y negocio**
- Sin CI ni pruebas de API o pantallas. Repo público, sin licencia, con dueño Aldo.
- Costo estimado en `docs/investigacion/10-costo-por-grupo.md`: MXN 23.57 por alumno al mes hoy y 7.88 optimizado (modelos y copias; solo modelos, unos 20 y 4). Las hojas son el 78 % del gasto en modelos.
- Nadie ha medido cuánto acierta leyendo hojas o voz.

## Auditoría visual
La hizo otro hilo en la Mac sobre producción; no se volvió a comprobar.
- Notas: visual 8, claridad para la maestra 6, celular 4, accesibilidad 7.
- Alta:
  - En celular el menú esconde «Panel»; `/fichas` y `/alumno/sofia/expediente` se desbordan.
  - `/demo` es el guion del pitch, público y enlazado como «Ver el demo».
  - «Reiniciar demo» borra sin confirmar.
  - En `/revision` no se corrige puntaje, error ni alumno mal asignado (`app/revision/page.tsx:287`), y cada «Confirmar» duplica hojas (10, 13, 16).
  - El Word es válido, pero dice «Aprendizaje esperado».
- Media:
  - La planeación no se edita (las misiones sí).
  - Promedio del grupo: 53 % en `/alumno/sofia` y 60 % en `/grupo`.
  - Mateo sale con 9/10 y 10/10, pero su historial es 3/10 y 4/10.
  - Fechas viejas o fijas; `/universidad/semaforo` muestra una ruta de `docs/`.
  - El Word llama «Reporte de rezago» también a quien va bien.
- «Actualizar» en Misiones da error 500 por la llave.
- axe: 1 falla grave de contraste en Misiones y 3 en `/revision` con ejemplos.
- No revisado: audio, subida de fotos, impresión, teclado, lector de pantalla, Safari ni teléfono real.
