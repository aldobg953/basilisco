# Registro de evidencia (Postgres)

`esquema.sql` es la fuente de verdad: 30 tablas en Postgres 17 con reglas que la propia base hace cumplir
(nada se borra ni se reescribe; una ejecución cerrada no admite resultados; sin consentimiento no se captura
ni se atribuye; la maestra acepta antes de aplicar). El porqué está en `investigacion-esquema.md`; lo que
afecta a los clientes, en `contratos.md`, y la versión real del contrato en `lib/registro/contrato.ts`.

## Levantar en tu máquina (tres comandos)

```bash
cp .env.example .env.local      # trae DATABASE_URL y DATABASE_URL_DUENO apuntando al Postgres local
npm run db:levantar             # Postgres 17 en 127.0.0.1:54329 (docker compose o podman compose)
npm run db:esquema && npm run db:sembrar
```

Luego `npm run dev` y prueba `http://localhost:3000/api/registro/grupos/primaria`.

## Dos conexiones, dos roles

| Variable | Rol | Para qué |
|---|---|---|
| `DATABASE_URL` | `sinapsis_web` (o el que pongas), **miembro de `sinapsis_app`** | La aplicación. Puede leer e insertar; solo actualiza las columnas que cierran algo; no borra, no trunca, no crea tablas temporales. |
| `DATABASE_URL_DUENO` | dueño de la base | Solo `db:esquema` (cargar el esquema y crear el rol de la aplicación) y `db:probar`. Nunca en la aplicación: con el dueño desaparece la capa de permisos. |

`esquema.sql` crea `sinapsis_app` **sin inicio de sesión**. `npm run db:esquema` crea además el rol con el que
entra la aplicación, tomando usuario y contraseña de `DATABASE_URL`: `create role <usuario> login password ...`
y `grant sinapsis_app to <usuario>`. Se niega si `DATABASE_URL` usa el mismo usuario que el dueño.
En un Postgres administrado (cuando Walter elija dónde vive la base compartida) es lo mismo: cargar el esquema
con el dueño, crear un rol con inicio de sesión desde el panel del proveedor o con esas dos sentencias, y poner
ese rol en `DATABASE_URL`.

## Siembra

`npm run db:sembrar` entra con `DATABASE_URL` (el rol de la aplicación: si la siembra pasa, los permisos
alcanzan) y pasa por el ciclo real del esquema. Todo es ficticio y determinista. Lo que deja en **3.º B**:

- **Grupo y maestra**: la escuela, el grupo y la Mtra. Carolina Domínguez ligada al grupo (la ruta del grupo la
  devuelve en `docente`); los 5 alumnos de `lib/grupo.ts` con consentimiento de trabajo escrito y de audio de clase.
- **Cuatro semanas de hojas** (6, 13, 20 y 27 de noviembre), 10 ejercicios concretos cada una (comparar, ordenar,
  sumar, representar y escribir fracciones). Las del 20 y 27 dan los mismos aciertos que `lib/demo.ts`.
  Trayectorias: Sofía sube estable (5, 6, 7, 9); Mateo plano con "denominador mayor" desde el inicio (3, 4, 3, 4);
  Valentina alta (9, 9, 8, 9); Diego sube (2, 2, 3, 5); Camila baja con la inversión de numerador y
  denominador (5, 4, 2, 3). Hay ejercicios donde el error de cada quien se habría notado y no apareció, así que
  hay evidencia que contradice, no solo que apoya.
- **Variedad de evidencia**: ejercicios omitidos e ilegibles; una corrección de la maestra sobre una lectura
  (ejercicio 9 de la hoja del 13 de Valentina, que el lector leyó mal con confianza baja); una hoja que el lector
  atribuyó a Camila y la maestra reasignó a Diego (hoja del 6); y en la hoja del 27, por alumno, su causa del
  error (`causa_propia`, "yo creo que me equivoqué porque…") y cuán seguro estaba (`confianza_previa`).
