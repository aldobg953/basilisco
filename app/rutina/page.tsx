// Visión universitaria: "Tu rutina de hoy" (una sola pantalla con datos ficticios de ./datos.ts).
import type { Metadata } from "next";
import { Rutina } from "./Rutina";
import "../papas/movimiento.css";

export const metadata: Metadata = { title: "Tu rutina de hoy · Sinapsis" };

export default function Page() {
  return <Rutina />;
}
