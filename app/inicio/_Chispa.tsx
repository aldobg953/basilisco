"use client";
// La chispa entre los dedos, dibujada con un shader WebGL: un campo de energía que fluye (ruido fbm deformado),
// rayos y pulsos que se expanden, convertido en trama de puntos para que combine con el puntillismo del fresco.
// `intensidad` (0–1) llega del scroll; sin WebGL no se dibuja nada.
import { useEffect, useRef, type CSSProperties } from "react";

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAG = `precision highp float;
uniform vec2 r;uniform float t;uniform float k;uniform float cel;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
  vec2 g=floor(gl_FragCoord.xy/cel)*cel+cel*.5;
  vec2 uv=(g-.5*r)/r.y;
  uv.y*=1.7;
  float d=length(uv);
  vec2 q=vec2(fbm(uv*2.6+t*.22),fbm(uv*2.6-t*.18+4.));
  float f=fbm(uv*3.4+q*2.2+vec2(t*.12,0.));
  float hilo=pow(1.-abs(2.*f-1.),9.);
  float tendril=hilo*exp(-d*3.6)*2.2;
  float nucleo=exp(-d*d*380.)*1.3;
  float ph=fract(t*.3);
  float pulso=exp(-pow((d-ph*.55)*26.,2.))*(1.-ph)*(.3+.7*hilo*3.);
  float I=(nucleo+tendril+pulso*.6)*k;
  I*=smoothstep(.62,.22,d);
  vec2 celda=floor(gl_FragCoord.xy/cel);
  float azar=fract(52.9829189*fract(dot(celda,vec2(.06711056,.00583715))));
  float on=step(azar,clamp(I,0.,1.)*.9)*step(.05,I);
  vec2 lp=(gl_FragCoord.xy-g)/cel;
  float pt=on*(1.-smoothstep(.34,.44,length(lp)));
  vec3 rey=vec3(.137,.251,.784);
  vec3 lago=vec3(.145,.741,.635);
  vec3 col=fract(azar*7.13+.37)<smoothstep(.55,1.2,I)?lago:rey;
  gl_FragColor=vec4(col*pt,pt);
}`;

export function Chispa({ intensidad, className = "", style }: { intensidad: number; className?: string; style?: CSSProperties }) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const valor = useRef(intensidad);

  useEffect(() => {
    valor.current = intensidad;
  }, [intensidad]);

  useEffect(() => {
    const c = lienzo.current;
    const gl = c?.getContext("webgl", { premultipliedAlpha: true, antialias: false });
    if (!c || !gl) return;
    const sombreador = (tipo: number, src: string) => {
      const s = gl.createShader(tipo)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sombreador(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sombreador(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(prog, "r");
    const uT = gl.getUniformLocation(prog, "t");
    const uK = gl.getUniformLocation(prog, "k");
    const uC = gl.getUniformLocation(prog, "cel");

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const medir = () => {
      c.width = Math.max(1, Math.round(c.clientWidth * dpr));
      c.height = Math.max(1, Math.round(c.clientHeight * dpr));
      gl.viewport(0, 0, c.width, c.height);
    };
    medir();
    const obs = new ResizeObserver(medir);
    obs.observe(c);

    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const inicio = performance.now();
    let raf = 0;
    let limpio = false;
    const cuadro = (ahora: number) => {
      raf = requestAnimationFrame(cuadro);
      const k = valor.current;
      if (k <= 0.001) {
        if (!limpio) {
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          limpio = true;
        }
        return;
      }
      limpio = false;
      gl.uniform2f(uR, c.width, c.height);
      gl.uniform1f(uT, quieto ? 2 : (ahora - inicio) / 1000);
      gl.uniform1f(uK, k);
      gl.uniform1f(uC, 3 * dpr);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    raf = requestAnimationFrame(cuadro);
    return () => {
      cancelAnimationFrame(raf);
      obs.disconnect();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return <canvas ref={lienzo} aria-hidden className={className} style={style} />;
}
