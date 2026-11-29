"use client";
// Motor del composer · marco tipo Shopify: barra lateral con los menús de la app y, abajo, las conversaciones.
// En celular la barra se vuelve un cajón y el área principal se queda con el composer fijo abajo.
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Icono, Logo } from "@/components/ui";

export type ItemMenu = {
  href: string;
  etiqueta: string;
  icono: string;
  activo: boolean;
  cuenta?: number;
};

export function Shell({
  menu,
  conversaciones,
  activaId,
  onAbrir,
  onNueva,
  pie,
  titulo,
  children,
}: {
  marca?: ReactNode;
  menu: ItemMenu[];
  conversaciones: { id: string; titulo: string }[];
  activaId: string | null;
  onAbrir: (id: string) => void;
  onNueva: () => void;
  pie?: ReactNode;
  titulo: string;
  children: ReactNode;
}) {
  const [abierto, setAbierto] = useState(false);

  useEffect(() => {
    if (!abierto) return;
    const cerrar = (e: KeyboardEvent) =>
      e.key === "Escape" && setAbierto(false);
    window.addEventListener("keydown", cerrar);
    return () => window.removeEventListener("keydown", cerrar);
  }, [abierto]);

  const enlace = (activo: boolean) =>
    `flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-[0.9375rem] transition-colors ${
      activo ? "bg-hueso-200 text-rey-950" : "text-granito-600 hover:bg-hueso-200/70 hover:text-rey-950"
    }`;

  const barra = (
    <nav aria-label="Menú" className="flex h-full flex-col px-3 py-4">
      <Link href="/panel" className="mb-5 px-2.5" aria-label="Sinapsis, ir al panel">
        <Logo className="text-[1.375rem]" />
      </Link>
      <button
        type="button"
        onClick={() => {
          onNueva();
          setAbierto(false);
        }}
        className="mb-2 flex w-full items-center gap-2.5 rounded-lg border border-hueso-300 bg-white px-2.5 py-1.5 text-[0.9375rem] text-rey-950 transition-colors hover:bg-hueso-200/70"
      >
        <Icono nombre="edit_note" tamano={20} className="text-[#2340c8]" />
        Nueva conversación
      </button>
      <ul className="space-y-0.5">
        {menu.map((m) => (
          <li key={m.href}>
            <Link
              href={m.href}
              onClick={() => setAbierto(false)}
              aria-current={m.activo ? "page" : undefined}
              className={enlace(m.activo)}
            >
              <Icono nombre={m.icono} relleno={m.activo} tamano={20} />
              <span className="flex-1">{m.etiqueta}</span>
              {m.cuenta ? (
                <span className="rounded-full bg-hueso-200 px-1.5 text-xs tabular-nums text-granito-600">
                  {m.cuenta}
                </span>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <p className="px-2.5 pt-5 pb-1.5 text-[0.8125rem] text-granito-500">Conversaciones</p>
        {conversaciones.length === 0 ? (
          <p className="px-2.5 py-1 text-[0.8125rem] text-granito-500">Aún no hay.</p>
        ) : (
          <ul className="space-y-0.5">
            {conversaciones.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => {
                    onAbrir(c.id);
                    setAbierto(false);
                  }}
                  className={`${enlace(c.id === activaId)} truncate`}
                >
                  <span className="truncate">{c.titulo}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {pie && <div className="mt-2 border-t border-hueso-300 px-2.5 pt-3">{pie}</div>}
      <p className="mt-4 px-2.5 text-xs text-granito-500">Datos ficticios para el demo</p>
    </nav>
  );

  return (
    <div className="vista-alumno cp-shell fixed inset-0 z-[60] flex overflow-hidden bg-[#ffffff] text-[#0e1740]">
      <aside className="hidden w-60 shrink-0 border-r border-hueso-300 bg-hueso-50 md:block">
        {barra}
      </aside>

      {abierto && (
        <div
          className="fixed inset-0 z-40 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menú"
        >
          <button
            type="button"
            aria-label="Cerrar menú"
            className="cp-velo absolute inset-0 bg-[#0e1740]/30"
            onClick={() => setAbierto(false)}
          />
          <div className="cp-cajon absolute inset-y-0 left-0 w-[84%] max-w-[300px] border-r border-hueso-300 bg-hueso-50 shadow-[0_1px_2px_rgb(0_0_0/0.08)]">
            {barra}
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 shrink-0 items-center gap-3 border-b border-[#e6e6e9] px-3 md:hidden">
          <button
            type="button"
            onClick={() => setAbierto(true)}
            aria-label="Abrir menú"
            className="grid size-9 place-items-center rounded-[6px] text-[#0e1740] hover:bg-[#f4f4f6]"
          >
            <Icono nombre="menu" tamano={22} />
          </button>
          <p className="min-w-0 flex-1 truncate text-[15px] font-medium">
            {titulo}
          </p>
          <button
            type="button"
            onClick={onNueva}
            aria-label="Nueva conversación"
            className="grid size-9 place-items-center rounded-[6px] text-[#2340c8] hover:bg-[#f4f4f6]"
          >
            <Icono nombre="edit_note" tamano={20} />
          </button>
        </header>
        <main className="relative flex min-h-0 flex-1 flex-col">
          {children}
        </main>
      </div>
    </div>
  );
}
