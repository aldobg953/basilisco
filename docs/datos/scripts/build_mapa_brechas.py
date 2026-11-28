"""Genera informe/mapa_brechas_chihuahua.html desde datos/brechas_carreras_chihuahua.csv.
Uso: python3 -I scripts/build_mapa_brechas.py datos/brechas_carreras_chihuahua.csv informe/mapa_brechas_chihuahua.html
"""
import csv, json, sys

src, out = sys.argv[1], sys.argv[2]
rows = []
for r in csv.DictReader(open(src, encoding="utf-8")):
    if not r["ambito_geografico"].lower().startswith("chih"):
        continue
    if r["clasificacion"] not in ("falta", "equilibrio", "sobra") or not r["indice_brecha"]:
        continue
    nota = r["es_estimacion"]
    rows.append({
        "c": r["carrera_o_campo"],
        "v": round(float(r["indice_brecha"]), 3),
        "k": r["clasificacion"],
        "m": int(float(r["matricula"] or 0)),
        "i": int(float(r["ingreso_mensual_mxn"] or 0)),
        "vol": "volatil" in nota or "n<30" in nota,
        "sens": "SENSIBLE" in nota,
    })
rows.sort(key=lambda x: -x["v"])

html = r"""<!doctype html>
<html lang="es"><head><meta charset="utf-8">
<title>Mapa de brechas de talento — Chihuahua</title>
<style>
.viz-root{--surface-1:#ffffff;--text-primary:var(--foreground,#191919);--text-secondary:var(--muted-foreground,#666666);--grid:#e6e6e6;
 --falta:#257de0;--sobra:#ec4647;--equil:#9c9c9c;}
@media (prefers-color-scheme: dark){:root:where(:not([data-theme="light"])) .viz-root{color-scheme:dark;
 --surface-1:#191919;--text-primary:var(--foreground,#efefef);--text-secondary:var(--muted-foreground,#9c9c9c);--grid:#2e2e2e;
 --falta:#338ced;--sobra:#eb6263;--equil:#6f6f6f;}}
:root[data-theme="dark"] .viz-root{color-scheme:dark;--surface-1:#191919;--text-primary:var(--foreground,#efefef);
 --text-secondary:var(--muted-foreground,#9c9c9c);--grid:#2e2e2e;--falta:#338ced;--sobra:#eb6263;--equil:#6f6f6f;}
body{margin:0}
.viz-root{color:var(--text-primary);font:13px/1.4 var(--font-sans,system-ui,sans-serif);padding:0;max-width:980px}
h1{font-size:18px;margin:0 0 4px} .sub{color:var(--text-secondary);margin:0 0 12px}
.legend{display:flex;gap:18px;margin:8px 0 12px;color:var(--text-primary)}
.legend span{display:inline-flex;align-items:center;gap:6px}
.sw{width:12px;height:12px;border-radius:3px;display:inline-block}
.controls{display:flex;gap:8px;margin-bottom:10px}
.controls button{font:inherit;border:1px solid var(--grid);background:transparent;color:var(--text-primary);border-radius:6px;padding:4px 10px;cursor:pointer}
.controls button[aria-pressed="true"]{border-color:var(--text-secondary);font-weight:600}
svg text{fill:var(--text-primary)} .ax{fill:var(--text-secondary)!important;font-size:11px}
.tip{position:fixed;pointer-events:none;background:var(--popover,var(--surface-1));color:var(--text-primary);border:1px solid var(--grid);
 border-radius:8px;padding:8px 10px;box-shadow:0 4px 14px rgba(0,0,0,.15);font-size:12px;display:none;max-width:280px}
.foot{color:var(--text-secondary);font-size:11.5px;margin-top:10px}
table{border-collapse:collapse;margin-top:10px;font-size:12px} td,th{padding:3px 8px;border-bottom:1px solid var(--grid);text-align:left}
td.n{text-align:right;font-variant-numeric:tabular-nums}
</style></head>
<body><div class="viz-root">
<h1>Mapa de brechas de talento en Chihuahua, por campo de formación</h1>
<p class="sub">Índice de brecha (z): positivo = <b>falta</b> talento (buenas condiciones laborales y poca oferta relativa); negativo = <b>sobra</b>. ANUIES 2025-26 + ENOE 3T2026 + IMCO 2026. Carreras docentes excluidas (se reportan aparte).</p>
<div class="legend"><span><i class="sw" style="background:var(--falta)"></i>Falta (barra a la derecha)</span>
<span><i class="sw" style="background:var(--equil)"></i>Equilibrio</span>
<span><i class="sw" style="background:var(--sobra)"></i>Sobra (barra a la izquierda)</span></div>
<div class="controls"><button id="bChart" aria-pressed="true">Gráfica</button><button id="bTable" aria-pressed="false">Tabla</button></div>
<div id="chart"></div><div id="table" hidden></div>
<p class="foot">† índice volátil (matrícula estatal &lt; 400 o muestra ENOE &lt; 30). ‡ clasificación sensible al supuesto de stock estatal de profesionistas (estimado como 3.18% del nacional). Todos los valores son estimaciones; metodología y fuentes en informe/03_mercado_laboral_y_brechas.md.</p>
<div class="tip" id="tip"></div>
</div>
<script>
const D=__DATA__;
const lab={falta:"Falta",equilibrio:"Equilibrio",sobra:"Sobra"};
const col={falta:"var(--falta)",equilibrio:"var(--equil)",sobra:"var(--sobra)"};
const fmt=n=>n.toLocaleString("es-MX");
const short=c=>c.length>40?c.slice(0,38)+"…":c;
const name=d=>short(d.c)+(d.vol?" †":"")+(d.sens?" ‡":"");
function draw(){
 const W=Math.min(940,document.querySelector(".viz-root").clientWidth),L=300,R=40,T=24,bh=14,gap=4;
 const H=T+D.length*(bh+gap)+10,ext=Math.ceil(Math.max(...D.map(d=>Math.abs(d.v)))),pw=W-L-R;
 const x=v=>L+(v+ext)/(2*ext)*pw,x0=x(0);
 let s=`<svg width="${W}" height="${H}" role="img" aria-label="Índice de brecha por campo">`;
 for(let t=-ext;t<=ext;t++){s+=`<line x1="${x(t)}" x2="${x(t)}" y1="${T-6}" y2="${H-6}" stroke="var(--grid)" stroke-width="1"/>`+
  `<text class="ax" x="${x(t)}" y="${T-10}" text-anchor="middle">${t>0?"+"+t:t}</text>`;}
 D.forEach((d,i)=>{const y=T+i*(bh+gap),a=x(Math.min(0,d.v)),w=Math.max(2,Math.abs(x(d.v)-x0));
  s+=`<g class="row" data-i="${i}"><rect x="0" y="${y-gap/2}" width="${W}" height="${bh+gap}" fill="transparent"/>`+
  `<text x="${L-8}" y="${y+bh-3}" text-anchor="end" font-size="12">${name(d)}</text>`+
  `<rect x="${a}" y="${y}" width="${w}" height="${bh}" rx="4" fill="${col[d.k]}"/></g>`;});
 s+=`<line x1="${x0}" x2="${x0}" y1="${T-6}" y2="${H-6}" stroke="var(--text-secondary)" stroke-width="1"/></svg>`;
 const c=document.getElementById("chart");c.innerHTML=s;
 const tip=document.getElementById("tip");
 c.querySelectorAll(".row").forEach(g=>{const d=D[+g.dataset.i];
  g.addEventListener("mousemove",e=>{tip.style.display="block";tip.style.left=(e.clientX+14)+"px";tip.style.top=(e.clientY+10)+"px";
   tip.innerHTML=`<b>${d.c}</b><br>Índice: ${d.v>0?"+":""}${d.v.toFixed(2)} · ${lab[d.k]}<br>Matrícula Chihuahua: ${fmt(d.m)}<br>Ingreso mediano: $${fmt(d.i)}/mes`+
   (d.vol?"<br>† índice volátil":"")+(d.sens?"<br>‡ sensible al supuesto de stock":"");});
  g.addEventListener("mouseleave",()=>tip.style.display="none");});
}
function table(){let t="<table><tr><th>Campo</th><th>Índice</th><th>Clasificación</th><th>Matrícula</th><th>Ingreso/mes</th></tr>";
 D.forEach(d=>t+=`<tr><td>${name(d)}</td><td class="n">${d.v.toFixed(2)}</td><td>${lab[d.k]}</td><td class="n">${fmt(d.m)}</td><td class="n">$${fmt(d.i)}</td></tr>`);
 document.getElementById("table").innerHTML=t+"</table>";}
draw();table();addEventListener("resize",draw);
const bc=document.getElementById("bChart"),bt=document.getElementById("bTable");
const elC=document.getElementById("chart"),elT=document.getElementById("table");
bc.onclick=()=>{elC.hidden=false;elT.hidden=true;bc.ariaPressed="true";bt.ariaPressed="false";};
bt.onclick=()=>{elC.hidden=true;elT.hidden=false;bc.ariaPressed="false";bt.ariaPressed="true";};
</script></body></html>"""
open(out, "w", encoding="utf-8").write(html.replace("__DATA__", json.dumps(rows, ensure_ascii=False)))
print(len(rows), "filas ->", out)
