import Link from "next/link";
import { EncabezadoPagina } from "@/components/ui";

export default function NinoNoEncontrado() {
  return (
    <div className="mx-auto max-w-[560px]">
      <EncabezadoPagina titulo="No encuentro a ese niño" />
      <Link href="/composer/primaria" className="mt-4 inline-block text-[15px] font-medium text-[#2340c8] hover:underline">
        Elegir mi nombre
      </Link>
    </div>
  );
}
