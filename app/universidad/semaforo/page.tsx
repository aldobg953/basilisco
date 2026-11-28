// Semáforo de carreras para la institución. Datos fijos de app/universidad/_lib/semaforo.ts (copiados de docs/).
// Estado con punto pequeño + glifo + texto, en filas limpias; sin cajas de color. No es un ranking: orden fijo por color y alfabético.
import { EncabezadoPagina } from "@/components/ui/EncabezadoPagina";
import { FILAS_SEMAFORO } from "../_lib/semaforo";
import { Semaforo } from "./Semaforo";

export default function SemaforoCarreras() {
  const fuentes = [...new Set(FILAS_SEMAFORO.map((f) => f.fuente))];

  return (
    <div className="space-y-12">
      <EncabezadoPagina contexto="Chihuahua" titulo="Semáforo de carreras" />

      <Semaforo />

      <p className="text-xs text-granito-500">Fuente: {fuentes.join("; ")}. Matrícula ANUIES 2025-26.</p>
    </div>
  );
}
