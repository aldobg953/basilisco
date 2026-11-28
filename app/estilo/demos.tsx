"use client";

import { useState } from "react";
import { EdicionEnLinea, MenuMas, TabsPill, type CampoEditable } from "@/components/ui";

/** Piezas interactivas de la guía viva (necesitan estado del navegador). */

export function DemoTabs({ flotante }: { flotante?: boolean }) {
  const [activa, setActiva] = useState(flotante ? "panel" : "semana");
  const pestanas = flotante
    ? [
        { id: "panel", etiqueta: "Panel" },
        { id: "clase", etiqueta: "Clase" },
        { id: "hojas", etiqueta: "Hojas" },
        { id: "misiones", etiqueta: "Misiones" },
      ]
    : [
        { id: "semana", etiqueta: "Esta semana" },
        { id: "cuadrantes", etiqueta: "Voz × Papel" },
        { id: "rutina", etiqueta: "Rutina", cuenta: 2 },
      ];
  return <TabsPill etiqueta={flotante ? "Secciones" : "Vista del panel"} pestanas={pestanas} activa={activa} onCambio={setActiva} flotante={flotante} />;
}

export function DemoMenu() {
  const [ultima, setUltima] = useState<string | null>(null);
  const elegir = (e: string) => () => setUltima(e);
  return (
    <div className="flex items-center gap-3">
      <MenuMas
        etiqueta="Más acciones para Diego"
        opciones={[
          { etiqueta: "Ver hoja escaneada", alElegir: elegir("Ver hoja"), icono: <IconoHoja /> },
          { etiqueta: "Cambiar misión", alElegir: elegir("Cambiar misión"), icono: <IconoRuta /> },
          { etiqueta: "Enviar a la familia", alElegir: elegir("Enviar"), icono: <IconoEnviar /> },
          { etiqueta: "Quitar del diagnóstico", alElegir: elegir("Quitar"), destructiva: true },
        ]}
      />
      <span className="text-xs text-granito-500" aria-live="polite">
        {ultima ? `Elegiste: ${ultima}` : "Abre el menú ⋯"}
      </span>
    </div>
  );
}

export function DemoEdicion() {
  const [campos, setCampos] = useState<CampoEditable[]>([
    { nombre: "alumno", etiqueta: "Alumno", valor: "Diego" },
    { nombre: "cuadrante", etiqueta: "Cuadrante", valor: "■ Rezago oculto" },
    { nombre: "nota", etiqueta: "Nota para la familia", valor: "Le cuesta partir en cuartos. En casa: doblar tortillas a la mitad y otra vez.", multilinea: true },
  ]);
  return (
    <EdicionEnLinea
      titulo="diagnóstico de Diego"
      campos={campos}
      alGuardar={(v) => setCampos((cs) => cs.map((c) => ({ ...c, valor: v[c.nombre] ?? c.valor })))}
    />
  );
}

const trazo = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;
function IconoHoja() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" {...trazo}>
      <path d="M4 1.75h5.5L12.5 4.75v9.5H4Z" />
      <path d="M6.5 8h4M6.5 10.5h4" />
    </svg>
  );
}
function IconoRuta() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" {...trazo}>
      <path d="M1.5 13.5 6 6l3 4 2-3 3.5 6.5Z" />
    </svg>
  );
}
function IconoEnviar() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" {...trazo}>
      <path d="M14.25 1.75 7 9M14.25 1.75 9.75 14.25 7 9 1.75 6.25Z" />
    </svg>
  );
}
