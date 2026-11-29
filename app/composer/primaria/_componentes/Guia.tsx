"use client";
// Práctica guiada de primaria: el motor del composer (Shell + Conversacion) con un guion de chips.
// No hay campo de texto ni red: la conversación la arma el guion en el navegador.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icono } from "@/components/ui";
import "@/app/composer/_motor/composer.css";
import { Shell } from "@/app/composer/_motor/Shell";
import { Conversacion } from "@/app/composer/_motor/Conversacion";
import type { Bloque, Conversacion as Conv, Turno } from "@/app/composer/_motor/protocolo";
import { nuevoId } from "@/app/composer/_motor/protocolo";
import { avanzar, chipsDe, iniciar, type Chip, type Entrada, type Estado } from "../_lib/guion";

type Alumno = { id: string; nombre: string; intereses: string[] };

const aTurno = (rol: Turno["rol"], bloques: Bloque[]): Turno => ({ id: nuevoId(), rol, bloques });
const txt = (texto: string): Bloque => ({ tipo: "texto", texto });

function Logo() {
  return (
    <span className="text-[20px] tracking-[-0.03em] text-[#2340c8]" aria-label="Sinapsis">
      <span className="font-extrabold">SI</span>
      <span className="font-normal">napsis</span>
    </span>
  );
}

function Tarjeta({ icono, etiqueta, children }: { icono: string; etiqueta: string; children: ReactNode }) {
  return (
    <div className="rounded-[10px] border border-[#e6e6e9] bg-[#f7f7f8] px-4 py-3">
      <p className="flex items-center gap-1.5 text-[12px] font-medium text-[#4d586b]">
        <Icono nombre={icono} tamano={16} className="text-[#2340c8]" />
        {etiqueta}
      </p>
      <div className="mt-1.5 text-[15px] leading-relaxed">{children}</div>
    </div>
  );
}

const RESULTADO_TEXTO: Record<string, string> = {
  bien: "Bien",
  casi: "Casi",
  "lo vemos en clase": "Lo vemos en clase",
};

function pintar(componente: string, props: Record<string, unknown>): ReactNode {
  const s = (k: string) => String(props[k] ?? "");
  switch (componente) {
    case "ejercicio":
      return <Tarjeta icono="fitness_center" etiqueta="Ejercicio">{s("enunciado")}</Tarjeta>;
    case "resultado":
      return (
        <p className="text-[15px]">
          <span className="text-[#4d586b]">Cómo te salió: </span>
          <span className="font-medium">{RESULTADO_TEXTO[s("resultado")] ?? s("resultado")}</span>
        </p>
      );
    case "marca":
      return (
        <Tarjeta icono="flag" etiqueta="Mi marca de hoy">
          <p>Hoy: {s("hoy")}</p>
          <p className="text-[#4d586b]">Lo que practicaste: {s("tipo")}</p>
        </Tarjeta>
      );
    case "mision":
      return (
        <div className="rounded-[10px] border border-[#e6e6e9] bg-[#ffffff] px-4 py-3">
          <p className="flex items-center gap-1.5 text-[12px] font-medium text-[#4d586b]">
            <Icono nombre="schedule" tamano={16} className="text-[#2340c8]" />
            Misión · unos {String(props.minutos ?? 15)} minutos, fuera de la pantalla
          </p>
          <p className="mt-1.5 text-[16px] font-medium">{s("titulo")}</p>
          <p className="mt-1 text-[14px] text-[#3c4555]">{s("evidencia")}</p>
        </div>
      );
    default:
      return null;
  }
}

const iconoDe = () => undefined;

export function Guia({ alumno, tipo, grado }: { alumno: Alumno; tipo: string; grado: number }) {
  const inicio = () => iniciar(alumno, grado, tipo);
  const [estado, setEstado] = useState<Estado>(() => inicio().estado);
  const [turnos, setTurnos] = useState<Turno[]>(() =>
    inicio().turnos.map((e: Entrada) => aTurno("sinapsis", e.bloques)),
  );
  const [enCurso, setEnCurso] = useState(false);
  const pendientes = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const lista = pendientes.current;
    return () => lista.forEach(clearTimeout);
  }, []);

  const conversacion: Conv = {
    id: `guia-${alumno.id}`,
    alumno: alumno.id,
    titulo: `Práctica de ${alumno.nombre}`,
    creada: "",
    actualizada: "",
    turnos,
    veredictos: {},
  };

  const chips: Chip[] = enCurso ? [] : chipsDe(estado);

  function reiniciar() {
    pendientes.current.forEach(clearTimeout);
    pendientes.current = [];
    const nuevo = inicio();
    setEstado(nuevo.estado);
    setTurnos(nuevo.turnos.map((e) => aTurno("sinapsis", e.bloques)));
    setEnCurso(false);
  }

  function tocar(chip: Chip) {
    if (enCurso) return;
    if (estado.paso === "fin") return reiniciar();
    const { estado: siguiente, turnos: respuesta } = avanzar(estado, chip);
    setEstado(siguiente);
    setTurnos((t) => [...t, aTurno("alumno", [txt(chip.dice)])]);
    if (respuesta.length === 0) return;
    setEnCurso(true);
    const t = setTimeout(() => {
      setTurnos((t0) => [...t0, ...respuesta.map((e) => aTurno("sinapsis", e.bloques))]);
      setEnCurso(false);
    }, 500);
    pendientes.current.push(t);
  }

  return (
    <Shell
      marca={<Logo />}
      menu={[
        { href: `/composer/primaria/${alumno.id}`, etiqueta: "Mi práctica", icono: "fitness_center", activo: true },
        { href: "/composer/primaria", etiqueta: "Elegir otro nombre", icono: "person_search", activo: false },
      ]}
      conversaciones={[{ id: conversacion.id, titulo: conversacion.titulo }]}
      activaId={conversacion.id}
      onAbrir={() => undefined}
      onNueva={reiniciar}
      titulo={`Práctica de ${alumno.nombre}`}
    >
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto">
          <Conversacion conversacion={conversacion} enCurso={enCurso} pintar={(c, p) => pintar(c, p)} iconoDe={iconoDe} />
        </div>
        <div className="flex flex-wrap justify-center gap-2 border-t border-[#e6e6e9] bg-[#ffffff] px-4 py-3">
          {chips.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => tocar(c)}
              className="min-h-11 rounded-full border border-[#e6e6e9] bg-[#ffffff] px-4 py-2 text-[15px] font-medium text-[#0e1740] hover:bg-[#f4f4f6]"
            >
              {c.etiqueta}
            </button>
          ))}
        </div>
      </div>
    </Shell>
  );
}
