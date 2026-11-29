"use client";
// Composer universitario: une el motor (conversaciones, stream, marco) con los datos del alumno y el registro de componentes.
// Vive en el layout, así la conversación sigue viva al pasar de un menú a otro.
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Shell, type ItemMenu } from "@/app/composer/_motor/Shell";
import type { GrupoRecursos } from "@/app/composer/_motor/CajaComposer";
import type { PintarComponente } from "@/app/composer/_motor/Conversacion";
import type { Recurso, Respuesta } from "@/app/composer/_motor/protocolo";
import { useMotor } from "@/app/composer/_motor/useMotor";
import {
  cargarDatosCliente,
  cuerpoRespuestas,
  enviarRespuestas,
  vistaTarea,
  type DatosAlumno,
} from "../_lib/datos";
import { crearPintar, type Acciones } from "./registro";
import "@/app/papas/movimiento.css";
import "@/app/composer/_motor/composer.css";

type Ctx = {
  alumnoId: string;
  nombre: string;
  carrera: string;
  base: string;
  datos: DatosAlumno | null;
  motor: ReturnType<typeof useMotor>;
  adjuntos: Recurso[];
  setAdjuntos: (r: Recurso[]) => void;
  enfocar: number;
  grupos: GrupoRecursos[];
  pintar: PintarComponente;
  acciones: Acciones;
  iconoDe: (tipo: string) => string | undefined;
  enviar: (texto: string, adjuntos: Recurso[]) => void;
};

const Contexto = createContext<Ctx | null>(null);

export function useComposerUni() {
  const c = useContext(Contexto);
  if (!c) throw new Error("useComposerUni fuera del proveedor");
  return c;
}

const ICONOS: Record<string, string> = {
  tarea: "description",
  materia: "school",
  calificaciones: "check_circle",
  ejercicio: "fitness_center",
};

function Logo() {
  return (
    <span
      className="text-[20px] tracking-[-0.03em] text-[#2340c8]"
      aria-label="Sinapsis"
    >
      <span className="font-extrabold">SI</span>
      <span className="font-normal">napsis</span>
    </span>
  );
}

