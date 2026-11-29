// Guion fijo del composer primaria: una máquina de pasos sin modelo ni red. Solo chips, nada de texto libre.
// Orden: metacognición (causa propia) → pista 1 (pregunta) → pista 2 → autorreporte → marca propia → misión en papel → cierre.
import type { Bloque } from "@/app/composer/_motor/protocolo";
// Ids por contador: sin aleatorios en el render (el prerender de Next no los admite).
let contador = 0;
export const nuevoId = () => `p-${++contador}`;
import { BANCO_PRIMARIA, type EjercicioPrimaria } from "./banco";

/** Minutos de la misión (convención de AGENTS.md: unos 15 minutos). */
const MINUTOS_MISION = 15;

export type Paso = "inicio" | "metacog" | "ejercicio" | "como" | "cierre" | "fin";

export type Estado = {
  paso: Paso;
  nombre: string;
  intereses: string[];
  grado: number;
  /** Tipo de error de la última hoja (clave de BANCO_PRIMARIA). */
  tipo: string;
  familia: boolean;
  ejIdx: number;
  pistas: number;
};

/** Lo que el chip dice cuando el niño (o la familia) lo toca. */
export type Chip = { id: string; etiqueta: string; dice: string };

export type Entrada = { bloques: Bloque[] };

const txt = (texto: string): Bloque => ({ tipo: "texto", texto });
const comp = (componente: string, props: Record<string, unknown>): Bloque => ({
  tipo: "componente",
  id: nuevoId(),
  componente,
  props,
});

export function tipoValido(tipo: string | undefined): string {
  return tipo && BANCO_PRIMARIA[tipo] ? tipo : "Comparación";
}

function ejercicioDe(e: Estado): EjercicioPrimaria {
  const lista = BANCO_PRIMARIA[e.tipo];
  return lista[e.ejIdx % lista.length];
}

/** Turnos de Sinapsis que abren un ejercicio: enunciado en tarjeta y la pregunta guía (pista 1). */
function abrirEjercicio(e: Estado, intro: string): Entrada[] {
  const ej = ejercicioDe(e);
  return [
    { bloques: [txt(intro), comp("ejercicio", { enunciado: ej.enunciado })] },
    { bloques: [txt(ej.pregunta)] },
  ];
}

/** Turno de Sinapsis que abre la conversación (sin chips previos). */
export function iniciar(
  alumno: { nombre: string; intereses: string[] },
  grado: number,
  tipo: string,
): { estado: Estado; turnos: Entrada[] } {
  const estado: Estado = {
    paso: "inicio",
    nombre: alumno.nombre,
    intereses: alumno.intereses,
    grado,
    tipo: tipoValido(tipo),
    familia: false,
    ejIdx: 0,
    pistas: 0,
  };
  return {
    estado,
    turnos: [{ bloques: [txt(`Hola, ${alumno.nombre}. ¿Practicamos fracciones un rato?`)] }],
  };
}

export function chipsDe(e: Estado): Chip[] {
  switch (e.paso) {
    case "inicio":
      return e.familia
        ? [{ id: "empezar", etiqueta: "Empezar", dice: "Empezar" }]
        : [
            { id: "empezar", etiqueta: "Empezar", dice: "Empezar" },
            { id: "familia", etiqueta: "Soy su mamá o papá", dice: "Soy su mamá o papá" },
          ];
    case "metacog":
      return [
        { id: "apuro", etiqueta: "Me apuré", dice: "Yo creo que me equivoqué porque me apuré." },
        { id: "no-entendi", etiqueta: "No entendí lo que pedía", dice: "Yo creo que me equivoqué porque no entendí lo que pedía." },
        { id: "no-sabia", etiqueta: "No sabía cómo se hace", dice: "Yo creo que me equivoqué porque no sabía cómo se hace." },
        { id: "no-se", etiqueta: "No sé", dice: "Yo creo que me equivoqué porque no sé." },
      ];
    case "ejercicio":
      return e.pistas === 0
        ? [
            { id: "hecho", etiqueta: "Ya lo hice en mi hoja", dice: "Ya lo hice en mi hoja" },
            { id: "pista", etiqueta: "Dame una pista", dice: "Dame una pista" },
          ]
        : [{ id: "hecho", etiqueta: "Ya lo hice en mi hoja", dice: "Ya lo hice en mi hoja" }];
    case "como":
      return [
        { id: "solo", etiqueta: "Solo", dice: "Solo" },
        { id: "con-pista", etiqueta: "Con una pista", dice: "Con una pista" },
        { id: "clase", etiqueta: "Lo llevo a clase", dice: "Lo llevo a clase" },
      ];
    case "cierre":
      return [
        { id: "listo", etiqueta: "Listo, voy", dice: "Listo, voy" },
        { id: "otra", etiqueta: "Otra vez", dice: "Otra vez" },
      ];
    case "fin":
      return [{ id: "reiniciar", etiqueta: "Empezar de nuevo", dice: "Empezar de nuevo" }];
  }
}

