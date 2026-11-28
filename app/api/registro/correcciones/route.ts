// La maestra corrige una lectura (contenido, anular, hablante) o retira una corrección suya.
// Devuelve lo que quedó vigente de ese ejercicio o turno: retirar no siempre devuelve el control al lector.
import { CuerpoCorreccion } from "@/lib/registro/contrato";
import { transaccion } from "@/lib/registro/db";
import { corregir } from "@/lib/registro/escrituras";
import { cuerpo, registro } from "@/lib/registro/ruta";

export async function POST(req: Request) {
  return registro(async () => {
    const b = await cuerpo(req, CuerpoCorreccion);
    return transaccion((c) => corregir(c, b));
  }, 201);
}
