"use client";
// Lo que el alumno escribió sobre su error, capturado por el maestro antes de ver la hipótesis del modelo.
import { useState } from "react";
import { guardarCausaAlumno } from "@/app/_lib/vista";
import { Boton, Icono } from "@/components/ui";

type Props = { alumnoId: string; nombre: string; inicial: string };

export default function MetacognicionAlumno({ alumnoId, nombre, inicial }: Props) {
  const [texto, setTexto] = useState(inicial);
  const [guardado, setGuardado] = useState(false);

  return (
    <div className="rounded-tarjeta bg-hueso-50 p-5">
      <p className="text-[0.9375rem] font-semibold tracking-[-0.015em] text-rey-950">Primero, con tus palabras: lo que escribió {nombre}</p>
      <p className="mt-1 text-sm text-granito-600">
        Primero se captura lo que escribió el alumno; después se compara con la hipótesis del modelo.
      </p>
      <label htmlFor="causa-alumno" className="mt-4 block text-sm text-granito-700 italic">
        “Yo creo que me equivoqué porque…”
      </label>
      <textarea
        id="causa-alumno"
        rows={3}
        value={texto}
        onChange={(e) => {
          setTexto(e.target.value);
          setGuardado(false);
        }}
        placeholder={`Lo que ${nombre} escribió, tal cual`}
        className="mt-2 w-full resize-y rounded-xl bg-white p-3 text-sm text-rey-950 ring-1 ring-hueso-300 outline-none placeholder:text-granito-400 focus:ring-2 focus:ring-rey-600"
      />
      <div className="mt-3 flex items-center gap-3">
        <Boton
          type="button"
          variante="secundario"
          tamano="chico"
          className="bg-white! ring-hueso-400!"
          onClick={() => {
            guardarCausaAlumno(alumnoId, texto.trim());
            setGuardado(true);
          }}
        >
          Guardar lo que escribió
        </Boton>
        {guardado && (
          <span className="inline-flex items-center gap-1 text-xs text-lago-700">
            <Icono nombre="check" tamano={16} />
            Guardado en este navegador.
          </span>
        )}
      </div>
    </div>
  );
}
