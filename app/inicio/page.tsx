import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Boton, CUADRANTES, GlifoCuadrante, Icono, cx } from "@/components/ui";
import type { Cuadrante } from "@/lib/tipos";
import { Rutina } from "./_Rutina";
import "./inicio.css";

export const metadata: Metadata = {
  title: "Sinapsis, un gimnasio para la mente",
  description:
    "El maestro graba la clase y fotografía las hojas; Sinapsis le dice quién entiende y quién solo lo parece. Hecho en Chihuahua.",
};

/** Logo propio de la portada: el de Marca.tsx pone aria-label en un span sin rol. */
function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={cx("tracking-[-0.03em] text-rey-600", className)}>
      <span className="font-extrabold">SI</span>
      <span className="font-normal">napsis</span>
    </span>
  );
}

const REPO = "https://github.com/aldobg953/basilisco";
const contenedor = "mx-auto w-full max-w-6xl px-6 md:px-10";
const titulo = "text-[2rem] leading-[1.08] font-normal tracking-[-0.035em] text-rey-950 sm:text-[2.75rem]";
const parrafo = "text-[1.0625rem] leading-relaxed text-granito-600";

const ENLACES = [
  { href: "#como", nombre: "Cómo funciona" },
  { href: "#voz-papel", nombre: "Voz y papel" },
  { href: "#privacidad", nombre: "Privacidad" },
  { href: "#preguntas", nombre: "Preguntas" },
];

/* ───────── Barra superior ───────── */
function Barra() {
  return (
    <header className="sticky top-0 z-40 border-b border-hueso-300 bg-white">
      <div className={cx(contenedor, "flex h-16 items-center justify-between gap-6")}>
        <Link href="/inicio" className="text-[1.5rem]" aria-label="Sinapsis, inicio">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Secciones">
          {ENLACES.map((e) => (
            <a key={e.href} href={e.href} className="rounded-full px-3 py-1.5 text-chico text-granito-600 transition-colors hover:bg-hueso-200 hover:text-rey-950">
              {e.nombre}
            </a>
          ))}
        </nav>
        <Boton href="/demo" tamano="normal">
          Ver el demo
        </Boton>
      </div>
    </header>
  );
}

/* ───────── Héroe: panel y misión armados con las piezas reales ───────── */
const MUESTRA: { q: Cuadrante; alumno: string }[] = [
  { q: "domina", alumno: "Sofía" },
  { q: "callado-bien", alumno: "Camila" },
  { q: "parece-que-entiende", alumno: "Mateo" },
  { q: "rezago-oculto", alumno: "Diego" },
];

