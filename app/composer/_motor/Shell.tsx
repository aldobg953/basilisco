"use client";
// Motor del composer · marco tipo Shopify: barra lateral con los menús de la app y, abajo, las conversaciones.
// En celular la barra se vuelve un cajón y el área principal se queda con el composer fijo abajo.
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Icono } from "@/components/ui";

export type ItemMenu = {
  href: string;
  etiqueta: string;
  icono: string;
  activo: boolean;
  cuenta?: number;
};

function Hamburguesa() {
  return (
    <span aria-hidden className="grid gap-[4px]">
      <span className="block h-[2px] w-[18px] rounded bg-current" />
      <span className="block h-[2px] w-[18px] rounded bg-current" />
      <span className="block h-[2px] w-[18px] rounded bg-current" />
    </span>
  );
}

export function Shell({
  marca,
  menu,
  conversaciones,
  activaId,
  onAbrir,
  onNueva,
  pie,
  titulo,
  children,
}: {
  marca: ReactNode;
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

  const barra = (
    <nav aria-label="Menú" className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 pt-4 pb-3">
        {marca}
      </div>
      <div className="px-3">
        <button
          type="button"
          onClick={() => {
            onNueva();
            setAbierto(false);
          }}
          className="mb-2 flex w-full items-center gap-2 rounded-[6px] border border-[#e6e6e9] bg-[#ffffff] px-3 py-2 text-[14px] font-medium text-[#0e1740] hover:bg-[#f4f4f6]"
        >
          <Icono nombre="edit_note" tamano={18} className="text-[#2340c8]" />
          Nueva conversación
        </button>
        <ul className="grid gap-0.5">
          {menu.map((m) => (
            <li key={m.href}>
              <Link
                href={m.href}
                onClick={() => setAbierto(false)}
                aria-current={m.activo ? "page" : undefined}
                className={`flex items-center gap-2.5 rounded-[6px] px-3 py-2 text-[14px] ${
                  m.activo
                    ? "bg-[#ffffff] font-medium text-[#0e1740] shadow-[0_0_0_1px_#e6e6e9]"
                    : "text-[#3c4555] hover:bg-[#ececef]"
                }`}
              >
                <Icono
                  nombre={m.icono}
                  relleno={m.activo}
                  tamano={18}
                  className={m.activo ? "text-[#2340c8]" : "text-[#4d586b]"}
                />
                <span className="flex-1">{m.etiqueta}</span>
                {m.cuenta ? (
                  <span className="rounded-full bg-[#ececef] px-1.5 text-[12px] tabular-nums text-[#3c4555]">
                    {m.cuenta}
                  </span>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-5 min-h-0 flex-1 overflow-y-auto px-3 pb-3">
        <p className="px-3 pb-1 text-[12px] font-medium text-[#4d586b]">
          Conversaciones
        </p>
        {conversaciones.length === 0 ? (
          <p className="px-3 py-1 text-[13px] text-[#8a93a3]">Aún no hay.</p>
        ) : (
          <ul className="grid gap-0.5">
            {conversaciones.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => {
                    onAbrir(c.id);
                    setAbierto(false);
                  }}
                  className={`block w-full truncate rounded-[6px] px-3 py-1.5 text-left text-[13px] ${
                    c.id === activaId
                      ? "bg-[#ffffff] font-medium text-[#0e1740] shadow-[0_0_0_1px_#e6e6e9]"
                      : "text-[#3c4555] hover:bg-[#ececef]"
                  }`}
                >
                  {c.titulo}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {pie && <div className="border-t border-[#e6e6e9] px-4 py-3">{pie}</div>}
    </nav>
  );

  return (
    <div className="vista-alumno cp-shell fixed inset-0 z-[60] flex overflow-hidden bg-[#ffffff] text-[#0e1740]">
      <aside className="hidden w-[256px] shrink-0 border-r border-[#e6e6e9] bg-[#f7f7f8] md:block">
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
          <div className="cp-cajon absolute inset-y-0 left-0 w-[84%] max-w-[300px] bg-[#f7f7f8] shadow-[0_1px_2px_rgb(0_0_0/0.08)]">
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
            <Hamburguesa />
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
