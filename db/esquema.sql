-- Sinapsis · esquema propuesto, versión 4 (con las correcciones de la ronda 3 del council)
-- Una base de datos es un sistema educativo. El banco de pruebas con alumnos sembrados
-- vive en OTRA base: aquí no hay bandera ni fila que los distinga.
-- Los identificadores los genera la aplicación (UUID v7); el default es solo para pruebas.

-- ====================================================================
-- ORGANIZACIÓN
-- ====================================================================
create table escuela (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  nivel text not null check (nivel in ('primaria','secundaria','media_superior','universidad'))
);

create table grupo (
  id uuid primary key default gen_random_uuid(),
  escuela_id uuid not null references escuela,
  ciclo text not null,
  grado text not null,
  nombre text not null,
  unique (escuela_id, ciclo, grado, nombre)
);

create table docente (
  id uuid primary key default gen_random_uuid(),
  nombre text not null
);

create table grupo_docente (
  grupo_id uuid not null references grupo,
  docente_id uuid not null references docente,
  primary key (grupo_id, docente_id)
);

-- La persona es del sistema, no del grupo. Solo nombre de pila en el piloto.
create table persona (
  id uuid primary key default gen_random_uuid(),
  nombre_pila text not null,
  intereses text[] not null default '{}',
  creada_en timestamptz not null default clock_timestamp()
);

create table inscripcion (
  id uuid primary key default gen_random_uuid(),
  persona_id uuid not null references persona on delete cascade,
  grupo_id uuid not null references grupo,
  desde date not null,
  hasta date,
  check (hasta is null or hasta >= desde)
);
-- Una sola inscripción abierta por persona y grupo; puede salir y volver.
create unique index inscripcion_abierta on inscripcion (persona_id, grupo_id) where hasta is null;

-- Autorización del tutor: por alcance, con fechas, versión del aviso y comprobante.
create table consentimiento (
  id uuid primary key default gen_random_uuid(),
  persona_id uuid not null references persona on delete cascade,
  alcance text not null check (alcance in ('trabajo_escrito','audio_clase','audio_individual')),
  otorgado_en timestamptz not null,
  retirado_en timestamptz,
  version_aviso text not null,
  comprobante text not null,          -- referencia al formato firmado que conserva la escuela
  registrado_por uuid not null references docente,
  check (retirado_en is null or retirado_en > otorgado_en)
);

create function tiene_consentimiento(p uuid, a text, t timestamptz) returns boolean
language sql stable as $$
  select exists (
    select 1 from consentimiento c
    where c.persona_id = p and c.alcance = a
      and c.otorgado_en <= t and (c.retirado_en is null or c.retirado_en > t))
$$;

-- ====================================================================
-- PROCEDENCIA
-- ====================================================================
create table ejecucion (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('lectura','evaluacion','diseno')),
  proposito text not null check (proposito in ('operacion','reanalisis')),
  modelo text,                         -- id del modelo, si participó uno
  prompt_version text,
  codigo_commit text not null,         -- commit del código que corrió
  parametros jsonb not null default '{}',   -- nunca datos personales
  iniciada_en timestamptz not null default clock_timestamp(),
  terminada_en timestamptz,
  estado text not null check (estado in ('en_curso','terminada','fallida')),
  check ((modelo is null) = (prompt_version is null))
);

-- ====================================================================
-- REGISTRO DE ARQUETIPOS: la base rechaza tipos de contenido que no existen
-- ====================================================================
-- El esquema Zod de cada tipo@versión vive en el código; aquí solo consta que existe.
create table arquetipo (
  clase text not null check (clase in ('observacion','problema')),
  tipo text not null,
  version int not null check (version > 0),
  primary key (clase, tipo, version)
);

-- ====================================================================
-- CATÁLOGO DE CONSTRUCTOS (definiciones inmutables por revisión)
-- ====================================================================
create table constructo (
  codigo text not null,                -- 'frac.denominador_mayor_es_mayor'
  revision int not null check (revision > 0),
  dominio text not null,
  familia text not null,               -- área de la cognición
  categoria text not null,             -- etiqueta corta para la maestra: 'Comparación', 'Representación', ...
  nombre text not null,
  descripcion text not null,
  simulador text,                      -- módulo que resuelve problemas con este error
  simulador_commit text,
  estado text not null check (estado in ('catalogo','propuesto','retirado')),
  fuente text,
  creado_en timestamptz not null default clock_timestamp(),
  primary key (codigo, revision),
  check ((simulador is null) = (simulador_commit is null))
);

-- ====================================================================
-- TAREA
-- ====================================================================
create table problema (
  id uuid primary key default gen_random_uuid(),
  dominio text not null,
  tipo text not null,
  version int not null check (version > 0),
  contenido jsonb not null,
  clave jsonb,
  origen text not null check (origen in ('catalogo','generado','leido')),
  creado_por uuid references ejecucion,
  creado_en timestamptz not null default clock_timestamp(),
  clase_arquetipo text not null default 'problema' check (clase_arquetipo = 'problema'),
  foreign key (clase_arquetipo, tipo, version) references arquetipo (clase, tipo, version)
);

create table instrumento (
  id uuid primary key default gen_random_uuid(),
  grupo_id uuid not null references grupo,
  clase text not null check (clase in ('hoja','mision','defensa')),
  dominio text not null,               -- 'mat.fracciones'
  titulo text not null,
  creado_por uuid references ejecucion,
  creado_en timestamptz not null default clock_timestamp()
);

create table instrumento_item (
  id uuid primary key default gen_random_uuid(),
  instrumento_id uuid not null references instrumento,
  problema_id uuid not null references problema,
  orden int not null check (orden > 0),
  unique (instrumento_id, orden),
  unique (id, instrumento_id)
);

-- ====================================================================
-- ACCIÓN (la decisión se define antes que la aplicación que origina)
-- ====================================================================
create table decision (
  id uuid primary key default gen_random_uuid(),
  ejecucion_id uuid not null references ejecucion,
  clase text not null check (clase in ('siguiente_problema','mision','accion_grupo','planeacion')),
  grupo_id uuid not null references grupo,
  persona_id uuid references persona on delete cascade,
  instrumento_id uuid references instrumento,
  contenido jsonb not null,
  razon jsonb not null,                -- candidatos considerados, criterio y puntuación de cada uno
  creada_en timestamptz not null default clock_timestamp(),
  resolucion text check (resolucion in ('aceptada','rechazada')),
  resuelta_por uuid references docente,
  resuelta_en timestamptz,
  unique (id, instrumento_id),
  unique (id, persona_id),
  check (clase not in ('siguiente_problema','mision') or (persona_id is not null and instrumento_id is not null)),
  check ((resolucion is null) = (resuelta_por is null))
);

-- Qué respondería el alumno a cada problema bajo cada hipótesis. Se congela antes de aplicar.
-- 'gen.correcto' es la hipótesis de que ya lo entiende.
create table prediccion (
  decision_id uuid not null,
  instrumento_id uuid not null,
  instrumento_item_id uuid not null,
  constructo_codigo text not null,
  constructo_revision int not null,
  respuesta jsonb not null,
  probabilidad real not null check (probabilidad between 0 and 1),  -- creencia en esa hipótesis al decidir
  creada_en timestamptz not null default clock_timestamp(),
  primary key (decision_id, instrumento_item_id, constructo_codigo),
  foreign key (decision_id, instrumento_id) references decision (id, instrumento_id) on delete cascade,
  foreign key (instrumento_item_id, instrumento_id) references instrumento_item (id, instrumento_id),
  foreign key (constructo_codigo, constructo_revision) references constructo (codigo, revision)
);

