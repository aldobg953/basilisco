-- Sinapsis · prueba del esquema, versión 4.
-- Se corre con un superusuario sobre una base recién cargada con esquema.sql.
-- La parte 1 corre TODO el ciclo con el rol de la aplicación (sinapsis_app), para probar que
-- los permisos alcanzan para operar y no alcanzan para reescribir historia.
-- La parte 2 corre como dueño, para probar que los disparadores también detienen al dueño.
\set ON_ERROR_STOP 1
set client_min_messages = warning;

-- La sentencia DEBE fallar con un mensaje que contenga el patrón.
create or replace function debe_fallar(q text, patron text) returns void language plpgsql as $$
begin
  begin
    execute q;
  exception when others then
    if sqlerrm ilike '%' || patron || '%' then return; end if;
    raise exception 'falló, pero con otro mensaje: % (esperaba: %) en: %', sqlerrm, patron, q;
  end;
  raise exception 'debía fallar y no falló: %', q;
end $$;

create or replace function t_abre(tipo text, proposito text, modelo text, prompt text, commit_ text) returns uuid
language sql as $$
  insert into ejecucion(tipo, proposito, modelo, prompt_version, codigo_commit, estado)
  values (tipo, proposito, modelo, prompt, commit_, 'en_curso') returning id
$$;
create or replace function t_cierra(e uuid) returns void language sql as $$
  update ejecucion set estado = 'terminada' where id = e
$$;
grant execute on function debe_fallar(text, text), t_abre(text, text, text, text, text), t_cierra(uuid) to sinapsis_app;
create table if not exists _ids (k text primary key, v uuid);
grant all on _ids to sinapsis_app;

-- ======================================================================================
-- PARTE 1 · como la aplicación
-- ======================================================================================
set role sinapsis_app;

do $$
declare
  esc uuid; g uuid; doc uuid; mateo uuid; camila uuid; diego uuid; sofia uuid;
  ej uuid; ej_l1 uuid; ej_l2 uuid; ej_ev uuid; ej_ev2 uuid; ej_otro uuid; ej_ev_c uuid; ej_d uuid; ej_au uuid; ej_dc uuid; ev_otro uuid; ev2 uuid; ev_d uuid;
  p4 uuid; p7 uuid; pn uuid; pm uuid; ins uuid; it4 uuid; it7 uuid; ins2 uuid; itn uuid; otro_ins uuid; otro_it uuid; ins_m uuid; itm uuid;
  ap_m uuid; ap_c uuid; ap_d uuid; ap_cm uuid;
  foto uuid; foto_sn uuid; foto_c uuid; l1 uuid; l2 uuid; lsn uuid; lc uuid; o4 uuid; o7 uuid; o4b uuid; o7b uuid; oc uuid;
  audio uuid; lau uuid; t1 uuid; t2 uuid; t3 uuid;
  c1 uuid; c_h uuid; c_x uuid; c_y uuid; ap_md uuid; foto_v uuid; ev uuid; ev_c uuid; est uuid; dec uuid; dec_c uuid; sol uuid; n int; r record; antes timestamptz; j uuid;
