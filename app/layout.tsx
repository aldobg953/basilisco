import type { Metadata } from "next";
import { Suspense } from "react";
import { Navegacion, NavegacionMovil } from "./_componentes/Navegacion";
import { BarraSuperior } from "./_componentes/BarraSuperior";
import { Geist_Mono, Inter } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

// Inter de Google Fonts (https://fonts.google.com/specimen/Inter). next/font la descarga al compilar
// y la sirve desde la app: no depende de la red del lugar durante el demo.
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
// Material Symbols Rounded (Google Fonts, Apache 2.0) · Fill 0–1 · Weight 400 · Grade 0 · Optical size 24.
// Servida desde la app. display "block" evita que se vea el nombre del ícono mientras carga.
const iconos = localFont({
  src: "./fonts/material-symbols-rounded.woff2",
  variable: "--font-iconos",
  display: "block",
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  metadataBase: new URL("https://sinapsis-green.vercel.app"),
  title: "Sinapsis · Un gimnasio para la mente",
  description: "Super Intelligence para el aula real: voz y papel entran, salen diagnóstico, misiones y papeleo.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-MX" className={`${inter.variable} ${geistMono.variable} ${iconos.variable} h-full antialiased`}>
      <body className="min-h-full bg-white text-rey-950">
        <div className="flex min-h-screen">
          <Suspense fallback={<div className="hidden w-60 shrink-0 border-r border-hueso-300 bg-hueso-50 md:block" />}>
            <Navegacion />
          </Suspense>
          <div className="flex min-w-0 flex-1 flex-col">
            <Suspense fallback={null}>
              <NavegacionMovil />
            </Suspense>
            <Suspense fallback={null}>
              <BarraSuperior />
            </Suspense>
            <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10 md:px-10 print:max-w-none print:p-0">{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}
