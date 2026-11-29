"use client";
// Barra superior común (estilo ElevenLabs): migas a la izquierda, grupo y acción principal a la derecha.
// Las vistas del alumno y la familia (/papas, /rutina) tienen su propio encabezado y no la usan.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icono } from "@/components/ui/Icono";
import { ALUMNOS, GRUPO, GRUPO_UNI } from "@/lib/grupo";

const NOMBRES: Record<string, string> = {
  clase: "Clase",
  revision: "Revisión",
  grupo: "Grupo",
  fichas: "Fichas",
  universidad: "Universidad",
  semaforo: "Semáforo",
  tutoria: "Alerta temprana",
  expediente: "Expediente",
  estilo: "Guía de estilo",
  demo: "Guion del pitch",
};

function migas(ruta: string): { href: string; nombre: string }[] {
  const partes = ruta.split("/").filter(Boolean);
  const out = [{ href: "/panel", nombre: "Panel" }];
  let href = "";
  partes.forEach((p, i) => {
    href += `/${p}`;
    if (p === "panel") return;
    if (p === "alumno") return; // /alumno/<id> se muestra como el nombre del alumno
    const anterior = partes[i - 1];
    const nombre =
      anterior === "alumno"
        ? (ALUMNOS.find((a) => a.id === p) ?? GRUPO_UNI.alumnos.find((a) => a.id === p))?.nombre ?? p
        : (NOMBRES[p] ?? p);
    out.push({ href: anterior === "alumno" ? `${href}` : href, nombre });
  });
  return out;
}

export function BarraSuperior() {
  const ruta = usePathname();
  if (ruta === "/" || ruta.startsWith("/papas") || ruta.startsWith("/rutina") || ruta.startsWith("/inicio") || ruta.startsWith("/composer")) return null;
  const uni = ruta.startsWith("/universidad");
  const lista = migas(ruta);
  const grupo = uni ? `${GRUPO_UNI.materia}, ${GRUPO_UNI.grupo}` : `${GRUPO}, primaria`;

  return (
    <div className="sticky top-0 z-30 border-b border-hueso-300 bg-white/85 backdrop-blur print:hidden">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-6 md:px-10">
        <nav aria-label="Ruta" className="flex min-w-0 items-center gap-1.5 text-chico">
          {lista.map((m, i) => {
            const ultima = i === lista.length - 1;
            return (
              <span key={m.href + i} className="flex min-w-0 items-center gap-1.5">
                {i > 0 && <Icono nombre="chevron_right" tamano={16} className="text-granito-400" />}
                {ultima ? (
                  <span className="truncate font-medium text-rey-950">{m.nombre}</span>
                ) : (
                  <Link href={m.href} className="truncate text-granito-500 hover:text-rey-950">
                    {m.nombre}
                  </Link>
                )}
              </span>
            );
          })}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full bg-hueso-50 px-3 py-1.5 text-[0.8125rem] text-granito-600 ring-1 ring-inset ring-hueso-300 sm:inline-flex">
            <Icono nombre={uni ? "school" : "group"} tamano={16} />
            {grupo}
          </span>
          {!uni && ruta !== "/clase" && (
            <Link href="/clase" className="boton-plastico inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-chico font-medium">
              <Icono nombre="mic" tamano={18} />
              Grabar clase
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