function MaquetaPanel() {
  return (
    <div className="ini-entra relative mx-auto w-full max-w-[34rem] pb-24 sm:mb-24 sm:pb-0" style={{ ["--d" as string]: 0 }} role="img" aria-label="Vista de ejemplo del panel del maestro con los cuatro cuadrantes y una misión">
      <div className="rounded-tarjeta border border-hueso-300 bg-white p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <p className="text-[0.9375rem] font-semibold tracking-[-0.015em]">Fracciones en 3° B</p>
          <span className="rounded-full bg-hueso-200 px-2.5 py-0.5 text-xs text-granito-600">Datos de ejemplo</span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {MUESTRA.map(({ q, alumno }, i) => (
            <div key={q} className={cx("ini-pieza flex min-h-[7.5rem] flex-col justify-between rounded-tarjeta p-3.5", CUADRANTES[q].caja)} style={{ ["--d" as string]: i }}>
              <GlifoCuadrante cuadrante={q} tamano={28} />
              <div>
                <p className="text-[0.9375rem] font-semibold leading-tight">{alumno}</p>
                <p className="mt-0.5 text-[0.8125rem] leading-tight">{CUADRANTES[q].corto}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-dashed border-hueso-300 pt-3 text-[0.8125rem] text-granito-600">
          <span>Para mañana: Mateo y Diego</span>
          <span className="flex items-center gap-1 text-rey-600">
            <Icono nombre="description" tamano={16} /> Word listo
          </span>
        </div>
      </div>

      <div className="ini-ficha absolute right-3 bottom-0 w-[17.5rem] rounded-tarjeta bg-rey-900 p-4 text-white sm:-right-6 sm:-bottom-24 sm:w-[16.5rem]">
        <div className="flex items-center gap-3">
          <Image src="/misiones/sofia.jpg" alt="" width={44} height={44} priority sizes="44px" className="size-11 rounded-full object-cover" />
          <div className="min-w-0">
            <p className="truncate text-[0.9375rem] font-semibold tracking-[-0.015em]">La cola más larga</p>
            <p className="text-[0.8125rem] text-rey-200">Misión de Sofía, 15 min</p>
          </div>
        </div>
        <div className="mt-3 rounded-lg bg-white/10 p-2.5 text-[0.8125rem] leading-snug text-rey-100">
          Yo creo que me equivoqué porque…
          <span className="mt-2 block h-px bg-white/25" />
          <span className="mt-3 block h-px bg-white/25" />
        </div>
      </div>
    </div>
  );
}

function Heroe() {
  return (
    <section className={cx(contenedor, "grid items-center gap-14 pt-14 pb-20 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:pt-24 lg:pb-28")}>
      <div>
        <h1 className="text-[2.875rem] leading-[1.02] font-normal tracking-[-0.05em] text-rey-950 sm:text-[4.25rem]">
          <span className="ini-linea">
            <span style={{ ["--d" as string]: 0 }}>Un gimnasio</span>
          </span>
          <span className="ini-linea">
            <span className="text-rey-600" style={{ ["--d" as string]: 1 }}>
              para la mente.
            </span>
          </span>
        </h1>
        <p className="ini-entra mt-6 max-w-[34rem] text-[1.1875rem] leading-relaxed text-granito-600" style={{ ["--d" as string]: 1 }}>
          El maestro graba la clase y fotografía las hojas. Sinapsis le dice quién entiende y quién solo lo parece.
        </p>
        <div className="ini-entra mt-8 flex flex-wrap items-center gap-3" style={{ ["--d" as string]: 2 }}>
          <Boton href="/demo">Ver el demo</Boton>
          <Boton href="/" variante="secundario">
            Entrar al panel
          </Boton>
        </div>
      </div>
      <MaquetaPanel />
    </section>
  );
}

/* ───────── Franja "Funciona con" ───────── */
const FUNCIONA = [
  { icono: "mic", texto: "Voz de la clase" },
  { icono: "document_scanner", texto: "Hojas en papel" },
  { icono: "explore", texto: "Misiones fuera de la pantalla" },
  { icono: "description", texto: "Word para firmar" },
];

function Franja() {
  const grupo = (oculto: boolean) => (
    <ul className="ini-marquee-grupo" aria-hidden={oculto || undefined}>
      {FUNCIONA.map((f) => (
        <li key={f.texto} className="flex items-center gap-2.5 text-[0.9375rem] font-medium whitespace-nowrap text-granito-700">
          <Icono nombre={f.icono} tamano={22} className="text-rey-600" />
          {f.texto}
        </li>
      ))}
    </ul>
  );
  return (
    <section className="border-y border-hueso-300 bg-hueso-50 py-6" aria-label="Funciona con">
      <div className={cx(contenedor, "flex flex-col items-center gap-4 md:flex-row md:gap-8")}>
        <p className="shrink-0 text-chico text-granito-500">Funciona con</p>
        <div className="ini-marquee w-full min-w-0 flex-1">
          <div className="ini-marquee-pista">
            {grupo(false)}
            {grupo(true)}
            {grupo(true)}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────── Todo en un solo lugar + cómo funciona ───────── */
function Valor() {
  return (
    <section className={cx(contenedor, "py-20 sm:py-28")}>
      <div className="ini-rev max-w-3xl">
        <h2 className={titulo}>Lo que el maestro no alcanza a cruzar, Sinapsis lo cruza.</h2>
        <p className={cx(parrafo, "mt-5 max-w-2xl")}>
          En clase oye a los que hablan; en papel ve lo que escribieron. Con un grupo completo casi nunca hay tiempo de juntar las dos cosas para cada alumno.
        </p>
      </div>
    </section>
  );
}

function PasoVoz() {
  const alturas = [10, 22, 34, 16, 38, 26, 12, 30, 20, 36, 14, 24, 32, 18];
  return (
    <div className="ini-onda" aria-hidden>
      {alturas.map((h, i) => (
        <i key={i} style={{ height: h, ["--k" as string]: i }} />
      ))}
    </div>
  );
}

function PasoPapel() {
  return (
    <div className="space-y-2.5" aria-hidden>
      {[88, 100, 64].map((w, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="h-[3px] rounded bg-granito-300" style={{ width: `${w}%` }} />
          {i === 0 && <Icono nombre="check" tamano={18} className="text-lago-600" />}
        </div>
      ))}
    </div>
  );
}

function PasoSalida() {
  return (
    <ul className="space-y-2 text-[0.8125rem]" aria-hidden>
      {[
        ["assignment", "Diagnóstico por alumno"],
        ["explore", "Una misión de 15 min"],
        ["description", "Word para firmar"],
      ].map(([i, t]) => (
        <li key={t} className="flex items-center gap-2 rounded-lg bg-white px-2.5 py-1.5 text-granito-700 ring-1 ring-hueso-300">
          <Icono nombre={i} tamano={18} className="text-rey-600" />
          {t}
        </li>
      ))}
    </ul>
  );
}

function Como() {
  const pasos = [
    { n: 1, t: "Escucha la clase", d: "El celular graba. Un turno se le atribuye a un alumno solo si el maestro dijo su nombre.", v: <PasoVoz /> },
    { n: 2, t: "Revisa el papel", d: "Foto de las hojas a mano. El modelo propone aciertos y el tipo de error; el maestro confirma.", v: <PasoPapel /> },
    { n: 3, t: "Sale lo que cada alumno necesita", d: "Diagnóstico, una misión fuera de la pantalla y el papeleo listo para revisar y firmar.", v: <PasoSalida /> },
  ];
  return (
    <section id="como" className="border-t border-hueso-300 bg-hueso-50 py-20 sm:py-28">
      <div className={contenedor}>
        <h2 className={cx(titulo, "ini-rev")}>¿Cómo funciona?</h2>
        <ol className="mt-12 grid gap-5 md:grid-cols-3">
          {pasos.map((p) => (
            <li key={p.n} className="ini-rev flex flex-col rounded-tarjeta border border-hueso-300 bg-white p-6">
              <div className="flex h-24 items-center rounded-lg bg-hueso-50 px-5">
                <div className="w-full">{p.v}</div>
              </div>
              <p className="mt-6 text-[2rem] leading-none font-normal tracking-[-0.04em] text-rey-600 tabular">{p.n}</p>
              <h3 className="mt-3 text-[1.1875rem] font-semibold tracking-[-0.015em]">{p.t}</h3>
              <p className="mt-2 text-chico text-granito-600">{p.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────── El ciclo papel → datos → papel, contado con el scroll ───────── */
function Ciclo() {
  const ink = "bg-rey-600";
  return (
    <section id="ciclo" className="border-t border-hueso-300 bg-white" aria-labelledby="ciclo-titulo">
      <div className={cx(contenedor, "pt-20 sm:pt-28")}>
        <h2 id="ciclo-titulo" className={cx(titulo, "ini-rev max-w-3xl")}>
          Del papel a los datos, y de vuelta al papel.
        </h2>
      </div>
      <div className="ini-ciclo mt-10 pb-20 sm:pb-28">
        <div className="ini-ciclo-escena">
          <div className={cx(contenedor, "w-full")}>
            <ol className="ini-ciclo-actos">
              <li className="ini-acto ini-acto-1">
                <div>
                  <h3 className="text-[1.5rem] leading-tight font-semibold tracking-[-0.025em] sm:text-[1.875rem]">Entra lo que ya pasa en el aula.</h3>
                  <p className={cx(parrafo, "mt-3 max-w-md")}>Las hojas escritas a mano y la voz de la clase. El maestro no cambia su manera de dar clase.</p>
                </div>
                <div className="rounded-tarjeta border border-hueso-300 bg-hueso-50 p-5 sm:p-6">
                  <div className="flex items-center justify-between text-[0.8125rem] text-granito-500">
                    <span>Hoja de Mateo</span>
                    <span>3° B</span>
                  </div>
                  <p className="mt-4 text-[1.0625rem] font-medium">Compara 3/4 y 3/8</p>
                  <p className="mt-1 -rotate-1 text-[1.375rem] tracking-[-0.02em] text-rey-600 tabular">3/8 &gt; 3/4</p>
                  <p className="mt-5 text-chico text-granito-600">Yo creo que me equivoqué porque…</p>
                  <div className="mt-3 space-y-3.5" aria-hidden>
                    {[100, 82, 46].map((w, i) => (
                      <span key={i} className={cx("ini-trazo block h-[3px] rounded", ink)} style={{ width: `${w}%`, opacity: 0.8, ["--i" as string]: i }} />
                    ))}
                  </div>
                </div>
              </li>

              <li className="ini-acto ini-acto-2">
                <div>
                  <h3 className="text-[1.5rem] leading-tight font-semibold tracking-[-0.025em] sm:text-[1.875rem]">Se cruzan en un mapa de voz y papel.</h3>
                  <p className={cx(parrafo, "mt-3 max-w-md")}>Cada alumno cae en un cuadrante. Es una hipótesis para que el maestro la confirme.</p>
                </div>
                <div className="rounded-tarjeta border border-hueso-300 bg-white p-4 sm:p-5">
                  <div className="space-y-2 text-[0.8125rem]">
                    <p className="ini-turno rounded-lg bg-hueso-50 px-3 py-2 text-granito-600" style={{ ["--i" as string]: 0 }}>
                      <span className="font-semibold text-rey-950">Maestra</span> ¿Qué es más grande, 1/4 o 1/2?
                    </p>
                    <p className="ini-turno rounded-lg bg-rey-50 px-3 py-2 text-rey-900" style={{ ["--i" as string]: 1 }}>
                      <span className="font-semibold">Mateo</span> Un cuarto, porque cuatro es más que dos.
                    </p>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2.5">
                    {MUESTRA.map(({ q, alumno }, i) => (
                      <div key={q} className={cx("ini-celda flex min-h-[5.25rem] flex-col justify-between rounded-tarjeta p-3", CUADRANTES[q].caja)} style={{ ["--i" as string]: i }}>
                        <GlifoCuadrante cuadrante={q} tamano={22} />
                        <p className="text-[0.875rem] font-semibold leading-tight">{alumno}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </li>

              <li className="ini-acto ini-acto-3">
                <div>
                  <h3 className="text-[1.5rem] leading-tight font-semibold tracking-[-0.025em] sm:text-[1.875rem]">Y vuelve al papel, para el niño y para el maestro.</h3>
                  <p className={cx(parrafo, "mt-3 max-w-md")}>Una misión de 15 minutos con sus intereses, y el papeleo listo para revisar y firmar.</p>
                </div>
                <div className="rounded-tarjeta border border-hueso-300 bg-hueso-50 p-5 sm:p-6">
                  <div className="flex items-center justify-between">
                    <p className="text-[1.0625rem] font-semibold tracking-[-0.015em]">¿Qué pedazo es más grande?</p>
                    <Icono nombre="print" tamano={20} className="text-granito-500" />
                  </div>
                  <p className="mt-0.5 text-[0.8125rem] text-granito-500">Misión de Mateo, 15 min</p>
                  <ul className="mt-4 space-y-2.5 text-chico text-granito-700">
                    {["Pide a alguien de casa que parta un queso en dos y en cuatro.", "Dibuja los pedazos y márcalos.", "Escribe por qué crees que te equivocaste."].map((t, i) => (
                      <li key={t} className="ini-paso-ficha flex gap-2.5" style={{ ["--i" as string]: i }}>
                        <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border border-hueso-400 text-[0.6875rem] text-granito-500 tabular">{i + 1}</span>
                        {t}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 flex items-center justify-between border-t border-dashed border-hueso-300 pt-3 text-[0.8125rem] text-granito-500">
                    <span>Evidencia en papel</span>
                    <span className="flex items-center gap-1 text-rey-600">
                      <Icono nombre="draw" tamano={16} /> Firma del maestro
                    </span>
                  </div>
                </div>
              </li>
            </ol>
          </div>
          <div className={cx(contenedor, "ini-riel")} aria-hidden>
            <span className="ini-riel-1">Papel</span>
            <span className="ini-riel-pista">
              <i />
            </span>
            <span className="ini-riel-2">Datos</span>
            <span className="ini-riel-pista">
              <i />
            </span>
            <span className="ini-riel-3">Papel</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────── Voz × papel ───────── */
const ORDEN: Cuadrante[] = ["domina", "callado-bien", "parece-que-entiende", "rezago-oculto"];

function VozPapel() {
  return (
    <section id="voz-papel" className={cx(contenedor, "py-20 sm:py-28")}>
      <div className="ini-rev max-w-2xl">
        <h2 className={titulo}>Voz y papel, cruzados.</h2>
        <p className={cx(parrafo, "mt-4")}>Cada alumno cae en uno de cuatro cuadrantes. Es una hipótesis para el maestro, no una calificación.</p>
      </div>
      <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {ORDEN.map((q) => (
          <li key={q} className="ini-rev overflow-hidden rounded-tarjeta border border-hueso-300 bg-white">
            <div className="ini-par relative aspect-square overflow-hidden bg-hueso-100">
              <Image src={`/cuadrantes/${q}.jpg`} alt="" fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
            </div>
            <div className="p-5">
              <div className="flex items-center gap-2 text-rey-600">
                <GlifoCuadrante cuadrante={q} tamano={22} />
                <h3 className="text-[1.0625rem] font-semibold tracking-[-0.015em] text-rey-950">{CUADRANTES[q].etiqueta}</h3>
              </div>
              <p className="mt-2 text-chico text-granito-600">{CUADRANTES[q].coach}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ───────── Widget: la rutina de hoy ───────── */
const TRAMOS = [
  { t: "Pregunta a la costurera cómo mide la tela", hecho: true },
  { t: "Haz dos tiras de papel del mismo largo", hecho: true },
  { t: "Divide una en 4 partes y pinta 3", hecho: true },
  { t: "Divide la otra en 8 partes y pinta 3", hecho: true },
  { t: "Escribe > o < y cómo lo resolviste", hecho: false },
];

function RutinaHoy() {
  return (
    <section className="border-y border-hueso-300 bg-hueso-50 py-20 sm:py-28">
      <div className={cx(contenedor, "grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]")}>
        <div className="ini-rev">
          <h2 className={titulo}>Una misión a la vez, en papel y fuera de la pantalla.</h2>
          <p className={cx(parrafo, "mt-5 max-w-lg")}>
            Cada alumno recibe una misión con sus intereses, de unos 15 minutos y con materiales de casa. La evidencia vuelve en una hoja, no en una foto del niño.
          </p>
        </div>

        <Rutina>
          <div className="rounded-tarjeta border border-hueso-300 bg-white p-5 sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[1.1875rem] font-semibold tracking-[-0.015em]">La cola más larga</p>
                <p className="mt-0.5 text-chico text-granito-600">Misión de Sofía, 15 min</p>
              </div>
              <span className="shrink-0 rounded-full bg-hueso-200 px-2.5 py-0.5 text-xs text-granito-600">Datos de ejemplo</span>
            </div>

            <ol className="relative mt-6 space-y-4">
              <span className="ini-camino" aria-hidden>
                <i />
              </span>
              {TRAMOS.map((p, i) => (
                <li key={p.t} className="relative flex items-center gap-4" style={{ ["--i" as string]: i }}>
                  <span className={cx("ini-disco", !p.hecho && "ini-disco-pendiente")} style={{ ["--i" as string]: i }}>
                    {p.hecho ? (
                      <>
                        <i className="ini-disco-relleno" />
                        <Icono nombre="check" tamano={20} className="ini-disco-marca" />
                      </>
                    ) : (
                      <span className="text-[0.8125rem] font-medium tabular">{i + 1}</span>
                    )}
                  </span>
                  <span className={cx("text-chico", p.hecho ? "text-rey-950" : "text-granito-600")}>{p.t}</span>
                </li>
              ))}
            </ol>

            <div className="mt-6 border-t border-dashed border-hueso-300 pt-4">
              <div className="flex items-center justify-between text-[0.8125rem] text-granito-600">
                <span>4 de 5 tramos</span>
                <span>Falta uno</span>
              </div>
              <div className="ini-barra mt-2 h-2 overflow-hidden rounded-full bg-hueso-200" aria-hidden>
                <i />
              </div>
            </div>
          </div>
        </Rutina>
      </div>
    </section>
  );
}

/* ───────── Privacidad y pedagogía ───────── */
const PRIVACIDAD = [
  { icono: "lock", t: "El audio no se guarda", d: "Se procesa en memoria y se descarta." },
  { icono: "visibility", t: "Sin cámaras ni biometría", d: "Ni huella de voz. Un turno es de un alumno solo si el maestro dijo su nombre." },
  { icono: "group", t: "Sin rankings", d: "Ni marcadores públicos. El avance de cada alumno se compara con su propio punto de partida." },
  { icono: "draw", t: "El maestro firma", d: "El modelo propone; el maestro revisa y decide. Nunca pone la calificación final." },
];

function Privacidad() {
  return (
    <section id="privacidad" className="sobre-noche bg-rey-900 py-20 text-white sm:py-28">
      <div className={contenedor}>
        <h2 className="ini-rev max-w-2xl text-[2rem] leading-[1.08] font-normal tracking-[-0.035em] sm:text-[2.75rem]">Del sistema chino, el ciclo. No la vigilancia.</h2>
        <p className="ini-rev mt-4 max-w-2xl text-[1.0625rem] leading-relaxed text-rey-200">
          Papel, datos y papel, con el maestro al centro. Lo demás se quedó fuera.
        </p>
        <ul className="mt-12 grid gap-px overflow-hidden rounded-tarjeta bg-white/15 sm:grid-cols-2 lg:grid-cols-4">
          {PRIVACIDAD.map((p) => (
            <li key={p.t} className="bg-rey-900 p-6">
              <Icono nombre={p.icono} tamano={26} className="text-lago-300" />
              <h3 className="mt-4 text-[1.0625rem] font-semibold tracking-[-0.015em]">{p.t}</h3>
              <p className="mt-2 text-chico text-rey-200">{p.d}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const PEDAGOGIA = [
  { icono: "lightbulb", t: "Nunca da la respuesta", d: "Da pistas y ejercicios parecidos." },
  { icono: "help", t: "El error es una hipótesis", d: "El maestro la confirma, y puede responder “no sé”." },
  { icono: "edit_note", t: "El alumno escribe primero", d: "Antes de ver la hipótesis, anota por qué cree que se equivocó." },
  { icono: "explore", t: "Misiones de unos 15 minutos", d: "Fuera de la pantalla y con evidencia mínima en papel." },
];

function Pedagogia() {
  return (
    <section className={cx(contenedor, "grid items-center gap-12 py-20 sm:py-28 lg:grid-cols-[0.9fr_1.1fr]")}>
      <div className="ini-rev rounded-tarjeta border border-hueso-300 bg-hueso-50 p-6 sm:p-8">
        <p className="text-chico text-granito-500">Hoja del alumno</p>
        <p className="mt-3 text-[1.25rem] leading-snug tracking-[-0.02em]">Yo creo que me equivoqué porque…</p>
        <div className="mt-6 space-y-6" aria-hidden>
          <span className="block h-px bg-hueso-400" />
          <span className="block h-px bg-hueso-400" />
          <span className="block h-px w-2/3 bg-hueso-400" />
        </div>
      </div>
      <div className="ini-rev">
        <h2 className={titulo}>Entrena a pensar, no a copiar.</h2>
        <ul className="mt-8 space-y-5">
          {PEDAGOGIA.map((p) => (
            <li key={p.t} className="flex gap-4">
              <Icono nombre={p.icono} tamano={24} className="mt-0.5 shrink-0 text-rey-600" />
              <div>
                <h3 className="text-[1.0625rem] font-semibold tracking-[-0.015em]">{p.t}</h3>
                <p className="mt-0.5 text-chico text-granito-600">{p.d}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────── Primaria y universidad ───────── */
function Niveles() {
  return (
    <section className="border-t border-hueso-300 bg-hueso-50 py-20 sm:py-28">
      <div className={contenedor}>
        <h2 className={cx(titulo, "ini-rev")}>De la primaria a la universidad.</h2>
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          <article className="ini-rev overflow-hidden rounded-tarjeta border border-hueso-300 bg-white">
            <div className="relative aspect-[4/3] bg-hueso-100">
              <Image src="/misiones/diego.jpg" alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            </div>
            <div className="p-6">
              <h3 className="text-[1.25rem] font-semibold tracking-[-0.02em]">Primaria</h3>
              <p className="mt-2 text-chico text-granito-600">Un grupo de 3° con fracciones: panel del maestro, misiones por alumno y hojas para imprimir.</p>
              <Boton href="/" variante="fantasma" tamano="chico" className="-ml-3 mt-4">
                Ver el panel
              </Boton>
            </div>
          </article>
          <article className="ini-rev overflow-hidden rounded-tarjeta border border-hueso-300 bg-white">
            <div className="relative aspect-[4/3] bg-hueso-100">
              <Image src="/universidad/tutoria.jpg" alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            </div>
            <div className="p-6">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-[1.25rem] font-semibold tracking-[-0.02em]">Universidad, Cálculo I</h3>
                <span className="shrink-0 rounded-full bg-hueso-200 px-2.5 py-0.5 text-xs text-granito-600">Datos de ejemplo</span>
              </div>
              <p className="mt-2 text-chico text-granito-600">Alerta temprana para tutoría y una ruta de complemento por alumno, con un grupo ficticio.</p>
              <Boton href="/universidad" variante="fantasma" tamano="chico" className="-ml-3 mt-4">
                Ver Universidad
              </Boton>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

/* ───────── Problema: una sola cifra, con su fuente ───────── */
function Problema() {
  return (
    <section className={cx(contenedor, "grid items-center gap-12 py-20 sm:py-28 lg:grid-cols-2")}>
      <div className="ini-rev">
        <p className="text-[4.5rem] leading-none font-normal tracking-[-0.055em] text-rey-600 tabular sm:text-[6rem]">63.7%</p>
        <p className="mt-5 max-w-md text-[1.1875rem] leading-snug tracking-[-0.01em]">
          de los alumnos de 6° de primaria en Chihuahua quedó en el nivel insuficiente en matemáticas.
        </p>
        <p className="mt-4 max-w-md text-xs text-granito-500">
          PLANEA 2018, resultados de Chihuahua, p. 42 (INEE y Mejoredu). El dato es de 2018; el nacional fue 59.1%.
        </p>
      </div>
      <div className="ini-rev">
        <h2 className={titulo}>Una sola cabeza para todo el grupo.</h2>
        <p className={cx(parrafo, "mt-5")}>
          Se le escapan dos casos: el alumno que participa y parece que entiende, pero en la hoja falla siempre en lo mismo, y el callado que sí entiende y nadie lo nota. Encima, el maestro llena a mano la planeación y los reportes.
        </p>
      </div>
    </section>
  );
}

/* ───────── Preguntas ───────── */
const PREGUNTAS = [
  {
    q: "¿Qué pasa con la voz de los niños?",
    r: "El audio se procesa en memoria y nosotros no lo guardamos. No hay huella de voz ni cámaras. El demo usa solo datos ficticios; con niños reales harían falta aviso de privacidad y consentimiento del tutor.",
  },
  {
    q: "¿Y si el modelo se equivoca con un alumno?",
    r: "El modelo no pone calificaciones finales. Propone, y el maestro revisa y firma. El tipo de error es una hipótesis que el maestro confirma, con la opción “no sé”.",
  },
  {
    q: "¿Es otra pantalla para los niños?",
    r: "No. La pantalla es del maestro, para revisar y firmar. Las misiones se hacen en casa o en la calle, y la evidencia vuelve en papel.",
  },
  {
    q: "¿No es copiar un modelo de vigilancia?",
    r: "Del modelo chino tomamos el ciclo papel, datos y papel, y al maestro como centro. Dejamos fuera lo que sí es vigilancia: cámaras, biometría y rankings.",
  },
  {
    q: "¿Por qué no le dan la respuesta al niño?",
    r: "En un estudio con casi mil alumnos de preparatoria en Turquía, quienes usaron un tutor que daba respuestas rindieron 17% peor en el examen sin ayuda. Con pistas diseñadas por el maestro ese daño casi desapareció. Por eso Sinapsis da pistas.",
  },
  {
    q: "¿Funciona sin internet?",
    r: "Hoy no. Grabar, leer hojas y generar el diagnóstico usan modelos en la nube. Si falla la red, el demo tiene una clase y unas hojas de ejemplo de respaldo.",
  },
];

function Preguntas() {
  return (
    <section id="preguntas" className="border-t border-hueso-300 bg-hueso-50 py-20 sm:py-28">
      <div className={cx(contenedor, "grid gap-10 lg:grid-cols-[0.8fr_1.2fr]")}>
        <h2 className={cx(titulo, "ini-rev")}>Preguntas frecuentes</h2>
        <div className="ini-faq divide-y divide-hueso-300 border-y border-hueso-300">
          {PREGUNTAS.map((p) => (
            <details key={p.q} className="group py-1">
              <summary className="flex items-center justify-between gap-4 py-4 text-[1.0625rem] font-medium tracking-[-0.015em]">
                {p.q}
                <Icono nombre="expand_more" tamano={24} className="ini-faq-mas shrink-0 text-granito-500" />
              </summary>
              <p className="pr-10 pb-4 text-chico text-granito-600">{p.r}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────── Cierre y pie ───────── */
function Cierre() {
  return (
    <section className={cx(contenedor, "py-24 text-center sm:py-32")}>
      <h2 className="ini-rev mx-auto max-w-3xl text-[2.5rem] leading-[1.04] font-normal tracking-[-0.05em] sm:text-[4rem]">
        Tu clase ya dice
        <br />
        <span className="text-rey-600">lo que cada alumno necesita.</span>
      </h2>
      <div className="ini-rev mt-10 flex flex-col items-center gap-3">
        <Boton href="/demo" className="h-12 px-7 text-[1rem]">
          Ver el demo
        </Boton>
        <Boton href="/" variante="fantasma">
          Entrar al panel
        </Boton>
      </div>
    </section>
  );
}

function Pie() {
  const col = "space-y-2.5 text-chico";
  const enlace = "text-granito-600 transition-colors hover:text-rey-600";
  return (
    <footer className="border-t border-hueso-300 bg-hueso-50">
      <div className={cx(contenedor, "grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]")}>
        <div>
          <Logo className="text-[1.5rem]" />
          <p className="mt-3 max-w-xs text-chico text-granito-600">Un gimnasio para la mente. Hecho en Chihuahua, México.</p>
        </div>
        <ul className={col}>
          <li className="font-semibold">Producto</li>
          {ENLACES.map((e) => (
            <li key={e.href}>
              <a href={e.href} className={enlace}>
                {e.nombre}
              </a>
            </li>
          ))}
        </ul>
        <ul className={col}>
          <li className="font-semibold">Demo</li>
          <li><Link href="/" className={enlace}>Panel del maestro</Link></li>
          <li><Link href="/clase" className={enlace}>Escuchar la clase</Link></li>
          <li><Link href="/revision" className={enlace}>Revisar hojas</Link></li>
          <li><Link href="/universidad" className={enlace}>Universidad</Link></li>
        </ul>
        <ul className={col}>
          <li className="font-semibold">Proyecto</li>
          <li>Equipo Basilisco: Aldo, Walter y Jorge</li>
          <li>Track SI for the Real World</li>
          <li>
            <a href={REPO} target="_blank" rel="noreferrer" className={cx(enlace, "inline-flex items-center gap-1")}>
              Repositorio en GitHub <Icono nombre="open_in_new" tamano={16} />
            </a>
          </li>
        </ul>
      </div>
      <div className="border-t border-hueso-300">
        <p className={cx(contenedor, "py-5 text-xs text-granito-500")}>Super Intelligence Hackathon Chihuahua 2026. Todos los datos de alumnos son ficticios.</p>
      </div>
    </footer>
  );
}

export default function Inicio() {
  return (
    <div className="ini bg-white text-rey-950">
      <Barra />
      <main>
        <Heroe />
        <Franja />
        <Valor />
        <Como />
        <Ciclo />
        <VozPapel />
        <RutinaHoy />
        <Privacidad />
        <Pedagogia />
        <Niveles />
        <Problema />
        <Preguntas />
        <Cierre />
      </main>
      <Pie />
    </div>
  );
}
