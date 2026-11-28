"use client";
// Compositor del maestro: una caja de órdenes ("Arma una ficha para…") que devuelve un borrador editable.
// Contrato en app/_lib/compositor.ts; la ruta es POST /api/componer. Sin conexión ofrece un ejemplo con lo que ya hay en el panel.
import { useEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { Boton, Cargando, Icono, SkeletonTexto, Tarjeta } from "@/components/ui";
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

const TIPO: Record<Borrador["tipo"], { nombre: string; icono: string }> = {
  ficha: { nombre: "Ficha", icono: "edit_note" },
  mensaje: { nombre: "Mensaje", icono: "send" },
  planeacion: { nombre: "Planeación", icono: "schedule" },
  "para-manana": { nombre: "Para mañana", icono: "co_present" },
  mision: { nombre: "Misión", icono: "flag" },
  respuesta: { nombre: "Respuesta", icono: "description" },
};

const campo =
  "w-full rounded-md border border-hueso-300 bg-white px-3 py-2 text-chico text-rey-950 outline-none transition-[border-color,box-shadow] focus:border-rey-500 focus:shadow-[0_0_0_3px_var(--color-rey-100)]";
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
  const [estado, setEstado] = useState<"reposo" | "cargando" | "error">("reposo");
  const [lento, setLento] = useState(false);
  const [error, setError] = useState("");
  const [respuesta, setRespuesta] = useState("");
  const [borrador, setBorrador] = useState<Borrador | null>(null);
  const [guardados, setGuardados] = useState<Borrador[]>([]);
  const [aviso, setAviso] = useState("");

  useEffect(() => setGuardados(leerBorradores()), []);
  useEffect(() => {
    if (estado !== "cargando") return setLento(false);
    const t = setTimeout(() => setLento(true), 12000);
    return () => clearTimeout(t);
  }, [estado]);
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
    setTexto(instruccion);
    setEstado("cargando");
    setError("");
    setBorrador(null);
    setRespuesta("");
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
    setRespuesta(m.respuesta);
    setBorrador(m.bloques.length || m.tipo !== "respuesta" ? { ...m, id: nuevoId(), instruccion, creado: new Date().toISOString() } : null);
  }

  function verEjemplo() {
    if (!analisis?.reportes.length) return setError("Todavía no hay diagnóstico para armar un ejemplo.");
    const base = alumnoId ? { ...analisis, reportes: analisis.reportes.filter((r) => r.alumnoId === alumnoId) } : analisis;
    if (!base.reportes.length) return setError("Todavía no hay diagnóstico para armar un ejemplo.");
    mostrar(armarEjemplo(texto, base, nombre, grupo.map((x) => x.id)), texto.trim() || "Ejemplo");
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
  const info = borrador ? TIPO[borrador.tipo] : null;
  const conEvidencia = borrador?.tipo === "ficha" || borrador?.tipo === "mision";
  const paraQuien = borrador?.alumnoIds.length ? borrador.alumnoIds.map(nombre).join(", ") : "Todo el grupo";

  return (
    <section aria-label="Pídele algo a Sinapsis" className="space-y-4 print:hidden">
      <div className="space-y-3">
        <form
          onSubmit={enviar}
          className="flex items-center gap-2 rounded-2xl bg-white py-2 pr-2 pl-5 ring-1 ring-black/[0.08] shadow-[0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_-16px_rgb(0_0_0/0.12)] transition-shadow focus-within:ring-black/[0.14] focus-within:shadow-[0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-16px_rgb(0_0_0/0.18)]"
        >
          <input
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Pídele algo a Sinapsis…"
            aria-label="Pídele algo a Sinapsis"
            className="h-11 min-w-0 flex-1 bg-transparent text-[0.9375rem] text-rey-950 placeholder:text-granito-400 focus:outline-none focus-visible:outline-none"
          />
          <button
            type="submit"
            disabled={!texto.trim() || estado === "cargando"}
            aria-label={estado === "cargando" ? "Armando" : "Pedir"}
            className="boton-plastico grid size-10 shrink-0 place-items-center rounded-full disabled:opacity-35"
          >
            <Icono nombre={estado === "cargando" ? "progress_activity" : "arrow_upward"} tamano={20} className={estado === "cargando" ? "animate-spin" : ""} />
          </button>
        </form>
        <div className="flex flex-wrap gap-1.5 pl-1">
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
      </div>

      {estado === "cargando" && (
        <Cargando texto="Armando el borrador…" className="space-y-3 rounded-tarjeta bg-hueso-50 p-5">
          <p className="text-chico text-granito-600">
            Armando el borrador…{lento ? " Un poco más…" : ""}
          </p>
          <SkeletonTexto lineas={4} />
        </Cargando>
      )}

      {estado === "error" && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-tarjeta bg-hueso-50 p-4 text-chico text-rey-950">
          <span className="flex min-w-0 items-start gap-2">
            <Icono nombre="error" tamano={18} className="mt-px text-ambar-700" />
            {error}
          </span>
          <span className="flex gap-2">
            <Boton tamano="chico" variante="secundario" onClick={() => pedir(texto)}>
              Reintentar
            </Boton>
            <Boton tamano="chico" variante="fantasma" onClick={verEjemplo}>
              Ver un ejemplo
            </Boton>
          </span>
        </div>
      )}

      {respuesta && estado !== "cargando" && <p className="text-chico text-granito-700">{respuesta}</p>}

      {borrador && info && estado !== "cargando" && (
        <Tarjeta relleno="amplio" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 text-[0.8125rem] text-granito-500">
              <Icono nombre={info.icono} tamano={16} className="text-granito-400" />
              {info.nombre}, {paraQuien}
            </p>
            {aviso && <span className="text-[0.8125rem] text-granito-500" role="status">{aviso}</span>}
          </div>
          <input
            value={borrador.titulo}
            onChange={(e) => cambiar((x) => ({ ...x, titulo: e.target.value }))}
            aria-label="Título"
            className={`${campo} text-[1.0625rem] font-medium`}
          />
          {borrador.bloques.map((bl, i) => (
            <label key={i} className="block">
              <span className="mb-1 block text-[0.8125rem] text-granito-500">{bl.etiqueta}</span>
              <textarea
                className={campo}
                rows={Math.min(10, Math.max(2, Math.ceil(bl.texto.length / 70)))}
                value={bl.texto}
                onChange={(e) =>
                  cambiar((x) => ({ ...x, bloques: x.bloques.map((y, j) => (j === i ? { ...y, texto: e.target.value } : y)) }))
                }
              />
            </label>
          ))}
          <div className="flex flex-wrap gap-2 border-t border-hueso-300 pt-4">
            <Boton onClick={guardar} icono={<Icono nombre="check" />}>
              Guardar
            </Boton>
            {borrador.tipo === "mensaje" && (
              <Boton
                variante="secundario"
                href={`https://wa.me/?text=${encodeURIComponent(textoPlano(borrador))}`}
                target="_blank"
                rel="noreferrer"
                icono={<Icono nombre="send" />}
              >
                Enviar por WhatsApp
              </Boton>
            )}
            {borrador.tipo === "mision" && borrador.alumnoIds.length === 1 && onUsarMision && (
              <Boton variante="secundario" onClick={usarComoMision} icono={<Icono nombre="flag" />}>
                Usar como misión
              </Boton>
            )}
            {borrador.tipo !== "mensaje" && (
              <Boton variante="secundario" onClick={imprimir} icono={<Icono nombre="print" />}>
                Imprimir
              </Boton>
            )}
            <Boton variante="fantasma" onClick={copiar}>
              Copiar
            </Boton>
            <Boton variante="fantasma" onClick={() => { setBorrador(null); setRespuesta(""); }}>
              Descartar
            </Boton>
          </div>
        </Tarjeta>
      )}

      {guardados.length > 0 && (
        <div>
          <h3 className="mb-2 text-[0.9375rem] font-medium text-rey-950">Borradores guardados</h3>
          <ul className="rounded-tarjeta bg-hueso-50 px-4">
            {guardados.slice(0, 6).map((g) => (
              <li key={g.id} className="flex items-center justify-between gap-3 border-b border-hueso-300 py-2 last:border-b-0">
                <button
                  type="button"
                  onClick={() => { setBorrador(g); setRespuesta(""); setEstado("reposo"); }}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left hover:underline"
                >
                  <Icono nombre={TIPO[g.tipo].icono} tamano={16} className="text-granito-400" />
                  <span className="truncate text-chico text-rey-950">{g.titulo}</span>
                  <span className="hidden shrink-0 text-[0.8125rem] text-granito-500 sm:inline">
                    {new Date(g.creado).toLocaleDateString("es-MX", { day: "numeric", month: "short" })}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => quitar(g.id)}
                  className="grid size-8 shrink-0 place-items-center rounded-boton text-granito-500 hover:bg-hueso-200"
                >
                  <Icono nombre="close" tamano={18} etiqueta={`Quitar ${g.titulo}`} />
                </button>
              </li>
            ))}
          </ul>
        </div>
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