-- Asignación de un instrumento a una persona. "Devuelta" se deriva de que exista una entrega.
create table aplicacion (
  id uuid primary key default gen_random_uuid(),
  instrumento_id uuid not null references instrumento,
  persona_id uuid not null references persona on delete cascade,
  decision_id uuid,
  proposito text not null check (proposito in ('diagnostico','practica','mision','defensa')),
  condicion text not null check (condicion in ('sin_si','con_si')),
  lugar text not null check (lugar in ('aula','casa','otro')),
  modalidad text not null check (modalidad in ('individual','colaborativa','con_ayuda_adulto')),
  asignada_en timestamptz not null,
  codigo text unique,                  -- impreso en la copia de ESTE alumno, para reingresarla
  unique (id, instrumento_id),
  foreign key (decision_id, instrumento_id) references decision (id, instrumento_id) on delete cascade,
  foreign key (decision_id, persona_id) references decision (id, persona_id) on delete cascade
);

-- ====================================================================
-- CRUDO
-- ====================================================================
create table artefacto (
  id uuid primary key default gen_random_uuid(),
  grupo_id uuid not null references grupo,
  clase text not null check (clase in ('foto_hoja','audio_clase','audio_individual','texto')),
  instrumento_id uuid references instrumento,   -- qué hoja o defensa es; null en audio de clase
  almacen_clave text not null,
  sha256 text not null,
  bytes bigint not null check (bytes >= 0),
  capturado_en timestamptz not null,
  registrado_en timestamptz not null default clock_timestamp(),
  capturado_por uuid not null references docente,
  retener_hasta date not null,
  unique (id, instrumento_id),
  check ((clase = 'audio_clase') = (instrumento_id is null))
);

-- ====================================================================
-- LECTURA Y EVIDENCIA
-- ====================================================================
-- "Esta ejecución leyó este artefacto". A lo más una lectura oficial por artefacto en cada momento.
-- Una relectura experimental es candidata hasta que alguien la promueve.
create table lectura (
  id uuid primary key default gen_random_uuid(),
  artefacto_id uuid not null references artefacto on delete cascade,
  ejecucion_id uuid not null references ejecucion,
  instrumento_id uuid,
  salida jsonb not null,               -- lo que el lector devolvió, completo y sin proyectar
  creada_en timestamptz not null default clock_timestamp(),
  oficial_desde timestamptz,
  oficial_hasta timestamptz,
  unique (artefacto_id, ejecucion_id),
  unique (id, instrumento_id),
  foreign key (artefacto_id, instrumento_id) references artefacto (id, instrumento_id),
  check (oficial_hasta is null or (oficial_desde is not null and oficial_hasta > oficial_desde))
);
create unique index lectura_una_oficial on lectura (artefacto_id)
  where oficial_desde is not null and oficial_hasta is null;

-- Lo que una lectura dice que hay en el artefacto. Nunca se modifica.
create table observacion (
  id uuid primary key default gen_random_uuid(),
  lectura_id uuid not null references lectura on delete cascade,
  instrumento_id uuid,
  instrumento_item_id uuid,
  orden int not null check (orden > 0),
  hablante_id uuid references persona on delete cascade,  -- solo en artefactos de varias personas
  hablante_rol text check (hablante_rol in ('alumno','docente','coro','desconocido')),
  tipo text not null,                  -- arquetipo: 'respuesta_escrita', 'turno_oral', 'causa_propia', ...
  version int not null check (version > 0),
  estado text not null check (estado in ('leida','ilegible','omitida')),
  contenido jsonb not null,
  confianza real check (confianza between 0 and 1),
  region jsonb,
  ocurrio_en timestamptz not null,
  registrada_en timestamptz not null default clock_timestamp(),
  unique (lectura_id, orden),
  foreign key (lectura_id, instrumento_id) references lectura (id, instrumento_id),
  foreign key (instrumento_item_id, instrumento_id) references instrumento_item (id, instrumento_id),
  check (instrumento_item_id is null or instrumento_id is not null),
  check (hablante_id is null or hablante_rol = 'alumno'),
  clase_arquetipo text not null default 'observacion' check (clase_arquetipo = 'observacion'),
  foreign key (clase_arquetipo, tipo, version) references arquetipo (clase, tipo, version)
);
create unique index observacion_una_por_item on observacion (lectura_id, instrumento_item_id, tipo)
  where instrumento_item_id is not null;

-- De quién es un artefacto de una sola persona: es la entrega de una aplicación.
-- Reasignar una hoja es una fila nueva; la de la maestra gana.
create table entrega (
  id uuid primary key default gen_random_uuid(),
  artefacto_id uuid not null,
  aplicacion_id uuid not null,
  instrumento_id uuid not null,
  origen text not null check (origen in ('lectura','codigo_hoja','docente')),
  docente_id uuid references docente,
  registrada_en timestamptz not null default clock_timestamp(),
  secuencia bigint not null unique,                -- orden inequívoco de registro; la pone la base
  foreign key (artefacto_id, instrumento_id) references artefacto (id, instrumento_id) on delete cascade,
  foreign key (aplicacion_id, instrumento_id) references aplicacion (id, instrumento_id) on delete cascade,
  check ((origen = 'docente') = (docente_id is not null))
);

-- Corrección de la maestra sobre lo leído. En hojas se ancla al ejercicio, así que sobrevive
-- a cualquier relectura. En audio se ancla a un turno de una lectura concreta.
-- 'contenido' dice qué hay en realidad y en qué estado (leída, ilegible u omitida).
-- 'retirar' deshace una corrección anterior sin borrarla: el ejercicio vuelve a seguir al lector.
create table correccion (
  id uuid primary key default gen_random_uuid(),
  artefacto_id uuid not null references artefacto on delete cascade,
  instrumento_item_id uuid references instrumento_item,
  tipo_observacion text,
  lectura_id uuid references lectura on delete cascade,
  orden int,
  accion text not null check (accion in ('contenido','hablante','anular','retirar')),
  contenido jsonb,
  hablante_id uuid references persona on delete cascade,
  docente_id uuid not null references docente,
  registrada_en timestamptz not null default clock_timestamp(),
  secuencia bigint not null unique,
  retira_id uuid references correccion on delete cascade,   -- qué corrección se retira
  estado_corregido text check (estado_corregido in ('leida','ilegible','omitida')),
  check ((accion <> 'retirar' and instrumento_item_id is not null and tipo_observacion is not null and lectura_id is null and orden is null)
      or (accion <> 'retirar' and instrumento_item_id is null and tipo_observacion is null and lectura_id is not null and orden is not null)
      or (accion = 'retirar' and num_nonnulls(instrumento_item_id, tipo_observacion, lectura_id, orden) = 0)),
  unique (retira_id),
  check ((accion = 'contenido') = (contenido is not null)),
  check ((accion = 'contenido') = (estado_corregido is not null)),
  check ((accion = 'retirar') = (retira_id is not null)),
  check (accion = 'hablante' or hablante_id is null)
);

-- Juicio de la maestra sobre una hipótesis. Solo crece; el estado de verificación es el último juicio.
create table juicio_docente (
  id uuid primary key default gen_random_uuid(),
  persona_id uuid not null references persona on delete cascade,
  constructo_codigo text not null,
  constructo_revision int not null,
  juicio text not null check (juicio in ('confirma','refuta','no_se')),
  nota text,
  evaluacion_id uuid,                  -- qué evaluación estaba viendo; de la misma persona (se enlaza abajo)
  docente_id uuid not null references docente,
  registrado_en timestamptz not null default clock_timestamp(),
  foreign key (constructo_codigo, constructo_revision) references constructo (codigo, revision)
);

