// "Mi misión" para un niño de 8 años: parte las instrucciones del diagnóstico (un párrafo largo para la maestra)
// en pasos cortos, separa la pista (para que primero lo intente) y el plan B. Si el texto no trae ese formato,
// se muestra completo como un solo paso: nunca se pierde contenido.

export type MisionParaNino = {
  minutos: number | null;
  oficio: string | null;
  pasos: string[];
  pista: string | null;
  planB: string | null;
};

// Corta después de . ? ! … (con comillas de cierre opcionales) cuando sigue una mayúscula, ¿, ¡ o comillas de apertura.
const FRASES = /(?<=[.?!…]["”»]?)\s+(?=[A-ZÁÉÍÓÚÑ¿¡"“«])/u;
const PLAN_B = /^Si (no|nadie)\b/u;

export function partirMision(instrucciones: string): MisionParaNino {
  let texto = instrucciones.trim();
  let minutos: number | null = null;
  let oficio: string | null = null;

  // Encabezado del formato de demo: "15 min · Oficio: costurera de la familia o del barrio."
  const min = texto.match(/^(\d+)\s*min\b\s*[·\-–—]?\s*/u);
  if (min) {
    minutos = Number(min[1]);
    texto = texto.slice(min[0].length);
  }
  const ofi = texto.match(/^Oficio:\s*([^.]+)\.\s*/u);
  if (ofi) {
    oficio = ofi[1].trim();
    texto = texto.slice(ofi[0].length);
  }

  const pasos: string[] = [];
  const pista: string[] = [];
  const planB: string[] = [];
  let destino: string[] = pasos;
  for (const frase of texto.split(FRASES).map((f) => f.trim()).filter(Boolean)) {
    if (/^Pista:\s*/u.test(frase)) {
      destino = pista;
      pista.push(frase.replace(/^Pista:\s*/u, ""));
      continue;
    }
    if (PLAN_B.test(frase)) destino = planB;
    destino.push(frase);
  }

  const mayuscula = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
  return {
    minutos,
    oficio: oficio ? mayuscula(oficio) : null,
    pasos: pasos.length ? pasos : [instrucciones.trim()],
    pista: pista.length ? mayuscula(pista.join(" ")) : null,
    planB: planB.length ? planB.join(" ") : null,
  };
}

/**
 * Obra de dominio público por alumno, la misma que usa el carrusel de misiones del panel
 * (app/_componentes/MisionesCarrusel.tsx; créditos en public/misiones/CREDITOS.md). Teñidas en tres tonos de la marca.
 */
export const OBRA_MISION: Record<string, { img: string; obra: string; autor: string }> = {
  sofia: { img: "/misiones/sofia.jpg", obra: "Iguanodon", autor: "B. W. Hawkins, 1854" },
  mateo: { img: "/misiones/mateo.jpg", obra: "Juego de pelota", autor: "Códice Magliabechiano" },
  valentina: { img: "/misiones/valentina.jpg", obra: "El cometa de 1882", autor: "José María Velasco" },
  diego: { img: "/misiones/diego.jpg", obra: "Madre e hija", autor: "Códice Mendoza, Bodleian Libraries (CC BY 4.0)" },
  camila: { img: "/misiones/camila.jpg", obra: "Colibríes del Valle de México", autor: "José María Velasco" },
};
