"use client";
// Piezas chicas del motor del composer: fechas, texto con formato mínimo, la barra con discos y el estado montado.
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
/** Discos en la barra de un ejercicio: cada pista quita uno (como en /rutina). */
export const DISCOS = 4;

/** "2026-11-16" → "16 nov" sin correr el día por la zona horaria. */
export function fechaCorta(f: string) {
  const [y, m, d] = f.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d)
    .toLocaleDateString("es-MX", { day: "numeric", month: "short" })
    .replace(".", "");
}

const nada = () => () => {};
/** true solo en el navegador ya hidratado: para lo que depende de la fecha local o de localStorage. */
export function useMontado() {
  return useSyncExternalStore(
    nada,
    () => true,
    () => false,
  );
}

function enLinea(texto: string): ReactNode[] {
  return texto.split(/(\*\*[^*]+\*\*)/g).map((t, i) =>
    t.startsWith("**") && t.endsWith("**") && t.length > 4 ? (
      <strong key={i} className="font-semibold">
        {t.slice(2, -2)}
      </strong>
    ) : (
      t
    ),
  );
}

/** Texto de Sinapsis: párrafos, listas con "- " o "1. " y **negritas**. Nada más (el prompt pide texto plano). */
export function Texto({ texto }: { texto: string }) {
  const bloques = texto.trim().split(/\n{2,}/);
  return (
    <div className="space-y-3">
      {bloques.map((b, i) => {
        const lineas = b.split("\n").filter((l) => l.trim() !== "");
        const lista =
          lineas.length > 0 && lineas.every((l) => /^\s*(-|\d+\.)\s+/.test(l));
        if (lista) {
          const ordenada = /^\s*\d+\./.test(lineas[0]);
          const Lista = ordenada ? "ol" : "ul";
          return (
            <Lista
              key={i}
              className={`space-y-1 pl-5 ${ordenada ? "list-decimal" : "list-disc"} marker:text-[#8e9fec]`}
            >
              {lineas.map((l, k) => (
                <li key={k}>{enLinea(l.replace(/^\s*(-|\d+\.)\s+/, ""))}</li>
              ))}
            </Lista>
          );
        }
        return (
          <p key={i}>
            {lineas.map((l, k) => (
              <span key={k}>
                {k > 0 && <br />}
                {enLinea(l)}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}

/** Barra olímpica (como en /rutina): cada pista saca volando el disco de afuera. */
export function Barra({ discos }: { discos: number }) {
  const [saliendo, setSaliendo] = useState<number | null>(null);
  const previo = useRef(discos);
  useEffect(() => {
    if (discos < previo.current) {
      const quitado = discos;
      previo.current = discos;
      const t0 = setTimeout(() => setSaliendo(quitado), 0);
      const t = setTimeout(() => setSaliendo(null), 400);
      return () => {
        clearTimeout(t0);
        clearTimeout(t);
      };
    }
    previo.current = discos;
  }, [discos]);

  // Discos 0..3 alternan lado: 0 izq-adentro, 1 der-adentro, 2 izq-afuera, 3 der-afuera.
  const disco = (k: number) => {
    const visible = k < discos || k === saliendo;
    if (!visible) return <span key={k} className="block h-9 w-2.5 opacity-0" />;
    return (
      <span
        key={k}
        className={`block w-2.5 rounded-[2px] bg-[#ffffff] ${k >= 2 ? "h-8" : "h-10"} ${k === saliendo ? "mv-disco-fuera" : ""}`}
      />
    );
  };
  return (
    <div
      className="flex items-center"
      role="img"
      aria-label={`${discos} de ${DISCOS} discos en la barra`}
    >
      <span className="h-1.5 w-3 rounded-l bg-[#8e9fec] sm:w-4" />
      <span className="flex items-center gap-0.5">
        {disco(2)}
        {disco(0)}
      </span>
      <span className="h-1.5 w-10 bg-[#8e9fec] sm:w-14" />
      <span className="flex items-center gap-0.5">
        {disco(1)}
        {disco(3)}
      </span>
      <span className="h-1.5 w-3 rounded-r bg-[#8e9fec] sm:w-4" />
    </div>
  );
}