-- ====================================================================
-- EVALUACIÓN: lo que una corrida del motor concluyó sobre una persona
-- ====================================================================
-- Guarda sus entradas exactas (manifiesto) y sus salidas. Una sola publicada por persona y dominio.
create table evaluacion (
  id uuid primary key default gen_random_uuid(),
  ejecucion_id uuid not null references ejecucion,   -- una misma corrida puede evaluar a todo el grupo
  persona_id uuid not null references persona on delete cascade,
  dominio text not null,
  referida_a timestamptz not null,     -- a qué momento del alumno se refiere el diagnóstico
  formulacion text,                    -- prosa para la maestra
  publicada_desde timestamptz,
  publicada_hasta timestamptz,
  invalidada_en timestamptz,           -- perdió entradas por un borrado
  unique (id, persona_id),
  unique (ejecucion_id, persona_id, dominio),
  check (publicada_hasta is null or (publicada_desde is not null and publicada_hasta > publicada_desde))
);
create unique index evaluacion_una_publicada on evaluacion (persona_id, dominio)
  where publicada_desde is not null and publicada_hasta is null;

alter table juicio_docente add foreign key (evaluacion_id, persona_id)
  references evaluacion (id, persona_id) on delete cascade;

-- Manifiesto: exactamente qué vio. Por cada observación: qué corrección de contenido se le aplicó
-- y con qué se resolvió de quién era (la entrega de la hoja o la corrección de hablante del turno).
create table evaluacion_insumo (
  evaluacion_id uuid not null references evaluacion on delete cascade,
  observacion_id uuid references observacion on delete cascade,
  correccion_id uuid references correccion on delete cascade,
  entrega_id uuid references entrega on delete cascade,
  correccion_hablante_id uuid references correccion on delete cascade,
  juicio_id uuid references juicio_docente on delete cascade,
  check (num_nonnulls(observacion_id, juicio_id) = 1),
  check (observacion_id is not null or num_nonnulls(correccion_id, entrega_id, correccion_hablante_id) = 0),
  unique (evaluacion_id, observacion_id),
  unique (evaluacion_id, juicio_id)
);

create table valoracion (
  id uuid primary key default gen_random_uuid(),
  evaluacion_id uuid not null,
  observacion_id uuid not null,
  dimension text not null,             -- 'acierto', 'metacognicion.nivel', 'calidad_oral', ...
  rubrica text not null,               -- evaluador o rúbrica con su versión
  valor jsonb not null,
  unique (evaluacion_id, observacion_id, dimension),
  foreign key (evaluacion_id, observacion_id)
    references evaluacion_insumo (evaluacion_id, observacion_id) on delete cascade
);

create table estimacion (
  id uuid primary key default gen_random_uuid(),
  evaluacion_id uuid not null references evaluacion on delete cascade,
  constructo_codigo text not null,
  constructo_revision int not null,
  probabilidad real not null check (probabilidad between 0 and 1),  -- marginal; no suman uno
  previa real check (previa > 0 and previa < 1),  -- creencia antes de la evidencia del manifiesto
  unique (evaluacion_id, constructo_codigo),
  unique (id, evaluacion_id),
  foreign key (constructo_codigo, constructo_revision) references constructo (codigo, revision)
);

-- TODAS las observaciones del manifiesto que fueron oportunidad de ver el error (no solo las nuevas),
-- y en qué sentido contaron. Con el motor exacto, peso = logaritmo natural de la razón de
-- verosimilitud, y logit(probabilidad) = logit(previa) + suma de pesos.
create table estimacion_evidencia (
  estimacion_id uuid not null,
  evaluacion_id uuid not null,
  observacion_id uuid not null,
  sentido text not null check (sentido in ('apoya','contradice')),
  peso real,
  primary key (estimacion_id, observacion_id),
  foreign key (estimacion_id, evaluacion_id) references estimacion (id, evaluacion_id) on delete cascade,
  foreign key (evaluacion_id, observacion_id)
    references evaluacion_insumo (evaluacion_id, observacion_id) on delete cascade
);

-- En qué evaluaciones se apoyó una decisión.
create table decision_evaluacion (
  decision_id uuid not null references decision on delete cascade,
  evaluacion_id uuid not null references evaluacion on delete cascade,
  primary key (decision_id, evaluacion_id)
);

-- ====================================================================
-- DERECHOS Y BORRADO
-- ====================================================================
create table solicitud_derechos (
  id uuid primary key default gen_random_uuid(),
  persona_ref uuid not null,           -- sin llave foránea: sobrevive al borrado
  tipo text not null check (tipo in ('acceso','rectificacion','cancelacion','oposicion')),
  recibida_en timestamptz not null default clock_timestamp(),
  resolucion text check (resolucion in ('procedente','improcedente','bloqueo')),
  fundamento text,
  resuelta_en timestamptz,
  ejecutada_en timestamptz
);

-- Cola durable de objetos por eliminar del almacén. Se llena antes de perder las llaves.
create table borrado_objeto (
  id uuid primary key default gen_random_uuid(),
  almacen_clave text not null,
  motivo text not null check (motivo in ('cancelacion','retencion_vencida','sin_consentimiento','sin_dueno')),
  solicitud_id uuid references solicitud_derechos,
  solicitado_en timestamptz not null default clock_timestamp(),
  confirmado_en timestamptz,
  intentos int not null default 0
);

-- ====================================================================
-- REGLAS QUE LA BASE HACE CUMPLIR
-- ====================================================================
-- Hay dos capas de defensa. La primera son permisos: la aplicación se conecta con el rol
-- sinapsis_app, que no puede borrar, truncar ni actualizar salvo unas pocas columnas (al final).
-- La segunda son estos disparadores, que también detienen a quien sí tenga permisos.
-- Las funciones de este archivo son las únicas que marcan 'sinapsis.interno'.

create function es_interno() returns boolean language sql stable as $$
  select coalesce(current_setting('sinapsis.interno', true), '') = 'on'
$$;

-- 1. Nada se borra fuera de las funciones de purga y borrado; nada se trunca nunca.
create function no_se_borra() returns trigger language plpgsql as $$
begin
  if tg_op = 'TRUNCATE' then raise exception '% no se trunca', tg_table_name; end if;
  if es_interno() then return old; end if;
  raise exception '% no se borra fuera de las funciones de purga y borrado', tg_table_name;
end $$;

-- 2. Filas que solo crecen: tampoco se actualizan.
create function no_se_actualiza() returns trigger language plpgsql as $$
begin
  raise exception '% solo crece: no se actualiza', tg_table_name;
end $$;

do $$
declare t text;
begin
  for t in select table_name from information_schema.tables
            where table_schema = 'public' and table_type = 'BASE TABLE'
  loop
    execute format('create trigger %I_no_se_borra before delete on %I for each row execute function no_se_borra()', t, t);
    execute format('create trigger %I_no_se_trunca before truncate on %I for each statement execute function no_se_borra()', t, t);
  end loop;
  foreach t in array array['arquetipo','constructo','problema','instrumento','instrumento_item','aplicacion',
                           'artefacto','observacion','entrega','correccion','juicio_docente',
                           'evaluacion_insumo','valoracion','estimacion','estimacion_evidencia',
                           'prediccion','decision_evaluacion']
  loop
    execute format('create trigger %I_no_se_actualiza before update on %I for each row execute function no_se_actualiza()', t, t);
  end loop;
end $$;

-- 3. Columnas de una sola escritura: se fijan una vez (de nulo a un valor) y no cambian.
create function una_sola_escritura() returns trigger language plpgsql as $$
declare c text; viejo text; nuevo text;
begin
  foreach c in array tg_argv loop
    execute format('select ($1).%I::text, ($2).%I::text', c, c) into viejo, nuevo using old, new;
    if viejo is not null and viejo is distinct from nuevo then
      raise exception '%.% ya fue fijada y no cambia', tg_table_name, c;
    end if;
  end loop;
  return new;
