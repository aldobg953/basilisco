"use client";
// Expediente de progreso del alumno: una hoja carta, imprimible. Lee el almacén y los helpers de front; no escribe nada.
// Progreso contra su propio punto de partida. Sin ranking ni promedio del grupo.
import { Icono } from "@/components/ui/Icono";
import { Boton } from "@/components/ui/Boton";
import type { ReactNode } from "react";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { alCambiar, getRevisiones, getSesiones } from "@/lib/almacen";
import { ALUMNOS, CAMPO_FORMATIVO, ESCUELA, GRUPO, MAESTRA, TEMA_ACTUAL } from "@/lib/grupo";
import type { Analisis, RevisionPapel, SesionClase } from "@/lib/tipos";
import { avancePapel, erroresDe, frasesDe, lineaDeTiempo, pct, puntosPapel } from "@/app/_lib/progreso";
import Grafica from "@/app/_lib/Grafica";
import TarjetaMetricas from "@/app/alumno/_componentes/TarjetaMetricas";
import {
  alCambiarVista,
  type Confirmacion,
  getAnalisis,
  getCausasAlumno,
  getConfirmaciones,
} from "@/app/_lib/vista";

const MINUTOS_MISION = 15;
const ETIQUETA_CONFIRMACION: Record<Confirmacion | "sin-revisar", string> = {
  si: "Sí",
  no: "No",
  "no-se": "No sé",
  "sin-revisar": "Sin revisar",
};

const dia = (iso: string) => iso.slice(0, 10);
const fechaLarga = (f: string) => new Date(`${f}T12:00:00`).toLocaleDateString("es-MX", { day: "numeric", month: "long" });

// Igual que en el panel: la evidencia de una misión va en papel, nunca en foto del niño.
const evidenciaEnPapel = (texto: string) =>
  /foto|fotograf|video|selfie/i.test(texto) ? "Dibuja o escribe en el recuadro de la hoja lo que hiciste." : texto;

/** Hechos de proceso derivados solo de datos con fecha. Si hay pocos datos, devuelve pocos hechos. */
function hechosDe(id: string, sesiones: SesionClase[], revisiones: RevisionPapel[]): string[] {
  const hechos: string[] = [];
  const hojas = revisiones
    .filter((r) => r.alumnoId === id && r.total > 0)
    .sort((a, b) => a.fecha.localeCompare(b.fecha));

  if (hojas.length > 0) {
    const pri = hojas[0];
    const ult = hojas[hojas.length - 1];
    hechos.push(
      hojas.length === 1
        ? `Hoja del ${fechaLarga(dia(pri.fecha))}: ${pri.aciertos} de ${pri.total} aciertos.`
        : `Hoja del ${fechaLarga(dia(pri.fecha))}: ${pri.aciertos} de ${pri.total} aciertos. Hoja del ${fechaLarga(dia(ult.fecha))}: ${ult.aciertos} de ${ult.total}.`,
    );
  }

  if (sesiones.length > 0) {
    const conVoz = sesiones.filter((s) => s.participaciones.some((p) => p.alumnoId === id));
    const intervenciones = conVoz.reduce(
      (n, s) => n + s.participaciones.filter((p) => p.alumnoId === id).reduce((m, p) => m + p.intervenciones, 0),
      0,
    );
    hechos.push(
      conVoz.length > 0
        ? `Habló en ${conVoz.length} de ${sesiones.length} clases registradas (${intervenciones} intervenciones en total).`
        : `No aparece en la participación de las ${sesiones.length} clases registradas.`,
    );
  }

  const frase = frasesDe(id, sesiones)[0];
  if (frase) {
    hechos.push(`Frase en clase (${fechaLarga(frase.fecha)}), respuesta ${frase.calidad}: «${frase.evidencia}»`);
  }

  if (hojas.length >= 2) {
    const ultima = hojas[hojas.length - 1];
    for (const e of erroresDe(id, revisiones)) {
      const enHojas = hojas.filter((h) => h.errores.some((x) => x.tipo === e.tipo)).length;
      const enUltima = ultima.errores.some((x) => x.tipo === e.tipo);
      if (enHojas >= 1 && !enUltima) {
        hechos.push(`Dejó de aparecer el error «${e.tipo}»: estuvo en ${enHojas} de ${hojas.length} hojas y no en la última.`);
      } else if (enHojas >= 2 && enUltima) {
        hechos.push(`Se repite el error «${e.tipo}»: aparece en ${enHojas} de ${hojas.length} hojas.`);
      }
      if (hechos.length >= 5) break;
    }
  }

  return hechos.slice(0, 5);
}

