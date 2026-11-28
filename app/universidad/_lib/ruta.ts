// Opciones de "ruta complementaria" por carrera para el grupo universitario.
// Los datos de ruta salen de docs/ (copiados a mano); no se importa docs/ en runtime.
// Ninguna cifra se presenta como hecho salvo que su marca sea V (verificado abriendo la fuente).
// Las demandas y salarios de docs/ no se muestran aquí a propósito.

export type MarcaDato = "V" | "NV" | "est."; // V = verificado abriendo la fuente; NV = no verificado; est. = estimación propia
export type OpcionRuta = {
  tipo: "certificación" | "programa dual" | "proyecto con empresa";
  titulo: string;
  quien: string;
  detalle: string;
  costo?: string;
  marca: MarcaDato;
  fuente: string;
  url?: string;
};

export const TIPO_DE_CAMBIO_SUPUESTO = 19.66; // MXN por USD, supuesto de docs/datos/certificaciones.csv

export const MARCAS: Record<MarcaDato, string> = { V: "Verificado", NV: "Sin verificar", "est.": "Estimación" };

export const RUTAS_POR_CARRERA: Record<string, OpcionRuta[]> = {
  "Ingeniería Industrial": [
    {
      tipo: "certificación",
      titulo: "ASQ Certified Six Sigma Green Belt (CSSGB)",
      quien: "ASQ",
      detalle: "Ámbito: calidad, manufactura y logística.",
      // docs/datos/certificaciones.csv: "USD 338/438 (socio/no socio) según una guía de 2026, o USD 383/483 según otras = ~6,650-9,500 MXN a 19.66"
      costo: "USD 338/438 (socio/no socio) según una guía de 2026 = ~6,650–8,611 MXN a 19.66 (est.); otras fuentes dan USD 383/483",
      marca: "NV",
      fuente: "docs/datos/certificaciones.csv (fila ASQ Green Belt)",
      url: "https://asq.org/cert/six-sigma-green-belt",
    },
    {
      tipo: "programa dual",
      titulo: "Universidad en tu Empresa (UACJ)",
      quien: "UACJ",
      detalle: "26 inscritos en Ing. Industrial y Mecatrónica",
      marca: "V",
      fuente: "docs/investigacion/08-universidad-chihuahua.md §4 [7]",
    },
    {
      tipo: "proyecto con empresa",
      titulo: "Convenios INDEX Chihuahua con la academia: conferencias, visitas industriales, prácticas y proyectos",
      quien: "INDEX Chihuahua",
      detalle: "Vinculación entre academia e industria.",
      marca: "NV",
      fuente: "docs/datos/programas_politicas.csv (INDEX Chihuahua - convenios con academia)",
    },
  ],
  "Ingeniería Mecatrónica": [
    {
      tipo: "certificación",
      titulo: "Estándares CONOCER de mantenimiento a sistemas mecatrónicos (candidato EC0742; código por confirmar en RENEC)",
      quien: "CONOCER",
      detalle: "Estándar de competencia en mantenimiento a sistemas mecatrónicos.",
      costo: "no encontrado",
      marca: "NV",
      fuente: "docs/datos/certificaciones.csv (CONOCER EC0742)",
      url: "https://www.dof.gob.mx/nota_detalle.php?codigo=5447422&fecha=10/08/2016",
    },
    {
      tipo: "programa dual",
      titulo: "Dual Bosch Zaragoza + UTCJ (Ing. Mecatrónica): 80% planta / 20% aula desde 2015",
      quien: "Bosch Zaragoza con UTCJ",
      detalle: "Cifra de becas posiblemente desactualizada.",
      marca: "NV",
      fuente: "docs/datos/programas_politicas.csv (Educación dual Bosch Zaragoza + UTCJ)",
      url: "https://mexicoindustry.com/noticia/formacin-dual-profesionaliza-a-la-industria-en-cd-jurez",
    },
    {
      tipo: "certificación",
      titulo: "Certificaciones de PLC por fabricante (Siemens, Rockwell)",
      quien: "Fabricantes (Siemens, Rockwell)",
      detalle: "Certificaciones de PLC por fabricante.",
      costo: "sin costo verificado",
      marca: "NV",
      fuente: "docs/datos/rutas_profesiones.json (ruta de mecatrónica)",
    },
  ],
  // La carrera de sistemas no tiene registro propio en docs/: se usa el registro más cercano,
  // la ruta de software y datos de docs/datos/rutas_profesiones.json.
  "Ingeniería en Sistemas Computacionales": [
    {
      tipo: "certificación",
      titulo: "AWS Certified Cloud Practitioner (CLF-C02)",
      quien: "Amazon Web Services",
      detalle: "Vigencia 3 años.",
      costo: "USD 100 (~1,966 MXN a 19.66 (est.); impuestos aparte)",
      marca: "V",
      fuente: "docs/datos/certificaciones.csv (fila AWS Cloud Practitioner)",
      url: "https://aws.amazon.com/certification/certified-cloud-practitioner/",
    },
    {
      tipo: "certificación",
      titulo: "Cisco CCNA 200-301",
      quien: "Cisco (examen con Pearson VUE)",
      detalle: "Centro de examen en Chihuahua o Juárez: no confirmado.",
      costo: "USD 300 (~5,898 MXN a 19.66 (est.))",
      marca: "V",
      fuente: "docs/datos/certificaciones.csv (fila Cisco CCNA)",
      url: "https://www.cisco.com/site/us/en/learn/training-certifications/certifications/enterprise/ccna/index.html",
    },
    {
      tipo: "certificación",
      titulo: "Cisco NetAcad: Introduction to Cybersecurity (curso)",
      quien: "Cisco Networking Academy",
      detalle: "~6 horas según snippet; gratuidad no leída en la fuente.",
      marca: "NV",
      fuente: "docs/datos/certificaciones.csv (fila Cisco NetAcad ciberseguridad)",
      url: "https://www.netacad.com/courses/introduction-to-cybersecurity",
    },
  ],
};
