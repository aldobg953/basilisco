"use client";
// Inicio del composer de primaria (/composer/primaria/[alumnoId]): el espacio del niño en el celular de la familia.
// Tres cosas y de vuelta al papel: la rutina de hoy, la misión de la semana y su marca contra sí mismo.
// Lee lib/almacen (hojas y clases), app/_lib/vista (misión), app/_lib/misiones (si ya se entregó) y su propia rutina.
import Link from "next/link";
import { useEffect, useState } from "react";
import { Racha } from "@/components/ui";
import { alCambiar, getRevisiones, getSesiones } from "@/lib/almacen";
import { GRUPO, MAESTRA } from "@/lib/grupo";
import type { Alumno, Analisis, RevisionPapel, SesionClase } from "@/lib/tipos";
import { alCambiarVista, getAnalisis } from "@/app/_lib/vista";
import { getMisionCumplida, type MisionCumplida } from "@/app/_lib/misiones";
import { errorEnPalabrasDePapa, fechaLarga } from "@/app/_lib/papas";
import { CrestaSierra, Logo } from "@/app/papas/_piezas/Marca";
import {
  alCambiarRutinas,
  armarRutina,
  diaLocal,
  diasConRutina,
  getRutinas,
  mejorRacha,
  rachaActual,
  tiraDeDias,
  type RegistroRutina,
} from "../_lib/rutina";
import { CartaImprimible } from "./CartaImprimible";
import { MiMarca } from "./MiMarca";
import { TarjetaMision } from "./TarjetaMision";

type Datos = {
  sesiones: SesionClase[];
  revisiones: RevisionPapel[];
  reporte: Analisis["reportes"][number] | null;
  cumplida: MisionCumplida | null;
  rutinas: RegistroRutina[];
  hoy: Date;
};

function leer(alumnoId: string): Datos {
  let reporte: Datos["reporte"] = null;
  try {
    reporte = getAnalisis().reportes.find((r) => r.alumnoId === alumnoId) ?? null;
  } catch {
    reporte = null;
  }
  let sesiones: SesionClase[] = [];
  let revisiones: RevisionPapel[] = [];
  try {
    sesiones = getSesiones();
    revisiones = getRevisiones();
  } catch {
    // Almacén ilegible: se ve como si aún no hubiera hojas.
  }
  return { sesiones, revisiones, reporte, cumplida: getMisionCumplida(alumnoId, reporte?.mision.titulo), rutinas: getRutinas(alumnoId), hoy: new Date() };
}

export function Inicio({ alumno }: { alumno: Alumno }) {
  const [datos, setDatos] = useState<Datos | null>(null);

  useEffect(() => {
    const cargar = () => setDatos(leer(alumno.id));
    const t = setTimeout(cargar, 0);
    const quitar = [alCambiar(cargar), alCambiarVista(cargar), alCambiarRutinas(cargar)];
    return () => {
      clearTimeout(t);
      quitar.forEach((q) => q());
    };
  }, [alumno.id]);

  return (
    <div className="vista-alumno">
      <div className="mv-escena print:hidden">
        <div className="mv-telefono">
          <header className="mv-trama-clara relative bg-[#2340c8] px-5 pt-5 pb-12 text-[#fbf8f1]">
            <div className="flex items-center justify-between">
              <Link href="/composer/primaria" className="mv-enlace rounded-full text-[22px]" aria-label="Sinapsis, cambiar de niño o niña">
                <Logo claro />
              </Link>
              <span className="rounded-full border border-[#fbf8f1]/40 px-3 py-1 text-xs font-semibold">{GRUPO}</span>
            </div>
            <p className="mt-7 text-[13px] text-[#bcc7f5]">{datos ? fechaLarga(datos.hoy) : " "}</p>
            <h1 className="mv-titular mt-1 text-[40px]">Hola, {alumno.nombre}</h1>
            <p className="mt-2 text-[15px] text-[#dde3fb]">Unos minutos aquí y de vuelta a tu hoja.</p>
            <CrestaSierra className="absolute inset-x-0 -bottom-px h-10" />
          </header>

          <main className="-mt-3 space-y-3 px-4 pb-8" aria-busy={!datos}>
            {datos ? <Contenido alumno={alumno} datos={datos} /> : <Esqueleto />}
            <p className="px-1 pt-3 text-[13px] leading-relaxed text-[#4d586b]">
              Este espacio crece contigo: cuando estés más grande, aquí se abren más cosas.
            </p>
          </main>

          <footer className="border-t border-[#dccca9] px-5 py-5 text-[12px] leading-relaxed text-[#4d586b]">
            {MAESTRA} revisa tu hoja. La SI de Sinapsis propone y la maestra decide. Sin calificaciones ni comparaciones con nadie. Datos ficticios del demo.
          </footer>
        </div>
      </div>
      {datos && <CartaImprimible alumno={alumno} reporte={datos.reporte} fecha={datos.hoy.toLocaleDateString("es-MX", { dateStyle: "long" })} />}
    </div>
  );
}

