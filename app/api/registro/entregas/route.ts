// Decir de quién es una hoja. La de la maestra gana sobre lo que propuso el lector.
import { CuerpoEntrega } from "@/lib/registro/contrato";
import { transaccion } from "@/lib/registro/db";
import { entregar } from "@/lib/registro/escrituras";
import { cuerpo, registro } from "@/lib/registro/ruta";

export async function POST(req: Request) {
  return registro(async () => {
    const b = await cuerpo(req, CuerpoEntrega);
    return transaccion((c) => entregar(c, b.artefactoId, b.alumnoId));
  }, 201);
}