end $$;

create trigger lectura_escritura before update on lectura for each row
  execute function una_sola_escritura('id','artefacto_id','ejecucion_id','instrumento_id','salida','creada_en','oficial_desde','oficial_hasta');
create trigger evaluacion_escritura before update on evaluacion for each row
  execute function una_sola_escritura('id','ejecucion_id','persona_id','dominio','referida_a','formulacion','publicada_desde','publicada_hasta','invalidada_en');
create trigger decision_escritura before update on decision for each row
  execute function una_sola_escritura('id','ejecucion_id','clase','grupo_id','persona_id','instrumento_id','contenido','razon','creada_en','resolucion','resuelta_por','resuelta_en');
create trigger consentimiento_escritura before update on consentimiento for each row
  execute function una_sola_escritura('id','persona_id','alcance','otorgado_en','retirado_en','version_aviso','comprobante','registrado_por');
-- El retiro se fecha en el momento en que se registra: no se puede retirar hacia atrás ni hacia adelante.
create function retiro_ahora() returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    if new.retirado_en is not null then raise exception 'un consentimiento no nace retirado'; end if;
  elsif old.retirado_en is null and new.retirado_en is not null then
    new.retirado_en := clock_timestamp();
  end if;
  return new;
end $$;
create trigger consentimiento_retiro before insert or update on consentimiento for each row execute function retiro_ahora();

-- Un otorgamiento nuevo no cubre hacia atrás un periodo que ya se había retirado.
create function otorgamiento_no_retroactivo() returns trigger language plpgsql as $$
begin
  if exists (select 1 from consentimiento c
              where c.persona_id = new.persona_id and c.alcance = new.alcance
                and c.retirado_en is not null and new.otorgado_en < c.retirado_en) then
    raise exception 'un consentimiento nuevo no puede empezar antes del último retiro de ese mismo alcance';
  end if;
  return new;
end $$;
create trigger consentimiento_no_retroactivo before insert on consentimiento for each row
  execute function otorgamiento_no_retroactivo();

-- La salida de un grupo no se fecha antes de un audio de clase grabado con la inscripción abierta.
create function salida_no_retroactiva() returns trigger language plpgsql as $$
begin
  if old.hasta is null and new.hasta is not null and exists
     (select 1 from artefacto x where x.grupo_id = new.grupo_id and x.clase = 'audio_clase'
        and x.capturado_en::date >= new.desde and x.capturado_en::date > new.hasta) then
    raise exception 'la salida no puede fecharse antes de un audio de clase grabado mientras estaba inscrita';
  end if;
  return new;
end $$;
create trigger inscripcion_salida before update on inscripcion for each row execute function salida_no_retroactiva();
create trigger inscripcion_escritura before update on inscripcion for each row
  execute function una_sola_escritura('id','persona_id','grupo_id','desde','hasta');
create trigger solicitud_escritura before update on solicitud_derechos for each row
  execute function una_sola_escritura('id','persona_ref','tipo','recibida_en','resolucion','fundamento','resuelta_en','ejecutada_en');
create trigger borrado_objeto_escritura before update on borrado_objeto for each row
  execute function una_sola_escritura('id','almacen_clave','motivo','solicitud_id','solicitado_en','confirmado_en');
create trigger ejecucion_escritura before update on ejecucion for each row
  execute function una_sola_escritura('id','tipo','proposito','modelo','prompt_version','codigo_commit','parametros','iniciada_en','terminada_en');

-- La lectura oficial y la publicación solo las mueven sus funciones.
create function solo_por_funcion() returns trigger language plpgsql as $$
begin
  if not es_interno() then
    raise exception '% solo cambia por medio de su función', tg_table_name;
  end if;
  return new;
end $$;
create trigger lectura_por_funcion before update on lectura for each row execute function solo_por_funcion();
create trigger evaluacion_por_funcion before update on evaluacion for each row execute function solo_por_funcion();

-- 4. Las fechas de registro las pone la base, no quien escribe; y nada nace ya resuelto.
create function al_nacer() returns trigger language plpgsql as $$
declare c text; j jsonb := to_jsonb(new); k text;
begin
  -- tg_argv: primero la columna de registro (o '-'), luego las que deben nacer nulas
  if tg_argv[0] <> '-' then
    new := jsonb_populate_record(new, jsonb_build_object(tg_argv[0], clock_timestamp()));
  end if;
  for k in select unnest(tg_argv[1:]) loop
    if j -> k is not null and j -> k <> 'null'::jsonb then
      raise exception '%.% no se fija al insertar', tg_table_name, k;
    end if;
  end loop;
  return new;
end $$;

create sequence orden_registro;
create function pone_secuencia() returns trigger language plpgsql as $$
begin
  new.secuencia := nextval('public.orden_registro');
  return new;
end $$;
create trigger entrega_secuencia before insert on entrega for each row execute function pone_secuencia();
create trigger correccion_secuencia before insert on correccion for each row execute function pone_secuencia();

-- Quién resolvió lo decide la aplicación; cuándo, la base.
create function resuelve_ahora() returns trigger language plpgsql as $$
begin
  if old.resolucion is null and new.resolucion is not null then
    new.resuelta_en := clock_timestamp();
  end if;
  return new;
end $$;
create trigger decision_resuelve before update on decision for each row execute function resuelve_ahora();
create trigger solicitud_resuelve before update on solicitud_derechos for each row execute function resuelve_ahora();

create trigger aplicacion_nace before insert on aplicacion for each row execute function al_nacer('asignada_en');
create trigger persona_nace before insert on persona for each row execute function al_nacer('creada_en');
create trigger problema_nace before insert on problema for each row execute function al_nacer('creado_en');
create trigger instrumento_nace before insert on instrumento for each row execute function al_nacer('creado_en');
create trigger constructo_nace before insert on constructo for each row execute function al_nacer('creado_en');
create trigger artefacto_nace before insert on artefacto for each row execute function al_nacer('registrado_en');
create trigger lectura_nace before insert on lectura for each row execute function al_nacer('creada_en','oficial_desde','oficial_hasta');
create trigger observacion_nace before insert on observacion for each row execute function al_nacer('registrada_en');
create trigger entrega_nace before insert on entrega for each row execute function al_nacer('registrada_en');
create trigger correccion_nace before insert on correccion for each row execute function al_nacer('registrada_en');
create trigger juicio_nace before insert on juicio_docente for each row execute function al_nacer('registrado_en');
create trigger evaluacion_nace before insert on evaluacion for each row execute function al_nacer('-','publicada_desde','publicada_hasta','invalidada_en');
create trigger prediccion_nace before insert on prediccion for each row execute function al_nacer('creada_en');
create trigger decision_nace before insert on decision for each row execute function al_nacer('creada_en','resolucion','resuelta_por','resuelta_en');
create trigger solicitud_nace before insert on solicitud_derechos for each row execute function al_nacer('recibida_en','resolucion','resuelta_en','ejecutada_en');
create trigger borrado_objeto_nace before insert on borrado_objeto for each row execute function al_nacer('solicitado_en','confirmado_en');
create trigger ejecucion_nace before insert on ejecucion for each row execute function al_nacer('iniciada_en','terminada_en');

-- 5. Una ejecución nace en curso y se cierra una vez. Mientras está en curso recibe sus
--    resultados; cerrada, ya no admite ninguno. El bloqueo compartido evita la carrera
--    entre "inserto un resultado" y "la cierro".
create function ejecucion_transicion() returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    if new.estado <> 'en_curso' then raise exception 'una ejecución nace en curso'; end if;
    return new;
  end if;
  if new.estado is distinct from old.estado then
    if old.estado <> 'en_curso' then raise exception 'la ejecución % ya está cerrada', old.id; end if;
    new.terminada_en := clock_timestamp();
  end if;
  return new;
