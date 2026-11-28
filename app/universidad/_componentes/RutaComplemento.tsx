// Ruta de complemento: opciones por carrera para conversar con el tutor. No es una calificación.
// Solo se afirma como hecho lo marcado como "V"; lo demás se muestra con su marca.
import { Icono, Insignia, Tarjeta } from "@/components/ui";
import { MARCAS, type MarcaDato, type OpcionRuta, RUTAS_POR_CARRERA, TIPO_DE_CAMBIO_SUPUESTO } from "../_lib/ruta";
import { ROTULO_COLOR, filaDeCarrera, type ColorSemaforo } from "../_lib/semaforo";

const TONO_MARCA: Record<MarcaDato, "lago" | "neutro"> = { V: "lago", NV: "neutro", "est.": "neutro" };
const ICONO_MARCA: Record<MarcaDato, string> = { V: "check", NV: "help", "est.": "calculate" };
const PUNTO: Record<ColorSemaforo, string> = {
  verde: "bg-lago-500",
  amarillo: "bg-ambar-400",
  rojo: "bg-rose-500",
  gris: "bg-granito-300",
};

export default function RutaComplemento({ carrera }: { carrera: string }) {
  const opciones: OpcionRuta[] | undefined = RUTAS_POR_CARRERA[carrera];
  const fila = filaDeCarrera(carrera);

  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-[1.625rem] font-light tracking-[-0.025em] text-rey-950">Ruta de complemento</h2>
        <p className="max-w-[64ch] text-sm text-granito-600">
          Opciones para complementar {carrera}. Es una sugerencia para conversar con tu tutor o tutora, no una calificación.
        </p>
      </div>

      <Tarjeta className="space-y-2">
        <p className="text-[0.8125rem] font-medium text-granito-600">Señal de tu carrera</p>
        <p className="flex items-center gap-2 text-[0.9375rem] text-rey-950">
          <span aria-hidden="true" className={`inline-block size-2 rounded-full ${PUNTO[fila.color]}`} />
          {ROTULO_COLOR[fila.color]}
        </p>
        <p className="text-sm text-granito-700">
          Campo: {fila.campo}. {fila.porque}
        </p>
        <p className="text-xs text-granito-500">
          Fuente: {fila.fuente}. Guía para conversar, no una prescripción.
        </p>
      </Tarjeta>

      {!opciones ? (
        <p className="text-sm text-granito-500">Sin opciones registradas para esta carrera.</p>
      ) : (
        <>
          <ul className="divide-y divide-hueso-300 border-y border-hueso-300">
            {opciones.map((o) => (
              <li key={o.titulo} className="space-y-1.5 py-4 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <Insignia>{o.tipo}</Insignia>
                  <Insignia tono={TONO_MARCA[o.marca]} icono={<Icono nombre={ICONO_MARCA[o.marca]} tamano={14} />}>
                    {MARCAS[o.marca]}
                  </Insignia>
                </div>
                <p className="pt-1 text-[0.9375rem] font-medium text-rey-950">{o.titulo}</p>
                <p className="text-granito-600">Quién: {o.quien}</p>
                <p className="text-granito-700">{o.detalle}</p>
                {o.costo && <p className="text-granito-700">Costo: {o.costo}</p>}
                <p className="flex flex-wrap items-center gap-x-3 text-xs text-granito-500">
                  <span>Fuente: {o.fuente}</span>
                  {o.url && (
                    <a
                      href={o.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-0.5 text-rey-600 hover:underline"
                    >
                      Abrir enlace
                      <Icono nombre="open_in_new" tamano={14} />
                    </a>
                  )}
                </p>
              </li>
            ))}
          </ul>
          <p className="text-xs text-granito-500">
            Los montos en pesos son conversiones a {TIPO_DE_CAMBIO_SUPUESTO} MXN por USD (estimación). Lo marcado como “Sin verificar” no se
            afirma como hecho.
          </p>
        </>
      )}
    </section>
  );
}
