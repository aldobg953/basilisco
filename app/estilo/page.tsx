import type { Metadata } from "next";
import {
  Boton,
  BotonSubir,
  Cargando,
  CUADRANTES,
  EncabezadoSeccion,
  EstadoVacio,
  FichaAlumno,
  FranjaMetricas,
  GlifoCuadrante,
  Icono,
  Insignia,
  Metrica,
  Progreso,
  Racha,
  Sierra,
  Skeleton,
  SkeletonTexto,
  Tarjeta,
  TarjetaEncabezado,
  Trama,
} from "@/components/ui";
import type { Cuadrante } from "@/lib/tipos";
import { DemoEdicion, DemoMenu, DemoTabs } from "./demos";

export const metadata: Metadata = {
  title: "Guía viva · Sinapsis",
  description: "Las piezas de interfaz de Sinapsis, juntas y listas para copiar.",
};


// Cuadrícula Voz × Papel: arriba mucha voz, abajo poca; izquierda papel flojo, derecha papel firme.
const MATRIZ: Array<{ q: Cuadrante; alumnos: string[] }> = [
  { q: "parece-que-entiende", alumnos: ["Valentina"] },
  { q: "domina", alumnos: ["Sofía", "Camila"] },
  { q: "rezago-oculto", alumnos: ["Diego"] },
  { q: "callado-bien", alumnos: ["Mateo"] },
];

function Muestra({ titulo, children, className }: { titulo: string; children: React.ReactNode; className?: string }) {
  return (
    <Tarjeta className={className}>
      <h3 className="mb-4 text-[0.9375rem] font-semibold tracking-[-0.015em] text-rey-950">{titulo}</h3>
      {children}
    </Tarjeta>
  );
}