end $$;
create trigger ejecucion_estado before insert or update on ejecucion for each row execute function ejecucion_transicion();

create function exige_abierta(e uuid, que text) returns void language plpgsql as $$
begin
  perform 1 from ejecucion where id = e and estado = 'en_curso' for share;
  if not found then
    raise exception 'la ejecución % ya está cerrada: no admite % nuevo', e, que;
  end if;
end $$;

create function hijo_de_ejecucion() returns trigger language plpgsql as $$
declare e uuid; debe text;
begin
  case tg_table_name
    when 'lectura' then e := new.ejecucion_id; debe := 'lectura';
    when 'observacion' then select ejecucion_id into e from lectura where id = new.lectura_id; debe := 'lectura';
    when 'evaluacion' then e := new.ejecucion_id; debe := 'evaluacion';
    when 'decision' then e := new.ejecucion_id; debe := 'diseno';
    when 'prediccion' then select ejecucion_id into e from decision where id = new.decision_id; debe := 'diseno';
    when 'decision_evaluacion' then select ejecucion_id into e from decision where id = new.decision_id; debe := 'diseno';
    else select ejecucion_id into e from evaluacion where id = new.evaluacion_id; debe := 'evaluacion';
         -- evaluacion_insumo, valoracion, estimacion, estimacion_evidencia
  end case;
  perform exige_abierta(e, tg_table_name);
  if not exists (select 1 from ejecucion where id = e and tipo = debe) then
    raise exception '% debe colgar de una ejecución de tipo %', tg_table_name, debe;
  end if;
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['lectura','observacion','evaluacion','evaluacion_insumo','valoracion','estimacion',
                           'estimacion_evidencia','decision','prediccion','decision_evaluacion']
  loop
    execute format('create trigger %I_ejecucion_abierta before insert on %I for each row execute function hijo_de_ejecucion()', t, t);
  end loop;
end $$;

-- 6. La predicción queda congelada antes de aplicar: solo se escribe con la ejecución de diseño
--    en curso (regla 5), y solo se aplica una decisión cuya ejecución ya cerró. Cada problema del
--    instrumento debe tener al menos dos predicciones, y una de ellas la de "ya lo entiende".
create function aplicacion_exige_prediccion() returns trigger language plpgsql as $$
declare k text; e uuid; faltan int;
begin
  perform 1 from instrumento where id = new.instrumento_id for update;   -- mismo candado que al agregar ejercicios
  if new.decision_id is null then return new; end if;
  select d.clase, d.ejecucion_id into k, e from decision d where d.id = new.decision_id;
  perform 1 from ejecucion where id = e and estado = 'terminada' for share;
  if not found then raise exception 'la decisión % aún no está cerrada: no se aplica', new.decision_id; end if;
  if k = 'siguiente_problema' then
    select count(*) into faltan from instrumento_item i
     where i.instrumento_id = new.instrumento_id
       and ( (select count(*) from prediccion p
               where p.decision_id = new.decision_id and p.instrumento_item_id = i.id) < 2
          or not exists (select 1 from prediccion p
               where p.decision_id = new.decision_id and p.instrumento_item_id = i.id
                 and p.constructo_codigo = 'gen.correcto') );
    if faltan > 0 then
      raise exception 'la decisión % no tiene predicción completa para % problema(s) del instrumento', new.decision_id, faltan;
    end if;
  end if;
  if not exists (select 1 from decision where id = new.decision_id and resolucion = 'aceptada') then
    raise exception 'la decisión % no ha sido aceptada por la maestra: no se aplica', new.decision_id;
  end if;
  return new;
end $$;
create trigger aplicacion_con_prediccion before insert on aplicacion for each row
  execute function aplicacion_exige_prediccion();

-- Un instrumento que salió de una decisión queda cerrado al aplicarse: no recibe ejercicios nuevos,
-- porque quedarían sin predicción. Una hoja de la maestra sí puede crecer si una relectura
-- encuentra un ejercicio que la primera no vio; los ejercicios nunca se renumeran ni se quitan.
create function instrumento_cerrado() returns trigger language plpgsql as $$
begin
  perform 1 from instrumento where id = new.instrumento_id for update;   -- mismo candado que al aplicar
  if exists (select 1 from aplicacion a where a.instrumento_id = new.instrumento_id and a.decision_id is not null) then
    raise exception 'el instrumento ya se aplicó con una decisión: no admite ejercicios nuevos';
  end if;
  return new;
end $$;
create trigger instrumento_item_cerrado before insert on instrumento_item for each row
  execute function instrumento_cerrado();

-- 7. Sin consentimiento no se captura ni se atribuye.
create function artefacto_exige_consentimiento() returns trigger language plpgsql as $$
declare n int;
begin
  if new.clase = 'audio_clase' then
    select count(*) into n from inscripcion i
     where i.grupo_id = new.grupo_id
       and i.desde <= new.capturado_en::date and (i.hasta is null or i.hasta >= new.capturado_en::date)
       and (not tiene_consentimiento(i.persona_id, 'audio_clase', new.capturado_en)
         or not tiene_consentimiento(i.persona_id, 'audio_clase', clock_timestamp()));
    if n > 0 then
      raise exception 'no se graba la clase: % alumno(s) inscrito(s) sin consentimiento de audio de clase', n;
    end if;
  end if;
  return new;
end $$;
create trigger artefacto_consentido before insert on artefacto for each row
  execute function artefacto_exige_consentimiento();

create function entrega_exige_consentimiento() returns trigger language plpgsql as $$
declare p uuid; k text; t timestamptz; alcance text;
begin
  select a.persona_id into p from aplicacion a where a.id = new.aplicacion_id;
  select x.clase, x.capturado_en into k, t from artefacto x where x.id = new.artefacto_id;
  alcance := case k when 'audio_individual' then 'audio_individual' else 'trabajo_escrito' end;
  if not tiene_consentimiento(p, alcance, t) or not tiene_consentimiento(p, alcance, clock_timestamp()) then
    raise exception 'sin consentimiento de % para esta persona: el artefacto debe purgarse, no atribuirse', alcance;
  end if;
  -- una hoja registrada antes de que la maestra aceptara la decisión no es su respuesta
  if exists (select 1 from aplicacion a join decision d on d.id = a.decision_id join artefacto x on x.id = new.artefacto_id
              where a.id = new.aplicacion_id and x.registrado_en <= d.resuelta_en) then
    raise exception 'ese artefacto se registró antes de aceptarse la decisión: no puede ser su respuesta';
  end if;
  return new;
end $$;
create trigger entrega_consentida before insert on entrega for each row
  execute function entrega_exige_consentimiento();

create function hablante_exige_consentimiento() returns trigger language plpgsql as $$
declare t timestamptz;
begin
  if new.hablante_id is null then return new; end if;
  if tg_table_name = 'observacion' then
    select x.capturado_en into t from lectura l join artefacto x on x.id = l.artefacto_id where l.id = new.lectura_id;
  else
    select x.capturado_en into t from artefacto x where x.id = new.artefacto_id;
  end if;
  if not tiene_consentimiento(new.hablante_id, 'audio_clase', t)
     or not tiene_consentimiento(new.hablante_id, 'audio_clase', clock_timestamp()) then
    raise exception 'sin consentimiento de audio de clase: no se le atribuye un turno a esta persona';
  end if;
  return new;
end $$;
create trigger observacion_hablante_consentido before insert on observacion for each row
  execute function hablante_exige_consentimiento();
