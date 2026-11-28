"use client";

import { useState } from "react";
import { EdicionEnLinea, Icono, MenuMas, TabsPill, type CampoEditable } from "@/components/ui";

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
          { etiqueta: "Ver hoja escaneada", alElegir: elegir("Ver hoja"), icono: <Icono nombre="description" /> },
          { etiqueta: "Cambiar misión", alElegir: elegir("Cambiar misión"), icono: <Icono nombre="landscape" /> },
          { etiqueta: "Enviar a la familia", alElegir: elegir("Enviar"), icono: <Icono nombre="send" /> },
          { etiqueta: "Quitar del diagnóstico", alElegir: elegir("Quitar"), destructiva: true },
        ]}
      />
      <span className="text-xs text-granito-500" aria-live="polite">
        {ultima ? `Elegiste: ${ultima}` : null}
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
