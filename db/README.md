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

`npm run db:sembrar` entra con `DATABASE_URL` (el rol de la aplicación, así la siembra prueba que los permisos
alcanzan) y pasa por el ciclo real: artefacto, ejecución de lectura, lectura, observaciones, cerrar, promover,
entrega; luego una ejecución de evaluación con el motor (`lib/motor`) que publica una evaluación por alumno,
y una decisión de siguiente problema por alumno (las de Mateo y Camila ya aceptadas y aplicadas).

- **3.º B de primaria**: los 5 alumnos de `lib/grupo.ts`, con consentimiento de trabajo escrito y audio de clase;
  dos hojas de 10 ejercicios concretos (20 y 27 de noviembre) cuyos aciertos coinciden con `lib/demo.ts`
  (la siembra lo verifica) y cuyas respuestas equivocadas reproducen los tipos de error de cada alumno;
  los dos audios de clase de `lib/demo.ts` como turnos, atribuidos solo cuando la maestra dijo el nombre.
- **Universidad 1A**: solo la lista y el consentimiento de trabajo escrito (sin hojas todavía).
- **Sin fotos ni audio reales**: cada artefacto tiene una llave de almacén opaca `demo/sin-objeto/<uuid>`,
  `bytes = 0` y el sha256 de la propia llave.
- **Ids estables**: todos los ids de la siembra se derivan del nombre (`lib/registro/ids.ts`), así que son
  los mismos en cualquier máquina. Grupo 3.º B: `e0e8bf41-79fb-5fcc-94d9-512aa6a382d7` (también acepta el
  alias `primaria`); universidad: `dd55634f-6b49-58ce-8315-22f8bbd2e26e` (alias `universidad`).
  Alumnos: Sofía `c81c9317-db7a-5c8e-8f77-33e6635f6c87`, Mateo `2afad15d-d01a-5214-a5f0-78b61233724f`,
  Valentina `fb338374-9326-539d-a499-d30303f1a79a`, Diego `3e9ad46c-eff0-5371-b627-885d56a0036f`,
  Camila `40c8fa99-6600-5651-b5b4-da817858d430`.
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
