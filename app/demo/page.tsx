"use client";
// Recorrido del demo: el camino del pitch en orden (docs/pitch/guion-demo.md), sin llaves de API.
import { useState } from "react";
import { reiniciarDemo } from "@/lib/almacen";
import { reiniciarVista } from "@/app/_lib/vista";
import { Boton, Icono, Tarjeta, TarjetaEncabezado } from "@/components/ui";

const PASOS: { titulo: string; dice: string; ruta: string; clic: string }[] = [
  { titulo: "Panel", dice: "Esto es lo que la maestra ve hoy: quién entiende y quién solo lo parece, cruzando voz y papel.", ruta: "/", clic: "Muestra los cuatro cuadrantes." },
  { titulo: "Clase", dice: "La maestra da clase; el audio se procesa y se descarta. Un turno cuenta solo si dijo el nombre.", ruta: "/clase", clic: "\"Usar una clase de ejemplo\"." },
  { titulo: "Revisión de hojas", dice: "Luego el papel: el modelo lee aciertos y propone el tipo de error como hipótesis.", ruta: "/revision", clic: "\"Usar hojas de ejemplo\" → \"Confirmar y guardar\". Mateo y Valentina pasan a \"domina\"." },
  { titulo: "Panel: para mañana y papeleo", dice: "Sale qué explicar mañana, una misión fuera de la pantalla por alumno y el papeleo para firmar.", ruta: "/", clic: "Para mañana → Misiones → \"Imprimir misiones\" → descargar el Word." },
  { titulo: "Fichas en papel", dice: "El ciclo vuelve al papel: hojas para el alumno, y el alumno escribe primero por qué cree que se equivocó.", ruta: "/fichas", clic: "Recorre los 5 tipos de hoja." },
  { titulo: "Ficha de Mateo", dice: "Cada alumno contra sí mismo: su marca, los errores que se van y su plan.", ruta: "/alumno/mateo", clic: "Baja hasta el plan → \"Expediente para firmar\"." },
  { titulo: "Grupo y Dirección", dice: "El grupo sin rankings; para el CTE, datos agregados sin nombres.", ruta: "/grupo", clic: "\"Ver como Dirección / CTE\"." },
  { titulo: "Universidad", dice: "El mismo gimnasio en Cálculo I, con alerta temprana para tutoría y la ruta de complemento.", ruta: "/universidad", clic: "Tutoría → un alumno → semáforo en /universidad/semaforo. Cierre opcional: la rutina de Ximena en /rutina (visión, datos de ejemplo)." },
];

export default function Demo() {
  const [listo, setListo] = useState(false);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Recorrido del demo</h1>
          <p className="text-sm text-slate-500">El camino del pitch, en orden. Datos ficticios, sin llaves de API.</p>
        </div>
        <Boton
          icono={<Icono nombre={listo ? "check" : "restart_alt"} />}
          onClick={() => {
            reiniciarDemo();
            reiniciarVista();
            setListo(true);
          }}
        >
          {listo ? "Demo reiniciado" : "Reiniciar demo"}
        </Boton>
      </div>
      <ol className="space-y-3">
        {PASOS.map((p, i) => (
          <Tarjeta as="li" key={i}>
            <TarjetaEncabezado
              titulo={`${i + 1}. ${p.titulo}`}
              detalle={p.dice}
              accion={<Boton href={p.ruta} variante="secundario" tamano="chico" iconoFinal={<Icono nombre="arrow_forward" />}>Abrir {p.ruta}</Boton>}
            />
            <p className="mt-2 text-sm text-slate-600">
              <Icono nombre="touch_app" /> {p.clic}
            </p>
          </Tarjeta>
        ))}
      </ol>
    </div>
  );
}
