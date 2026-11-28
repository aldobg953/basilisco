"use client";
// Lo que el alumno escribió sobre su error, capturado por el maestro antes de ver la hipótesis del modelo.
import { useState } from "react";
import { guardarCausaAlumno } from "@/app/_lib/vista";

type Props = { alumnoId: string; nombre: string; inicial: string };

export default function MetacognicionAlumno({ alumnoId, nombre, inicial }: Props) {
  const [texto, setTexto] = useState(inicial);
  const [guardado, setGuardado] = useState(false);

  return (
    <div className="rounded-lg border border-violet-200 bg-violet-50 p-3">
      <p className="text-sm font-semibold text-violet-800">Primero, con tus palabras: lo que escribió {nombre}</p>
      <p className="mt-1 text-xs text-slate-600">
        Primero se captura lo que escribió el alumno; después se compara con la hipótesis del modelo.
      </p>
      <label htmlFor="causa-alumno" className="mt-3 block text-sm text-slate-700">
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
        className="mt-1 w-full rounded border border-slate-300 bg-white p-2 text-sm"
      />
      <div className="mt-2 flex items-center gap-3">
        <button
          type="button"
          onClick={() => {
            guardarCausaAlumno(alumnoId, texto.trim());
            setGuardado(true);
          }}
          className="rounded-lg bg-violet-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-violet-700"
        >
          Guardar lo que escribió
        </button>
        {guardado && <span className="text-xs text-emerald-700">Guardado en este navegador.</span>}
      </div>
    </div>
  );
}