create trigger correccion_hablante_consentido before insert on correccion for each row
  execute function hablante_exige_consentimiento();

-- 8. Una corrección corresponde a su artefacto: el ejercicio es de ese instrumento,
--    o la lectura es de ese artefacto.
create function correccion_corresponde() returns trigger language plpgsql as $$
begin
  if new.accion = 'retirar' and not exists
     (select 1 from correccion c where c.id = new.retira_id and c.artefacto_id = new.artefacto_id and c.accion <> 'retirar') then
    raise exception 'solo se retira una corrección de ese mismo artefacto que no sea ya un retiro';
  end if;
  if new.lectura_id is not null and not exists
     (select 1 from lectura l where l.id = new.lectura_id and l.artefacto_id = new.artefacto_id) then
    raise exception 'la corrección cita una lectura de otro artefacto';
  end if;
  if new.instrumento_item_id is not null and not exists
     (select 1 from instrumento_item i join artefacto x on x.instrumento_id = i.instrumento_id
       where i.id = new.instrumento_item_id and x.id = new.artefacto_id) then
    raise exception 'la corrección cita un ejercicio que no es del instrumento de ese artefacto';
  end if;
  return new;
end $$;
create trigger correccion_coherente before insert on correccion for each row
  execute function correccion_corresponde();

-- 9. El manifiesto solo admite entradas que correspondan: la corrección es de esa observación,
--    y la observación (o el juicio) es de la persona evaluada según la atribución que se cita.
create function insumo_corresponde() returns trigger language plpgsql as $$
declare p uuid; o record; quien uuid;
begin
  select persona_id into p from evaluacion where id = new.evaluacion_id;
  if new.juicio_id is not null then
    if not exists (select 1 from juicio_docente j where j.id = new.juicio_id and j.persona_id = p) then
      raise exception 'el juicio no es de la persona evaluada';
    end if;
    return new;
  end if;
  select ob.*, l.artefacto_id, x.clase as artefacto_clase into o
    from observacion ob join lectura l on l.id = ob.lectura_id join artefacto x on x.id = l.artefacto_id
   where ob.id = new.observacion_id;
  perform 1 from artefacto where id = o.artefacto_id for share;   -- la purga toma este mismo candado
  if new.correccion_id is not null and not exists
     (select 1 from correccion c where c.id = new.correccion_id and c.accion = 'contenido'
        and c.artefacto_id = o.artefacto_id
        and ((c.instrumento_item_id = o.instrumento_item_id and c.tipo_observacion = o.tipo)
          or (c.lectura_id = o.lectura_id and c.orden = o.orden))) then
    raise exception 'la corrección citada no es una corrección de contenido de esa observación';
  end if;
  if o.artefacto_clase = 'audio_clase' then
    if new.entrega_id is not null then raise exception 'un turno de clase no se atribuye por entrega'; end if;
    if new.correccion_hablante_id is not null then
      select c.hablante_id into quien from correccion c
       where c.id = new.correccion_hablante_id and c.accion = 'hablante'
         and c.lectura_id = o.lectura_id and c.orden = o.orden;
      if not found then raise exception 'la corrección de hablante citada no es de ese turno'; end if;
    else
      quien := o.hablante_id;
    end if;
  else
    if new.correccion_hablante_id is not null then raise exception 'una hoja no se atribuye por hablante'; end if;
    select a.persona_id into quien from entrega e join aplicacion a on a.id = e.aplicacion_id
     where e.id = new.entrega_id and e.artefacto_id = o.artefacto_id;
  end if;
  if quien is distinct from p then
    raise exception 'la observación no es de la persona evaluada según la atribución citada';
  end if;
  return new;
end $$;
create trigger insumo_coherente before insert on evaluacion_insumo for each row
  execute function insumo_corresponde();

-- ====================================================================
-- LA ÚNICA DEFINICIÓN DE "EVIDENCIA VIGENTE"
-- ====================================================================
-- Evidencia vigente en el momento t =
--   observaciones ya registradas en t de la lectura oficial de cada artefacto en t,
--   con la última corrección de la maestra aplicada encima (contenido, hablante o anulación),
--   y con la persona resuelta por la entrega vigente (hojas) o por el hablante (audio de clase).
-- "Última" es por orden de registro (secuencia), que no admite empates. Entre entregas gana la de
-- la maestra, luego el código impreso en la hoja, luego lo que propuso el lector.
create function evidencia_al(t timestamptz)
returns table (
  observacion_id uuid, artefacto_id uuid, lectura_id uuid, persona_id uuid,
  instrumento_item_id uuid, orden int, tipo text, estado text, contenido jsonb,
  correccion_id uuid, entrega_id uuid, correccion_hablante_id uuid,
  corregida boolean, confianza real, ocurrio_en timestamptz
) language sql stable as $$
  with oficial as (
    select l.* from lectura l
    where l.oficial_desde <= t and (l.oficial_hasta is null or l.oficial_hasta > t)
  ),
  dueno as (
    select distinct on (e.artefacto_id) e.artefacto_id, e.id as entrega_id, a.persona_id
    from entrega e join aplicacion a on a.id = e.aplicacion_id
    where e.registrada_en <= t
    order by e.artefacto_id,
             case e.origen when 'docente' then 0 when 'codigo_hoja' then 1 else 2 end,
             e.secuencia desc
  )
  select o.id, l.artefacto_id, l.id,
         case when x.clase = 'audio_clase'
              then case when ch.id is not null then ch.hablante_id else o.hablante_id end
              else d.persona_id end,
         o.instrumento_item_id, o.orden, o.tipo,
         coalesce(cc.estado_corregido, o.estado),
         coalesce(cc.contenido, o.contenido),
         cc.id,
         case when x.clase = 'audio_clase' then null else d.entrega_id end,
         ch.id,
         cc.id is not null, o.confianza, o.ocurrio_en
  from observacion o
  join oficial l on l.id = o.lectura_id
  join artefacto x on x.id = l.artefacto_id
  left join dueno d on d.artefacto_id = l.artefacto_id
  left join lateral (
    select c.* from correccion c
    where c.artefacto_id = l.artefacto_id and c.registrada_en <= t
      and c.accion in ('contenido','anular')
      and ((c.instrumento_item_id = o.instrumento_item_id and c.tipo_observacion = o.tipo)
        or (c.lectura_id = o.lectura_id and c.orden = o.orden))
      and not exists (select 1 from correccion r where r.retira_id = c.id and r.registrada_en <= t)
    order by c.secuencia desc limit 1
  ) cc on true
  left join lateral (
    select c.* from correccion c
    where c.artefacto_id = l.artefacto_id and c.registrada_en <= t and c.accion = 'hablante'
      and c.lectura_id = o.lectura_id and c.orden = o.orden
      and not exists (select 1 from correccion r where r.retira_id = c.id and r.registrada_en <= t)
    order by c.secuencia desc limit 1
  ) ch on true
  where o.registrada_en <= t
    and cc.accion is distinct from 'anular'
$$;

create view evidencia_vigente as select * from evidencia_al(clock_timestamp());

