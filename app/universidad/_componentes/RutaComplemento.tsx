// Ruta de complemento: opciones por carrera para conversar con el tutor. No es una calificación.
// Solo se afirma como hecho lo marcado como "V"; lo demás se muestra con su marca.
import { MARCAS, type MarcaDato, type OpcionRuta, RUTAS_POR_CARRERA, TIPO_DE_CAMBIO_SUPUESTO } from "../_lib/ruta";
import { CLASE_PUNTO, ROTULO_COLOR, filaDeCarrera } from "../_lib/semaforo";

const COLOR_MARCA: Record<MarcaDato, string> = {
  V: "border-emerald-300 bg-emerald-50 text-emerald-800",
  NV: "border-amber-300 bg-amber-50 text-amber-800",
  "est.": "border-amber-300 bg-amber-50 text-amber-800",
};

export default function RutaComplemento({ carrera }: { carrera: string }) {
  const opciones: OpcionRuta[] | undefined = RUTAS_POR_CARRERA[carrera];
  const fila = filaDeCarrera(carrera);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4">
      <h2 className="text-lg font-semibold">Ruta de complemento</h2>
      <p className="mb-3 text-sm text-slate-500">
        Opciones para complementar tu carrera ({carrera}). Es una sugerencia para conversar con tu tutor o tutora, no una calificación.
      </p>

      <div className="mb-4 rounded-lg border border-slate-200 p-3 text-sm">
        <p className="font-semibold">Señal de tu carrera</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className={`inline-block h-3 w-3 rounded-full ${CLASE_PUNTO[fila.color]}`} aria-hidden="true" />
          <span className="font-medium">{ROTULO_COLOR[fila.color]}</span>
        </div>
        <p className="mt-1 text-slate-600">Campo: {fila.campo}</p>
        <p className="mt-1">{fila.porque}</p>
        <p className="mt-2 text-xs text-slate-500">Fuente: {fila.fuente}</p>
        <p className="mt-2 text-xs text-slate-500">Guía para conversar con tu tutor o tutora, no una prescripción.</p>
      </div>

      {!opciones ? (
        <p className="rounded-lg border border-dashed border-slate-300 p-3 text-sm text-slate-500">
          Sin opciones registradas para esta carrera.
        </p>
      ) : (
        <>
          <ul className="space-y-3">
            {opciones.map((o) => (
              <li key={o.titulo} className="rounded-lg border border-slate-200 p-3 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">{o.tipo}</span>
                  <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${COLOR_MARCA[o.marca]}`}>
                    {MARCAS[o.marca]}
                  </span>
                </div>
                <p className="mt-2 font-semibold">{o.titulo}</p>
                <p className="text-slate-600">Quién: {o.quien}</p>
                <p className="mt-1">{o.detalle}</p>
                {o.costo && <p className="mt-1">Costo: {o.costo}</p>}
                <p className="mt-2 text-xs text-slate-500">
                  Fuente: {o.fuente}
                  {o.url && (
                    <>
                      {" · "}
                      <a href={o.url} target="_blank" rel="noreferrer" className="text-violet-700 hover:underline">
                        Abrir enlace
                      </a>
                    </>
                  )}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-slate-500">
            Los montos en pesos son conversiones a {TIPO_DE_CAMBIO_SUPUESTO} MXN por USD (estimación). Lo marcado como “Sin verificar” no se
            afirma como hecho.
          </p>
        </>
      )}
    </section>
  );
}
