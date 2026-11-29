"use client";
// Inicio del composer: portada con saludo, un composer al centro y fichas con conteos de sus datos (como Shopify).
// Al mandar cualquier cosa, el área principal se vuelve la conversación completa con el composer fijo abajo.
import { Icono } from "@/components/ui";
import { CajaComposer } from "@/app/composer/_motor/CajaComposer";
import { Conversacion } from "@/app/composer/_motor/Conversacion";
import { useMontado } from "@/app/composer/_motor/piezas";
import { vistaTarea } from "../_lib/datos";
import { useComposerUni } from "./Proveedor";
import { Avance, Tareas } from "./registro";

function saludo(h: number) {
  return h < 12 ? "Buenos días" : h < 19 ? "Buenas tardes" : "Buenas noches";
}

export function Inicio() {
  const c = useComposerUni();
  const { motor, datos } = c;
  const montado = useMontado();

  const caja = (bandeja?: boolean) => (
    <CajaComposer
      adjuntos={c.adjuntos}
      onAdjuntos={c.setAdjuntos}
      onEnviar={c.enviar}
      onDetener={motor.detener}
      enCurso={motor.enCurso}
      grupos={c.grupos}
      enfocar={c.enfocar}
      bandeja={bandeja ? fichas : undefined}
    />
  );

  const pendientes = datos?.hoy.pendientes.filter((t) => !t.devuelta) ?? [];
  const errores =
    datos?.marca?.erroresQueSeVan.filter((e) => e.estado !== "ya_no_aparece")
      .length ?? 0;
  const ficha = (
    texto: string,
    icono: string,
    mensaje: string,
    cuenta?: number,
  ) => (
    <button
      key={texto}
      type="button"
      onClick={() => c.enviar(mensaje, [])}
      disabled={motor.enCurso}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#e6e6e9] bg-[#ffffff] px-3 py-1.5 text-[13px] text-[#0e1740] hover:bg-[#f7f7f8] disabled:opacity-50"
    >
      <Icono nombre={icono} tamano={16} className="text-[#2340c8]" />
      {texto}
      {cuenta !== undefined && (
        <span className="rounded-full bg-[#f4f4f6] px-1.5 text-[12px] font-medium tabular-nums">
          {cuenta}
        </span>
      )}
    </button>
  );
  const fichas = (
    <div className="-mx-1 flex w-full gap-1.5 overflow-x-auto px-1 pb-0.5">
      {ficha(
        "Tareas pendientes",
        "description",
        "¿Qué tareas tengo pendientes?",
        datos ? pendientes.length : undefined,
      )}
      {ficha(
        "Práctica de hoy",
        "fitness_center",
        "Quiero practicar con mis errores",
        datos ? errores : undefined,
      )}
      {ficha("Mi avance", "map", "¿Cómo va mi avance?")}
      {ficha("Calificaciones", "check_circle", "¿Cuáles son mis calificaciones?")}
    </div>
  );

  if (motor.activa) {
    return (
      <>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <Conversacion
            conversacion={motor.activa}
            enCurso={motor.enCurso}
            pintar={c.pintar}
            iconoDe={c.iconoDe}
          />
        </div>
        <div className="shrink-0 bg-[linear-gradient(transparent,#ffffff_30%)] px-3 pt-2 pb-3 sm:px-6">
          <div className="mx-auto w-full max-w-[760px]">{caja()}</div>
        </div>
      </>
    );
  }

  const tema = datos?.extras?.materia;
  return (
    <div className="min-h-0 flex-1 overflow-y-auto pb-44 md:pb-0">
      <section className="relative isolate overflow-hidden px-4 pt-14 pb-12 sm:px-8 md:pt-24 md:pb-20">
        <div aria-hidden className="cp-fondo-foto absolute inset-0 -z-20" />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(170deg,rgb(35_64_200/0.72)_0%,rgb(23_38_97/0.55)_55%,rgb(23_38_97/0.25)_100%)]"
        />
        <div className="mx-auto flex max-w-[760px] flex-col items-center text-center">
          <button
            type="button"
            onClick={() => c.enviar("Quiero practicar con mis errores", [])}
            className="inline-flex items-center gap-2 rounded-full border border-[#ffffff]/35 bg-[#ffffff]/15 px-3.5 py-1.5 text-[13px] text-[#ffffff] backdrop-blur-md hover:bg-[#ffffff]/25"
          >
            <Icono nombre="fitness_center" tamano={16} />
            <span className="font-semibold">Práctica de hoy</span>
            <span className="text-[#dde3fb]">
              {errores
                ? `${errores} errores en entrenamiento`
                : "Con tus propios errores"}
            </span>
            <Icono nombre="arrow_forward" tamano={16} />
          </button>
          <h1 className="mt-6 text-[38px] leading-[1.05] font-semibold tracking-[-0.035em] text-[#ffffff] sm:text-[56px]">
            {montado ? saludo(new Date().getHours()) : "Hola"}, {c.nombre}.
            <br />
            ¿Qué entrenamos hoy?
          </h1>
          <p className="mt-4 text-[16px] text-[#dde3fb] sm:text-[17px]">
            {tema ? `${tema.corto} · Ahora: ${tema.temaActual}` : c.carrera}
          </p>
          <div className="mt-9 hidden w-full text-left md:block">
            {caja(true)}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1000px] gap-4 px-4 py-8 sm:px-8 lg:grid-cols-[1.25fr_1fr]">
        {datos ? (
          <>
            <Tareas
              tareas={datos.hoy.pendientes.map(vistaTarea)}
              acciones={c.acciones}
            />
            <Avance marca={datos.marca} acciones={c.acciones} />
          </>
        ) : (
          <>
            <div className="h-48 animate-pulse rounded-[10px] bg-[#f4f4f6]" />
            <div className="h-48 animate-pulse rounded-[10px] bg-[#f4f4f6]" />
          </>
        )}
      </section>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-[#e6e6e9] bg-[#ffffff]/95 px-3 pt-2 pb-3 backdrop-blur md:hidden">
        <div className="mb-2">{fichas}</div>
        {caja()}
      </div>
    </div>
  );
}
