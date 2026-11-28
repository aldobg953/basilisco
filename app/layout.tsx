import { Icono } from "@/components/ui/Icono";
import type { Metadata } from "next";
import Link from "next/link";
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
  title: "Sinapsis · Un gimnasio para la mente",
  description: "Super Intelligence para el aula real: voz y papel entran, salen diagnóstico, misiones y papeleo.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-MX" className={`${inter.variable} ${geistMono.variable} ${iconos.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <header className="border-b border-slate-200 bg-white print:hidden">
          <nav className="mx-auto flex max-w-6xl items-center gap-6 px-6 py-3">
            <Link href="/" className="text-2xl tracking-[-0.03em] text-rey-600" aria-label="Sinapsis">
              <span className="font-extrabold">SI</span>
              <span className="font-light">napsis</span>
            </Link>
            <Link href="/" className="text-sm text-slate-600 hover:text-slate-900">Panel</Link>
            <Link href="/clase" className="text-sm text-slate-600 hover:text-slate-900"><Icono nombre="mic" /> Clase</Link>
            <Link href="/revision" className="text-sm text-slate-600 hover:text-slate-900"><Icono nombre="document_scanner" /> Revisión</Link>
            <Link href="/grupo" className="text-sm text-slate-600 hover:text-slate-900"><Icono nombre="group" /> Grupo</Link>
            <Link href="/universidad" className="text-sm text-slate-600 hover:text-slate-900"><Icono nombre="school" /> Universidad</Link>
            <Link href="/demo" className="text-sm text-slate-600 hover:text-slate-900"><Icono nombre="play_circle" /> Demo</Link>
            <span className="ml-auto text-xs text-slate-400">Un gimnasio para la mente</span>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8 print:max-w-none print:p-0">{children}</main>
        <footer className="border-t border-slate-200 bg-white print:hidden">
          <p className="mx-auto max-w-6xl px-6 py-3 text-xs text-slate-400">
            Privacidad por diseño: el audio no se guarda · sin huella de voz, cámaras ni biometría · sin rankings · la maestra
            revisa y firma · datos ficticios en el demo.
          </p>
        </footer>
      </body>
    </html>
  );
}
