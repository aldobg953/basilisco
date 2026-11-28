"use client";
// Foto de ejemplo para el demo en laptop (sin cámara): una hoja de cuaderno dibujada en canvas
// con la misión resuelta. Se procesa igual que una foto real.

export async function fotoDeEjemplo(titulo: string, nombre: string): Promise<Blob> {
  const W = 900;
  const H = 1150;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  if (!g) throw new Error("sin-canvas");

  // Mesa
  g.fillStyle = "#c9b48e";
  g.fillRect(0, 0, W, H);
  // Hoja ligeramente girada
  g.save();
  g.translate(W / 2, H / 2);
  g.rotate(-0.025);
  g.translate(-380, -510);
  g.shadowColor = "rgba(14,23,64,.35)";
  g.shadowBlur = 30;
  g.shadowOffsetY = 12;
  g.fillStyle = "#fffdf6";
  g.fillRect(0, 0, 760, 1020);
  g.shadowColor = "transparent";
  // Renglones
  g.strokeStyle = "#cfdcf0";
  g.lineWidth = 2;
  for (let y = 90; y < 1000; y += 42) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(760, y);
    g.stroke();
  }
  g.strokeStyle = "#f1a7a7";
  g.beginPath();
  g.moveTo(70, 0);
  g.lineTo(70, 1020);
  g.stroke();

  const lapiz = "#22305a";
  g.fillStyle = lapiz;
  g.font = "bold 44px 'Comic Sans MS', 'Segoe Print', cursive";
  g.fillText(titulo, 92, 74, 640);
  g.font = "32px 'Comic Sans MS', 'Segoe Print', cursive";
  g.fillText(nombre, 560, 160);

  // Dos figuras del mismo tamaño: una en 2 y otra en 4, con una parte coloreada.
  const figura = (x: number, partes: number, etiqueta: string) => {
    const w = 260;
    const h = 330;
    const y = 230;
    g.fillStyle = "rgba(37,189,162,.55)";
    g.fillRect(x, y, w / partes, h);
    g.strokeStyle = lapiz;
    g.lineWidth = 5;
    g.strokeRect(x, y, w, h);
    for (let k = 1; k < partes; k++) {
      g.beginPath();
      g.moveTo(x + (w / partes) * k, y);
      g.lineTo(x + (w / partes) * k, y + h);
      g.stroke();
    }
    g.fillStyle = lapiz;
    g.font = "bold 52px 'Comic Sans MS', 'Segoe Print', cursive";
    g.fillText(etiqueta, x + w / 2 - 34, y + h + 70);
  };
  figura(110, 2, "1/2");
  figura(420, 4, "1/4");

  g.font = "38px 'Comic Sans MS', 'Segoe Print', cursive";
  g.fillText("Tiene más el de 1/2 porque", 100, 760);
  g.fillText("los pedazos son más grandes.", 100, 802);
  // Chispa de 4 puntas dibujada a lápiz (en canvas no hay fuente de íconos).
  g.save();
  g.translate(640, 900);
  g.scale(2.4, 2.4);
  g.fillStyle = "rgba(37,189,162,.8)";
  g.fill(new Path2D("M0 -12c.6 5.6 3.4 8.6 12 12-8.6 3.4-11.4 6.4-12 12-.6-5.6-3.4-8.6-12-12 8.6-3.4 11.4-6.4 12-12Z"));
  g.restore();
  g.restore();

  return new Promise((ok, mal) => c.toBlob((b) => (b ? ok(b) : mal(new Error("sin-blob"))), "image/jpeg", 0.9));
}
