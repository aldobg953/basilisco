"use client";
// Compositor del maestro: una caja de órdenes ("Arma una ficha para…") que devuelve un borrador editable.
// Contrato en app/_lib/compositor.ts; la ruta es POST /api/componer. Sin conexión ofrece un ejemplo con lo que ya hay en el panel.
import { useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { Boton, Cargando, Icono, Simbolo, SkeletonTexto } from "@/components/ui";
import { ALUMNOS, ESCUELA, GRUPO, GRUPO_UNI, nombreDe, nombreDeUni } from "@/lib/grupo";
import type { Analisis, RevisionPapel, SesionClase } from "@/lib/tipos";
import {
  guardarBorradores,
  leerBorradores,
  textoDeBorrador,
  type Borrador,
  type BorradorModelo,
} from "../_lib/compositor";
import { evidenciaEnPapel, MINUTOS_MISION } from "./panel";
import "./compositor.css";

type Mision = Analisis["reportes"][number]["mision"];
type Props = {
  grupoId: "primaria" | "universidad";
  sesiones: SesionClase[];
  revisiones: RevisionPapel[];
  analisis: Analisis | null;
  /** Si viene, el compositor se limita a ese alumno: sugerencias propias y la petición lo nombra. */
  alumnoId?: string;
  /** Reemplaza la misión del alumno con el mismo mecanismo `editar` de la página. */
  onUsarMision?: (alumnoId: string, mision: Mision) => void;
};

type Mensaje = { id: string; rol: "maestra" | "si"; texto: string; borradorId?: string };

const TIPO: Record<Borrador["tipo"], { nombre: string; icono: string }> = {
  ficha: { nombre: "Ficha", icono: "edit_note" },
  mensaje: { nombre: "Mensaje", icono: "send" },
  planeacion: { nombre: "Planeación", icono: "schedule" },
  "para-manana": { nombre: "Para mañana", icono: "co_present" },
  mision: { nombre: "Misión", icono: "flag" },
  respuesta: { nombre: "Respuesta", icono: "description" },
};

const sinTildes = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const nuevoId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Date.now().toString(36));

// Ejemplo local: reordena lo que ya hay en el diagnóstico, sin inventar cifras ni ejercicios.
function armarEjemplo(
  instruccion: string,
  analisis: Analisis,
  nombre: (id: string) => string,
  ids: string[],
): BorradorModelo {
  const t = sinTildes(instruccion);
  const reporte =
    analisis.reportes.find((r) => t.includes(sinTildes(nombre(r.alumnoId)))) ?? analisis.reportes.find((r) => ids.includes(r.alumnoId)) ?? analisis.reportes[0];
  const n = nombre(reporte.alumnoId);
  const base = { alumnoIds: [reporte.alumnoId] };
  const respuesta = "Ejemplo armado con lo que ya hay en el panel.";
  if (/semana|planea/.test(t)) {
    return {
      respuesta,
      tipo: "planeacion",
      titulo: `Planeación: ${analisis.planeacion.campoFormativo}`,
      alumnoIds: [],
      bloques: analisis.planeacion.sesiones.map((s) => ({
        etiqueta: s.dia,
        texto: s.ajusteGrupo ? `${s.actividad} Ajuste: ${s.ajusteGrupo}` : s.actividad,
      })),
    };
  }
  if (/manana|duda/.test(t)) {
    return {
      respuesta,
      tipo: "para-manana",
      titulo: "Para mañana",
      alumnoIds: [],
      bloques: analisis.reportes.slice(0, 4).map((r) => ({ etiqueta: nombre(r.alumnoId), texto: r.diagnostico })),
    };
  }
  if (/familia|mensaje|escribe|papa|mama/.test(t)) {
    return {
      respuesta,
      tipo: "mensaje",
      titulo: `Mensaje para la familia de ${n}`,
      ...base,
      bloques: [
        {
          etiqueta: "Mensaje",
          texto:
            `Hola. Esta es la misión de ${n} para esta semana: "${reporte.mision.titulo}". ${reporte.mision.instrucciones} ` +
            `Toma unos ${MINUTOS_MISION} minutos. ${n} lleva su evidencia en papel a clase; no hace falta que ustedes la califiquen. Gracias.`,
        },
      ],
    };
  }
  return {
    respuesta,
    tipo: /ficha|ejercicio/.test(t) ? "ficha" : "mision",
    titulo: reporte.mision.titulo,
    ...base,
    bloques: [
      { etiqueta: "Actividad", texto: reporte.mision.instrucciones },
      { etiqueta: "Evidencia", texto: evidenciaEnPapel(reporte.mision.evidencia) },
    ],
  };
}