begin
  ------------------------------------------------------------------ organización
  insert into escuela(nombre,nivel) values ('Primaria Ignacio Allende','primaria') returning id into esc;
  insert into grupo(escuela_id,ciclo,grado,nombre) values (esc,'2026-2027','3','B') returning id into g;
  insert into docente(nombre) values ('Carolina') returning id into doc;
  insert into grupo_docente values (g, doc);
  insert into persona(nombre_pila) values ('Mateo') returning id into mateo;
  insert into persona(nombre_pila) values ('Camila') returning id into camila;
  insert into persona(nombre_pila) values ('Diego') returning id into diego;
  insert into persona(nombre_pila) values ('Sofía') returning id into sofia;      -- de otro grupo, sin consentimientos
  insert into inscripcion(persona_id,grupo_id,desde) values (mateo,g,'2026-08-25'),(camila,g,'2026-08-25'),(diego,g,'2026-08-25');

  -- reingreso: sale y vuelve; dos abiertas a la vez no; la fecha de salida no se reescribe
  update inscripcion set hasta='2026-10-01' where persona_id=diego;
  insert into inscripcion(persona_id,grupo_id,desde) values (diego,g,'2026-10-15');
  perform debe_fallar(format('insert into inscripcion(persona_id,grupo_id,desde) values (%L,%L,%L)', diego,g,'2026-11-01'), 'inscripcion_abierta');
  perform debe_fallar(format('update inscripcion set hasta = %L where persona_id = %L and hasta = %L', '2026-10-05', diego, '2026-10-01'), 'ya fue fijada');

  insert into consentimiento(persona_id,alcance,otorgado_en,version_aviso,comprobante,registrado_por)
    select x, a, '2026-08-25', 'v1', 'folio', doc from unnest(array[mateo,camila]) x, unnest(array['trabajo_escrito','audio_clase']) a;
  insert into consentimiento(persona_id,alcance,otorgado_en,version_aviso,comprobante,registrado_por)
    values (diego,'trabajo_escrito','2026-08-25','v1','folio',doc);

  ------------------------------------------------------------------ catálogo y tarea
  insert into arquetipo values ('problema','fraccion.comparar',1),('problema','fraccion.ordenar',1),('problema','fraccion.dibujar',1),
    ('observacion','respuesta_escrita',1),('observacion','turno_oral',1);
  insert into constructo(codigo,revision,dominio,familia,categoria,nombre,descripcion,simulador,simulador_commit,estado) values
    ('gen.correcto',1,'general','dominio','Dominio','Ya lo entiende','x',null,null,'catalogo'),
    ('frac.denominador_mayor_es_mayor',1,'mat.fracciones','concepto_erroneo','Comparación','Denominador mayor = fracción mayor','x','sim/frac/den','abc1','catalogo'),
    ('frac.compara_numeradores',1,'mat.fracciones','concepto_erroneo','Comparación','Compara solo numeradores','x','sim/frac/num','abc1','catalogo');
  perform debe_fallar($q$insert into problema(dominio,tipo,version,contenido,origen) values ('x','tipo.inventado',1,'{}','leido')$q$, 'foreign key');
  insert into problema(dominio,tipo,version,contenido,clave,origen) values ('mat.fracciones','fraccion.comparar',1,'{"a":"1/2","b":"1/4"}','"1/2"','leido') returning id into p4;
  insert into problema(dominio,tipo,version,contenido,clave,origen) values ('mat.fracciones','fraccion.comparar',1,'{"a":"1/3","b":"1/8"}','"1/3"','leido') returning id into p7;
  insert into instrumento(grupo_id,clase,dominio,titulo) values (g,'hoja','mat.fracciones','Fracciones') returning id into ins;
  insert into instrumento_item(instrumento_id,problema_id,orden) values (ins,p4,1) returning id into it4;
  insert into instrumento_item(instrumento_id,problema_id,orden) values (ins,p7,2) returning id into it7;
  insert into instrumento(grupo_id,clase,dominio,titulo) values (g,'hoja','mat.fracciones','Otra hoja') returning id into otro_ins;
  insert into instrumento_item(instrumento_id,problema_id,orden) values (otro_ins,p4,1) returning id into otro_it;
  insert into aplicacion(instrumento_id,persona_id,proposito,condicion,lugar,modalidad,asignada_en) values (ins,mateo,'practica','sin_si','aula','individual','2026-11-27 12:00Z') returning id into ap_m;
  insert into aplicacion(instrumento_id,persona_id,proposito,condicion,lugar,modalidad,asignada_en) values (ins,camila,'practica','sin_si','aula','individual','2026-11-27 12:00Z') returning id into ap_c;
  insert into aplicacion(instrumento_id,persona_id,proposito,condicion,lugar,modalidad,asignada_en) values (ins,diego,'practica','sin_si','aula','individual','2026-11-27 12:00Z') returning id into ap_d;

  ------------------------------------------------------------------ CASO 3: hoja sin dueño; ejecución que se cierra
  insert into artefacto(grupo_id,clase,instrumento_id,almacen_clave,sha256,bytes,capturado_en,capturado_por,retener_hasta)
    values (g,'foto_hoja',ins,'hojas/h1.jpg','aa',1000,'2026-11-27 12:00Z',doc,'2027-07-31') returning id into foto;
  ej_l1 := t_abre('lectura','operacion','lector','p3','c1');
  perform debe_fallar(format('insert into lectura(artefacto_id,ejecucion_id,instrumento_id,salida,oficial_desde) values (%L,%L,%L,%L,%L)', foto, ej_l1, ins, '{}', '2020-01-01'), 'no se fija al insertar');
  insert into lectura(artefacto_id,ejecucion_id,instrumento_id,salida) values (foto,ej_l1,ins,'{"crudo":"salida del lector"}') returning id into l1;
  insert into observacion(lectura_id,instrumento_id,instrumento_item_id,orden,tipo,version,estado,contenido,confianza,ocurrio_en,registrada_en)
    values (l1,ins,it4,1,'respuesta_escrita',1,'leida','{"respuesta":"1/4"}',0.93,'2026-11-27 12:00Z','2040-01-01') returning id into o4;
  insert into observacion(lectura_id,instrumento_id,instrumento_item_id,orden,tipo,version,estado,contenido,confianza,ocurrio_en)
    values (l1,ins,it7,2,'respuesta_escrita',1,'leida','{"respuesta":"1/3"}',0.60,'2026-11-27 12:00Z') returning id into o7;
  assert (select registrada_en <= clock_timestamp() from observacion where id = o4), 'la fecha de registro la pone la base, no quien escribe';

  perform debe_fallar(format('select promover_lectura(%L)', l1), 'no terminó bien');          -- la ejecución sigue en curso
  perform t_cierra(ej_l1);
  perform debe_fallar(format('insert into observacion(lectura_id,instrumento_id,instrumento_item_id,orden,tipo,version,estado,contenido,ocurrio_en) values (%L,%L,null,9,%L,1,%L,%L,now())',
                             l1, ins, 'respuesta_escrita','leida','{}'), 'ya está cerrada');
  perform debe_fallar(format('update ejecucion set estado = %L where id = %L', 'en_curso', ej_l1), 'ya está cerrada');
  perform debe_fallar(format('update ejecucion set codigo_commit = %L where id = %L', 'otro', ej_l1), 'permission denied');

  select count(*) into n from evidencia_vigente;
  assert n = 0, 'una lectura candidata no es evidencia vigente';
  perform promover_lectura(l1);
  select count(*) into n from evidencia_vigente where persona_id is null;
  assert n = 2, 'hoja sin dueño: 2 observaciones vigentes sin persona';
  select count(*) into n from v_revision_papel where "alumnoId" is null;
  assert n = 1, 'la hoja sin dueño aparece en la proyección como desconocida';

  -- la lectura propone a Mateo; luego la maestra dice que es de Camila
  insert into entrega(artefacto_id,aplicacion_id,instrumento_id,origen) values (foto,ap_m,ins,'lectura');
  select count(*) into n from evidencia_vigente where persona_id = mateo;
  assert n = 2, 'atribuida a Mateo por la lectura';
  antes := clock_timestamp();
  insert into entrega(artefacto_id,aplicacion_id,instrumento_id,origen,docente_id) values (foto,ap_c,ins,'docente',doc);
  select count(*) into n from evidencia_vigente where persona_id = camila;
  assert n = 2, 'la maestra reasigna a Camila y gana';
  insert into entrega(artefacto_id,aplicacion_id,instrumento_id,origen) values (foto,ap_m,ins,'lectura');
  select count(*) into n from evidencia_vigente where persona_id = camila;
  assert n = 2, 'una atribución posterior de modelo no le gana a la maestra';
  select count(*) into n from evidencia_al(antes) where persona_id = mateo;
  assert n = 2, 'en el corte anterior la hoja era de Mateo';
  insert into entrega(artefacto_id,aplicacion_id,instrumento_id,origen,docente_id) values (foto,ap_m,ins,'docente',doc);

  -- ATAQUE de la ronda 2: cambiar la persona de una aplicación ya entregada (reasignar sin rastro
  -- y, de paso, atribuirle evidencia a Diego, que retiró su consentimiento)
  perform debe_fallar(format('update aplicacion set persona_id = %L where id = %L', diego, ap_m), 'permission denied');
  perform debe_fallar(format('update instrumento_item set orden = 9 where id = %L', it4), 'permission denied');
  perform debe_fallar(format('update instrumento_item set problema_id = %L where id = %L', p7, it4), 'permission denied');
  perform debe_fallar(format('update lectura set salida = %L where id = %L', '{}', l1), 'permission denied');
  perform debe_fallar(format('update lectura set oficial_desde = %L where id = %L', '2020-01-01', l1), 'permission denied');
  perform debe_fallar(format('delete from observacion where id = %L', o4), 'permission denied');
  perform debe_fallar('truncate estimacion_evidencia', 'permission denied');
  perform set_config('sinapsis.interno', 'on', true);            -- la variable sola no autoriza nada
  perform debe_fallar(format('delete from observacion where id = %L', o4), 'permission denied');
  perform set_config('sinapsis.interno', 'off', true);

  ------------------------------------------------------------------ CASO 1: la maestra corrige una lectura
  insert into correccion(artefacto_id,instrumento_item_id,tipo_observacion,accion,contenido,estado_corregido,docente_id)
    values (foto,it7,'respuesta_escrita','contenido','{"respuesta":"1/8"}','leida',doc) returning id into c1;
  select contenido->>'respuesta' as resp, corregida into r from evidencia_vigente where instrumento_item_id = it7;
  assert r.resp = '1/8' and r.corregida, 'la corrección de la maestra se aplica';
  perform debe_fallar(format('insert into correccion(artefacto_id,instrumento_item_id,tipo_observacion,accion,contenido,estado_corregido,docente_id) values (%L,%L,%L,%L,%L,%L,%L)',
                             foto, otro_it, 'respuesta_escrita','contenido','{}','leida', doc), 'no es del instrumento');

  ------------------------------------------------------------------ CASO 2: relectura con lector nuevo
  ej_l2 := t_abre('lectura','reanalisis','lector','p4','c2');
  insert into lectura(artefacto_id,ejecucion_id,instrumento_id,salida) values (foto,ej_l2,ins,'{}') returning id into l2;
  insert into observacion(lectura_id,instrumento_id,instrumento_item_id,orden,tipo,version,estado,contenido,confianza,ocurrio_en)
    values (l2,ins,it4,1,'respuesta_escrita',1,'leida','{"respuesta":"1/4","pasos":["4>2"]}',0.97,'2026-11-27 12:00Z') returning id into o4b;
  insert into observacion(lectura_id,instrumento_id,instrumento_item_id,orden,tipo,version,estado,contenido,confianza,ocurrio_en)
    values (l2,ins,it7,2,'respuesta_escrita',1,'leida','{"respuesta":"1/3"}',0.71,'2026-11-27 12:00Z') returning id into o7b;
  perform debe_fallar(format('insert into observacion(lectura_id,instrumento_id,instrumento_item_id,orden,tipo,version,estado,contenido,ocurrio_en) values (%L,%L,%L,9,%L,1,%L,%L,now())',
                             l2, ins, otro_it, 'respuesta_escrita','leida','{}'), 'foreign key');
  perform debe_fallar(format('insert into observacion(lectura_id,instrumento_id,instrumento_item_id,orden,tipo,version,estado,contenido,ocurrio_en) values (%L,%L,%L,9,%L,1,%L,%L,now())',
                             l2, ins, it4, 'respuesta_escrita','leida','{}'), 'observacion_una_por_item');
  perform t_cierra(ej_l2);
  select count(*) into n from evidencia_vigente where artefacto_id = foto;
  assert n = 2, 'una relectura candidata no duplica la evidencia vigente';
  antes := clock_timestamp();
  perform promover_lectura(l2);
  select count(*) into n from evidencia_vigente where artefacto_id = foto;
  assert n = 2, 'tras promover la relectura sigue habiendo una observación por ejercicio';
  select count(*) into n from evidencia_vigente where lectura_id = l2;
  assert n = 2, 'la vigente es la relectura';
  select contenido->>'respuesta' as resp into r from evidencia_vigente where instrumento_item_id = it7;
  assert r.resp = '1/8', 'la corrección de la maestra sobrevive a la relectura que volvió a leer mal';
  select count(*) into n from evidencia_al(antes) where lectura_id = l1;
  assert n = 2, 'se reconstruye qué lectura era oficial antes de promover';
  select count(*) into n from lectura where artefacto_id = foto and oficial_desde is not null and oficial_hasta is null;
  assert n = 1, 'una sola lectura oficial';
  select count(*) into n from lectura a join lectura b on a.artefacto_id = b.artefacto_id and a.id < b.id
    where a.oficial_desde is not null and b.oficial_desde is not null
      and tstzrange(a.oficial_desde, a.oficial_hasta) && tstzrange(b.oficial_desde, b.oficial_hasta);
  assert n = 0, 'los periodos oficiales de un artefacto no se traslapan';
  perform debe_fallar(format('select promover_lectura(%L)', l1), 'ya fue oficial');
  -- una relectura que no encuentra el ejercicio que la maestra corrigió no se promueve
  ej := t_abre('lectura','reanalisis','lector','p5','c3');
  insert into lectura(artefacto_id,ejecucion_id,instrumento_id,salida) values (foto,ej,ins,'{}') returning id into lsn;
  insert into observacion(lectura_id,instrumento_id,instrumento_item_id,orden,tipo,version,estado,contenido,ocurrio_en)
    values (lsn,ins,it4,1,'respuesta_escrita',1,'leida','{"respuesta":"1/4"}','2026-11-27 12:00Z');
  perform t_cierra(ej);
  perform debe_fallar(format('select promover_lectura(%L)', lsn), 'no cubre un ejercicio que la maestra corrigió');

  insert into correccion(artefacto_id,instrumento_item_id,tipo_observacion,accion,contenido,estado_corregido,docente_id)
    values (foto,it7,'respuesta_escrita','contenido','{"respuesta":"1/3"}','leida',doc) returning id into c1;
  select count(*) into n from evidencia_vigente where instrumento_item_id = it7;
  assert n = 1, 'dos correcciones no producen dos observaciones vigentes';
  select contenido->>'respuesta' as resp into r from evidencia_vigente where instrumento_item_id = it7;
  assert r.resp = '1/3', 'gana la corrección más reciente';
  -- la aplicación no elige el orden: un número de secuencia propuesto se ignora
  insert into correccion(artefacto_id,instrumento_item_id,tipo_observacion,accion,contenido,estado_corregido,docente_id,secuencia)
    values (foto,it7,'respuesta_escrita','contenido','{"respuesta":"trampa"}','leida',doc,9000000) returning id into c_x;
  insert into correccion(artefacto_id,instrumento_item_id,tipo_observacion,accion,contenido,estado_corregido,docente_id)
    values (foto,it7,'respuesta_escrita','contenido','{"respuesta":"1/3"}','leida',doc) returning id into c1;
  select contenido->>'respuesta' as resp into r from evidencia_vigente where instrumento_item_id = it7;
  assert r.resp = '1/3', 'la secuencia la pone la base: gana la que se registró después';
  -- la maestra puede marcar una respuesta como ilegible, y retirar una corrección equivocada
  insert into correccion(artefacto_id,instrumento_item_id,tipo_observacion,accion,contenido,estado_corregido,docente_id)
    values (foto,it4,'respuesta_escrita','contenido','{}','ilegible',doc) returning id into c_y;
  assert (select estado from evidencia_vigente where instrumento_item_id = it4) = 'ilegible', 'la corrección puede decir "ilegible"';
  insert into correccion(artefacto_id,accion,retira_id,docente_id) values (foto,'retirar',c_y,doc);
  select estado, corregida, contenido->>'respuesta' as resp into r from evidencia_vigente where instrumento_item_id = it4;
  assert r.estado = 'leida' and not r.corregida and r.resp = '1/4', 'retirada la corrección, el ejercicio vuelve a seguir al lector';
  perform debe_fallar(format('insert into correccion(artefacto_id,accion,retira_id,docente_id) values (%L,%L,%L,%L)', foto,'retirar',c_y,doc), 'correccion_retira_id_key');
  -- una anulación no impide promover una relectura que, con razón, no trae ese ejercicio
  insert into correccion(artefacto_id,instrumento_item_id,tipo_observacion,accion,docente_id) values (foto,it7,'respuesta_escrita','anular',doc) returning id into c_y;
  ej := t_abre('lectura','reanalisis','lector','p6','c4');
  insert into lectura(artefacto_id,ejecucion_id,instrumento_id,salida) values (foto,ej,ins,'{}') returning id into lsn;
  insert into observacion(lectura_id,instrumento_id,instrumento_item_id,orden,tipo,version,estado,contenido,ocurrio_en)
    values (lsn,ins,it4,1,'respuesta_escrita',1,'leida','{"respuesta":"1/4"}','2026-11-27 12:00Z');
  perform t_cierra(ej);
  -- (no se promueve: solo se comprueba que el chequeo de cobertura ya no la rechaza por la anulación)
  assert not exists (select 1 from correccion c where c.artefacto_id = foto and c.instrumento_item_id = it7 and c.accion = 'contenido'
                       and not exists (select 1 from correccion c2 where c2.artefacto_id = foto and c2.instrumento_item_id = it7
                                         and c2.secuencia > c.secuencia and c2.accion in ('contenido','anular')
                                         and not exists (select 1 from correccion r2 where r2.retira_id = c2.id))),
         'tras anular, ninguna corrección de contenido de ese ejercicio sigue vigente';
  insert into correccion(artefacto_id,accion,retira_id,docente_id) values (foto,'retirar',c_y,doc);   -- se retira la anulación
  select contenido->>'respuesta' as resp into r from evidencia_vigente where instrumento_item_id = it7;
  assert r.resp = '1/3', 'retirada la anulación, vuelve la corrección anterior';

  -- CASO 2b (pedido tras el veredicto final): corregir, anular, promover DE VERDAD una relectura que
  -- no trae ese ejercicio y luego retirar la anulación. El retiro se acepta; vuelve a valer la corrección
  -- de contenido, pero la lectura oficial no tiene ese ejercicio: quedan cero observaciones vigentes de
  -- él hasta que otra relectura lo traiga. "Retirar" no siempre devuelve el control al lector.
  declare
    hr uuid; lr1 uuid; lr2 uuid; lr3 uuid; ca uuid; cb uuid;
  begin
    insert into artefacto(grupo_id,clase,instrumento_id,almacen_clave,sha256,bytes,capturado_en,capturado_por,retener_hasta)
      values (g,'foto_hoja',ins,'hojas/h-2b.jpg','2b',1000,'2026-11-27 12:00Z',doc,'2027-07-31') returning id into hr;
    ej := t_abre('lectura','operacion','lector','p3','c1');
    insert into lectura(artefacto_id,ejecucion_id,instrumento_id,salida) values (hr,ej,ins,'{}') returning id into lr1;
    insert into observacion(lectura_id,instrumento_id,instrumento_item_id,orden,tipo,version,estado,contenido,ocurrio_en) values
      (lr1,ins,it4,1,'respuesta_escrita',1,'leida','{"respuesta":"1/4"}','2026-11-27 12:00Z'),
      (lr1,ins,it7,2,'respuesta_escrita',1,'leida','{"respuesta":"1/3"}','2026-11-27 12:00Z');
    perform t_cierra(ej);
    perform promover_lectura(lr1);
    insert into correccion(artefacto_id,instrumento_item_id,tipo_observacion,accion,contenido,estado_corregido,docente_id)
      values (hr,it7,'respuesta_escrita','contenido','{"respuesta":"1/8"}','leida',doc) returning id into ca;
    insert into correccion(artefacto_id,instrumento_item_id,tipo_observacion,accion,docente_id)
      values (hr,it7,'respuesta_escrita','anular',doc) returning id into cb;
    assert (select count(*) from evidencia_vigente where artefacto_id = hr and instrumento_item_id = it7) = 0, '2b: anulado no es evidencia';
    ej := t_abre('lectura','reanalisis','lector','p4','c2');
    insert into lectura(artefacto_id,ejecucion_id,instrumento_id,salida) values (hr,ej,ins,'{}') returning id into lr2;
    insert into observacion(lectura_id,instrumento_id,instrumento_item_id,orden,tipo,version,estado,contenido,ocurrio_en)
      values (lr2,ins,it4,1,'respuesta_escrita',1,'leida','{"respuesta":"1/4"}','2026-11-27 12:00Z');
    perform t_cierra(ej);
    perform promover_lectura(lr2);       -- la anulación vigente permite promover sin ese ejercicio
    assert (select count(*) from evidencia_vigente where lectura_id = lr2) = 1, '2b: la relectura promovida es la oficial';
    insert into correccion(artefacto_id,accion,retira_id,docente_id) values (hr,'retirar',cb,doc);   -- se acepta
    assert (select count(*) from evidencia_vigente where artefacto_id = hr and instrumento_item_id = it7) = 0,
           '2b: retirada la anulación, la oficial no trae el ejercicio: cero observaciones vigentes';
    assert (select count(*) from evidencia_vigente where artefacto_id = hr and instrumento_item_id = it4) = 1, '2b: el otro ejercicio sigue';
    -- otra relectura sin el ejercicio ya no se promueve: la corrección de contenido volvió a estar vigente
    ej := t_abre('lectura','reanalisis','lector','p5','c3');
    insert into lectura(artefacto_id,ejecucion_id,instrumento_id,salida) values (hr,ej,ins,'{}') returning id into lr3;
    insert into observacion(lectura_id,instrumento_id,instrumento_item_id,orden,tipo,version,estado,contenido,ocurrio_en)
      values (lr3,ins,it4,1,'respuesta_escrita',1,'leida','{"respuesta":"1/4"}','2026-11-27 12:00Z');
    perform t_cierra(ej);
    perform debe_fallar(format('select promover_lectura(%L)', lr3), 'no cubre un ejercicio que la maestra corrigió');
    -- una relectura que sí lo trae se promueve, y encima vale la corrección de la maestra
    ej := t_abre('lectura','reanalisis','lector','p6','c4');
    insert into lectura(artefacto_id,ejecucion_id,instrumento_id,salida) values (hr,ej,ins,'{}') returning id into lr3;
    insert into observacion(lectura_id,instrumento_id,instrumento_item_id,orden,tipo,version,estado,contenido,ocurrio_en) values
      (lr3,ins,it4,1,'respuesta_escrita',1,'leida','{"respuesta":"1/4"}','2026-11-27 12:00Z'),
      (lr3,ins,it7,2,'respuesta_escrita',1,'leida','{"respuesta":"1/3"}','2026-11-27 12:00Z');
    perform t_cierra(ej);
    perform promover_lectura(lr3);
    select contenido->>'respuesta' as resp, corregida into r from evidencia_vigente where artefacto_id = hr and instrumento_item_id = it7;
    assert r.resp = '1/8' and r.corregida, '2b: la relectura trae el ejercicio y vale la corrección no retirada';
  end;

  ------------------------------------------------------------------ CASO 10a: consentimiento
  perform debe_fallar(format('insert into artefacto(grupo_id,clase,almacen_clave,sha256,bytes,capturado_en,capturado_por,retener_hasta) values (%L,%L,%L,%L,1,%L,%L,%L)',
                             g,'audio_clase','clases/c0.webm','x','2026-11-27 09:00Z',doc,'2027-07-31'), 'sin consentimiento de audio');
  insert into consentimiento(persona_id,alcance,otorgado_en,version_aviso,comprobante,registrado_por) values (diego,'audio_clase','2026-11-01','v1','folio',doc);
  insert into artefacto(grupo_id,clase,almacen_clave,sha256,bytes,capturado_en,capturado_por,retener_hasta)
    values (g,'audio_clase','clases/c1.webm','bb',9000,'2026-11-27 09:00Z',doc,'2027-07-31') returning id into audio;
  update consentimiento set retirado_en = '2020-01-01' where persona_id = diego and alcance = 'trabajo_escrito';
  assert (select retirado_en > clock_timestamp() - interval '1 minute' from consentimiento where persona_id = diego and alcance = 'trabajo_escrito'),
         'el retiro se fecha al registrarse, no hacia atrás';
  insert into artefacto(grupo_id,clase,instrumento_id,almacen_clave,sha256,bytes,capturado_en,capturado_por,retener_hasta)
    values (g,'foto_hoja',ins,'hojas/h2.jpg','cc',1000,clock_timestamp(),doc,'2027-07-31') returning id into foto_sn;
  perform debe_fallar(format('insert into entrega(artefacto_id,aplicacion_id,instrumento_id,origen) values (%L,%L,%L,%L)', foto_sn, ap_d, ins, 'lectura'), 'sin consentimiento de trabajo_escrito');
  perform debe_fallar(format('update consentimiento set retirado_en = %L where persona_id = %L and alcance = %L', '2026-12-01', diego, 'trabajo_escrito'), 'ya fue fijada');
  -- una foto que no se puede atribuir se purga
  perform debe_fallar(format('select purgar_artefacto(%L,%L)', foto_sn, 'retencion_vencida'), 'no ha vencido');
  -- los motivos de purga se verifican contra los datos
  perform debe_fallar(format('select purgar_artefacto(%L,%L)', foto_sn, 'sin_consentimiento'), 'no está sin consentimiento');
  perform debe_fallar(format('select purgar_artefacto(%L,%L)', foto, 'sin_dueno'), 'tiene dueño');
  perform debe_fallar(format('select purgar_artefacto(%L,%L)', foto, 'sin_consentimiento'), 'no está sin consentimiento');
  perform debe_fallar(format('select purgar_artefacto(%L,%L)', audio, 'sin_dueno'), 'tiene dueño o es de un grupo');
  perform purgar_artefacto(foto_sn, 'sin_dueno');
  assert not exists (select 1 from artefacto where id = foto_sn), 'la hoja no atribuible se purgó';
  assert exists (select 1 from borrado_objeto where almacen_clave = 'hojas/h2.jpg' and motivo = 'sin_dueno'), 'y su objeto quedó en la cola';
  perform debe_fallar($q$insert into borrado_objeto(almacen_clave,motivo) values ('hojas/h1.jpg','sin_dueno')$q$, 'permission denied');
  -- fechas hacia atrás que ya no deciden nada
  perform debe_fallar(format('insert into consentimiento(persona_id,alcance,otorgado_en,version_aviso,comprobante,registrado_por) values (%L,%L,%L,%L,%L,%L)',
                             diego,'trabajo_escrito','2020-01-01','v2','folio',doc), 'antes del último retiro');
  perform debe_fallar(format('update inscripcion set hasta = %L where persona_id = %L and hasta is null', '2026-10-20', diego), 'antes de un audio de clase');
  -- sin tablas temporales que suplanten a las reales
  perform debe_fallar('create temp table ejecucion as select * from public.ejecucion', 'permission denied');

  ------------------------------------------------------------------ CASO 4: audio de clase
  ej_au := t_abre('lectura','operacion','oido','p1','c1');
  insert into lectura(artefacto_id,ejecucion_id,salida) values (audio,ej_au,'{}') returning id into lau;
  insert into observacion(lectura_id,orden,hablante_rol,hablante_id,tipo,version,estado,contenido,confianza,ocurrio_en) values
    (lau,1,'alumno',mateo,'turno_oral',1,'leida','{"texto":"Un cuarto es más grande porque cuatro es más que dos"}',0.8,'2026-11-27 09:01Z') returning id into t1;
  insert into observacion(lectura_id,orden,hablante_rol,hablante_id,tipo,version,estado,contenido,confianza,ocurrio_en) values
    (lau,2,'desconocido',null,'turno_oral',1,'leida','{"texto":"Son dos pedazos"}',0.6,'2026-11-27 09:02Z') returning id into t2;
  insert into observacion(lectura_id,orden,hablante_rol,hablante_id,tipo,version,estado,contenido,confianza,ocurrio_en) values
    (lau,3,'alumno',camila,'turno_oral',1,'leida','{"texto":"Medio es la mitad"}',0.9,'2026-11-27 09:03Z') returning id into t3;
  perform debe_fallar(format('insert into observacion(lectura_id,orden,hablante_rol,hablante_id,tipo,version,estado,contenido,ocurrio_en) values (%L,4,%L,%L,%L,1,%L,%L,now())',
                             lau,'alumno',sofia,'turno_oral','leida','{}'), 'sin consentimiento de audio de clase');
  perform t_cierra(ej_au);
  perform promover_lectura(lau);
  select count(*) into n from evidencia_vigente where artefacto_id = audio and persona_id is null;
  assert n = 1, 'un turno sin atribuir';
  perform debe_fallar(format('insert into correccion(artefacto_id,lectura_id,orden,accion,hablante_id,docente_id) values (%L,%L,2,%L,%L,%L)', audio,lau,'hablante',sofia,doc), 'sin consentimiento de audio de clase');
  perform debe_fallar(format('insert into correccion(artefacto_id,lectura_id,orden,accion,hablante_id,docente_id) values (%L,%L,2,%L,%L,%L)', foto,lau,'hablante',camila,doc), 'lectura de otro artefacto');
  insert into correccion(artefacto_id,lectura_id,orden,accion,hablante_id,docente_id) values (audio,lau,2,'hablante',camila,doc) returning id into c_h;
  select count(*) into n from evidencia_vigente where artefacto_id = audio and persona_id = camila;
  assert n = 2, 'la maestra atribuye el turno a Camila';
  insert into correccion(artefacto_id,lectura_id,orden,accion,docente_id) values (audio,lau,3,'anular',doc);
  select count(*) into n from evidencia_vigente where artefacto_id = audio;
  assert n = 2, 'un turno anulado deja de ser evidencia';

  ------------------------------------------------------------------ evaluación con manifiesto
  ej_ev := t_abre('evaluacion','operacion',null,null,'m1');
  perform debe_fallar(format('insert into evaluacion(ejecucion_id,persona_id,dominio,referida_a) values (%L,%L,%L,now())', ej_au, mateo, 'x'), 'ya está cerrada');
  ej := t_abre('lectura','operacion','lector','p4','c2');
  perform debe_fallar(format('insert into evaluacion(ejecucion_id,persona_id,dominio,referida_a) values (%L,%L,%L,now())', ej, mateo, 'x'), 'debe colgar de una ejecución de tipo evaluacion');
  perform t_cierra(ej);
  -- una sola corrida del motor puede evaluar a dos alumnos (como la llamada de análisis del prototipo)
  insert into evaluacion(ejecucion_id,persona_id,dominio,referida_a,formulacion) values (ej_ev,mateo,'mat.fracciones','2026-11-27 12:00Z','Participa mucho; hipótesis: denominador mayor.') returning id into ev;
  insert into evaluacion(ejecucion_id,persona_id,dominio,referida_a) values (ej_ev,diego,'mat.fracciones','2026-11-27 12:00Z') returning id into ev_d;
  insert into evaluacion_insumo(evaluacion_id,observacion_id,correccion_id,entrega_id,correccion_hablante_id)
    select ev, observacion_id, correccion_id, entrega_id, correccion_hablante_id from evidencia_vigente where persona_id = mateo;
  select count(*) into n from evaluacion_insumo where evaluacion_id = ev;
  assert n = 3, 'el manifiesto de Mateo tiene 2 ejercicios y 1 turno';
  assert (select count(*) from evaluacion_insumo where evaluacion_id = ev and entrega_id is not null) = 2, 'el manifiesto guarda con qué entrega se atribuyó cada ejercicio';
  -- ATAQUES de la ronda 2 al manifiesto
  perform debe_fallar(format('insert into evaluacion_insumo(evaluacion_id,observacion_id) values (%L,%L)', ev, t2), 'no es de la persona evaluada');
  perform debe_fallar(format('insert into evaluacion_insumo(evaluacion_id,observacion_id,correccion_hablante_id) values (%L,%L,%L)', ev, t2, c_h), 'no es de la persona evaluada');
  perform debe_fallar(format('insert into evaluacion_insumo(evaluacion_id,observacion_id,entrega_id) values (%L,%L,%L)', ev, o4,
                             (select id from entrega where aplicacion_id = ap_c limit 1)), 'no es de la persona evaluada');
  insert into valoracion(evaluacion_id,observacion_id,dimension,rubrica,valor) values
    (ev,o4b,'acierto','eval.frac@1','false'), (ev,o7b,'acierto','eval.frac@1','true');
  perform debe_fallar(format('insert into valoracion(evaluacion_id,observacion_id,dimension,rubrica,valor) values (%L,%L,%L,%L,%L)', ev, o4, 'acierto','eval.frac@1','false'), 'foreign key');
  perform debe_fallar(format('insert into valoracion(evaluacion_id,observacion_id,dimension,rubrica,valor) values (%L,%L,%L,%L,%L)', ev, o4b, 'acierto','eval.frac@2','true'), 'valoracion_evaluacion_id_observacion_id_dimension_key');
  insert into estimacion(evaluacion_id,constructo_codigo,constructo_revision,probabilidad,previa) values (ev,'frac.denominador_mayor_es_mayor',1,0.62,0.10) returning id into est;
  insert into estimacion(evaluacion_id,constructo_codigo,constructo_revision,probabilidad) values (ev,'frac.compara_numeradores',1,0.12);
  insert into estimacion_evidencia(estimacion_id,evaluacion_id,observacion_id,sentido,peso) values (est,ev,o4b,'apoya',1.9),(est,ev,t1,'apoya',1.2),(est,ev,o7b,'contradice',-0.4);
  select abs(s.probabilidad - 1/(1+exp(-(ln(s.previa/(1-s.previa)) + sum(e.peso))))) as dif into r
    from estimacion s join estimacion_evidencia e on e.estimacion_id = s.id where s.id = est group by s.probabilidad, s.previa;
  assert r.dif < 0.01, format('en este ejemplo, previa + pesos reproduce la estimación (diferencia %s)', r.dif);

  perform debe_fallar(format('select publicar_evaluacion(%L)', ev), 'no está cerrada');
  perform t_cierra(ej_ev);
  -- ATAQUE: ampliar una evaluación después de cerrarla
  perform debe_fallar(format('insert into valoracion(evaluacion_id,observacion_id,dimension,rubrica,valor) values (%L,%L,%L,%L,%L)', ev, o4b, 'otra','r@1','1'), 'ya está cerrada');
  perform debe_fallar(format('insert into evaluacion_insumo(evaluacion_id,juicio_id) values (%L,%L)', ev, gen_random_uuid()), 'ya está cerrada');
  perform debe_fallar(format('insert into estimacion(evaluacion_id,constructo_codigo,constructo_revision,probabilidad) values (%L,%L,1,0.5)', ev, 'gen.correcto'), 'ya está cerrada');
  perform publicar_evaluacion(ev);
  perform debe_fallar(format('update evaluacion set formulacion = %L where id = %L', 'otra', ev), 'permission denied');

  insert into juicio_docente(persona_id,constructo_codigo,constructo_revision,juicio,evaluacion_id,docente_id) values (mateo,'frac.denominador_mayor_es_mayor',1,'refuta',ev,doc) returning id into j;
  perform debe_fallar(format('insert into juicio_docente(persona_id,constructo_codigo,constructo_revision,juicio,docente_id) values (%L,%L,1,%L,%L)', mateo,'no.existe','confirma',doc), 'foreign key');
  -- ATAQUE: un juicio de Camila que cita una evaluación de Mateo
  perform debe_fallar(format('insert into juicio_docente(persona_id,constructo_codigo,constructo_revision,juicio,evaluacion_id,docente_id) values (%L,%L,1,%L,%L,%L)', camila,'frac.compara_numeradores','confirma',ev,doc), 'foreign key');
  select probabilidad into r from estimacion where id = est;
  assert r.probabilidad > 0.6, 'CASO 9: el juicio de la maestra no borra la estimación del motor';

  ------------------------------------------------------------------ proyección RevisionPapel
  select * into r from v_revision_papel where "alumnoId" = mateo;
  assert r.aciertos = 1 and r.total = 2 and r.pendientes = 0 and r.omitidos = 0, format('esperado 1 de 2 sin pendientes; salió %s de %s, %s pendientes', r.aciertos, r.total, r.pendientes);
  assert jsonb_array_length(r.errores) = 1 and r.errores->0->>'codigo' = 'frac.denominador_mayor_es_mayor' and r.errores->0->>'tipo' = 'Comparación',
         format('errores: solo el constructo con evidencia que apoya en esa hoja; salió %s', r.errores);
  -- ATAQUE: publicar otra evaluación de OTRO dominio sobre las mismas respuestas no duplica aciertos
  ej_otro := t_abre('evaluacion','operacion',null,null,'m1');
  insert into evaluacion(ejecucion_id,persona_id,dominio,referida_a) values (ej_otro,mateo,'metacognicion','2026-11-27 12:00Z') returning id into ev_otro;
  insert into evaluacion_insumo(evaluacion_id,observacion_id,correccion_id,entrega_id)
    select ev_otro, observacion_id, correccion_id, entrega_id from evidencia_vigente where persona_id = mateo and artefacto_id = foto;
  insert into valoracion(evaluacion_id,observacion_id,dimension,rubrica,valor) values (ev_otro,o4b,'acierto','x@1','true'),(ev_otro,o7b,'acierto','x@1','true');
  perform t_cierra(ej_otro);
  perform publicar_evaluacion(ev_otro);
  select * into r from v_revision_papel where "alumnoId" = mateo;
  assert r.aciertos = 1 and r.total = 2, format('otro dominio no duplica aciertos; salió %s de %s', r.aciertos, r.total);
  -- ATAQUE: corregir una respuesta ya valorada la deja pendiente, no con el acierto viejo
  insert into correccion(artefacto_id,instrumento_item_id,tipo_observacion,accion,contenido,estado_corregido,docente_id)
    values (foto,it7,'respuesta_escrita','contenido','{"respuesta":"1/8"}','leida',doc);
  select * into r from v_revision_papel where "alumnoId" = mateo;
  assert r.aciertos = 0 and r.pendientes = 1, format('una respuesta corregida después de valorarse queda pendiente; salió %s aciertos, %s pendientes', r.aciertos, r.pendientes);
  assert jsonb_array_length(r.errores) = 1, 'el error apoyado en el otro ejercicio, que sigue al día, se conserva';
  insert into correccion(artefacto_id,instrumento_item_id,tipo_observacion,accion,contenido,estado_corregido,docente_id)
    values (foto,it4,'respuesta_escrita','contenido','{"respuesta":"1/2"}','leida',doc);
  select * into r from v_revision_papel where "alumnoId" = mateo;
  assert jsonb_array_length(r.errores) = 0 and r.pendientes = 2, format('corregida la respuesta que lo apoyaba, el error deja de listarse; salió %s', r.errores);

  -- reanálisis con otro motor: coexiste sin publicarse solo
  ej_ev2 := t_abre('evaluacion','reanalisis',null,null,'m2');
  insert into evaluacion(ejecucion_id,persona_id,dominio,referida_a) values (ej_ev2,mateo,'mat.fracciones','2026-11-27 12:00Z') returning id into ev2;
  perform t_cierra(ej_ev2);
  select count(*) into n from evaluacion where persona_id = mateo and dominio = 'mat.fracciones' and publicada_desde is not null and publicada_hasta is null;
  assert n = 1 and (select publicada_desde is not null from evaluacion where id = ev), 'un reanálisis no se publica solo';

  ------------------------------------------------------------------ CASO 14: predicción antes que respuesta
  insert into problema(dominio,tipo,version,contenido,clave,origen) values ('mat.fracciones','fraccion.ordenar',1,'{"fracciones":["1/3","1/5","1/2"]}','["1/5","1/3","1/2"]','generado') returning id into pn;
  insert into instrumento(grupo_id,clase,dominio,titulo) values (g,'hoja','mat.fracciones','Siguiente problema de Mateo') returning id into ins2;
  insert into instrumento_item(instrumento_id,problema_id,orden) values (ins2,pn,1) returning id into itn;
  insert into artefacto(grupo_id,clase,instrumento_id,almacen_clave,sha256,bytes,capturado_en,capturado_por,retener_hasta)
    values (g,'foto_hoja',ins2,'a/71b0','ff',1000,clock_timestamp(),doc,'2027-07-31') returning id into foto_v;   -- existe ANTES de la decisión
  ej_d := t_abre('diseno','operacion',null,null,'d1');
  insert into decision(ejecucion_id,clase,grupo_id,persona_id,instrumento_id,contenido,razon)
    values (ej_d,'siguiente_problema',g,mateo,ins2,'{"enunciado":"ordena 1/3, 1/5, 1/2"}','{"criterio":"ganancia_esperada","candidatos":[{"id":"a","puntos":0.9},{"id":"b","puntos":0.3}]}') returning id into dec;
  insert into decision_evaluacion values (dec, ev);
  insert into prediccion(decision_id,instrumento_id,instrumento_item_id,constructo_codigo,constructo_revision,respuesta,probabilidad) values
    (dec,ins2,itn,'frac.denominador_mayor_es_mayor',1,'["1/2","1/3","1/5"]',0.62);
  perform debe_fallar(format('insert into aplicacion(instrumento_id,persona_id,decision_id,proposito,condicion,lugar,modalidad,asignada_en) values (%L,%L,%L,%L,%L,%L,%L,now())',
                             ins2,mateo,dec,'diagnostico','sin_si','aula','individual'), 'aún no está cerrada');
  perform t_cierra(ej_d);
  -- una sola hipótesis por problema no es un experimento
  perform debe_fallar(format('insert into aplicacion(instrumento_id,persona_id,decision_id,proposito,condicion,lugar,modalidad,asignada_en) values (%L,%L,%L,%L,%L,%L,%L,now())',
                             ins2,mateo,dec,'diagnostico','sin_si','aula','individual'), 'no tiene predicción completa');
  -- y ya cerrada no admite más: se diseña otra decisión
  perform debe_fallar(format('insert into prediccion(decision_id,instrumento_id,instrumento_item_id,constructo_codigo,constructo_revision,respuesta,probabilidad) values (%L,%L,%L,%L,1,%L,0.1)',
                             dec,ins2,itn,'gen.correcto','"x"'), 'ya está cerrada');

  ej_d := t_abre('diseno','operacion',null,null,'d1');
  insert into decision(ejecucion_id,clase,grupo_id,persona_id,instrumento_id,contenido,razon)
    values (ej_d,'siguiente_problema',g,mateo,ins2,'{"enunciado":"ordena 1/3, 1/5, 1/2"}','{"criterio":"ganancia_esperada"}') returning id into dec;
  insert into decision_evaluacion values (dec, ev);
  insert into prediccion(decision_id,instrumento_id,instrumento_item_id,constructo_codigo,constructo_revision,respuesta,probabilidad) values
    (dec,ins2,itn,'gen.correcto',1,'["1/5","1/3","1/2"]',0.26),
    (dec,ins2,itn,'frac.denominador_mayor_es_mayor',1,'["1/2","1/3","1/5"]',0.62),
    (dec,ins2,itn,'frac.compara_numeradores',1,'"iguales"',0.12);
  perform t_cierra(ej_d);
  perform debe_fallar(format('insert into aplicacion(instrumento_id,persona_id,decision_id,proposito,condicion,lugar,modalidad,asignada_en) values (%L,%L,%L,%L,%L,%L,%L,now())',
                             ins2,mateo,dec,'diagnostico','sin_si','aula','individual'), 'no ha sido aceptada');
  update decision set resolucion='aceptada', resuelta_por=doc where id = dec;
  perform debe_fallar(format('insert into aplicacion(instrumento_id,persona_id,decision_id,proposito,condicion,lugar,modalidad,asignada_en) values (%L,%L,%L,%L,%L,%L,%L,now())',
                             ins2,camila,dec,'diagnostico','sin_si','aula','individual'), 'foreign key');
  perform debe_fallar(format('update decision set resolucion=%L where id = %L', 'rechazada', dec), 'ya fue fijada');
  perform debe_fallar(format('update decision set contenido=%L where id = %L', '{}', dec), 'permission denied');
  insert into aplicacion(instrumento_id,persona_id,decision_id,proposito,condicion,lugar,modalidad,asignada_en,codigo)
    values (ins2,mateo,dec,'diagnostico','sin_si','aula','individual',clock_timestamp(),'SNP-0001') returning id into ap_md;
  -- ATAQUE de la ronda 3: presentar como respuesta una hoja registrada antes de aceptarse la decisión
  insert into artefacto(grupo_id,clase,instrumento_id,almacen_clave,sha256,bytes,capturado_en,capturado_por,retener_hasta)
    values (g,'foto_hoja',ins2,'a/9f3c','ee',1000,clock_timestamp(),doc,'2027-07-31') returning id into foto_sn;
  insert into entrega(artefacto_id,aplicacion_id,instrumento_id,origen,docente_id) values (foto_sn,ap_md,ins2,'docente',doc);   -- posterior: válida
  perform debe_fallar(format('insert into entrega(artefacto_id,aplicacion_id,instrumento_id,origen,docente_id) values (%L,%L,%L,%L,%L)',
                             foto_v, ap_md, ins2, 'docente', doc), 'antes de aceptarse la decisión');
  perform debe_fallar(format('insert into aplicacion(instrumento_id,persona_id,proposito,condicion,lugar,modalidad,asignada_en,codigo) values (%L,%L,%L,%L,%L,%L,now(),%L)',
                             ins,camila,'practica','sin_si','aula','individual','SNP-0001'), 'aplicacion_codigo_key');
  -- ATAQUE de la ronda 2: desligar la aplicación, meter una predicción y volver a ligarla
  perform debe_fallar(format('update aplicacion set decision_id = null where decision_id = %L', dec), 'permission denied');
  perform debe_fallar(format('insert into prediccion(decision_id,instrumento_id,instrumento_item_id,constructo_codigo,constructo_revision,respuesta,probabilidad) values (%L,%L,%L,%L,1,%L,0.1)',
                             dec,ins2,itn,'gen.correcto','"trampa"'), 'ya está cerrada');
  perform debe_fallar(format('update prediccion set respuesta = %L where decision_id = %L', '"trampa"', dec), 'permission denied');
  perform debe_fallar(format('update problema set contenido = %L where id = %L', '{}', pn), 'permission denied');
  assert (select bool_and(creada_en < (select asignada_en from aplicacion where decision_id = dec)) from prediccion where decision_id = dec),
         'cada predicción tiene fecha de la base, anterior a la aplicación';
  -- un instrumento ya aplicado con decisión no recibe ejercicios nuevos (quedarían sin predicción)
  perform debe_fallar(format('insert into instrumento_item(instrumento_id,problema_id,orden) values (%L,%L,2)', ins2, p4), 'no admite ejercicios nuevos');
  -- una hoja de la maestra sí puede crecer
  insert into instrumento_item(instrumento_id,problema_id,orden) values (otro_ins,p7,2);

  ------------------------------------------------------------------ CASO 10b: borrado de una persona
  -- Camila tiene una misión cuya decisión se apoyó en la evaluación de Mateo, ya aplicada y devuelta.
  insert into problema(dominio,tipo,version,contenido,origen) values ('mat.fracciones','fraccion.dibujar',1,'{"texto":"dibuja dos canchas"}','generado') returning id into pm;
  insert into instrumento(grupo_id,clase,dominio,titulo) values (g,'mision','mat.fracciones','Misión de Camila') returning id into ins_m;
  insert into instrumento_item(instrumento_id,problema_id,orden) values (ins_m,pm,1) returning id into itm;
  ej_dc := t_abre('diseno','operacion',null,null,'d1');
  insert into decision(ejecucion_id,clase,grupo_id,persona_id,instrumento_id,contenido,razon)
    values (ej_dc,'mision',g,camila,ins_m,'{"titulo":"La cancha partida"}','{"apoyo":"mismo error en el grupo"}') returning id into dec_c;
  insert into decision_evaluacion values (dec_c, ev);
  perform t_cierra(ej_dc);
  update decision set resolucion='aceptada', resuelta_por=doc where id = dec_c;
  insert into aplicacion(instrumento_id,persona_id,decision_id,proposito,condicion,lugar,modalidad,asignada_en)
    values (ins_m,camila,dec_c,'mision','sin_si','casa','con_ayuda_adulto',clock_timestamp()) returning id into ap_cm;
  insert into artefacto(grupo_id,clase,instrumento_id,almacen_clave,sha256,bytes,capturado_en,capturado_por,retener_hasta)
    values (g,'foto_hoja',ins_m,'hojas/camila-mision.jpg','dd',1000,'2026-11-28 12:00Z',doc,'2027-07-31') returning id into foto_c;
  ej := t_abre('lectura','operacion','lector','p4','c2');
  insert into lectura(artefacto_id,ejecucion_id,instrumento_id,salida) values (foto_c,ej,ins_m,'{}') returning id into lc;
  insert into observacion(lectura_id,instrumento_id,instrumento_item_id,orden,tipo,version,estado,contenido,confianza,ocurrio_en)
    values (lc,ins_m,itm,1,'respuesta_escrita',1,'leida','{"respuesta":"dos canchas"}',0.9,'2026-11-28 12:00Z') returning id into oc;
  perform t_cierra(ej);
  perform promover_lectura(lc);
  insert into entrega(artefacto_id,aplicacion_id,instrumento_id,origen,docente_id) values (foto_c,ap_cm,ins_m,'docente',doc);

  ej_ev_c := t_abre('evaluacion','operacion',null,null,'m1');
  insert into evaluacion(ejecucion_id,persona_id,dominio,referida_a) values (ej_ev_c,camila,'mat.fracciones','2026-11-28 12:00Z') returning id into ev_c;
  insert into evaluacion_insumo(evaluacion_id,observacion_id,correccion_id,entrega_id,correccion_hablante_id)
    select ev_c, observacion_id, correccion_id, entrega_id, correccion_hablante_id from evidencia_vigente where persona_id = camila;
  select count(*) into n from evaluacion_insumo where evaluacion_id = ev_c;
  assert n = 2, 'Camila tiene su misión y un turno del audio de clase como evidencia';
  perform t_cierra(ej_ev_c);
  perform publicar_evaluacion(ev_c);

  perform debe_fallar(format('select borrar_persona(%L,%L)', mateo, gen_random_uuid()), 'no hay solicitud');
  insert into solicitud_derechos(persona_ref,tipo) values (mateo,'cancelacion') returning id into sol;
  perform debe_fallar(format('select borrar_persona(%L,%L)', mateo, sol), 'no hay solicitud');   -- aún sin resolver
  update solicitud_derechos set resolucion='procedente', fundamento='retiro del tutor' where id = sol;
  assert (select resuelta_en is not null from solicitud_derechos where id = sol), 'la fecha de resolución la pone la base';
  perform borrar_persona(mateo, sol);

  assert not exists (select 1 from persona where id = mateo), 'Mateo ya no existe';
  assert not exists (select 1 from artefacto where id in (foto, audio)), 'su hoja y el audio de clase compartido se fueron';
  select count(*) into n from borrado_objeto where solicitud_id = sol;
  assert n = 4, format('cuatro objetos en la cola: su hoja, el audio compartido y las dos hojas de su instrumento; salió %s', n);
  assert not exists (select 1 from evaluacion where persona_id = mateo), 'sin evaluaciones de Mateo';
  assert exists (select 1 from evaluacion where id = ev_d), 'la evaluación de Diego, de la misma corrida que la de Mateo, sigue';
  assert not exists (select 1 from decision where persona_id = mateo) and not exists (select 1 from prediccion), 'sin decisiones ni predicciones de Mateo';
  assert not exists (select 1 from juicio_docente) and not exists (select 1 from aplicacion where persona_id = mateo), 'sin juicios ni aplicaciones';
  assert (select ejecutada_en is not null from solicitud_derechos where id = sol), 'la solicitud queda como constancia';
  assert not exists (select 1 from instrumento where id = ins2) and not exists (select 1 from problema where id = pn),
         'el instrumento y el problema generados solo para Mateo también se van';
  assert not exists (select 1 from artefacto where id in (foto_v, foto_sn)), 'y las hojas de ese instrumento';
  assert exists (select 1 from instrumento where id = ins) and exists (select 1 from problema where id = p4), 'la hoja común del grupo y sus problemas siguen';
  -- lo de Camila que NO debía tocarse (el daño colateral que encontró la ronda 2)
  assert exists (select 1 from persona where id = camila), 'Camila sigue';
  assert exists (select 1 from decision where id = dec_c), 'la misión de Camila se conserva aunque se apoyaba en una evaluación de Mateo';
  assert not exists (select 1 from decision_evaluacion where decision_id = dec_c), 'solo pierde ese apoyo';
  assert exists (select 1 from aplicacion where id = ap_cm) and exists (select 1 from artefacto where id = foto_c), 'su aplicación y su foto siguen';
  select count(*) into n from evidencia_vigente where persona_id = camila and artefacto_id = foto_c;
  assert n = 1, 'y su foto sigue siendo suya';
  -- lo de Camila que SÍ cambia: perdió el turno del audio compartido
  select invalidada_en is not null as inv, publicada_hasta is not null as desp into r from evaluacion where id = ev_c;
  assert r.inv and r.desp, 'la evaluación de Camila perdió una entrada: invalidada y despublicada';
  perform debe_fallar(format('select publicar_evaluacion(%L)', ev_c), 'invalidada');
  assert current_setting('sinapsis.interno', true) = 'off', 'el permiso interno se cierra';
  perform debe_fallar(format('delete from consentimiento where persona_id = %L', camila), 'permission denied');

  insert into _ids values ('camila', camila), ('foto_c', foto_c), ('lc', lc), ('ap_cm', ap_cm), ('oc', oc);
