"use client";
// Paneles alrededor del chat: materia, tareas y calificaciones. Todo sale de lib/composer (expediente + práctica guardada).
// Regla: calificación = solo lo que registró el profesor. Lo demás es avance contra la propia marca y se dice así.
import { EstadoVacio, Icono, Racha } from "@/components/ui";
import { MARCAS } from "@/app/universidad/_lib/ruta";
import { CurvasNivel } from "@/app/papas/_piezas/Marca";
import type { Expediente, SeriePractica } from "@/lib/composer";
import { resumenPractica, semanaDe } from "@/lib/composer";
import { fechaCorta, useMontado } from "./piezas";

type Preguntar = (contexto: string) => void;

function BotonPreguntar({ contexto, onPreguntar, texto = "Preguntar" }: { contexto: string; onPreguntar: Preguntar; texto?: string }) {
  return (
    <button
      type="button"
      onClick={() => onPreguntar(contexto)}
      className="mv-enlace shrink-0 rounded-full px-2.5 py-1 text-[13px] font-medium text-[#2340c8] hover:bg-[#eef1fd]"
    >
      {texto}
    </button>
  );
}

// ───────────────────────── Materia ─────────────────────────

export function PanelMateria({ e, onPreguntar }: { e: Expediente; onPreguntar: Preguntar }) {
  const clases = e.unidades.reduce((n, u) => n + u.clases.length, 0);
  return (
    <div className="grid gap-4">
      <section className="mv-tarjeta overflow-hidden" aria-labelledby="t-materia">
        <div className="relative bg-[#172661] px-5 pt-5 pb-12 text-[#ffffff]">
          <h3 id="t-materia" className="mv-titular text-[34px]">
            {e.materia.nombre}
          </h3>
          <p className="mt-2 text-[14px] text-[#bcc7f5]">
            Grupo {e.materia.grupo} con {e.materia.profesor}
          </p>
          <p className="mt-0.5 text-[14px] text-[#bcc7f5]">Ahora van en {e.materia.temaActual.toLowerCase()}.</p>
          <CurvasNivel color="#8e9fec" className="pointer-events-none absolute inset-x-0 bottom-0 h-10 opacity-60" />
        </div>
        <div className="px-5 py-4 text-[13px] text-[#4d586b]">
          {clases} clases registradas en {e.unidades.length} {e.unidades.length === 1 ? "unidad" : "unidades"}. Toca un tema para preguntarle a Sinapsis.
        </div>
      </section>

      {[...e.unidades].reverse().map((u) => (
        <section key={u.nombre} className="mv-tarjeta p-5" aria-labelledby={`u-${u.nombre}`}>
          <h3 id={`u-${u.nombre}`} className="text-[15px] font-semibold tracking-[-0.015em]">
            {u.nombre}
          </h3>
          <ol className="mt-3 grid gap-3">
            {[...u.clases].reverse().map((c) => (
              <li key={c.fecha} className="border-t border-[#ececef] pt-3 first:border-t-0 first:pt-0">
                <p className="text-[12px] tabular-nums text-[#4d586b]">Clase del {fechaCorta(c.fecha)}</p>
                <ul className="mt-1 grid gap-0.5">
                  {c.temas.map((t) => (
                    <li key={t} className="-mx-2 flex items-center justify-between gap-2 rounded-[4px] px-2 py-1 hover:bg-[#f4f4f6]">
                      <span className="text-[15px]">{t}</span>
                      <BotonPreguntar contexto={`Tema: ${t}`} onPreguntar={onPreguntar} />
                    </li>
                  ))}
                </ul>
                {c.dudas.map((d) => (
                  <p key={d} className="mt-2 rounded-[4px] bg-[#f4f4f6] px-3 py-2 text-[13px] leading-relaxed text-[#3c4555]">
                    Duda que salió en clase: “{d}”
                  </p>
                ))}
              </li>
            ))}
          </ol>
        </section>
      ))}
      <p className="px-1 text-[12px] leading-relaxed text-[#4d586b]">Por ahora {e.materia.nombre} es la única materia conectada a Sinapsis. Cuando se sume otra, aparece aquí.</p>
    </div>
  );
}

