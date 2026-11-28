// La maestra confirma, refuta o dice "no sé" sobre una hipótesis. No borra la estimación del motor.
import { CuerpoJuicio } from "@/lib/registro/contrato";
import { transaccion } from "@/lib/registro/db";
import { juzgar } from "@/lib/registro/escrituras";
import { cuerpo, registro } from "@/lib/registro/ruta";

export async function POST(req: Request) {
  return registro(async () => {
    const b = await cuerpo(req, CuerpoJuicio);
    return transaccion((c) => juzgar(c, b));
  }, 201);
}