end $$;

reset role;

-- ======================================================================================
-- PARTE 2 · como dueño de la base: los disparadores también lo detienen
-- ======================================================================================
do $$
declare camila uuid; foto_c uuid; lc uuid; ap_cm uuid; oc uuid;
begin
  select v into camila from _ids where k = 'camila';
  select v into foto_c from _ids where k = 'foto_c';
  select v into lc from _ids where k = 'lc';
  select v into ap_cm from _ids where k = 'ap_cm';
  select v into oc from _ids where k = 'oc';
  perform debe_fallar('truncate estimacion_evidencia', 'no se trunca');
  perform debe_fallar('truncate observacion cascade', 'no se trunca');
  perform debe_fallar(format('delete from observacion where id = %L', oc), 'no se borra');
  perform debe_fallar(format('delete from persona where id = %L', camila), 'no se borra');
  perform debe_fallar(format('delete from artefacto where id = %L', foto_c), 'no se borra');
  perform debe_fallar(format('update observacion set contenido = %L where id = %L', '{}', oc), 'solo crece');
  perform debe_fallar(format('update aplicacion set persona_id = %L where id = %L', gen_random_uuid(), ap_cm), 'solo crece');
  perform debe_fallar(format('update artefacto set almacen_clave = %L where id = %L', 'x', foto_c), 'solo crece');
  perform debe_fallar(format('update lectura set oficial_hasta = now() where id = %L', lc), 'solo cambia por medio de su función');
  perform debe_fallar(format('update lectura set salida = %L where id = %L', '{"otra":1}', lc), 'ya fue fijada');
  perform debe_fallar($q$insert into ejecucion(tipo,proposito,codigo_commit,estado) values ('lectura','operacion','c','terminada')$q$, 'nace en curso');
  raise warning 'TODAS LAS PRUEBAS PASARON';
end $$;

drop table _ids;
