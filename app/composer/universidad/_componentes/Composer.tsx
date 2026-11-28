"use client";
// Composer universitario: el chat con Sinapsis es el centro; materia, tareas y calificaciones lo rodean.
// Escritorio ancho (xl): chat a la izquierda y un panel a la derecha con pestañas en píldora (patrón Productboard / Mindtrip:
// la conversación no se tapa mientras consultas). Menos ancho: las mismas cuatro pestañas arriba, porque el campo de escribir
// es dueño de la parte de abajo de la pantalla (no se pelea con una barra flotante).
// La práctica rápida se abre encima de todo, como una lección: sin distracciones hasta terminar o salir.
// Atajo: ?practica=1 la abre al entrar.
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { TabsPill } from "@/components/ui";
import { clavePractica, expedienteDe, leerCrudo, parsearLista, suscribirComposer, type SeriePractica } from "@/lib/composer";
import { Chat } from "./Chat";
import { PanelCalificaciones, PanelMateria, PanelTareas } from "./Paneles";
import { Practica } from "./Practica";

type Vista = "chat" | "materia" | "tareas" | "notas";
type Panel = Exclude<Vista, "chat">;

const PANELES: { id: Panel; etiqueta: string }[] = [
  { id: "tareas", etiqueta: "Tareas" },
  { id: "materia", etiqueta: "Materia" },
  { id: "notas", etiqueta: "Notas" },
];

export function Composer({ alumnoId }: { alumnoId: string }) {
  const e = useMemo(() => expedienteDe(alumnoId), [alumnoId]);
  const crudo = useSyncExternalStore(suscribirComposer, () => leerCrudo(clavePractica(alumnoId)), () => null);
  const series = useMemo(() => parsearLista<SeriePractica>(crudo), [crudo]);
  const [vista, setVista] = useState<Vista>("chat");
  const [panel, setPanel] = useState<Panel>("tareas");
  const [contexto, setContexto] = useState<string | null>(null);
  const [enfocar, setEnfocar] = useState(0);
  const [practicando, setPracticando] = useState(false);

  const preguntar = useCallback((c: string) => {
    setContexto(c);
    setVista("chat");
    setEnfocar((n) => n + 1);
  }, []);
  const practicar = useCallback(() => setPracticando(true), []);
  const cerrarPractica = useCallback(() => setPracticando(false), []);
  const quitarContexto = useCallback(() => setContexto(null), []);

  // Atajo del demo (como ?estado= en /rutina): ?practica=1 abre la práctica al entrar.
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has("practica")) return;
    const t = setTimeout(() => setPracticando(true), 0);
    return () => clearTimeout(t);
  }, []);

  if (!e) return null;

  const contenidoPanel = (p: Panel) =>
    p === "materia" ? (
      <PanelMateria e={e} onPreguntar={preguntar} />
    ) : p === "tareas" ? (
      <PanelTareas e={e} series={series} onPreguntar={preguntar} onPracticar={practicar} />
    ) : (
      <PanelCalificaciones e={e} series={series} onPracticar={practicar} />
    );

  return (
    <div className="vista-alumno -mx-6 -my-8 overflow-x-clip min-h-[calc(100dvh-3rem)] bg-[#f7f7f8] px-4 pt-4 pb-6 sm:px-6 md:-mx-10 md:min-h-screen md:px-8">
      {/* Barra superior */}
      <div className="flex items-center justify-between gap-3">
        <span className="mv-chip mv-chip--neutro shrink-0">{e.materia.corto}</span>
        <p className="min-w-0 truncate text-[13px] text-[#4d586b]">
          <span className="font-medium text-[#0e1740]">{e.alumno.nombre}</span>
          <span className="hidden sm:inline">, {e.alumno.carrera}</span>
          <Link href="/composer/universidad" className="mv-enlace ml-2 rounded-full px-2 py-1 font-medium text-[#2340c8] hover:bg-[#eef1fd]">
            Cambiar
          </Link>
        </p>
      </div>

      {/* Pestañas cuando no cabe el panel al lado */}
      <div className="sticky top-0 z-20 -mx-4 mt-3 bg-[#f7f7f8] px-4 py-2 sm:-mx-6 sm:px-6 xl:hidden">
        <TabsPill
          etiqueta="Secciones del composer"
          className="w-full"
          activa={vista}
          onCambio={(id) => setVista(id as Vista)}
          pestanas={[{ id: "chat", etiqueta: "Chat" }, ...PANELES]}
        />
      </div>

      <div className="mt-2 grid gap-5 xl:mt-4 xl:grid-cols-[minmax(0,1fr)_400px]">
        <section
          aria-label="Chat con Sinapsis"
          className={`mv-tarjeta h-[calc(100dvh-11.5rem)] min-h-[26rem] overflow-hidden md:h-[calc(100dvh-8.5rem)] xl:block xl:h-[calc(100dvh-6.5rem)] ${vista === "chat" ? "" : "hidden"}`}
        >
          <Chat e={e} contexto={contexto} onQuitarContexto={quitarContexto} onPracticar={practicar} enfocar={enfocar} />
        </section>

        {/* Panel de escritorio */}
        <aside className="hidden min-h-0 xl:flex xl:h-[calc(100dvh-6.5rem)] xl:flex-col" aria-label="Materia, tareas y calificaciones">
          <TabsPill etiqueta="Panel del composer" className="w-full" activa={panel} onCambio={(id) => setPanel(id as Panel)} pestanas={PANELES} />
          <div className="mt-4 min-h-0 flex-1 overflow-y-auto pb-2">{contenidoPanel(panel)}</div>
        </aside>

        {/* Panel en pantallas angostas */}
        {vista !== "chat" && <div className="xl:hidden">{contenidoPanel(vista)}</div>}
      </div>

      {practicando && <Practica alumnoId={e.alumno.id} nombre={e.alumno.nombre} onCerrar={cerrarPractica} />}
    </div>
  );
}