export function Compositor({ grupoId, sesiones, revisiones, analisis, alumnoId, onUsarMision }: Props) {
  const uni = grupoId === "universidad";
  const grupo = uni ? GRUPO_UNI.alumnos : ALUMNOS;
  const nombre = uni ? nombreDeUni : nombreDe;
  const [texto, setTexto] = useState("");
  const [ultima, setUltima] = useState("");
  const [estado, setEstado] = useState<"reposo" | "cargando" | "error">("reposo");
  const [lento, setLento] = useState(false);
  const [error, setError] = useState("");
  const [borrador, setBorrador] = useState<Borrador | null>(null);
  // Los guardados solo se ven dentro del panel de chat (tras una interacción): leerlos al montar no causa desajuste de hidratación.
  const [guardados, setGuardados] = useState<Borrador[]>(leerBorradores);
  const [aviso, setAviso] = useState("");
  const [abierto, setAbierto] = useState(false);
  const [verGuardados, setVerGuardados] = useState(false);
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const finRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (estado !== "cargando") return;
    const t = setTimeout(() => setLento(true), 12000);
    return () => clearTimeout(t);
  }, [estado]);
  useEffect(() => {
    finRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [mensajes, estado]);
  useEffect(() => {
    if (!abierto) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [abierto]);
  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(""), 2200);
    return () => clearTimeout(t);
  }, [aviso]);

  const [a, b] = [grupo[0]?.nombre ?? "un alumno", grupo[1]?.nombre ?? grupo[0]?.nombre ?? "un alumno"];
  const n = alumnoId ? nombre(alumnoId) : "";
  const sugerencias = alumnoId
    ? [
        { etiqueta: "Una práctica", orden: `Arma una ficha de práctica de 5 ejercicios para ${n}` },
        { etiqueta: "Escribir a su familia", orden: `Escríbele a la familia de ${n}` },
        { etiqueta: "Cambiar su misión", orden: `Cambia la misión de ${n} por otra distinta, con sus intereses` },
        { etiqueta: "Para mañana", orden: `¿Qué hago mañana con ${n}?` },
      ]
    : [
        { etiqueta: "Ficha", orden: `Arma una ficha de 5 ejercicios para ${a}` },
        { etiqueta: "Mensaje a la familia", orden: `Escríbele a la familia de ${b}` },
        { etiqueta: "Planear la semana", orden: "Planea la semana" },
        { etiqueta: "Para mañana", orden: "¿Qué hago mañana con las dudas de hoy?" },
      ];

  async function pedir(orden: string) {
    const instruccion = orden.trim();
    if (!instruccion || estado === "cargando") return;
    setAbierto(true);
    setMensajes((m) => [...m, { id: nuevoId(), rol: "maestra", texto: instruccion }]);
    setTexto("");
    setUltima(instruccion);
    setLento(false);
    setEstado("cargando");
    setError("");
    setBorrador(null);
    try {
      const r = await fetch("/api/componer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ instruccion: alumnoId ? `Sobre ${n} (id: ${alumnoId}): ${instruccion}` : instruccion, grupoId, contexto: { sesiones, revisiones, analisis } }),
        signal: AbortSignal.timeout(115_000),
      });
      const json = await r.json().catch(() => null);
      if (!r.ok || !json || json.error || !Array.isArray(json.bloques)) throw new Error(json?.error ?? `Error ${r.status}`);
      mostrar(json as BorradorModelo, instruccion);
      setEstado("reposo");
    } catch {
      setError("No pude armar el borrador ahora. Tu texto sigue ahí; intenta de nuevo o mira un ejemplo.");
      setEstado("error");
    }
  }

  function mostrar(m: BorradorModelo, instruccion: string) {
    const b = m.bloques.length || m.tipo !== "respuesta" ? { ...m, id: nuevoId(), instruccion, creado: new Date().toISOString() } : null;
    setBorrador(b);
    setMensajes((x) => [...x, { id: nuevoId(), rol: "si", texto: m.respuesta, borradorId: b?.id }]);
  }

  function verEjemplo() {
    if (!analisis?.reportes.length) return setError("Todavía no hay diagnóstico para armar un ejemplo.");
    const base = alumnoId ? { ...analisis, reportes: analisis.reportes.filter((r) => r.alumnoId === alumnoId) } : analisis;
    if (!base.reportes.length) return setError("Todavía no hay diagnóstico para armar un ejemplo.");
    mostrar(armarEjemplo(ultima, base, nombre, grupo.map((x) => x.id)), ultima || "Ejemplo");
    setEstado("reposo");
    setError("");
  }

  function enviar(e: FormEvent) {
    e.preventDefault();
    pedir(texto);
  }

  function cambiar(f: (b: Borrador) => Borrador) {
    setBorrador((x) => (x ? f(x) : x));
  }

  function guardar() {
    if (!borrador) return;
    const lista = [borrador, ...guardados.filter((g) => g.id !== borrador.id)];
    guardarBorradores(lista);
    setGuardados(lista);
    setAviso("Guardado");
  }

  function quitar(id: string) {
    const lista = guardados.filter((g) => g.id !== id);
    guardarBorradores(lista);
    setGuardados(lista);
  }

  async function copiar() {
    if (!borrador) return;
    try {
      await navigator.clipboard.writeText(textoPlano(borrador));
      setAviso("Copiado");
    } catch {
      setAviso("No se pudo copiar");
    }
  }

  function imprimir() {
    document.body.dataset.imprimir = "borrador";
    window.addEventListener("afterprint", () => delete document.body.dataset.imprimir, { once: true });
    window.print();
  }

  function usarComoMision() {
    if (!borrador || !onUsarMision || borrador.alumnoIds.length !== 1) return;
    const evidencia = borrador.bloques.find((x) => /evidencia/i.test(x.etiqueta));
    const resto = borrador.bloques.filter((x) => x !== evidencia && !/maestr|profesor|docente/i.test(x.etiqueta)).map((x) => x.texto);
    const actual = analisis?.reportes.find((r) => r.alumnoId === borrador.alumnoIds[0])?.mision.evidencia ?? "";
    onUsarMision(borrador.alumnoIds[0], {
      titulo: borrador.titulo,
      instrucciones: resto.join("\n"),
      evidencia: evidencia?.texto ?? actual,
    });
    setAviso("Misión actualizada");
  }

  // Un mensaje se manda tal cual: sin título ni etiqueta "Mensaje:" delante.
  const textoPlano = (b: Borrador) => (b.tipo === "mensaje" ? b.bloques.map((x) => x.texto).join("\n\n") : textoDeBorrador(b));
  const conEvidencia = borrador?.tipo === "ficha" || borrador?.tipo === "mision";
  const paraQuien = borrador?.alumnoIds.length ? borrador.alumnoIds.map(nombre).join(", ") : "Todo el grupo";

  const caja = (
    <form
      onSubmit={enviar}
      className="flex items-center gap-2 rounded-2xl bg-white py-2 pr-2 pl-5 ring-1 ring-black/[0.08] shadow-[0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_-16px_rgb(0_0_0/0.12)] transition-shadow focus-within:ring-black/[0.14]"
    >
      <input
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder={mensajes.length ? "Escribe un mensaje…" : "Pídele algo a Sinapsis…"}
        aria-label="Pídele algo a Sinapsis"
        className="h-11 min-w-0 flex-1 bg-transparent text-[0.9375rem] text-rey-950 placeholder:text-granito-400 focus:outline-none focus-visible:outline-none focus-visible:shadow-none"
      />
      <button
        type="submit"
        disabled={!texto.trim() || estado === "cargando"}
        aria-label="Enviar"
        className="boton-plastico grid size-10 shrink-0 place-items-center rounded-full disabled:opacity-35"
      >
        <Icono nombre="arrow_upward" tamano={20} />
      </button>
    </form>
  );
  const chips = (
    <div className="flex flex-wrap gap-1.5">
      {sugerencias.map((s) => (
        <button
          key={s.etiqueta}
          type="button"
          disabled={estado === "cargando"}
          onClick={() => pedir(s.orden)}
          className="rounded-full bg-hueso-50 px-3 py-1.5 text-[0.8125rem] text-granito-600 transition-colors hover:bg-hueso-200 hover:text-rey-950 disabled:opacity-45"
        >
          {s.etiqueta}
        </button>
      ))}
    </div>
  );

  return (
    <section aria-label="Pídele algo a Sinapsis" className="print:hidden">
      {/* En la página: solo la caja. Al pedir algo, se abre la conversación a la derecha. */}
      <div className="space-y-3">
        {caja}
        <div className="flex items-center justify-between gap-3 pl-1">
          {chips}
          {mensajes.length > 0 && !abierto && (
            <button type="button" onClick={() => setAbierto(true)} className="inline-flex shrink-0 items-center gap-1 text-chico font-medium text-rey-600 hover:underline">
              <Icono nombre="chat" tamano={16} /> Ver conversación
            </button>
          )}
        </div>
      </div>

      {abierto &&
        createPortal(
          <div className="fixed inset-0 z-50 flex justify-end print:hidden">
            <button type="button" aria-label="Cerrar" onClick={() => setAbierto(false)} className="absolute inset-0 bg-black/10" />
            <aside
              role="dialog"
              aria-label="Conversación con Sinapsis"
              className="relative flex h-full w-full max-w-[30rem] flex-col bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_24px_64px_-24px_rgb(0_0_0/0.25)]"
            >
              <header className="flex h-14 shrink-0 items-center justify-between border-b border-hueso-300 px-5">
                <p className="flex items-center gap-2 text-[0.9375rem] font-medium text-rey-950">
                  <span className="grid size-7 place-items-center rounded-full bg-rey-600 text-white"><Simbolo className="size-[18px]" /></span>
                  Sinapsis
                </p>
                <div className="flex items-center gap-1">
                  {guardados.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setVerGuardados((v) => !v)}
                      aria-pressed={verGuardados}
                      className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[0.8125rem] text-granito-600 hover:bg-hueso-50"
                    >
                      <Icono nombre="bookmark" tamano={16} /> Guardados {guardados.length}
                    </button>
                  )}
                  <button type="button" onClick={() => setAbierto(false)} className="grid size-8 place-items-center rounded-full text-granito-500 hover:bg-hueso-50">
                    <Icono nombre="close" tamano={20} etiqueta="Cerrar" />
                  </button>
                </div>
              </header>

              {verGuardados && (
                <ul className="max-h-56 shrink-0 overflow-y-auto border-b border-hueso-300 bg-hueso-50 px-3 py-2">
                  {guardados.map((g) => (
                    <li key={g.id} className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setBorrador(g);
                          setMensajes((m) => [...m, { id: nuevoId(), rol: "si", texto: "", borradorId: g.id }]);
                          setVerGuardados(false);
                        }}
                        className="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2 py-2 text-left hover:bg-white"
                      >
                        <Icono nombre={TIPO[g.tipo].icono} tamano={16} className="text-granito-400" />
                        <span className="truncate text-chico text-rey-950">{g.titulo}</span>
                      </button>
                      <button type="button" onClick={() => quitar(g.id)} className="grid size-7 place-items-center rounded-full text-granito-400 hover:bg-white">
                        <Icono nombre="close" tamano={16} etiqueta={`Quitar ${g.titulo}`} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
                {mensajes.length === 0 && (
                  <div className="pt-10 text-center">
                    <p className="text-[1.125rem] font-medium text-rey-950">¿Qué necesitas?</p>
                    <div className="mt-4 flex justify-center">{chips}</div>
                  </div>
                )}
                {mensajes.map((m, k) => {
                  const esUltimo = k === mensajes.length - 1;
                  if (m.rol === "maestra")
                    return (
                      <div key={m.id} className="flex justify-end">
                        <p className="max-w-[85%] rounded-2xl rounded-br-md bg-rey-600 px-4 py-2.5 text-[0.9375rem] text-white">{m.texto}</p>
                      </div>
                    );
                  const b = m.borradorId && borrador?.id === m.borradorId ? borrador : null;
                  const inf = b ? TIPO[b.tipo] : null;
                  return (
                    <div key={m.id} className="space-y-2">
                      {m.texto && <p className="max-w-[92%] text-[0.9375rem] leading-relaxed text-rey-950">{m.texto}</p>}
                      {b && inf && esUltimo && (
                        <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-black/[0.08]">
                          <div className="flex items-center justify-between gap-2 border-b border-hueso-300 px-4 py-2.5">
                            <span className="inline-flex items-center gap-1.5 text-[0.8125rem] text-granito-500">
                              <Icono nombre={inf.icono} tamano={16} />
                              {inf.nombre}, {paraQuien}
                            </span>
                            {aviso && <span className="text-[0.8125rem] text-granito-500" role="status">{aviso}</span>}
                          </div>
                          <div className="space-y-3 px-4 py-3">
                            <input
                              value={b.titulo}
                              onChange={(e) => cambiar((x) => ({ ...x, titulo: e.target.value }))}
                              aria-label="Título"
                              className="w-full bg-transparent text-[1rem] font-medium text-rey-950 focus:outline-none"
                            />
                            {b.bloques.map((bl, i) => (
                              <label key={i} className="block">
                                <span className="mb-0.5 block text-[0.75rem] text-granito-500">{bl.etiqueta}</span>
                                <textarea
                                  className="w-full resize-none rounded-lg bg-hueso-50 px-3 py-2 text-chico leading-relaxed text-rey-950 focus:bg-white focus:ring-1 focus:ring-black/[0.1] focus:outline-none"
                                  rows={Math.min(8, Math.max(2, Math.ceil(bl.texto.length / 52)))}
                                  value={bl.texto}
                                  onChange={(e) =>
                                    cambiar((x) => ({ ...x, bloques: x.bloques.map((y, j) => (j === i ? { ...y, texto: e.target.value } : y)) }))
                                  }
                                />
                              </label>
                            ))}
                          </div>
                          <div className="flex flex-wrap gap-1.5 border-t border-hueso-300 bg-hueso-50/60 px-3 py-2.5">
                            <Boton tamano="chico" onClick={guardar} icono={<Icono nombre="check" />}>
                              Guardar
                            </Boton>
                            {b.tipo === "mensaje" && (
                              <Boton
                                tamano="chico"
                                variante="secundario"
                                href={`https://wa.me/?text=${encodeURIComponent(textoPlano(b))}`}
                                target="_blank"
                                rel="noreferrer"
                                icono={<Icono nombre="send" />}
                              >
                                WhatsApp
                              </Boton>
                            )}
                            {b.tipo === "mision" && b.alumnoIds.length === 1 && onUsarMision && (
                              <Boton tamano="chico" variante="secundario" onClick={usarComoMision} icono={<Icono nombre="flag" />}>
                                Usar como misión
                              </Boton>
                            )}
                            {b.tipo !== "mensaje" && (
                              <Boton tamano="chico" variante="secundario" onClick={imprimir} icono={<Icono nombre="print" />}>
                                Imprimir
                              </Boton>
                            )}
                            <Boton tamano="chico" variante="fantasma" onClick={copiar}>
                              Copiar
                            </Boton>
                          </div>
                        </div>
                      )}
                      {m.borradorId && !esUltimo && (
                        <p className="inline-flex items-center gap-1.5 rounded-full bg-hueso-50 px-3 py-1 text-[0.8125rem] text-granito-500">
                          <Icono nombre="description" tamano={15} /> Borrador anterior
                        </p>
                      )}
                    </div>
                  );
                })}
                {estado === "cargando" && (
                  <Cargando texto="Armando el borrador…" className="space-y-2">
                    <p className="text-chico text-granito-500">Escribiendo…{lento ? " un poco más" : ""}</p>
                    <SkeletonTexto lineas={3} />
                  </Cargando>
                )}
                {estado === "error" && (
                  <div role="alert" className="space-y-2">
                    <p className="text-[0.9375rem] text-rey-950">{error}</p>
                    <div className="flex gap-2">
                      <Boton tamano="chico" variante="secundario" onClick={() => pedir(ultima)}>
                        Reintentar
                      </Boton>
                      <Boton tamano="chico" variante="fantasma" onClick={verEjemplo}>
                        Ver un ejemplo
                      </Boton>
                    </div>
                  </div>
                )}
                <div ref={finRef} />
              </div>

              <div className="shrink-0 border-t border-hueso-300 p-4">{caja}</div>
            </aside>
          </div>,
          document.body,
        )}

      {borrador && createPortal(
        <div className="cmp-impresion p-2 text-black">
          <div className="flex min-h-[24cm] flex-col gap-4 print:min-h-[29cm] print:gap-3 print:[zoom:0.8]">
            <header className="border-b-2 border-black pb-2">
              <p className="text-xs">{uni ? GRUPO_UNI.institucion : `${ESCUELA.replace(" · ", ", ")}, grupo ${GRUPO}`}</p>
              <h1 className="text-2xl font-bold">{borrador.titulo}</h1>
              <p className="text-xs">{paraQuien}, {new Date().toLocaleDateString("es-MX", { dateStyle: "long" })}</p>
            </header>
            {borrador.bloques.map((bl, i) => (
              <div key={i}>
                <h2 className="text-sm font-semibold">{bl.etiqueta}</h2>
                <p className="whitespace-pre-wrap text-base leading-relaxed">{bl.texto}</p>
              </div>
            ))}
            {conEvidencia && (
              <div className="min-h-[5cm] flex-1 break-inside-avoid rounded-lg border-2 border-dashed border-black p-3">
                <p className="text-sm font-semibold">Mi evidencia</p>
              </div>
            )}
          </div>
        </div>,
        document.body,
      )}
    </section>
  );
}