- **Audio de clase**: las dos sesiones de `lib/demo.ts` como turnos; un turno tiene alumno solo si la maestra dijo
  su nombre, si no queda "desconocido".
- **Una evaluación publicada por semana y por alumno** (cuatro cada uno), con el manifiesto de la evidencia
  ocurrida hasta esa fecha y `referida_a` igual a la fecha de la hoja: la serie de estimaciones por hipótesis
  existe. Las tres primeras llevan una formulación automática corta; la del 27 lleva el **análisis escrito a mano**
  (2 o 3 frases: qué domina, la hipótesis principal "para confirmar", en qué evidencia se apoya). La siembra
  falla si la hipótesis principal del texto no es la que el motor estimó más alta.
- **Juicios de la maestra** en los tres estados: confirma "denominador mayor" de Mateo, "no sé" en la inversión
  de Camila y refuta "compara solo numeradores" de Mateo.
- **Trabajos personalizados**: por alumno, un siguiente problema diseñado por el motor con sus predicciones y una
  misión fuera de la pantalla (las de `ANALISIS_DEMO`: unos 15 minutos, materiales de casa, evidencia en papel).
  Estados: Mateo y Camila aceptadas y aplicadas (salen en `hoy`); Sofía aceptadas, aplicadas y su siguiente
  problema ya devuelto con su hoja leída (respondió lo que predecía "ya lo entiende": queda un caso completo de
  predicción contra respuesta, todavía sin evaluar, así que su expediente sale con `alDia: false`); Valentina y
  Diego propuestas, esperando a la maestra. Además, la planeación de la semana del grupo, propuesta.
- **Universidad 1A**: solo la lista y el consentimiento de trabajo escrito (sin hojas todavía).
- **Sin fotos ni audio reales**: cada artefacto tiene una llave de almacén opaca `demo/sin-objeto/<uuid>`,
  `bytes = 0` y el sha256 de la propia llave.
- **Comprobaciones**: la siembra se revierte completa si algo no cuadra (aciertos de las cuatro semanas y los del
  demo, formulación y evidencia a favor y en contra por alumno, cuatro evaluaciones publicadas, al menos un trabajo
  personalizado, `hoy` no vacío para Mateo y Camila, los tres juicios, la variedad de evidencia, y que `hoy` y
  `marca` no lleven claves, hipótesis, probabilidades ni predicciones).
- **Ids estables**: los ids de organización y personas se derivan del nombre (`lib/registro/ids.ts`), así que son
  los mismos en cualquier máquina; los códigos impresos de las aplicaciones también. Grupo 3.º B:
  `e0e8bf41-79fb-5fcc-94d9-512aa6a382d7` (también acepta el alias `primaria`); universidad:
  `dd55634f-6b49-58ce-8315-22f8bbd2e26e` (alias `universidad`). Alumnos: Sofía `c81c9317-db7a-5c8e-8f77-33e6635f6c87`,
  Mateo `2afad15d-d01a-5214-a5f0-78b61233724f`, Valentina `fb338374-9326-539d-a499-d30303f1a79a`,
  Diego `3e9ad46c-eff0-5371-b627-885d56a0036f`, Camila `40c8fa99-6600-5651-b5b4-da817858d430`.
  Los ids de hojas, lecturas y decisiones los pone la base y cambian en cada siembra.
- Se siembra una sola vez por base. Para resembrar, borra el volumen (`docker compose -f db/compose.yaml down -v`)
  o usa otra base.

## Pruebas

```bash
npm run db:probar               # base desechable: carga esquema.sql y corre prueba.sql (todo el ciclo con sinapsis_app)
db/prueba-concurrencia.sh       # dos conexiones a la vez (necesita psql); variables PGHOST/PGPORT/PGUSER/PGPASSWORD
npm run motor:probar            # pruebas del motor, sin base
```

`prueba.sql` debe terminar con `TODAS LAS PRUEBAS PASARON`. `db:probar` crea y borra una base
`sinapsis_prueba_<pid>` en el servidor de `DATABASE_URL_DUENO` (prefijo configurable con `PRUEBA_PREFIJO`).
