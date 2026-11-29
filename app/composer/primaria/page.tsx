// Entrada al composer primaria: el niño elige su nombre y entra a su práctica guiada.
import type { Metadata } from "next";
import Link from "next/link";
import { EncabezadoPagina, Icono } from "@/components/ui";
import { ALUMNOS, GRUPO } from "@/lib/grupo";

export const metadata: Metadata = { title: "Práctica · Sinapsis" };

export default function ComposerPrimaria() {
  return (
    <div className="mx-auto max-w-[720px]">
      <EncabezadoPagina contexto={`Primaria · ${GRUPO}`} titulo="Elige tu nombre" />
      <ul className="mt-6 grid gap-2">
        {ALUMNOS.map((a) => (
          <li key={a.id}>
            <Link
              href={`/composer/primaria/${a.id}`}
              className="flex min-h-14 items-center gap-3 rounded-[6px] border border-[#e6e6e9] bg-[#ffffff] px-4 py-3 hover:bg-[#f7f7f8]"
            >
              <span className="flex-1">
                <span className="block text-[16px] font-medium text-[#0e1740]">{a.nombre}</span>
                <span className="block text-[13px] text-[#4d586b]">{a.intereses.join(", ")}</span>
              </span>
              <Icono nombre="chevron_right" className="text-[#4d586b]" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