function Logo() {
  return (
    <span className="text-[1.375rem] leading-none tracking-[-0.03em] text-rey-600" aria-label="Sinapsis">
      <span className="font-extrabold" aria-hidden>
        SI
      </span>
      <span className="font-light" aria-hidden>
        napsis
      </span>
    </span>
  );
}

function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="space-y-3 break-inside-avoid-page">
      <h2 className="border-b border-hueso-300 pb-2 text-[1.0625rem] font-medium tracking-[-0.015em] text-rey-950">{titulo}</h2>
      {children}
    </section>
  );
}

function Dato({ etiqueta, children }: { etiqueta: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-hueso-300 py-2">
      <dt className="shrink-0 text-granito-500">{etiqueta}</dt>
      <dd className="text-right text-rey-950">{children}</dd>
    </div>
  );
}

// useParams en un client component necesita Suspense para que el build de Next 16 no bloquee el prerender.
export default function Expediente() {
  return (
    <Suspense fallback={null}>
      <ExpedienteAlumno />
    </Suspense>
  );
}

function ExpedienteAlumno() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";
  const alumno = ALUMNOS.find((a) => a.id === id);

  const [sesiones, setSesiones] = useState<SesionClase[]>([]);
  const [revisiones, setRevisiones] = useState<RevisionPapel[]>([]);
  const [analisis, setAnalisis] = useState<Analisis | null>(null);
  const [confirmaciones, setConfirmaciones] = useState<Record<string, Confirmacion>>({});
  const [causas, setCausas] = useState<Record<string, string>>({});

  useEffect(() => {
    const cargar = () => {
      setSesiones(getSesiones());
      setRevisiones(getRevisiones());
      setAnalisis(getAnalisis());
      setConfirmaciones(getConfirmaciones());
      setCausas(getCausasAlumno());
    };
    cargar();
    const quitarAlmacen = alCambiar(cargar);
    const quitarVista = alCambiarVista(cargar);
    return () => {
      quitarAlmacen();
      quitarVista();
    };
  }, []);

  if (!alumno) {
    return (
      <div className="mx-auto max-w-xl space-y-3 rounded-tarjeta bg-hueso-50 p-8">
        <h1 className="text-[1.75rem] font-light tracking-[-0.03em] text-rey-950">No encontramos a ese alumno</h1>
        <p className="text-chico text-granito-600">
          El identificador «{id}» no está en el grupo {GRUPO}. Revisa la lista de alumnos en el panel.
        </p>
        <Boton variante="secundario" href="/" icono={<Icono nombre="arrow_back" />}>
          Volver al panel
        </Boton>
      </div>
    );
  }

  const linea = lineaDeTiempo(alumno.id, sesiones, revisiones);
  const avance = avancePapel(linea);
  const periodo =
    linea.length === 0
      ? "Sin datos todavía"
      : linea[0].fecha === linea[linea.length - 1].fecha
        ? fechaLarga(linea[0].fecha)
        : `${fechaLarga(linea[0].fecha)} al ${fechaLarga(linea[linea.length - 1].fecha)}`;
  const hechos = hechosDe(alumno.id, sesiones, revisiones);
  const mision = analisis?.reportes.find((r) => r.alumnoId === alumno.id)?.mision;
  const hipotesis = erroresDe(alumno.id, revisiones).slice(0, 4);
  const causa = causas[alumno.id];

  return (
    <div className="-mx-6 -my-8 min-h-screen bg-hueso-200 px-4 py-8 sm:px-8 md:-mx-10 print:m-0 print:bg-white print:p-0">
      <style>{"@page { size: letter; margin: 14mm; }"}</style>

      <nav className="mx-auto mb-6 flex max-w-[8.5in] items-center justify-between gap-3 print:hidden">
        <Boton variante="fantasma" href={`/alumno/${alumno.id}`} icono={<Icono nombre="arrow_back" />}>
          Ficha de {alumno.nombre}
        </Boton>
        <Boton onClick={() => window.print()} icono={<Icono nombre="print" />}>
          Imprimir expediente
        </Boton>
      </nav>

      <article className="mx-auto flex min-h-[11in] max-w-[8.5in] flex-col gap-8 rounded-[4px] bg-white px-14 py-12 text-[13px] leading-relaxed text-rey-950 shadow-[0_1px_2px_rgb(0_0_0/0.06),0_0_0_1px_rgb(0_0_0/0.04)] print:min-h-0 print:max-w-none print:gap-6 print:rounded-none print:p-0 print:shadow-none">
        <header className="flex items-start justify-between gap-6">
          <div>
            <Logo />
            <p className="mt-6 text-[0.8125rem] text-granito-500">{ESCUELA.replace(" · ", ", ")}</p>
            <h1 className="mt-1 text-[2rem] leading-tight font-light tracking-[-0.035em]">Expediente de progreso</h1>
          </div>
          <div className="text-right">
            <p className="text-[0.8125rem] text-granito-500">Alumno</p>
            <p className="mt-0.5 text-[1.375rem] leading-tight font-medium tracking-[-0.02em]">{alumno.nombre}</p>
          </div>
        </header>

        <dl className="grid grid-cols-2 gap-x-10 text-[0.8125rem]">
          <div>
            <Dato etiqueta="Grupo">{GRUPO}</Dato>
            <Dato etiqueta="Maestra">{MAESTRA}</Dato>
            <Dato etiqueta="Periodo">{periodo}</Dato>
          </div>
          <div>
            <Dato etiqueta="Alumno">{alumno.nombre}</Dato>
            <Dato etiqueta="Campo formativo">{CAMPO_FORMATIVO}</Dato>
            <Dato etiqueta="Contenido">{TEMA_ACTUAL}</Dato>
          </div>
        </dl>

        <Seccion titulo="Su avance contra su propio punto de partida">
          {linea.length === 0 ? (
            <p className="text-granito-500">Todavía no hay hojas ni clases con fecha para este alumno.</p>
          ) : (
            <>
              <Grafica titulo={`Avance en papel de ${alumno.nombre}`} series={[{ nombre: alumno.nombre, puntos: puntosPapel(linea) }]} />
              <TarjetaMetricas alumnoId={alumno.id} sesiones={sesiones} revisiones={revisiones} />
              {avance ? (
                <p>
                  Papel: <b className="font-medium">{pct(avance.inicio)}</b> al inicio, <b className="font-medium">{pct(avance.actual)}</b> ahora
                  {avance.hojas > 1 && (
                    <>
                      {" "}
                      ({avance.cambio >= 0 ? "+" : "−"}
                      {Math.abs(Math.round(avance.cambio * 100))} puntos)
                    </>
                  )}
                  .{avance.hojas === 1 && " Solo hay una hoja, así que todavía no hay cambio que medir."}
                </p>
              ) : (
                <p className="text-granito-500">Sin hojas revisadas todavía.</p>
              )}
            </>
          )}
        </Seccion>

        <Seccion titulo="Hechos de proceso">
          {hechos.length === 0 ? (
            <p className="text-granito-500">Aún no hay hechos con fecha para mostrar.</p>
          ) : (
            <ol>
              {hechos.map((h, i) => (
                <li key={h} className="flex gap-4 border-b border-hueso-300 py-2 last:border-b-0">
                  <span className="w-4 shrink-0 text-granito-400 tabular-nums">{i + 1}</span>
                  <span>{h}</span>
                </li>
              ))}
            </ol>
          )}
        </Seccion>

        <Seccion titulo="Lo que sigue">
          {mision ? (
            <div className="rounded-[6px] bg-hueso-50 p-4 print:border print:border-hueso-300 print:bg-white">
              <p className="flex items-center gap-1.5 text-[0.8125rem] text-granito-500">
                <Icono nombre="flag" tamano={16} />
                Misión fuera de la pantalla, unos {MINUTOS_MISION} minutos
              </p>
              <p className="mt-1.5 text-[0.9375rem] font-medium">{mision.titulo}</p>
              <p className="mt-1">{mision.instrucciones}</p>
              <p className="mt-2 flex items-start gap-1.5 text-[0.8125rem] text-granito-600">
                <Icono nombre="edit_note" tamano={16} className="mt-px text-granito-400" />
                <span>Evidencia en papel: {evidenciaEnPapel(mision.evidencia)}</span>
              </p>
            </div>
          ) : (
            <p className="text-granito-500">Aún no hay misión para este alumno. Genérala desde el panel.</p>
          )}

          <p className="pt-3 font-medium">Hipótesis de error y lo que confirmó la maestra</p>
          {hipotesis.length === 0 ? (
            <p className="text-granito-500">Sin errores registrados en las hojas.</p>
          ) : (
            <table className="w-full border-collapse text-[0.8125rem]">
              <thead>
                <tr className="border-b border-hueso-300 text-left text-granito-500">
                  <th className="py-2 pr-3 font-normal">Tipo de error</th>
                  <th className="py-2 pr-3 font-normal">Lo que se vio en la hoja</th>
                  <th className="py-2 font-normal">Confirmación</th>
                </tr>
              </thead>
              <tbody>
                {hipotesis.map((h) => {
                  const c = confirmaciones[`${alumno.id}:${h.tipo}`];
                  return (
                    <tr key={h.tipo} className="border-b border-hueso-300 align-top">
                      <td className="py-2 pr-3 font-medium">{h.tipo}</td>
                      <td className="py-2 pr-3">{h.descripciones[h.descripciones.length - 1]}</td>
                      <td className="py-2 text-granito-600">{ETIQUETA_CONFIRMACION[c ?? "sin-revisar"]}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          <p className="pt-2 text-[0.8125rem]">
            <span className="text-granito-500">Lo que escribió el alumno sobre su error: </span>
            {causa ? <span className="italic">«{causa}»</span> : <span className="text-granito-400">Todavía no hay texto del alumno.</span>}
          </p>
        </Seccion>

        <Seccion titulo="Lo que yo pienso de mi avance">
          <div className="space-y-6 pt-3">
            <div className="h-px bg-hueso-400" />
            <div className="h-px bg-hueso-400" />
            <div className="h-px bg-hueso-400" />
          </div>
        </Seccion>

        <footer className="mt-auto space-y-8 pt-10 break-inside-avoid-page">
          <div className="grid grid-cols-2 gap-14 text-[0.8125rem]">
            <div className="border-t border-rey-950 pt-2">
              <p className="font-medium">Firma de la maestra</p>
              <p className="text-granito-500">{MAESTRA}</p>
            </div>
            <div className="border-t border-rey-950 pt-2">
              <p className="font-medium">Enterado: madre, padre o tutor</p>
              <p className="text-granito-500">Confirma que leyó este expediente; no lo califica.</p>
            </div>
          </div>
          <div className="flex items-end justify-between gap-6 border-t border-hueso-300 pt-3 text-[10.5px] text-granito-500">
            <p className="max-w-[34rem]">
              Borrador generado con Sinapsis. La maestra revisó y decide. Sin clasificaciones ni comparaciones públicas. Datos
              ficticios.
            </p>
            <span className="shrink-0 text-[0.8125rem] tracking-[-0.03em] text-rey-600" aria-hidden>
              <span className="font-extrabold">SI</span>
              <span className="font-light">napsis</span>
            </span>
          </div>
        </footer>
      </article>
    </div>
  );
}
