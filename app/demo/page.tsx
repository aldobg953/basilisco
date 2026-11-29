"use client";
// Recorrido del demo: el camino del pitch en orden (docs/pitch/guion-demo.md), sin llaves de API.
import { useState } from "react";
import { reiniciarDemo } from "@/lib/almacen";
import { reiniciarVista } from "@/app/_lib/vista";
import { Boton, Icono } from "@/components/ui";

// Una obra por paso para reconocerlo de un vistazo al presentar. Créditos en public/cuadrantes y public/misiones.
const IMAGEN = [
  "/cuadrantes/domina.jpg",
  "/cuadrantes/callado-bien.jpg",
  "/misiones/diego.jpg",
  "/misiones/camila.jpg",
  "/misiones/sofia.jpg",
  "/misiones/mateo.jpg",
  "/cuadrantes/rezago-oculto.jpg",
  "/misiones/valentina.jpg",
];

const PASOS: { titulo: string; dice: string; ruta: string; clic: string }[] = [
  { titulo: "Panel", dice: "Quién entiende y quién solo lo parece, cruzando voz y papel.", ruta: "/panel", clic: "Muestra los cuatro cuadrantes." },
  { titulo: "Clase", dice: "La maestra da clase; el audio se procesa y se descarta.", ruta: "/clase", clic: "\"Usar una clase de ejemplo\"." },
  { titulo: "Revisión de hojas", dice: "El modelo lee las hojas y propone el tipo de error.", ruta: "/revision", clic: "\"Usar hojas de ejemplo\" → \"Confirmar y guardar\"." },
  { titulo: "Panel: para mañana y papeleo", dice: "Qué explicar mañana, una misión por alumno y el papeleo.", ruta: "/panel", clic: "Para mañana → Misiones → \"Imprimir misiones\" → descargar el Word." },
  { titulo: "Fichas en papel", dice: "Hojas para el alumno: primero escribe por qué se equivocó.", ruta: "/fichas", clic: "Recorre los 5 tipos de hoja." },
  { titulo: "Ficha de Mateo", dice: "Su marca, sus errores y su plan.", ruta: "/alumno/mateo", clic: "Baja hasta el plan → \"Expediente para firmar\"." },
  { titulo: "Grupo y Dirección", dice: "El grupo y, para el CTE, datos agregados.", ruta: "/grupo", clic: "\"Ver como Dirección / CTE\"." },
  { titulo: "Universidad", dice: "Cálculo I: alerta temprana, semáforo y ruta de complemento.", ruta: "/universidad", clic: "Tutoría → un alumno → semáforo. Cierre: /rutina." },
];

export default function Demo() {
  const [listo, setListo] = useState(false);
  return (
    <div className="space-y-12">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="space-y-2">
          <p className="text-sm text-granito-500">{PASOS.length} pasos</p>
          <h1 className="text-[2.75rem] leading-[1.05] font-light tracking-[-0.04em] text-rey-950">Guion del pitch</h1>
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
      <ol className="divide-y divide-hueso-300 border-y border-hueso-300">
        {PASOS.map((p, i) => (
          <li
            key={i}
            id={`paso-${i + 1}`}
            className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-start gap-x-6 gap-y-4 py-7 md:grid-cols-[4.5rem_9rem_minmax(0,1fr)_auto] md:items-center"
          >
            <span className="tabular text-[3.25rem] leading-none font-extralight tracking-[-0.05em] text-granito-300 md:text-[3.75rem]">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="relative hidden aspect-[4/3] overflow-hidden rounded-xl bg-hueso-200 md:block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={IMAGEN[i]} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            </span>
            <div className="min-w-0 space-y-2">
              <h2 className="text-[1.5rem] leading-tight font-light tracking-[-0.025em] text-rey-950">{p.titulo}</h2>
              <p className="max-w-[62ch] text-[1.0625rem] leading-relaxed text-granito-600">{p.dice}</p>
              <p className="flex items-start gap-1.5 text-sm text-granito-500">
                <Icono nombre="touch_app" tamano={18} className="mt-px text-granito-400" />
                <span>{p.clic}</span>
              </p>
            </div>
            <div className="col-start-2 md:col-start-auto">
              <Boton href={p.ruta} variante="secundario" iconoFinal={<Icono nombre="arrow_forward" />}>
                Abrir {p.ruta}
              </Boton>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