function Contenido({ alumno, datos }: { alumno: Alumno; datos: Datos }) {
  const { sesiones, revisiones, reporte, cumplida, rutinas, hoy } = datos;
  const dias = diasConRutina(rutinas);
  const hechaHoy = dias.has(diaLocal(hoy));
  const racha = rachaActual(dias, hoy);
  const mejor = mejorRacha(dias);
  const rutina = armarRutina(alumno.id, revisiones, rutinas.length);
  const queEntrena = rutina.tipos.map(errorEnPalabrasDePapa);

  return (
    <>
      <section className="mv-tarjeta mv-entra p-5" aria-labelledby="t-rutina">
        <h2 id="t-rutina" className="mv-etiqueta">
          Tu rutina de hoy
        </h2>
        {hechaHoy ? (
          <p className="mt-3 text-[20px] font-light leading-snug tracking-[-0.02em]">Rutina de hoy lista. Mañana toca otra.</p>
        ) : (
          <p className="mt-3 text-[20px] font-light leading-snug tracking-[-0.02em]">
            {rutina.ejercicios.length} ejercicios para hacer en tu hoja, de uno en uno.
          </p>
        )}
        <p className="mt-2 text-[15px] leading-relaxed text-[#3c4555]">
          {rutina.modo === "errores"
            ? `Hechos con lo que se te cruzó en tu hoja: ${queEntrena.join(" y ")}.`
            : "Esta semana no se te cruzó nada nuevo: un repaso corto para no perder fuerza."}
        </p>
        <div className="mt-4">
          <Racha titulo="Tu racha" racha={racha} dias={tiraDeDias(dias, hoy)} />
        </div>
        {rutinas.length === 0 && <p className="mt-2 text-[13px] text-[#4d586b]">Tu racha empieza con tu primera rutina.</p>}
        {rutinas.length > 0 && !hechaHoy && racha === 0 && (
          <p className="mt-2 text-[13px] text-[#4d586b]">Un día sin rutina no borra lo que ya entrenaste. Tu mejor racha: {mejor} {mejor === 1 ? "día" : "días"}.</p>
        )}
        <Link
          href={`/composer/primaria/${alumno.id}/rutina`}
          className={`mv-boton mt-5 w-full ${hechaHoy ? "mv-boton--claro" : ""}`}
        >
          {hechaHoy ? "Hacer otra vez" : "Empezar la rutina"}
        </Link>
      </section>

      <TarjetaMision alumno={alumno} reporte={reporte} cumplida={cumplida} />

      <MiMarca alumnoId={alumno.id} sesiones={sesiones} revisiones={revisiones} rutinasHechas={rutinas.length} mejorRacha={mejor} />
    </>
  );
}

function Esqueleto() {
  return (
    <div className="space-y-3" aria-label="Cargando tu espacio">
      {[220, 420, 260].map((h, i) => (
        <div key={i} className="mv-tarjeta p-5" style={{ height: h }}>
          <div className="mv-esqueleto h-3 w-32" />
          <div className="mv-esqueleto mt-4 h-5 w-full" />
          <div className="mv-esqueleto mt-2 h-4 w-4/5" />
          <div className="mv-esqueleto mt-2 h-4 w-3/5" />
        </div>
      ))}
    </div>
  );
}
