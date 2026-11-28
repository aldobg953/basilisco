// Tres métricas de progreso del alumno contra sí mismo (14 §10.2). Sin comparar con otros alumnos.
import {
  erroresQueSeVan,
  type EstadoError,
  lineaDeTiempo,
  miMarca,
  pct,
  SIN_COMPARAR,
  vozConCalidad,
} from "@/app/_lib/progreso";
import type { Nivel } from "@/app/_componentes/nivel";
import type { RevisionPapel, SesionClase } from "@/lib/tipos";

const TEXTO_NIVEL = {
  primaria: {
    propias: "sus propias hojas",
    ultima: "Última hoja",
    mejor: "su mejor hoja previa",
    sinErrores: "Sin errores en las últimas hojas.",
  },
  universidad: {
    propias: "sus propios exámenes",
    ultima: "Último examen",
    mejor: "su mejor examen previo",
    sinErrores: "Sin errores en los últimos exámenes.",
  },
};

const ETIQUETA_MARCA = { "nueva mejor marca": "Nueva mejor marca", "a la par": "A la par", "semana pesada": "Semana pesada" };
const ETIQUETA_ERROR: Record<EstadoError, string> = { persistente: "Persiste", superado: "Superado", nuevo: "Nuevo" };
const pts = (v: number) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(Math.round(v * 100))} pts`;

function Caja({ titulo, nota, children }: { titulo: string; nota?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col rounded-tarjeta bg-hueso-50 p-5">
      <p className="text-[0.8125rem] font-medium text-granito-600">{titulo}</p>
      <div className="mt-3 space-y-1.5 text-sm text-rey-950">{children}</div>
      {nota && <p className="mt-auto pt-4 text-xs text-granito-500">{nota}</p>}
    </div>
  );
}

const Vacio = () => <p className="text-granito-500">{SIN_COMPARAR}</p>;

export default function TarjetaMetricas({
  alumnoId,
  sesiones,
  revisiones,
  nivel = "primaria",
}: {
  alumnoId: string;
  sesiones: SesionClase[];
  revisiones: RevisionPapel[];
  nivel?: Nivel;
}) {
  const t = TEXTO_NIVEL[nivel];
  const linea = lineaDeTiempo(alumnoId, sesiones, revisiones);
  const marca = miMarca(linea);
  const errores = erroresQueSeVan(alumnoId, revisiones);
  const voz = vozConCalidad(linea);

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <Caja titulo="Mi marca" nota={`Se compara solo contra ${t.propias}.`}>
        {marca ? (
          <>
            <p className="text-2xl leading-tight font-light tracking-[-0.03em] tabular-nums">{ETIQUETA_MARCA[marca.etiqueta]}</p>
            <p className="text-granito-600">
              {t.ultima} {pct(marca.actual)} contra {pct(marca.marcaPrevia)} de {t.mejor} ({pts(marca.avance)}).
            </p>
          </>
        ) : (
          <Vacio />
        )}
      </Caja>

      <Caja titulo="Errores que se van" nota="Hipótesis del modelo, no veredicto.">
        {errores ? (
          errores.length === 0 ? (
            <p className="text-granito-600">{t.sinErrores}</p>
          ) : (
            <ul className="space-y-1">
              {errores.map((e) => (
                <li key={e.tipo} className="flex items-center justify-between gap-2">
                  <span className="text-granito-700">{e.tipo}</span>
                  <span className="shrink-0 rounded-full bg-hueso-200 px-2 py-0.5 text-xs font-medium text-granito-700">{ETIQUETA_ERROR[e.estado]}</span>
                </li>
              ))}
            </ul>
          )
        ) : (
          <Vacio />
        )}
      </Caja>

      <Caja titulo="Voz con calidad" nota="Última clase contra el promedio de sus clases previas.">
        {voz ? (
          <>
            <p className="text-2xl leading-tight font-light tracking-[-0.03em] tabular-nums">{pct(voz.actual)}</p>
            <p className="text-granito-600">
              Antes: {pct(voz.previo)} en promedio ({pts(voz.cambio)}).
            </p>
          </>
        ) : (
          <Vacio />
        )}
      </Caja>
    </div>
  );
}
