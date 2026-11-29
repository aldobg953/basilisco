"use client";
// Motor del composer · estado del cliente: conversaciones en localStorage y el stream NDJSON del servidor.
// Cada nivel (universidad hoy, primaria después) le pasa su clave de almacenamiento, su endpoint y su alumno.
import { useCallback, useEffect, useRef, useState } from "react";
import { nuevoId, turnoParaServidor, type Bloque, type Conversacion, type Evento, type Recurso, type Respuesta, type Turno } from "./protocolo";

const MAX_CONVERSACIONES = 30;

// Una sola clave para todo el navegador; cada conversación lleva su alumno.
function leer(clave: string): Conversacion[] {
  try {
    const v = JSON.parse(window.localStorage.getItem(clave) ?? "[]");
    return Array.isArray(v) ? (v as Conversacion[]).filter((c) => c && typeof c.id === "string" && Array.isArray(c.turnos)) : [];
  } catch {
    return [];
  }
}

function escribir(clave: string, alumno: string, cs: Conversacion[]) {
  try {
    const otros = leer(clave).filter((c) => c.alumno !== alumno);
    window.localStorage.setItem(clave, JSON.stringify([...cs.slice(0, MAX_CONVERSACIONES), ...otros]));
  } catch {
    // sin almacenamiento: la conversación vive mientras la página esté abierta
  }
}

function agregarEvento(bloques: Bloque[], e: Evento): Bloque[] {
  if (e.t === "texto") {
    const ultimo = bloques[bloques.length - 1];
    if (ultimo?.tipo === "texto") return [...bloques.slice(0, -1), { tipo: "texto", texto: ultimo.texto + e.d }];
    return [...bloques, { tipo: "texto", texto: e.d.replace(/^\s+/, "") }];
  }
  if (e.t === "componente") return [...bloques, { tipo: "componente", id: e.id, componente: e.componente, props: e.props }];
  return bloques;
}

export function useMotor({ clave, endpoint, alumnoId }: { clave: string; endpoint: string; alumnoId: string }) {
  const [conversaciones, setConversaciones] = useState<Conversacion[]>([]);
  const [activaId, setActivaId] = useState<string | null>(null);
  const [enCurso, setEnCurso] = useState(false);
  const cargado = useRef(false);
  const corte = useRef<AbortController | null>(null);
  const actual = useRef<Conversacion[]>([]);

  useEffect(() => {
    const t = setTimeout(() => {
      setConversaciones(leer(clave).filter((c) => c.alumno === alumnoId));
      cargado.current = true;
    }, 0);
    return () => clearTimeout(t);
  }, [clave, alumnoId]);

  useEffect(() => {
    actual.current = conversaciones;
    if (cargado.current) escribir(clave, alumnoId, conversaciones);
  }, [clave, alumnoId, conversaciones]);

  const actualizar = useCallback((id: string, fn: (c: Conversacion) => Conversacion) => {
    setConversaciones((cs) => {
      const i = cs.findIndex((c) => c.id === id);
      if (i < 0) return cs;
      const nueva = { ...fn(cs[i]), actualizada: new Date().toISOString() };
      return [nueva, ...cs.slice(0, i), ...cs.slice(i + 1)];
    });
  }, []);

  const enviar = useCallback(
    async (texto: string, adjuntos: Recurso[] = [], respuesta?: Respuesta) => {
      if (enCurso) return;
      const ahora = new Date().toISOString();
      const turnoAlumno: Turno = {
        id: nuevoId(),
        rol: "alumno",
        bloques: texto.trim() ? [{ tipo: "texto", texto: texto.trim() }] : [],
        adjuntos: adjuntos.length ? adjuntos : undefined,
        respuesta,
      };
      const turnoSinapsis: Turno = { id: nuevoId(), rol: "sinapsis", bloques: [] };
      let id = activaId && actual.current.some((c) => c.id === activaId) ? activaId : null;
      let previos: Turno[] = [];
      if (id) {
        previos = actual.current.find((c) => c.id === id)!.turnos;
        actualizar(id, (c) => ({ ...c, turnos: [...c.turnos, turnoAlumno, turnoSinapsis] }));
      } else {
        id = nuevoId();
        const titulo = (texto.trim() || adjuntos[0]?.titulo || respuesta?.etiqueta || "Conversación").slice(0, 70);
        const nueva: Conversacion = { id, alumno: alumnoId, titulo, creada: ahora, actualizada: ahora, turnos: [turnoAlumno, turnoSinapsis], veredictos: {} };
        setConversaciones((cs) => [nueva, ...cs]);
        setActivaId(id);
      }
      const convId = id;
      const ponerBloques = (fn: (b: Bloque[]) => Bloque[], extra?: Partial<Turno>) =>
        actualizar(convId, (c) => ({ ...c, turnos: c.turnos.map((t) => (t.id === turnoSinapsis.id ? { ...t, ...extra, bloques: fn(t.bloques) } : t)) }));

      setEnCurso(true);
      const ctrl = new AbortController();
      corte.current = ctrl;
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ alumnoId, turnos: [...previos, turnoAlumno].map(turnoParaServidor) }),
          signal: ctrl.signal,
        });
        if (!res.ok || !res.body) {
          const e = (await res.json().catch(() => null)) as { error?: string } | null;
          ponerBloques(() => [{ tipo: "texto", texto: e?.error ?? "No me pude conectar. Inténtalo otra vez." }], { aviso: true });
          return;
        }
        const lector = res.body.pipeThrough(new TextDecoderStream()).getReader();
        let resto = "";
        for (;;) {
          const { value, done } = await lector.read();
          if (done) break;
          resto += value;
          const lineas = resto.split("\n");
          resto = lineas.pop() ?? "";
          for (const l of lineas) {
            if (!l.trim()) continue;
            let e: Evento;
            try {
              e = JSON.parse(l) as Evento;
            } catch {
              continue;
            }
            if (e.t === "veredicto") actualizar(convId, (c) => ({ ...c, veredictos: { ...c.veredictos, [e.bloqueId]: e.resultado } }));
            else if (e.t === "error") ponerBloques((b) => [...b, { tipo: "texto", texto: e.mensaje }], { aviso: true });
            else if (e.t === "texto" || e.t === "componente") ponerBloques((b) => agregarEvento(b, e));
          }
        }
      } catch {
        if (!ctrl.signal.aborted) ponerBloques((b) => [...b, { tipo: "texto", texto: "Se cortó la conexión. ¿Me lo repites?" }], { aviso: true });
      } finally {
        corte.current = null;
        setEnCurso(false);
      }
    },
    [activaId, actualizar, alumnoId, endpoint, enCurso],
  );

  const detener = useCallback(() => corte.current?.abort(), []);
  const activa = conversaciones.find((c) => c.id === activaId) ?? null;

  return { conversaciones, activa, activaId, abrir: setActivaId, enviar, detener, enCurso };
}
