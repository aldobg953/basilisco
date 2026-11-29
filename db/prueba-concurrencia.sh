#!/usr/bin/env bash
# Sinapsis · pruebas con dos conexiones a la vez. Uso: db/prueba-concurrencia.sh (necesita psql).
# Crea una base desechable en el servidor indicado, carga esquema.sql y corre dos carreras.
# Conexión por variables de libpq (por omisión, el Postgres de db/compose.yaml); base: PRUEBA_BASE.
set -euo pipefail
cd "$(dirname "$0")"
export PGHOST="${PGHOST:-127.0.0.1}" PGPORT="${PGPORT:-54329}" PGUSER="${PGUSER:-postgres}" PGPASSWORD="${PGPASSWORD:-sinapsis}"
B="${PRUEBA_BASE:-sinapsis_prueba_concurrencia}"
P="psql -d postgres -v ON_ERROR_STOP=1 -q"
$P -c "drop database if exists $B" -c "create database $B" 2>/dev/null
$P -d $B -f esquema.sql
$P -d $B <<'SQL'
create table _c (k text primary key, v uuid);
grant all on _c to sinapsis_app;
set role sinapsis_app;
do $$
declare esc uuid; g uuid; doc uuid; m uuid; ej uuid; ev uuid; p1 uuid; p2 uuid; ins uuid; it1 uuid; dec uuid;
        hoja uuid; ih uuid; ap uuid; f uuid; l uuid; o uuid; en uuid;
begin
  insert into escuela(nombre,nivel) values ('E','primaria') returning id into esc;
  insert into grupo(escuela_id,ciclo,grado,nombre) values (esc,'2026-2027','3','B') returning id into g;
  insert into docente(nombre) values ('Carolina') returning id into doc;
  insert into persona(nombre_pila) values ('Mateo') returning id into m;
  insert into inscripcion(persona_id,grupo_id,desde) values (m,g,'2019-08-25');
  insert into consentimiento(persona_id,alcance,otorgado_en,version_aviso,comprobante,registrado_por) values (m,'trabajo_escrito','2019-08-25','v1','f',doc);
  insert into arquetipo values ('problema','fraccion.comparar',1),('observacion','respuesta_escrita',1);
  insert into constructo(codigo,revision,dominio,familia,categoria,nombre,descripcion,estado) values
    ('gen.correcto',1,'general','dominio','Dominio','Ya lo entiende','x','catalogo'),
    ('frac.den',1,'mat.fracciones','concepto_erroneo','Comparación','Denominador mayor','x','catalogo');
  insert into problema(dominio,tipo,version,contenido,origen) values ('mat.fracciones','fraccion.comparar',1,'{}','generado') returning id into p1;
  insert into problema(dominio,tipo,version,contenido,origen) values ('mat.fracciones','fraccion.comparar',1,'{}','generado') returning id into p2;

  -- carrera 1: instrumento con decisión aceptada, cerrada y con predicción completa de su único ejercicio
  insert into instrumento(grupo_id,clase,dominio,titulo) values (g,'hoja','mat.fracciones','X') returning id into ins;
  insert into instrumento_item(instrumento_id,problema_id,orden) values (ins,p1,1) returning id into it1;
  insert into ejecucion(tipo,proposito,codigo_commit,estado) values ('diseno','operacion','d','en_curso') returning id into ej;
  insert into decision(ejecucion_id,clase,grupo_id,persona_id,instrumento_id,contenido,razon) values (ej,'siguiente_problema',g,m,ins,'{}','{}') returning id into dec;
  insert into prediccion(decision_id,instrumento_id,instrumento_item_id,constructo_codigo,constructo_revision,respuesta,probabilidad) values
    (dec,ins,it1,'gen.correcto',1,'1',0.5),(dec,ins,it1,'frac.den',1,'2',0.5);
  update ejecucion set estado='terminada' where id = ej;
  update decision set resolucion='aceptada', resuelta_por=doc where id = dec;
  insert into _c values ('m',m),('ins',ins),('p2',p2),('dec',dec);

  -- carrera 2: una hoja con retención ya vencida, leída y atribuida, y una evaluación abierta que aún no la cita
  insert into instrumento(grupo_id,clase,dominio,titulo) values (g,'hoja','mat.fracciones','H') returning id into hoja;
  insert into instrumento_item(instrumento_id,problema_id,orden) values (hoja,p1,1) returning id into ih;
  insert into aplicacion(instrumento_id,persona_id,proposito,condicion,lugar,modalidad,asignada_en) values (hoja,m,'practica','sin_si','aula','individual',now()) returning id into ap;
  insert into artefacto(grupo_id,clase,instrumento_id,almacen_clave,sha256,bytes,capturado_en,capturado_por,retener_hasta)
    values (g,'foto_hoja',hoja,'a/1','s',1,'2020-01-01',doc,'2020-06-30') returning id into f;
  insert into ejecucion(tipo,proposito,modelo,prompt_version,codigo_commit,estado) values ('lectura','operacion','l','p','c','en_curso') returning id into ej;
  insert into lectura(artefacto_id,ejecucion_id,instrumento_id,salida) values (f,ej,hoja,'{}') returning id into l;
  insert into observacion(lectura_id,instrumento_id,instrumento_item_id,orden,tipo,version,estado,contenido,ocurrio_en)
    values (l,hoja,ih,1,'respuesta_escrita',1,'leida','{}','2020-01-01') returning id into o;
  update ejecucion set estado='terminada' where id = ej;
  perform promover_lectura(l);
  insert into entrega(artefacto_id,aplicacion_id,instrumento_id,origen,docente_id) values (f,ap,hoja,'docente',doc) returning id into en;
  insert into ejecucion(tipo,proposito,codigo_commit,estado) values ('evaluacion','operacion','m','en_curso') returning id into ej;
  insert into evaluacion(ejecucion_id,persona_id,dominio,referida_a) values (ej,m,'mat.fracciones',now()) returning id into ev;
  insert into _c values ('f',f),('o',o),('en',en),('ev',ev),('ej_ev',ej);