-- ====================================================================
-- FUNCIONES: las únicas puertas para lo que no es insertar
-- ====================================================================
-- Promover una lectura a oficial: cierra la anterior y abre la nueva en el mismo instante.
create function promover_lectura(l uuid) returns void
language plpgsql security definer set search_path = pg_catalog, public, pg_temp as $$
declare a uuid; ahora timestamptz := clock_timestamp();
begin
  select artefacto_id into strict a from lectura where id = l;
  perform 1 from artefacto where id = a for update;       -- una promoción a la vez por artefacto
  if not exists (select 1 from lectura x join ejecucion e on e.id = x.ejecucion_id
                 where x.id = l and e.estado = 'terminada') then
    raise exception 'la lectura % viene de una ejecución que no terminó bien', l;
  end if;
  if exists (select 1 from lectura where id = l and oficial_desde is not null) then
    raise exception 'la lectura % ya fue oficial; se relee, no se vuelve a promover', l;
  end if;
  -- una corrección de la maestra solo se aplica sobre una observación que exista
  if exists (select 1 from correccion c
              where c.artefacto_id = a and c.instrumento_item_id is not null and c.accion = 'contenido'
                and not exists (select 1 from correccion r where r.retira_id = c.id)
                -- es la corrección vigente de ese ejercicio (no hay otra posterior, ni una anulación)
                and not exists (select 1 from correccion c2
                                 where c2.artefacto_id = a and c2.instrumento_item_id = c.instrumento_item_id
                                   and c2.tipo_observacion = c.tipo_observacion and c2.secuencia > c.secuencia
                                   and c2.accion in ('contenido','anular')
                                   and not exists (select 1 from correccion r where r.retira_id = c2.id))
                and not exists (select 1 from observacion o
                                 where o.lectura_id = l and o.instrumento_item_id = c.instrumento_item_id
                                   and o.tipo = c.tipo_observacion)) then
    raise exception 'la lectura % no cubre un ejercicio que la maestra corrigió: no se promueve', l;
  end if;
  perform set_config('sinapsis.interno', 'on', true);
  update lectura set oficial_hasta = ahora
   where artefacto_id = a and oficial_desde is not null and oficial_hasta is null;
  update lectura set oficial_desde = ahora where id = l;
  perform set_config('sinapsis.interno', 'off', true);
end $$;

-- Publicar una evaluación cerrada: retira la publicada anterior de esa persona y dominio.
create function publicar_evaluacion(e uuid) returns void
language plpgsql security definer set search_path = pg_catalog, public, pg_temp as $$
declare p uuid; d text; ahora timestamptz := clock_timestamp();
begin
  select persona_id, dominio into strict p, d from evaluacion where id = e;
  perform 1 from persona where id = p for update;
  if not exists (select 1 from evaluacion x join ejecucion j on j.id = x.ejecucion_id
                 where x.id = e and j.estado = 'terminada' and x.invalidada_en is null
                   and x.publicada_desde is null) then
    raise exception 'la evaluación % no está cerrada, está invalidada o ya fue publicada', e;
  end if;
  perform set_config('sinapsis.interno', 'on', true);
  update evaluacion set publicada_hasta = ahora
   where persona_id = p and dominio = d and publicada_desde is not null and publicada_hasta is null;
  update evaluacion set publicada_desde = ahora where id = e;
  perform set_config('sinapsis.interno', 'off', true);
end $$;

-- Eliminar un artefacto con todo lo que se leyó de él. Las evaluaciones que lo usaron
-- quedan invalidadas y sin publicar. La llave del objeto entra a la cola antes de perderse.
create function _purgar(a uuid, m text, s uuid) returns void language plpgsql as $$
declare ahora timestamptz;
begin
  perform 1 from artefacto where id = a for update;   -- espera a los manifiestos que lo estén citando
  ahora := clock_timestamp();
  update evaluacion set invalidada_en = ahora,
                        publicada_hasta = case when publicada_desde is not null and publicada_hasta is null
                                               then ahora else publicada_hasta end
   where invalidada_en is null
     and id in (select ei.evaluacion_id from evaluacion_insumo ei
                join observacion o on o.id = ei.observacion_id
                join lectura l on l.id = o.lectura_id where l.artefacto_id = a);
  insert into borrado_objeto (almacen_clave, motivo, solicitud_id)
    select x.almacen_clave, m, s from artefacto x where x.id = a;
  delete from artefacto where id = a;     -- arrastra lecturas, observaciones, entregas, correcciones y manifiestos
end $$;

-- Purga sin solicitud: retención vencida, artefacto sin consentimiento o sin dueño.
create function purgar_artefacto(a uuid, m text) returns void
language plpgsql security definer set search_path = pg_catalog, public, pg_temp as $$
declare k text; t timestamptz; g uuid; p uuid; falta boolean;
begin
  if m not in ('retencion_vencida','sin_consentimiento','sin_dueno') then
    raise exception 'motivo de purga no válido: %', m;
  end if;
  perform 1 from artefacto where id = a for update;
  if m = 'retencion_vencida' and not exists
     (select 1 from artefacto where id = a and retener_hasta < current_date) then
    raise exception 'la retención de ese artefacto no ha vencido';
  end if;
  if m = 'sin_dueno' and (exists (select 1 from entrega e where e.artefacto_id = a)
                       or exists (select 1 from artefacto where id = a and clase = 'audio_clase')) then
    raise exception 'ese artefacto tiene dueño o es de un grupo: no se purga como "sin dueño"';
  end if;
  if m = 'sin_consentimiento' then
    select x.clase, x.capturado_en, x.grupo_id into k, t, g from artefacto x where x.id = a;
    if k = 'audio_clase' then
      falta := exists (select 1 from inscripcion i where i.grupo_id = g
                         and i.desde <= t::date and (i.hasta is null or i.hasta >= t::date)
                         and not tiene_consentimiento(i.persona_id, 'audio_clase', clock_timestamp()));
    else
      -- el dueño vigente (misma prioridad que evidencia_al) ya no tiene consentimiento
      select ap.persona_id into p from entrega e join aplicacion ap on ap.id = e.aplicacion_id
       where e.artefacto_id = a
       order by case e.origen when 'docente' then 0 when 'codigo_hoja' then 1 else 2 end, e.secuencia desc limit 1;
      falta := p is not null and not tiene_consentimiento(p,
                 case k when 'audio_individual' then 'audio_individual' else 'trabajo_escrito' end, clock_timestamp());
    end if;
    if not falta then
      raise exception 'ese artefacto no está sin consentimiento: no se purga por ese motivo';
    end if;
  end if;
  perform set_config('sinapsis.interno', 'on', true);
  perform _purgar(a, m, null);
  perform set_config('sinapsis.interno', 'off', true);
end $$;