export function Proveedor({
  alumnoId,
  nombre,
  carrera,
  children,
}: {
  alumnoId: string;
  nombre: string;
  carrera: string;
  children: ReactNode;
}) {
  const base = `/composer/universidad/${alumnoId}`;
  const router = useRouter();
  const ruta = usePathname();
  const motor = useMotor({
    clave: "sinapsis:composer-uni:conversaciones",
    endpoint: "/api/composer/universidad",
    alumnoId,
  });
  const [datos, setDatos] = useState<DatosAlumno | null>(null);
  const [adjuntos, setAdjuntos] = useState<Recurso[]>([]);
  const [enfocar, setEnfocar] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    cargarDatosCliente(alumnoId, ctrl.signal)
      .then(setDatos)
      .catch(() => undefined);
    return () => ctrl.abort();
  }, [alumnoId]);

  const irAInicio = useCallback(() => {
    if (ruta !== base) router.push(base);
  }, [base, router, ruta]);

  const { enviar: enviarMotor, abrir } = motor;

  const enviar = useCallback(
    (texto: string, adj: Recurso[]) => {
      enviarMotor(texto, adj);
      setAdjuntos([]);
      irAInicio();
    },
    [enviarMotor, irAInicio],
  );

  const preguntar = useCallback(
    (r: Recurso) => {
      // Desde un menú: conversación nueva con la ficha adjunta. Desde el chat: se suma a la que está.
      if (ruta !== base) abrir(null);
      setAdjuntos((a) =>
        a.some((x) => x.tipo === r.tipo && x.id === r.id)
          ? a
          : [...a, r].slice(-3),
      );
      setEnfocar((n) => n + 1);
      irAInicio();
    },
    [abrir, base, irAInicio, ruta],
  );

  const responder = useCallback(
    (r: Respuesta) => {
      if (
        r.ref.tipo === "tarea" &&
        typeof r.ref.aplicacionId === "string" &&
        typeof r.ref.itemId === "string"
      ) {
        // Lo que hizo sobre una tarea asignada va al registro (causa y confianza ANTES de ver el resultado).
        void enviarRespuestas(
          r.ref.aplicacionId,
          cuerpoRespuestas(
            r.ref.itemId,
            r.valor,
            r.causa,
            r.confianza,
            r.pistasUsadas,
          ),
        );
      }
      enviarMotor("", [], r);
    },
    [enviarMotor],
  );

  const acciones = useMemo<Acciones>(
    () => ({ preguntar, responder, ocupado: motor.enCurso }),
    [preguntar, responder, motor.enCurso],
  );
  const pintar = useMemo(() => crearPintar(acciones), [acciones]);

  const grupos = useMemo<GrupoRecursos[]>(() => {
    const tareas = datos?.hoy.pendientes.map(vistaTarea) ?? [];
    const temas =
      datos?.extras?.materia.unidades.flatMap((u) =>
        u.clases.flatMap((c) => c.temas),
      ) ?? [];
    const errores =
      datos?.marca?.erroresQueSeVan
        .filter((e) => e.estado !== "ya_no_aparece")
        .map((e) => e.categoria) ?? [];
    return [
      {
        tipo: "tarea",
        etiqueta: "Tareas",
        icono: ICONOS.tarea,
        items: tareas.map((t) => ({
          tipo: "tarea",
          id: t.aplicacionId,
          titulo: t.titulo,
        })),
      },
      {
        tipo: "materia",
        etiqueta: "Materias",
        icono: ICONOS.materia,
        items: [
          ...(datos?.extras
            ? [
                {
                  tipo: "materia",
                  id: datos.extras.materia.corto,
                  titulo: datos.extras.materia.nombre,
                },
              ]
            : []),
          ...[...new Set(temas)]
            .reverse()
            .map((t) => ({ tipo: "materia", id: t, titulo: t })),
        ],
      },
      {
        tipo: "calificaciones",
        etiqueta: "Calificaciones",
        icono: ICONOS.calificaciones,
        items: [
          {
            tipo: "calificaciones",
            id: "calificaciones",
            titulo: "Mis calificaciones",
          },
        ],
      },
      {
        tipo: "ejercicio",
        etiqueta: "Ejercicios",
        icono: ICONOS.ejercicio,
        items: errores.map((e) => ({
          tipo: "ejercicio",
          id: e,
          titulo: `Practicar: ${e}`,
        })),
      },
    ];
  }, [datos]);

  const iconoDe = useCallback((tipo: string) => ICONOS[tipo], []);
  const pendientes = datos?.hoy.pendientes.filter((t) => !t.devuelta).length;

  const menu: ItemMenu[] = [
    { href: base, etiqueta: "Inicio", icono: "home", activo: ruta === base },
    {
      href: `${base}/materias`,
      etiqueta: "Materias",
      icono: "school",
      activo: ruta === `${base}/materias`,
    },
    {
      href: `${base}/tareas`,
      etiqueta: "Tareas",
      icono: "description",
      activo: ruta === `${base}/tareas`,
      cuenta: pendientes,
    },
    {
      href: `${base}/calificaciones`,
      etiqueta: "Calificaciones",
      icono: "check_circle",
      activo: ruta === `${base}/calificaciones`,
    },
    {
      href: `${base}/practica`,
      etiqueta: "Práctica",
      icono: "fitness_center",
      activo: ruta === `${base}/practica`,
    },
  ];
  const tituloMovil =
    menu.find((m) => m.activo && m.href !== base)?.etiqueta ??
    motor.activa?.titulo ??
    "Sinapsis";

  const ctx: Ctx = {
    alumnoId,
    nombre,
    carrera,
    base,
    datos,
    motor,
    adjuntos,
    setAdjuntos,
    enfocar,
    grupos,
    pintar,
    acciones,
    iconoDe,
    enviar,
  };

  return (
    <Contexto.Provider value={ctx}>
      <Shell
        marca={<Logo />}
        titulo={tituloMovil}
        menu={menu}
        conversaciones={motor.conversaciones.map((c) => ({
          id: c.id,
          titulo: c.titulo,
        }))}
        activaId={motor.activaId}
        onAbrir={(id) => {
          motor.abrir(id);
          irAInicio();
        }}
        onNueva={() => {
          motor.abrir(null);
          setAdjuntos([]);
          irAInicio();
        }}
        pie={
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden
              className="grid size-8 shrink-0 place-items-center rounded-full bg-[#eef1fd] text-[13px] font-semibold text-[#2340c8]"
            >
              {nombre.charAt(0)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium">{nombre}</p>
              <p className="truncate text-[12px] text-[#4d586b]">
                Datos ficticios
              </p>
            </div>
            <Link
              href="/composer/universidad"
              className="rounded-full px-2 py-1 text-[12px] font-medium text-[#2340c8] hover:bg-[#eef1fd]"
            >
              Cambiar
            </Link>
          </div>
        }
      >
        {children}
      </Shell>
    </Contexto.Provider>
  );
}