end $$;
SQL
v(){ $P -d $B -Atc "select v from _c where k='$1'"; }
M=$(v m); INS=$(v ins); P2=$(v p2); DEC=$(v dec); F=$(v f); O=$(v o); EN=$(v en); EV=$(v ev); EJ=$(v ej_ev)

echo "carrera 1: agregar un ejercicio mientras se aplica el instrumento"
( $P -d $B -c "set role sinapsis_app" -c "begin" \
     -c "insert into instrumento_item(instrumento_id,problema_id,orden) values ('$INS','$P2',2)" \
     -c "select pg_sleep(3)" -c "commit" >/tmp/c1a.log 2>&1 || true ) &
sleep 1
( $P -d $B -c "set role sinapsis_app" \
     -c "insert into aplicacion(instrumento_id,persona_id,decision_id,proposito,condicion,lugar,modalidad,asignada_en) values ('$INS','$M','$DEC','diagnostico','sin_si','aula','individual',now())" >/tmp/c1b.log 2>&1 || true ) &
wait
$P -d $B -c "do \$\$ declare aplicado boolean; sin_pred int; begin
  select exists (select 1 from aplicacion where instrumento_id = '$INS') into aplicado;
  select count(*) into sin_pred from instrumento_item i where i.instrumento_id = '$INS'
    and (select count(*) from prediccion p where p.instrumento_item_id = i.id) < 2;
  assert not (aplicado and sin_pred > 0), format('quedó aplicado con %s ejercicio(s) sin predicción', sin_pred);
  raise warning 'carrera 1 bien: aplicado=%, ejercicios sin predicción=%', aplicado, sin_pred;
end \$\$"
grep -h ERROR /tmp/c1a.log /tmp/c1b.log | cut -c1-160 || true

echo "carrera 2: purgar una hoja mientras una evaluación la cita, se cierra y se publica"
( $P -d $B -c "set role sinapsis_app" -c "begin" \
     -c "insert into evaluacion_insumo(evaluacion_id,observacion_id,entrega_id) values ('$EV','$O','$EN')" \
     -c "update ejecucion set estado='terminada' where id = '$EJ'" \
     -c "select publicar_evaluacion('$EV')" \
     -c "select pg_sleep(3)" -c "commit" >/tmp/c2a.log 2>&1 || true ) &
sleep 1
( $P -d $B -c "set role sinapsis_app" -c "select purgar_artefacto('$F','retencion_vencida')" >/tmp/c2b.log 2>&1 || true ) &
wait
$P -d $B -c "do \$\$ declare r record; n int; begin
  select publicada_desde is not null and publicada_hasta is null as publicada, invalidada_en is not null as invalidada into r from evaluacion where id = '$EV';
  select count(*) into n from evaluacion_insumo where evaluacion_id = '$EV';
  assert not (r.publicada and n = 0), 'quedó publicada una evaluación sin entradas';
  assert n > 0 or r.invalidada, 'perdió sus entradas y no quedó invalidada';
  raise warning 'carrera 2 bien: publicada=%, invalidada=%, entradas=%', r.publicada, r.invalidada, n;
end \$\$"
grep -h ERROR /tmp/c2a.log /tmp/c2b.log | cut -c1-160 || true
$P -c "drop database $B"
echo "CONCURRENCIA: TODO BIEN"
