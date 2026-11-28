// Papeleo. Toma el análisis ya generado y arma un .docx editable. No llama a ningún modelo: es instantáneo.
import { AlignmentType, Document, HeadingLevel, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType } from "docx";
import { ESCUELA, GRUPO, MAESTRA, nombreDe, TEMA_ACTUAL } from "@/lib/grupo";
import type { Analisis } from "@/lib/tipos";

const p = (text: string, bold = false) => new Paragraph({ children: [new TextRun({ text, bold })], spacing: { after: 120 } });
const h = (text: string, level: (typeof HeadingLevel)[keyof typeof HeadingLevel] = HeadingLevel.HEADING_2) =>
  new Paragraph({ text, heading: level, spacing: { before: 240, after: 120 } });
const celda = (text: string, bold = false) => new TableCell({ children: [p(text, bold)] });

export async function POST(req: Request) {
  const { analisis } = (await req.json()) as { analisis: Analisis };
  const hoy = new Date().toLocaleDateString("es-MX", { dateStyle: "long" });

  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({ text: "Planeación didáctica y reporte de seguimiento", heading: HeadingLevel.TITLE, alignment: AlignmentType.CENTER }),
          p(`${ESCUELA} · Grupo ${GRUPO} · ${MAESTRA}`),
          p(`Fecha: ${hoy} · Tema: ${TEMA_ACTUAL}`),
          p("Borrador generado por Sinapsis con evidencia de clase y trabajos en papel. Revisar y firmar.", true),

          h("1. Planeación semanal"),
          p(`Campo formativo: ${analisis.planeacion.campoFormativo}`),
          p(`Contenido: ${analisis.planeacion.contenido}`),
          p(`PDA: ${analisis.planeacion.pda}`),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({ children: [celda("Día", true), celda("Actividad", true), celda("Ajuste por el grupo", true)] }),
              ...analisis.planeacion.sesiones.map((s) => new TableRow({ children: [celda(s.dia), celda(s.actividad), celda(s.ajusteGrupo)] })),
            ],
          }),

          h("2. Reporte de rezago por alumno"),
          ...analisis.reportes.flatMap((r) => [
            h(nombreDe(r.alumnoId), HeadingLevel.HEADING_3),
            p(r.diagnostico),
            p(`Misión: ${r.mision.titulo}`, true),
            p(r.mision.instrucciones),
            p(`Evidencia a entregar: ${r.mision.evidencia}`),
          ]),

          h("3. Firma"),
          p("Revisó y aprueba: ______________________________"),
          p(MAESTRA),
        ],
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="sinapsis-${GRUPO.replace(/\W/g, "")}-planeacion.docx"`,
    },
  });
}