export default function Estilo() {
  return (
    <div className="space-y-16 pb-16">
      {/* ───────── Portada ───────── */}
      <section className="relative isolate -mx-6 -mt-8 overflow-hidden border-b border-hueso-300 px-6 pt-14">
        <Trama desvanecer="esquina" opacidad={0.3} paso={5} grano className="-z-10" />
        <div className="max-w-3xl">
          <p className="etiqueta mb-4 text-lago-700">Guía viva</p>
          <h1 className="text-[3rem] leading-[0.95] font-light tracking-[-0.055em] text-rey-600 sm:text-[4.5rem]">
            Los detalles que hacen subir la cumbre.
          </h1>
          <p className="mt-5 max-w-[56ch] text-cuerpo text-granito-600">
            Cada pieza de Sinapsis en un solo lugar: tinta azul rey sobre papel hueso, la chispa verde solo como relleno y números
            tabulares. Copia de aquí; no reinventes.
          </p>
        </div>
        <div className="-mx-6 mt-6 -mb-px">
          <Sierra curvas={8} cumbre={0.78} titulo="Sierra Tarahumara con curvas de nivel" />
        </div>
      </section>

      {/* ───────── Mini panel 3° B ───────── */}
      <section className="space-y-6" aria-labelledby="panel-demo">
        <EncabezadoSeccion
          etiqueta="Panel de la maestra"
          titulo={
            <span id="panel-demo">
              <b className="font-semibold">3° B</b> · Fracciones
            </span>
          }
          descripcion="Tu grupo ya va subiendo. Hoy toca reforzar fracciones con Diego: habla poco y en la hoja se le atoran los cuartos."
          accion={
            <div className="flex flex-wrap items-center gap-2">
              <DemoTabs />
              <Boton variante="secundario" icono={<Icono nombre="download" />}>
                Planeación (Word)
              </Boton>
            </div>
          }
        />

        <FranjaMetricas titulo="Indicadores del grupo 3° B">
          <Metrica etiqueta="Hablaron en clase" valor={4} de={5} delta={{ valor: "+1", direccion: "sube", contra: "vs. la clase pasada" }} serie={[2, 3, 3, 4]} />
          <Metrica etiqueta="Hojas revisadas" valor={5} de={5} delta={{ valor: "completo", direccion: "igual" }} />
          <Metrica
            etiqueta="Misiones cumplidas"
            valor={12}
           
            ayuda="Misiones fuera de la pantalla que la familia marcó como hechas esta semana."
            delta={{ valor: "+4", direccion: "sube", contra: "esta semana" }}
            serie={[3, 5, 8, 12]}
          />
          <Metrica etiqueta="Minutos de palabra" valor={38} unidad="min" delta={{ valor: "−3", direccion: "baja", contra: "más repartidos" , positivo: true }} serie={[46, 44, 41, 38]} />
        </FranjaMetricas>

        <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
          {/* Voz × Papel */}
          <Tarjeta relleno="amplio">
            <TarjetaEncabezado
              titulo="Voz × Papel"
              detalle="Cruzamos lo que cada niño dice en clase con lo que deja en la hoja."
              accion={<DemoMenu />}
            />
            <div className="mt-5 grid grid-cols-[auto_1fr] gap-x-3">
              <div aria-hidden="true" className="flex flex-col items-center justify-between pt-2 pb-8 text-[0.6875rem] text-granito-600">
                <span className="rotate-180 [writing-mode:vertical-rl]">Mucha voz ↑</span>
                <span className="rotate-180 [writing-mode:vertical-rl]">Poca voz</span>
              </div>
              <div>
                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {MATRIZ.map(({ q, alumnos }) => {
                    const c = CUADRANTES[q];
                    return (
                      <li key={q} className={`relative rounded-tarjeta p-4 ${c.caja}`}>
                        {q === "rezago-oculto" && (
                          <span className="absolute -top-2.5 right-3 rounded-[3px] bg-ambar-700 px-1.5 py-0.5 text-[0.625rem] font-semibold tracking-[0.12em] text-hueso-50 uppercase">
                            Empezar aquí
                          </span>
                        )}
                        <p className={`flex items-center gap-2 text-[0.9375rem] font-semibold ${c.titulo}`}>
                          <GlifoCuadrante cuadrante={q} tamano={18} />
                          {c.etiqueta}
                        </p>
                        <p className="mt-1 text-[0.8125rem] leading-snug opacity-90">{c.coach}</p>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {alumnos.map((a) => (
                            <FichaAlumno key={a} nombre={a} tono={c.ficha} />
                          ))}
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <div aria-hidden="true" className="mt-3 flex justify-between text-[0.6875rem] text-granito-600">
                  <span>← Papel flojo</span>
                  <span>Papel firme →</span>
                </div>
              </div>
            </div>
          </Tarjeta>

          {/* Misión */}
          <Tarjeta tono="noche" relleno="ninguno" className="flex flex-col">
            <Trama tono="hueso" desvanecer="esquina" opacidad={0.18} grano={false} />
            <div className="relative p-6 pb-0">
              <p className="etiqueta text-lago-300">Misión para Diego</p>
              <h3 className="mt-3 text-2xl leading-tight font-light tracking-[-0.025em] text-hueso-50">
                Parte una tortilla <b className="font-semibold">en cuartos</b>
              </h3>
              <p className="mt-2 text-chico text-rey-200">Fuera de la pantalla: en la cocina, con quien le ayude a hacer de comer. 10 minutos.</p>
              <div className="mt-3 flex gap-1.5">
                <Insignia tono="lago">Le gusta: cocinar</Insignia>
                <Insignia tono="noche">Vie 29 nov</Insignia>
              </div>
            </div>
            <Sierra tono="noche" ruta progreso={0.66} chispa="animada" curvas={5} cumbre={0.82} semilla={5} className="mt-2" titulo="Ruta de la misión: tramo 3 de 4" />
            <div className="relative m-2 mt-0 rounded-[3px] bg-hueso-50 p-4 text-rey-950">
              <Progreso etiqueta="Tramo 3 de 4" detalle="75 %" valor={3} max={4} />
              <ol className="mt-4 space-y-2 text-[0.8125rem]">
                {[
                  ["Dobla la tortilla a la mitad", "listo"],
                  ["Dóblala otra vez", "listo"],
                  ["Córtala y nombra cada ¼", "aquí"],
                  ["Cuéntaselo a tu familia", ""],
                ].map(([paso, estado], k) => (
                  <li key={paso} className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className={`tabular grid size-5 shrink-0 place-items-center text-[0.75rem] font-semibold ${
                        estado === "listo" ? "text-lago-700" : estado === "aquí" ? "rounded-full bg-rey-600 text-hueso-50" : "text-granito-500"
                      }`}
                    >
                      {estado === "listo" ? <Icono nombre="check" tamano={18} /> : k + 1}
                    </span>
                    <span className={estado === "aquí" ? "font-semibold" : estado === "listo" ? "text-granito-600" : ""}>{paso}</span>
                    {estado && (
                      <span className={`ml-auto text-xs font-medium ${estado === "listo" ? "text-lago-700" : "text-rey-600"}`}>
                        {estado === "listo" ? "Listo" : "Vas aquí"}
                      </span>
                    )}
                  </li>
                ))}
              </ol>
              <div className="mt-4 border-t border-dashed border-hueso-300 pt-4">
                <BotonSubir />
              </div>
            </div>
          </Tarjeta>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Tarjeta>
            <Racha
              titulo="Rutina de Diego"
              racha={2}
              dias={[
                { dia: "L", fecha: 25, estado: "fallo" },
                { dia: "M", fecha: 26, estado: "hecho" },
                { dia: "Mi", fecha: 27, estado: "hecho" },
                { dia: "J", fecha: 28, estado: "hoy" },
                { dia: "V", fecha: 29, estado: "pendiente" },
              ]}
            />
            <p className="mt-4 text-[0.8125rem] text-granito-600">Ya casi, Diego. Un tramo más y llegas a la cumbre.</p>
          </Tarjeta>
          <Tarjeta>
            <TarjetaEncabezado titulo="Antes de firmar" detalle="Corrige lo que no te cuadre. Tú decides; Sinapsis solo propone." />
            <div className="mt-3 -mx-3">
              <DemoEdicion />
            </div>
          </Tarjeta>
        </div>
      </section>

      {/* ───────── Primitivas ───────── */}
      <section className="space-y-6">
        <EncabezadoSeccion
          etiqueta="Primitivas"
          titulo="Piezas sueltas"
          descripcion="Importa todo desde @/components/ui. Cada pieza tiene foco visible, nombres accesibles y respeta reducir movimiento."
        />

        <div className="grid gap-6 lg:grid-cols-2">
          <Muestra titulo="Botón">
            <div className="flex flex-wrap items-center gap-3">
              <Boton>Subir mi primera clase</Boton>
              <Boton variante="secundario">Ver el panel</Boton>
              <Boton variante="fantasma">Saltar</Boton>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Boton tamano="chico">Chico</Boton>
              <Boton tamano="chico" variante="secundario" cargando>
                Leyendo hojas…
              </Boton>
              <Boton tamano="chico" variante="secundario" disabled>
                Deshabilitado
              </Boton>
              <Boton tamano="chico" variante="fantasma" href="/">
                Enlace al panel
              </Boton>
            </div>
          </Muestra>

          <Muestra titulo="Insignias, íconos de estilo y fichas">
            <div className="flex flex-wrap items-center gap-2">
              <Insignia>Borrador</Insignia>
              <Insignia tono="rey">En revisión</Insignia>
              <Insignia tono="lago">Firmado</Insignia>
              <Insignia tono="solido">Voz × Papel</Insignia>
              <Insignia tono="rey">Esta semana</Insignia>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {(Object.keys(CUADRANTES) as Cuadrante[]).map((q) => (
                <Insignia key={q} cuadrante={q}>
                  {CUADRANTES[q].corto}
                </Insignia>
              ))}
            </div>
            <ul className="mt-6 grid grid-cols-4 gap-3 border-t border-hueso-300 pt-5" aria-label="Íconos de estilo de alumno">
              {(Object.keys(CUADRANTES) as Cuadrante[]).map((q) => (
                <li key={q} className="flex flex-col items-center gap-2 text-center">
                  <GlifoCuadrante cuadrante={q} tamano={40} className={CUADRANTES[q].titulo === "text-hueso-50" ? "text-rey-600" : CUADRANTES[q].titulo} />
                  <span className="text-[0.6875rem] leading-tight text-granito-600">{CUADRANTES[q].etiqueta}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap gap-2">
              <FichaAlumno nombre="Sofía" />
              <FichaAlumno nombre="Mateo" tono="lago" />
              <FichaAlumno nombre="Diego" tono="rezago" />
            </div>
          </Muestra>

          <Muestra titulo="Progreso: lo que falta, achurado">
            <div className="space-y-4">
              <Progreso etiqueta="Misiones de la semana" detalle="12 de 20" valor={12} max={20} />
              <Progreso etiqueta="Hojas leídas" detalle="3 de 5" valor={3} max={5} tono="rey" />
              <Progreso etiqueta="Diego, fracciones" detalle="1 de 4" valor={1} max={4} tono="rezago" />
            </div>
          </Muestra>

          <Muestra titulo="Métrica suelta y barra de pestañas">
            <Metrica sola etiqueta="Alumnos sin hablar" valor={1} de={5} delta={{ valor: "−2", direccion: "baja", positivo: true, contra: "vs. el lunes" }} className="-mx-5 -mt-4 mb-2" />
            <DemoTabs flotante />
          </Muestra>

          <Muestra titulo="Carga">
            <Cargando texto="Leyendo las hojas del grupo">
              <div className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-1/3" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
              <SkeletonTexto className="mt-4" lineas={3} />
            </Cargando>
            <p className="mt-4 text-xs text-granito-500">Leyendo 5 hojas… suele tardar 20 segundos.</p>
          </Muestra>

          <Muestra titulo="Estado vacío compacto">
            <EstadoVacio
              compacto
              titulo="Aún no hay hojas de esta clase"
              descripcion="Tómales foto al terminar; con 3 basta para empezar."
              accion={
                <Boton tamano="chico" variante="secundario">
                  Subir fotos
                </Boton>
              }
            />
          </Muestra>
        </div>

        <EstadoVacio
          titulo="Todavía no hay clases grabadas"
          descripcion="Graba 10 minutos de tu clase de mañana. Sinapsis te dice quién necesita un empujón y te deja el papeleo listo."
          accion={<Boton>Grabar mi primera clase</Boton>}
          accionSecundaria={<Boton variante="fantasma">Ver un ejemplo</Boton>}
        />

        <div className="grid gap-6 md:grid-cols-3">
          <Muestra titulo="Trama fina" className="relative h-40 overflow-hidden">
            <Trama paso={4} opacidad={0.35} desvanecer="radial" />
          </Muestra>
          <Muestra titulo="Trama gruesa" className="relative h-40 overflow-hidden">
            <Trama paso={8} opacidad={0.3} desvanecer="abajo" />
          </Muestra>
          <Tarjeta tono="noche" className="relative h-40">
            <Trama tono="hueso" paso={5} opacidad={0.3} desvanecer="esquina" />
            <h3 className="relative text-[0.9375rem] font-semibold text-hueso-50">Trama sobre noche</h3>
          </Tarjeta>
        </div>

        <Muestra titulo="Sierra en papel y en noche">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="overflow-hidden rounded-[3px] bg-hueso-100">
              <Sierra curvas={6} semilla={7} cumbre={0.4} />
            </div>
            <div className="overflow-hidden rounded-[3px] bg-rey-900">
              <Sierra tono="noche" curvas={6} semilla={2} ruta progreso={0.35} />
            </div>
          </div>
        </Muestra>
      </section>
    </div>
  );
}