// ───────────────────────── Tareas ─────────────────────────

export function PanelTareas({
  e,
  series,
  onPreguntar,
  onPracticar,
}: {
  e: Expediente;
  series: SeriePractica[];
  onPreguntar: Preguntar;
  onPracticar: () => void;
}) {
  const montado = useMontado();
  const hoy = montado ? resumenPractica(series).hoy : false;
  const foco = e.errores.filter((x) => x.estado !== "superado").slice(0, 2).map((x) => x.tipo.toLowerCase());
  return (
    <div className="grid gap-4">
      <section className="mv-tarjeta p-5" aria-labelledby="t-practica">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 id="t-practica" className="text-[15px] font-semibold tracking-[-0.015em]">
              Práctica de hoy
            </h3>
            <p className="mt-1 text-[14px] leading-relaxed text-[#4d586b]">
              Cinco reactivos cortos{foco.length ? ` sobre ${foco.join(" y ")}` : ""}.
            </p>
          </div>
          <span className={`mv-chip ${hoy ? "mv-chip--ok" : "mv-chip--neutro"}`}>{hoy ? "Hecha" : "Pendiente"}</span>
        </div>
        <button type="button" className="mv-boton mv-boton--claro mt-4 w-full" onClick={onPracticar}>
          {hoy ? "Hacer otra serie" : "Empezar la práctica"}
        </button>
      </section>

      {e.mision ? (
        <section className="mv-tarjeta overflow-hidden" aria-labelledby="t-mision">
          <div className="relative bg-[#172661] px-5 pt-5 pb-5 text-[#ffffff]">
            <div className="flex items-start justify-between gap-3">
              <p className="text-[13px] text-[#bcc7f5]">Misión fuera de la pantalla</p>
              <span className="mv-chip bg-[#192c80] text-[#dde3fb]">Pendiente</span>
            </div>
            <h3 id="t-mision" className="mt-2 font-serif text-[24px] leading-tight">
              {e.mision.titulo}
            </h3>
            <p className="mt-3 text-[14px] leading-relaxed text-[#dde3fb]">{e.mision.instrucciones}</p>
            <div className="mt-4 rounded-[4px] bg-[#ffffff] p-3.5 text-[#0e1740]">
              <p className="text-[12px] text-[#4d586b]">Qué entregas, en papel, a tu profe</p>
              <p className="mt-1 text-[14px] leading-relaxed">{e.mision.evidencia}</p>
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 px-5 py-3.5">
            <p className="text-[13px] text-[#4d586b]">Sinapsis te guía con preguntas; la misión la haces tú.</p>
            <BotonPreguntar contexto={`Misión: ${e.mision.titulo}`} onPreguntar={onPreguntar} texto="Pedir una pista" />
          </div>
        </section>
      ) : (
        <EstadoVacio
          compacto
          titulo="Tu profe todavía no te deja misión."
          descripcion="Cuando la deje, aparece aquí con lo que tienes que entregar."
          accion={
            <button type="button" className="mv-boton mv-boton--claro" onClick={onPracticar}>
              Mientras, haz una práctica rápida
            </button>
          }
        />
      )}

      <section className="mv-tarjeta p-5" aria-labelledby="t-ruta">
        <h3 id="t-ruta" className="text-[15px] font-semibold tracking-[-0.015em]">
          Ruta de complemento
        </h3>
        <p className="mt-1 text-[13px] leading-relaxed text-[#4d586b]">
          Ideas para {e.alumno.carrera}. Son para platicarlas con tu tutor o tutora, no son obligatorias.
        </p>
        {e.ruta.length === 0 ? (
          <p className="mt-3 text-[14px] text-[#4d586b]">Aún no hay opciones registradas para tu carrera.</p>
        ) : (
          <ul className="mt-3 grid gap-3">
            {e.ruta.map((r) => (
              <li key={r.titulo} className="border-t border-[#ececef] pt-3 first:border-t-0 first:pt-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mv-chip mv-chip--neutro">{r.tipo.charAt(0).toUpperCase() + r.tipo.slice(1)}</span>
                  <span className={`mv-chip ${r.marca === "V" ? "mv-chip--ok" : "mv-chip--neutro"}`}>{MARCAS[r.marca]}</span>
                </div>
                <p className="mt-1.5 text-[15px] leading-snug font-medium">{r.titulo}</p>
                <p className="mt-0.5 text-[13px] text-[#4d586b]">{r.quien}</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-1">
                  <BotonPreguntar contexto={`Ruta de complemento: ${r.titulo}`} onPreguntar={onPreguntar} texto="Preguntar" />
                  {r.url && (
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mv-enlace inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[13px] font-medium text-[#4d586b] hover:bg-[#f4f4f6]"
                    >
                      Abrir la fuente <Icono nombre="open_in_new" tamano={15} />
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

// ───────────────────────── Calificaciones y avance ─────────────────────────

const pct = (v: number) => `${Math.round(v * 100)}%`;
const ESTADO = {
  persistente: { texto: "Sigue en tu última hoja", chip: "" },
  nuevo: { texto: "Apareció en tu última hoja", chip: "mv-chip--neutro" },
  registrado: { texto: "Registrado", chip: "mv-chip--neutro" },
  superado: { texto: "Ya no aparece", chip: "mv-chip--ok" },
} as const;

export function PanelCalificaciones({ e, series, onPracticar }: { e: Expediente; series: SeriePractica[]; onPracticar: () => void }) {
  const montado = useMontado();
  const practica = resumenPractica(series);
  return (
    <div className="grid gap-4">
      {/* 1. Calificaciones: solo lo que registró el profesor */}
      <section className="mv-tarjeta p-5" aria-labelledby="t-calif">
        <h3 id="t-calif" className="text-[15px] font-semibold tracking-[-0.015em]">
          Calificaciones
        </h3>
        <p className="mt-1 text-[13px] leading-relaxed text-[#4d586b]">Las pone y firma tu profe. Sinapsis no califica ni adivina tu nota.</p>
        <div className="mt-4 flex items-center justify-between gap-3 rounded-[4px] bg-[#f4f4f6] px-3.5 py-3">
          <span className="text-[14px]">Parcial de {e.materia.nombre}</span>
          <span className="text-[13px] text-[#4d586b]">Tu profe aún no la registra</span>
        </div>
        <p className="mt-4 text-[13px] font-medium text-[#4d586b]">Hojas revisadas por tu profe</p>
        {e.hojas.length === 0 ? (
          <p className="mt-2 text-[14px] text-[#4d586b]">Todavía no hay hojas revisadas. Cuando tu profe revise la primera, aparece aquí.</p>
        ) : (
          <table className="mt-1 w-full text-[14px]">
            <caption className="sr-only">Hojas revisadas: fecha, tema y aciertos</caption>
            <tbody>
              {[...e.hojas].reverse().map((h, k) => (
                <tr key={`${h.fecha}-${k}`} className="border-t border-[#ececef] first:border-t-0">
                  <td className="py-2.5 pr-3 text-[13px] whitespace-nowrap tabular-nums text-[#4d586b]">{fechaCorta(h.fecha)}</td>
                  <td className="py-2.5 pr-3">{h.tema}</td>
                  <td className="py-2.5 text-right whitespace-nowrap tabular-nums">
                    <span className="font-semibold">{h.aciertos}</span>
                    <span className="text-[#4d586b]"> de {h.total}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* 2. Avance contra sí mismo: no es calificación */}
      <section className="mv-tarjeta p-5" aria-labelledby="t-avance">
        <h3 id="t-avance" className="text-[15px] font-semibold tracking-[-0.015em]">
          Tu avance contra ti
        </h3>
        <p className="mt-1 text-[13px] leading-relaxed text-[#4d586b]">No es calificación: es tu marca contra tu propia marca, como en el gym. Nadie más la ve.</p>

        {e.marca ? (
          <div className="mt-4">
            <p className="text-[13px] text-[#4d586b]">Tu última hoja</p>
            <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-[36px] leading-none font-light tracking-[-0.04em] tabular-nums">{pct(e.marca.actual)}</span>
              <span className={`mv-chip ${e.marca.etiqueta === "nueva mejor marca" ? "mv-chip--ok" : "mv-chip--neutro"}`}>
                {e.marca.etiqueta.charAt(0).toUpperCase() + e.marca.etiqueta.slice(1)}
              </span>
            </div>
            <p className="mt-1.5 text-[13px] text-[#4d586b]">
              Tu mejor marca antes era {pct(e.marca.marcaPrevia)}.
              {e.marca.etiqueta === "semana pesada" ? " Una semana pesada no borra lo que ya levantaste." : ""}
            </p>
          </div>
        ) : (
          <p className="mt-4 text-[14px] text-[#4d586b]">Con tu segunda hoja revisada ya hay con qué comparar.</p>
        )}

        {e.errores.length > 0 && (
          <div className="mt-5">
            <p className="text-[13px] text-[#4d586b]">Errores que se van</p>
            <p className="mt-0.5 text-[12px] leading-relaxed text-[#4d586b]">Salen de tus hojas y son hipótesis: tu profe las confirma contigo.</p>
            <ul className="mt-2 grid gap-2">
              {e.errores.map((x) => (
                <li key={x.tipo} className="flex items-center justify-between gap-3">
                  <span className="text-[14px]">{x.tipo}</span>
                  <span className={`mv-chip ${ESTADO[x.estado].chip}`}>{ESTADO[x.estado].texto}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {e.voz && (
          <p className="mt-5 text-[14px] leading-relaxed">
            <span className="text-[#4d586b]">En clase: </span>
            {e.voz.cambio > 0.05
              ? "tu última participación salió mejor que tu promedio. Se nota cuando lo dices en voz alta."
              : e.voz.cambio < -0.05
                ? "tu última participación quedó por debajo de tu promedio. Pasa; lo importante es seguir levantando la mano."
                : "tu última participación va igual que tu promedio."}
          </p>
        )}
      </section>

      {/* 3. Práctica: racha en palabras y kilos */}
      <section className="mv-tarjeta p-5" aria-labelledby="t-racha">
        <h3 id="t-racha" className="sr-only">
          Tu práctica
        </h3>
        {!montado ? (
          <div className="mv-esqueleto h-24" />
        ) : series.length === 0 ? (
          <EstadoVacio
            compacto
            className="!px-0 !py-2"
            titulo="Todavía no haces tu primera serie."
            descripcion="Son cinco reactivos cortos con tus propios errores. Tu racha empieza ahí."
            accion={
              <button type="button" className="mv-boton mv-boton--claro" onClick={onPracticar}>
                Empezar la práctica
              </button>
            }
          />
        ) : (
          <>
            <Racha racha={practica.racha} titulo="Tu racha de práctica" dias={semanaDe(series)} />
            <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-[#ececef] pt-4">
              <div>
                <dt className="text-[12px] text-[#4d586b]">Series</dt>
                <dd className="mt-1 text-[24px] leading-none font-light tracking-[-0.04em] tabular-nums">{practica.series}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#4d586b]">Levantado</dt>
                <dd className="mt-1 text-[24px] leading-none font-light tracking-[-0.04em] tabular-nums">
                  {practica.kilosTotales}
                  <span className="text-[13px] text-[#4d586b]"> kg</span>
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#4d586b]">Última serie</dt>
                <dd className="mt-1 text-[24px] leading-none font-light tracking-[-0.04em] tabular-nums">
                  {practica.ultima?.aciertos ?? 0}
                  <span className="text-[13px] text-[#4d586b]"> de {practica.ultima?.total ?? 0}</span>
                </dd>
              </div>
            </dl>
          </>
        )}
      </section>
    </div>
  );
}
