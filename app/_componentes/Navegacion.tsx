"use client";
// Barra lateral estilo ElevenLabs: lista plana con íconos, gris suave en el activo, sin bordes ni sombras.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icono } from "@/components/ui/Icono";
import { Logo } from "@/components/ui/Logo";

const CHAT = [
  { href: "/composer/universidad/paola", nombre: "Chat universidad", icono: "forum" },
  { href: "/composer/primaria/sofia", nombre: "Chat primaria", icono: "chat" },
];
const PRINCIPAL = [
  { href: "/panel", nombre: "Panel", icono: "home" },
  { href: "/clase", nombre: "Clase", icono: "mic" },
  { href: "/revision", nombre: "Revisión", icono: "document_scanner" },
  { href: "/grupo", nombre: "Grupo", icono: "group" },
  { href: "/fichas", nombre: "Fichas", icono: "print" },
];
const ALUMNO = [
  { href: "/papas", nombre: "Familias", icono: "family_restroom" },
  { href: "/rutina", nombre: "Rutina", icono: "fitness_center" },
  { href: "/universidad", nombre: "Universidad", icono: "school" },
];

const OTROS = [{ href: "/", nombre: "Inicio", icono: "landscape" }];

function Enlace({ href, nombre, icono }: { href: string; nombre: string; icono: string }) {
  const ruta = usePathname();
  const activo = href === "/" ? ruta === "/" : ruta === href || ruta.startsWith(href + "/");
  return (
    <Link
      href={href}
      aria-current={activo ? "page" : undefined}
      className={`flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[0.9375rem] transition-colors ${
        activo ? "bg-hueso-200 text-rey-950" : "text-granito-600 hover:bg-hueso-200/70 hover:text-rey-950"
      }`}
    >
      <Icono nombre={icono} relleno={activo} tamano={20} />
      {nombre}
    </Link>
  );
}

function Grupo({ titulo, enlaces }: { titulo?: string; enlaces: typeof PRINCIPAL }) {
  return (
    <div className="space-y-0.5">
      {titulo && <p className="px-2.5 pt-5 pb-1.5 text-[0.8125rem] text-granito-500">{titulo}</p>}
      {enlaces.map((e) => (
        <Enlace key={e.href} {...e} />
      ))}
    </div>
  );
}

/** El composer ocupa toda la pantalla y trae su propia barra: el cascarón se apaga por ruta, no por CSS. */
function enComposer(ruta: string) {
  return ruta === "/" || ruta.startsWith("/inicio") || ruta === "/composer" || ruta.startsWith("/composer/");
}

export function Navegacion() {
  if (enComposer(usePathname())) return null;
  return (
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-hueso-300 bg-hueso-50 px-3 py-4 md:flex print:hidden">
      <Link href="/panel" className="mb-5 px-2.5" aria-label="Sinapsis">
        <Logo className="text-[1.375rem]" />
      </Link>
      <Grupo titulo="Sinapsis para el alumno" enlaces={CHAT} />
      <Grupo titulo="Maestra" enlaces={PRINCIPAL} />
      <Grupo titulo="Alumnos y familias" enlaces={ALUMNO} />
      <div className="mt-auto">
        <Grupo enlaces={OTROS} />
        <p className="mt-4 px-2.5 text-xs text-granito-500">Datos ficticios para el demo</p>
      </div>
    </aside>
  );
}

/** Barra superior compacta para celular (la lateral se oculta bajo md). */
export function NavegacionMovil() {
  if (enComposer(usePathname())) return null;
  return (
    <nav className="flex items-center gap-1 overflow-x-auto border-b border-hueso-300 bg-white px-3 py-2 md:hidden print:hidden">
      <Link href="/panel" className="mr-2 shrink-0" aria-label="Sinapsis">
        <Logo className="text-lg" />
      </Link>
      {[...CHAT, ...PRINCIPAL, ...ALUMNO].map((e) => (
        <Link key={e.href} href={e.href} className="flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-sm text-granito-600 hover:bg-hueso-200">
          <Icono nombre={e.icono} tamano={18} />
          {e.nombre}
        </Link>
      ))}
    </nav>
  );
}
