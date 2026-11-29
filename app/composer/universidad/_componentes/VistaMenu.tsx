"use client";
// Páginas de menú (Materias, Tareas, Calificaciones, Práctica): delgadas, hechas con los MISMOS componentes del registro
// que el chat muestra. Cada tarjeta trae "Preguntar a Sinapsis", que abre la conversación con esa ficha adjunta.
import { Icono } from "@/components/ui";
import { pasosDe, vistaTarea } from "../_lib/datos";
import { useComposerUni } from "./Proveedor";
import {
  Avance,
  BotonPreguntar,
  Calificaciones,
  Materia,
  Pasos,
  Tareas,
  Tarjeta,
} from "./registro";

type Vista = "materia" | "tareas" | "calificaciones" | "practica";

export function VistaMenu({ vista }: { vista: Vista }) {
  const { datos, acciones } = useComposerUni();

  let cuerpo = null;
  if (!datos) {
    cuerpo = <div className="h-64 animate-pulse rounded-[10px] bg-[#f4f4f6]" />;
  } else if (vista === "materia") {
    cuerpo = (
      <Materia materia={datos.extras?.materia ?? null} acciones={acciones} />
    );
  } else if (vista === "tareas") {
    const mision = datos.hoy.pendientes.find((t) => t.clase === "mision");
    cuerpo = (
      <>
        <Tareas
          tareas={datos.hoy.pendientes.map(vistaTarea)}
          acciones={acciones}
        />
        {mision && (
          <Pasos
            titulo={mision.titulo}
            aplicacionId={mision.aplicacionId}
            pasos={pasosDe(mision)}
            acciones={acciones}
          />
        )}
      </>
    );
  } else if (vista === "calificaciones") {
    cuerpo = (
      <Calificaciones
        hojas={datos.extras?.hojas ?? []}
        materia={datos.extras?.materia.corto ?? null}
        acciones={acciones}
      />
    );
  } else {
    const errores =
      datos.marca?.erroresQueSeVan.filter(
        (e) => e.estado !== "ya_no_aparece",
      ) ?? [];
    cuerpo = (
      <>
        <Tarjeta>
          <div className="flex items-center justify-between gap-3 border-b border-[#e6e6e9] px-4 py-3">
            <h3 className="flex items-center gap-2 text-[15px] font-semibold tracking-[-0.01em]">
              <Icono
                nombre="fitness_center"
                tamano={18}
                className="text-[#2340c8]"
              />
              Práctica libre
            </h3>
            <div className="flex items-center gap-2">
              <span className="text-[13px] tabular-nums text-[#4d586b]">
                {errores.length} {errores.length === 1 ? "tema" : "temas"}
              </span>
              <BotonPreguntar
                recurso={{
                  tipo: "ejercicio",
                  id: "practica",
                  titulo: "Práctica libre",
                }}
                acciones={acciones}
              />
            </div>
          </div>
          <ul className="p-1.5">
            {errores.length === 0 && (
              <li className="px-2.5 py-2 text-[14px] text-[#4d586b]">
                Sin dato
              </li>
            )}
            {errores.map((e) => (
              <li
                key={e.categoria}
                className="flex items-center gap-3 rounded-[8px] px-2.5 py-2.5 hover:bg-[#f7f7f8]"
              >
                <span className="min-w-0 flex-1 text-[15px]">
                  {e.categoria}
                </span>
                <BotonPreguntar
                  recurso={{
                    tipo: "ejercicio",
                    id: e.categoria,
                    titulo: `Practicar: ${e.categoria}`,
                  }}
                  acciones={acciones}
                />
              </li>
            ))}
          </ul>
        </Tarjeta>
        <Avance marca={datos.marca} acciones={acciones} />
      </>
    );
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto grid max-w-[820px] gap-4 px-4 py-6 sm:px-8 md:py-10">
        {cuerpo}
      </div>
    </div>
  );
}