-- Borrado de una persona.
-- Política: se elimina todo lo suyo. Un artefacto compartido donde participó (el audio de una
-- clase de su grupo) se elimina completo, con lo que se leyó de él, aunque quite evidencia de
-- otros alumnos; sus evaluaciones quedan invalidadas para volver a correrse. Lo que es de otros
-- y solo se apoyaba en una evaluación suya se conserva y pierde ese apoyo.
create function borrar_persona(p uuid, solicitud uuid) returns void
language plpgsql security definer set search_path = pg_catalog, public, pg_temp as $$
declare a uuid; ins uuid[]; prob uuid[];
begin
  if not exists (select 1 from solicitud_derechos s
                 where s.id = solicitud and s.persona_ref = p and s.tipo = 'cancelacion'
                   and s.resolucion = 'procedente' and s.ejecutada_en is null) then
    raise exception 'no hay solicitud de cancelación procedente y pendiente para esta persona';
  end if;
  perform set_config('sinapsis.interno', 'on', true);

  -- instrumentos que se generaron para ella (por una decisión suya) y que nadie más usa
  select coalesce(array_agg(distinct d.instrumento_id), '{}') into ins from decision d
   where d.persona_id = p and d.instrumento_id is not null
     and not exists (select 1 from decision d2 where d2.instrumento_id = d.instrumento_id and d2.persona_id is distinct from p)
     and not exists (select 1 from aplicacion a2 where a2.instrumento_id = d.instrumento_id and a2.persona_id <> p);
  select coalesce(array_agg(distinct ii.problema_id), '{}') into prob from instrumento_item ii where ii.instrumento_id = any(ins);

  for a in
    -- hojas de un instrumento hecho solo para ella, aunque nadie las haya atribuido todavía
    select x.id from artefacto x where x.instrumento_id = any(ins)
    union
    -- artefactos propios: su dueño vigente es la persona
    select d.artefacto_id from (
      select distinct on (e.artefacto_id) e.artefacto_id, ap.persona_id
      from entrega e join aplicacion ap on ap.id = e.aplicacion_id
      order by e.artefacto_id,
               case e.origen when 'docente' then 0 when 'codigo_hoja' then 1 else 2 end,
               e.secuencia desc) d
    where d.persona_id = p
    union
    -- audio de clase de un grupo donde estaba inscrita ese día
    select x.id from artefacto x join inscripcion i on i.grupo_id = x.grupo_id
    where x.clase = 'audio_clase' and i.persona_id = p
      and i.desde <= x.capturado_en::date and (i.hasta is null or i.hasta >= x.capturado_en::date)
    union
    -- cualquier artefacto donde aparezca como hablante
    select l.artefacto_id from observacion o join lectura l on l.id = o.lectura_id where o.hablante_id = p
    union
    select c.artefacto_id from correccion c where c.hablante_id = p
  loop
    perform _purgar(a, 'cancelacion', solicitud);
  end loop;

  -- decisiones de grupo apoyadas en sus evaluaciones: se regeneran. Las de otros alumnos se conservan.
  delete from decision where persona_id is null
     and id in (select de.decision_id from decision_evaluacion de
                join evaluacion e on e.id = de.evaluacion_id where e.persona_id = p);
  delete from persona where id = p;        -- arrastra lo suyo y los apoyos que otros tenían en sus evaluaciones
  delete from instrumento_item where instrumento_id = any(ins);
  delete from instrumento where id = any(ins);
  delete from problema where id = any(prob) and origen = 'generado'
     and not exists (select 1 from instrumento_item ii where ii.problema_id = problema.id);
  -- las ejecuciones se conservan: no llevan datos personales y pueden ser de todo el grupo

  update solicitud_derechos set ejecutada_en = clock_timestamp() where id = solicitud;
  perform set_config('sinapsis.interno', 'off', true);
end $$;

-- ====================================================================
-- PROYECCIÓN DE COMPATIBILIDAD: la forma RevisionPapel del prototipo
-- ====================================================================
-- Una fila por hoja con al menos una respuesta vigente, tenga dueño o no ("alumnoId" nulo = "desconocido").
-- "total" son los ejercicios que la lectura oficial encontró (contestados, omitidos o ilegibles).
-- Un acierto solo cuenta si su valoración viene de la evaluación publicada del MISMO dominio que
-- la hoja y se hizo sobre la MISMA versión de la respuesta que hoy está vigente; si no, el
-- ejercicio queda "pendiente". "errores" son los constructos con evidencia que APOYA en respuestas
-- de esa hoja que están al día, con el mismo criterio.
create view v_revision_papel as
with resp as (
  select ev.*, x.instrumento_id, x.capturado_en, i.dominio, i.titulo
  from evidencia_vigente ev
  join artefacto x on x.id = ev.artefacto_id and x.clase = 'foto_hoja'
  join instrumento i on i.id = x.instrumento_id
  where ev.tipo = 'respuesta_escrita'
),
-- una respuesta está "al día" si la evaluación publicada de su dominio la vio en su versión vigente
al_dia as (
  select r.observacion_id, r.artefacto_id, e.id as evaluacion_id
  from resp r
  join evaluacion e on e.persona_id = r.persona_id and e.dominio = r.dominio
                   and e.publicada_desde is not null and e.publicada_hasta is null
  join evaluacion_insumo ei on ei.evaluacion_id = e.id and ei.observacion_id = r.observacion_id
                           and ei.correccion_id is not distinct from r.correccion_id
)
select r.artefacto_id as id,
       min(r.capturado_en) as fecha,
       r.persona_id as "alumnoId",
       min(r.titulo) as tema,
       count(*) filter (where v.valor = 'true'::jsonb) as aciertos,
       count(*) as total,
       count(*) filter (where r.estado = 'omitida') as omitidos,
       count(*) filter (where r.estado = 'ilegible') as ilegibles,
       count(*) filter (where r.estado = 'leida' and v.observacion_id is null) as pendientes,
       coalesce((select jsonb_agg(distinct jsonb_build_object('tipo', c.categoria, 'codigo', c.codigo, 'descripcion', c.nombre))
          from al_dia d
          join estimacion s on s.evaluacion_id = d.evaluacion_id
          join estimacion_evidencia ee on ee.estimacion_id = s.id and ee.observacion_id = d.observacion_id
          join constructo c on c.codigo = s.constructo_codigo and c.revision = s.constructo_revision
         where d.artefacto_id = r.artefacto_id and ee.sentido = 'apoya'
           and c.familia = 'concepto_erroneo'), '[]'::jsonb) as errores
from resp r
left join al_dia d on d.observacion_id = r.observacion_id
left join valoracion v on v.evaluacion_id = d.evaluacion_id and v.observacion_id = d.observacion_id and v.dimension = 'acierto'
group by r.artefacto_id, r.persona_id;

-- ====================================================================
-- PERMISOS: el rol con el que se conecta la aplicación
-- ====================================================================
-- Puede leer e insertar. No puede borrar ni truncar. Solo actualiza las columnas que cierran algo.
-- Promover, publicar, purgar y borrar se hacen por función.
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'sinapsis_app') then
    create role sinapsis_app nologin;
  end if;
end $$;

-- Sin tablas temporales: una con el nombre de una tabla real engañaría a disparadores y funciones.
do $$ begin
  execute format('revoke temporary on database %I from public', current_database());
  execute format('revoke temporary on database %I from sinapsis_app', current_database());
end $$;

-- Todas las funciones resuelven nombres en un orden fijo, con el esquema temporal al final.
-- Disparadores y puertas corren con los permisos del dueño, para poder tomar candados.
do $$
declare f record;
begin
  for f in select p.oid::regprocedure as firma, p.prorettype = 'trigger'::regtype as es_disparador, p.proname
             from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public'
  loop
    execute format('alter function %s set search_path = pg_catalog, public, pg_temp', f.firma);
    if f.es_disparador or f.proname in ('exige_abierta','_purgar','promover_lectura','publicar_evaluacion','purgar_artefacto','borrar_persona') then
      execute format('alter function %s security definer', f.firma);
    end if;
  end loop;
end $$;

revoke all on all tables in schema public from sinapsis_app;
grant select, insert on all tables in schema public to sinapsis_app;
grant usage on all sequences in schema public to sinapsis_app;
grant update (estado) on ejecucion to sinapsis_app;
grant update (resolucion, resuelta_por) on decision to sinapsis_app;
grant update (retirado_en) on consentimiento to sinapsis_app;
grant update (hasta) on inscripcion to sinapsis_app;
grant update (nombre_pila, intereses) on persona to sinapsis_app;
grant update (resolucion, fundamento) on solicitud_derechos to sinapsis_app;
grant update (confirmado_en, intentos) on borrado_objeto to sinapsis_app;
revoke insert on borrado_objeto from sinapsis_app;   -- la cola solo la llenan las funciones de purga y borrado
revoke execute on all functions in schema public from public;
grant execute on function tiene_consentimiento(uuid, text, timestamptz), evidencia_al(timestamptz), es_interno(),
  exige_abierta(uuid, text),
  promover_lectura(uuid), publicar_evaluacion(uuid), purgar_artefacto(uuid, text), borrar_persona(uuid, uuid)
  to sinapsis_app;