const RESULTADO: Record<string, string> = {
  solo: "bien",
  "con-pista": "casi",
  clase: "lo vemos en clase",
};

/** Aplica el chip tocado: devuelve el nuevo estado y los turnos de Sinapsis que siguen. */
export function avanzar(e: Estado, chip: Chip): { estado: Estado; turnos: Entrada[] } {
  const n = e.nombre;
  switch (e.paso) {
    case "inicio": {
      if (chip.id === "familia") {
        return {
          estado: { ...e, familia: true },
          turnos: [{ bloques: [txt(`Hola, familia de ${n}. Cuando ${n} esté lista o listo, toca Empezar.`)] }],
        };
      }
      return {
        estado: { ...e, paso: "metacog" },
        turnos: [
          {
            bloques: [
              txt(`En tu hoja me pareció ver que te costó **${e.tipo}**. Es solo una idea: tú dices si es así.`),
            ],
          },
          { bloques: [txt("¿Por qué crees que te equivocaste?")] },
        ],
      };
    }
    case "metacog":
      return {
        estado: { ...e, paso: "ejercicio", pistas: 0 },
        turnos: abrirEjercicio(e, "Gracias por pensarlo. Vamos con un ejercicio parecido al de tu hoja, no es el mismo."),
      };
    case "ejercicio": {
      if (chip.id === "pista") {
        const ej = ejercicioDe(e);
        return {
          estado: { ...e, pistas: 1 },
          turnos: [{ bloques: [txt(ej.pista)] }],
        };
      }
      return { estado: { ...e, paso: "como" }, turnos: [{ bloques: [txt("¿Cómo te salió?")] }] };
    }
    case "como": {
      const resultado = RESULTADO[chip.id] ?? "lo vemos en clase";
      const misionPapel = e.grado > 2;
      return {
        estado: { ...e, paso: "cierre" },
        turnos: [
          { bloques: [comp("resultado", { resultado })] },
          {
            bloques: [
              comp("marca", { hoy: e.pistas === 0 ? "sin pistas" : "con una pista", tipo: e.tipo }),
            ],
          },
          {
            bloques: [
              txt("Ahora tu misión, fuera de la pantalla."),
              comp("mision", {
                titulo: `Busca ${e.intereses[0] ?? "algo que te guste"} en tu casa o en la calle y cuéntalos.`,
                minutos: MINUTOS_MISION,
                evidencia: misionPapel
                  ? "Anótalo en una hoja con rayitas, una por cada uno. No tomes fotos. Tu familia no lo califica."
                  : "Cuéntaselo a tu familia. No hace falta escribir nada.",
              }),
            ],
          },
          { bloques: [txt("Ahora a tu hoja de papel. Cuando termines, avísame.")] },
        ],
      };
    }
    case "cierre": {
      if (chip.id === "otra") {
        const siguiente = { ...e, ejIdx: e.ejIdx + 1, pistas: 0, paso: "ejercicio" as Paso };
        return {
          estado: siguiente,
          turnos: abrirEjercicio(siguiente, "Otro ejercicio parecido, para tu hoja."),
        };
      }
      return {
        estado: { ...e, paso: "fin" },
        turnos: [{ bloques: [txt("Buen trabajo. Nos vemos en tu siguiente práctica.")] }],
      };
    }
    case "fin":
      return { estado: e, turnos: [] };
  }
}
