// Guion sin llave · SOLO SERVIDOR. Sin ANTHROPIC_API_KEY el composer sigue vivo: mapea fichas, palabras y recursos adjuntos
// a las MISMAS herramientas y componentes, con texto corto de coach. Determinista: mismo turno, misma respuesta.
import { escribirPausado, type Emitir, type ResultadoHerramienta } from "@/app/composer/_motor/servidor";
import type { Resultado, TurnoEntrada } from "@/app/composer/_motor/protocolo";
import { leerEnunciado } from "./datos";
import {
  componenteAvance,
  componenteCalificaciones,
  componenteMateria,
  componentePasos,
  componenteTareas,
  ejercicioDeTarea,
  ejercicioLibre,
  type Contexto,
} from "./herramientas";

const tiene = (t: string, ...p: string[]) => p.some((x) => t.includes(x));

export async function guion(c: Contexto, turnos: TurnoEntrada[], veredicto: Resultado | null, emitir: Emitir, senal: AbortSignal) {
  const ultimo = turnos[turnos.length - 1];
  const texto = ultimo.texto.toLowerCase();
  const libresPrevios = turnos.filter((t) => t.respuesta?.ref?.tipo === "libre").length;
  let n = 0;
  const decir = (s: string) => escribirPausado(emitir, s, senal);
  const mostrar = (r: ResultadoHerramienta) => {
    if (r.componente) emitir({ t: "componente", id: `g-${turnos.length}-${n++}`, ...r.componente });
  };
  const nombre = c.e.alumno.nombre;

  // 1. Contestó un ejercicio
  const r = ultimo.respuesta;
  if (r) {
    const esTarea = r.ref?.tipo === "tarea";
    if (veredicto === "bien") {
      const conf = r.confianza;
      await decir(
        conf !== null && conf < 50
          ? `Bien. Y dijiste ${conf} de confianza: sabías más de lo que creías. `
          : r.pistasUsadas === 0
            ? "Bien, y sin pistas. Esa barra iba completa. "
            : `Bien. Usaste ${r.pistasUsadas} ${r.pistasUsadas === 1 ? "pista" : "pistas"} y llegaste tú. `,
      );
      if (esTarea) {
        const t = c.datos.hoy.pendientes.find((x) => x.aplicacionId === r.ref.aplicacionId);
        const i = t?.problemas.findIndex((p) => p.itemId === r.ref.itemId) ?? -1;
        const sig = t && i >= 0 ? t.problemas[i + 1] : undefined;
        if (sig) {
          await decir("Va el que sigue.");
          mostrar(ejercicioDeTarea(c, t!.aplicacionId, sig.itemId));
        } else await decir("Terminaste los problemas de esta hoja en pantalla. Llévala en papel a tu profe.");
      } else {
        await decir("¿Otro? Este es de un tema distinto, para mezclar.");
        mostrar(ejercicioLibre(c, libresPrevios + 1));
      }
      return;
    }
    if (veredicto === "casi") {
      if (esTarea) {
        const t = c.datos.hoy.pendientes.find((x) => x.aplicacionId === r.ref.aplicacionId);
        const p = t?.problemas.find((x) => x.itemId === r.ref.itemId);
        const pista = p?.pistas[Math.min(r.pistasUsadas, (p?.pistas.length ?? 1) - 1)];
        await decir(
          `Casi. ${r.causa.trim() ? "Gracias por contarme cómo lo hiciste; eso ayuda. " : ""}Una pregunta antes de que lo intentes otra vez: ${pista ?? "¿en qué paso dudaste más?"}`,
        );
      } else {
        await decir(
          `Casi. ${r.causa.trim() ? "Ya me dijiste cómo lo pensaste. " : ""}¿En qué paso crees que se fue? Cuando lo tengas, toca "Otra vez" en el ejercicio.`,
        );
      }
      return;
    }
    await decir("Lo guardé. Esta tarea no la puedo revisar desde aquí: la revisa tu profe en papel.");
    return;
  }

  // 2. Adjuntó algo de la app
  const adjunto = ultimo.adjuntos?.[0];
  if (adjunto) {
    if (adjunto.tipo === "tarea") {
      const t = c.datos.hoy.pendientes.find((x) => x.aplicacionId === adjunto.id);
      if (t?.clase === "defensa") {
        mostrar(componentePasos(c, t.aplicacionId));
        await decir("La defensa oral la agenda tu profe en el aula; desde aquí no se graba. Lo que sí podemos hacer: ensaya conmigo. ¿Qué paso de tu hoja vas a explicar?");
        return;
      }
      if (t?.clase === "mision") {
        mostrar(componentePasos(c, t.aplicacionId));
        await decir("Esta misión es fuera de la pantalla. Te dejo los pasos para palomear. ¿Cuál crees que es el primero que puedes hacer hoy?");
        return;
      }
      if (t) {
        await decir(`Vamos con "${t.titulo}". Te dejo los pasos y abrimos el primero. Yo te hago preguntas; la respuesta la sacas tú.`);
        mostrar(componentePasos(c, t.aplicacionId));
        mostrar(ejercicioDeTarea(c, t.aplicacionId));
        return;
      }
    }
    if (adjunto.tipo === "materia") {
      mostrar(componenteMateria(c));
      await decir(`Ahí está ${adjunto.titulo}. ¿Qué tema de la última clase quieres repasar? Te pregunto yo para ver si quedó.`);
      return;
    }
    if (adjunto.tipo === "calificaciones") {
      mostrar(componenteCalificaciones(c));
      await decir("Estas son las hojas que revisó tu profe. Lo que sigue lo entrenamos aquí: ¿quieres ver tu avance o hacemos un ejercicio?");
      return;
    }
    if (adjunto.tipo === "avance") {
      mostrar(componenteAvance(c));
      await decir("Esto es contra ti mismo, hoja por hoja. ¿Por qué crees que ese error sigue apareciendo?");
      return;
    }
    if (adjunto.tipo === "ejercicio") {
      await decir("Va uno de práctica libre. Antes de revisar, dime qué tan seguro estás.");
      mostrar(ejercicioLibre(c, libresPrevios, adjunto.id));
      return;
    }
  }

  // 3. Palabras clave y fichas
  if (tiene(texto, "calific", "nota", "promedio", "pasar", "reprob")) {
    mostrar(componenteCalificaciones(c));
    await decir("Tus calificaciones están en el menú Calificaciones. ¿Vemos tu avance contra tu propia marca?");
    return;
  }
  if (tiene(texto, "avance", "progreso", "marca", "mejor")) {
    mostrar(componenteAvance(c));
    await decir("Esto es contra ti mismo, hoja por hoja. ¿Por qué crees que ese error sigue apareciendo?");
    return;
  }
  if (tiene(texto, "practic", "ejercicio", "reactivo", "entren")) {
    await decir(`Va, ${nombre}. Práctica libre con tus propios errores. Elige, dime qué tan seguro estás y luego reviso.`);
    mostrar(ejercicioLibre(c, libresPrevios));
    return;
  }
  if (tiene(texto, "materia", "unidad", "clase", "tema")) {
    mostrar(componenteMateria(c));
    await decir("Esto llevan en la materia. Toca un tema para preguntarme por él, o dime cuál te costó más.");
    return;
  }
  if (tiene(texto, "paso", "empez", "arranc", "misión", "mision")) {
    const t = c.datos.hoy.pendientes.find((x) => x.clase === "mision") ?? c.datos.hoy.pendientes[0];
    if (t) {
      mostrar(componentePasos(c, t.aplicacionId));
      await decir("Paso por paso. ¿Cuál puedes hacer hoy mismo?");
      return;
    }
  }
  if (tiene(texto, "tarea", "pendiente", "hoy", "entreg")) {
    mostrar(componenteTareas(c));
    const hoja = c.datos.hoy.pendientes.find((x) => x.clase === "hoja");
    await decir(
      hoja
        ? `Tienes "${hoja.titulo}" con ${hoja.problemas.length} ${hoja.problemas.length === 1 ? "problema" : "problemas"}. ¿Abrimos el primero aquí? Tú lo resuelves; yo pregunto.`
        : "Hoy no hay hoja asignada. ¿Hacemos práctica libre?",
    );
    return;
  }
  if (tiene(texto, "respuesta", "resultado", "resuélv", "resuelv", "dime cuánto")) {
    const hoja = c.datos.hoy.pendientes.find((x) => x.clase === "hoja");
    const p = hoja?.problemas[0];
    await decir(
      `La respuesta de tu tarea la sacas tú; yo te acompaño con preguntas.${p ? ` Empecemos por aquí: ${p.pistas[0] ?? leerEnunciado(p.enunciado).texto}` : ""}`,
    );
    return;
  }
  await decir(`Le entramos, ${nombre}. Esto tienes hoy. ¿Por cuál empezamos?`);
  mostrar(componenteTareas(c));
}
