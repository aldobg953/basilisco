import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { Snapshot } from "../data";
import type { Selection } from "../state";
import { domainInk } from "../theme";
import { buildScene, clientColor, FLOOR_LABEL, INTERNAL, pageId, simulate, simulatePage, UNASSIGNED, type Block, type Scene, type Step, type Vec3 } from "./layout";

interface Props {
  snap: Snapshot;
  sel: Selection | null;
  panelWidth: number;
  bottomInset: number;
  onSelect: (s: Selection | null) => void;
}

const HOP_MS = 1150;
const KIND_COLOR: Record<Block["kind"], string> = { page: "#6b8de0", service: "#5fb39b", data: "#d29a5a" };
const KIND_LABEL: Record<Block["kind"], string> = { page: "pantalla", service: "servicio", data: "acceso a datos" };

const webglOk = (() => {
  try { return !!document.createElement("canvas").getContext("webgl2") || !!document.createElement("canvas").getContext("webgl"); } catch { return false; }
})();

interface Hover {
  x: number;
  y: number;
  title: string;
  body?: string;
}

export function SystemScene(p: Props) {
  const { snap, sel, onSelect } = p;
  const scene = useMemo(() => buildScene(snap), [snap]);
  const clients = snap.knowledge.system?.clients ?? [];
  const [client, setClient] = useState<string>(clients[0]?.id ?? "unassigned");
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hover, setHover] = useState<Hover | null>(null);

  const endpointSel = sel?.type === "endpoint" ? sel.id : null;
  const pageSel = sel?.type === "page" ? sel.id : null;
  const runKey = endpointSel ?? pageSel;
  const ownersOf = (key: string | null, isPage: boolean) => (key ? (isPage ? scene.blocks.get(pageId(key))?.clients : scene.endpointClients.get(key)) : undefined);
  const owners = ownersOf(runKey, !!pageSel);
  const simClient = runKey ? (owners?.includes(client) ? client : owners?.[0] ?? null) : null;
  const steps = useMemo(() => (endpointSel ? simulate(scene, endpointSel, simClient) : pageSel ? simulatePage(scene, pageSel, simClient) : []), [scene, endpointSel, pageSel, simClient]);

  // The simulator shows the app that sends the selected request.
  useEffect(() => {
    if (runKey) setClient((c) => (owners?.length ? (owners.includes(c) ? c : owners[0]) : "unassigned"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runKey, scene]);

  // A new request starts from the client and plays on its own.
  useEffect(() => {
    setStep(0);
    setPlaying(steps.length > 0);
  }, [steps]);
  useEffect(() => {
    if (!playing) return;
    if (step >= steps.length - 1) { setPlaying(false); return; }
    const t = setTimeout(() => setStep((s) => s + 1), HOP_MS);
    return () => clearTimeout(t);
  }, [playing, step, steps.length]);

  // What stays lit: the request so far, else what the chosen client reaches.
  const lit = useMemo(() => {
    const modules = new Set<string>();
    const tables = new Set<string>();
    const ports = new Set<string>();
    const infra = new Set<string>();
    if (steps.length) {
      if (endpointSel) ports.add(endpointSel);
      if (pageSel) modules.add(pageId(pageSel));
      for (const s of steps.slice(0, step + 1)) {
        if (s.node) modules.add(s.node.module);
        if (s.port) ports.add(s.port);
        s.tables.forEach((t) => tables.add(t));
        s.infra.forEach((i) => infra.add(i));
      }
      return { modules, tables, ports, infra, mode: "request" as const };
    }
    if (sel?.type === "module") modules.add(sel.id);
    if (sel?.type === "table") tables.add(sel.id);
    const by = (cs: string[]) => (client === "unassigned" ? cs.length === 0 : cs.includes(client));
    for (const b of scene.blocks.values()) if (by(b.clients)) modules.add(b.id);
    for (const t of scene.tables.values()) if (by(t.clients)) tables.add(t.table);
    for (const pt of scene.ports.values()) if (client === "unassigned" ? !pt.clients.length && !pt.internal : pt.clients.includes(client)) ports.add(pt.key);
    return { modules, tables, ports, infra, mode: "client" as const };
  }, [steps, step, endpointSel, pageSel, sel?.type, sel?.id, client, scene]);

  const hoverProps = (title: string, body?: string) => ({
    onPointerOver: (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); setHover({ x: e.nativeEvent.clientX, y: e.nativeEvent.clientY, title, body }); document.body.style.cursor = "pointer"; },
    onPointerOut: () => { setHover(null); document.body.style.cursor = ""; },
  });

  const activeClient = clients.find((c) => c.id === client);
  const clientEndpoints = client === "unassigned"
    ? (snap.knowledge.system?.unassigned ?? [])
    : (activeClient?.endpoints.filter((e) => e.ok).map((e) => e.label) ?? []);
  const current = steps[step];
  const clientPages = [...scene.blocks.values()].filter((b) => b.kind === "page" && (client === "unassigned" ? !b.clients.length : b.clients.includes(client)));

  return (
    <div className="sc-wrap" style={{ right: p.panelWidth, bottom: p.bottomInset }}>
      {webglOk ? <div className="sc-canvas"><Canvas camera={{ position: [0, scene.width * 0.62, scene.floors[0].z0 + scene.width * 0.62], fov: FOV, near: 0.5, far: 900 }} dpr={[1, 2]}>
        <ViewOffset left={SIM_W} right={steps.length ? RUN_W : 0} />
        <color attach="background" args={["#f4f5f7"]} />
        <ambientLight intensity={0.75} />
        <directionalLight position={[20, 40, 30]} intensity={1.1} />
        <directionalLight position={[-30, 20, -20]} intensity={0.35} />
        <Controls scene={scene} left={SIM_W} right={steps.length ? RUN_W : 0} />
        <World scene={scene} lit={lit} sel={sel} onSelect={onSelect} hoverProps={hoverProps} setClient={setClient} client={client} />
        {current && <Packet key={`${endpointSel}:${step}`} step={current} color={clientColor(simClient ?? undefined)} />}
        {steps.slice(0, step + 1).map((s, i) => <Trail key={i} from={s.from} to={s.to} color={s.kind === "response" ? "#1da23e" : clientColor(simClient ?? undefined)} />)}
        {current?.node && current.tables.map((t) => scene.tables.get(t) && <Trail key={t} from={current.to} to={lift(scene.tables.get(t)!.pos, 0.6)} color="#336791" dashed />)}
        {current?.infra.map((id) => { const s = scene.infra.find((x) => x.part.id === id); return s ? <Trail key={id} from={current.to} to={lift(s.pos, 1)} color="#2340c8" dashed /> : null; })}
      </Canvas></div> : <div className="sc-empty">Este navegador no puede dibujar la escena 3D. El recorrido se lee completo en la lista de pasos.</div>}

      <div className="sim" onClick={(e) => e.stopPropagation()}>
        <div className="sim-tabs">
          {clients.map((c) => (
            <button key={c.id} className={client === c.id ? "active" : ""} style={{ "--c": clientColor(c.id) } as CSSProperties} onClick={() => setClient(c.id)}>
              {c.name} <small>{c.endpoints.filter((e) => e.ok).length + [...scene.blocks.values()].filter((b) => b.kind === "page" && b.clients.includes(c.id)).length}</small>
            </button>
          ))}
          <button className={client === "unassigned" ? "active" : ""} style={{ "--c": UNASSIGNED } as CSSProperties} onClick={() => setClient("unassigned")}>
            Sin asignar <small>{snap.knowledge.system?.unassigned?.length ?? 0}</small>
          </button>
        </div>
        <div className={`sim-device ${activeClient && /flutter|móvil/i.test(`${activeClient.tech} ${activeClient.name}`) ? "phone" : "desktop"}`} style={{ "--c": activeClient ? clientColor(activeClient.id) : UNASSIGNED } as CSSProperties}>
          <div className="sim-bar">
            <b>{activeClient?.name ?? "Sin asignar"}</b>
            <span>{activeClient ? [activeClient.audience, activeClient.tech].filter(Boolean).join(" · ") : "Ninguna app los reclama todavía"}</span>
          </div>
          <div className="sim-screen">
            {client === "unassigned" && <p className="sim-note">Asígnalos a una app en <code>{snap.knowledge.system?.source}</code> (lista <code>endpoints</code> del cliente). Se pueden simular igual.</p>}
            {!clientEndpoints.length && !clientPages.length && <p className="sim-note">Nada asignado a este grupo todavía.</p>}
            {clientPages.length > 0 && (
              <div className="sim-group">
                <div className="sim-group-title">Pantallas</div>
                {clientPages.map((b) => (
                  <button key={b.id} className={`sim-action ${pageSel === b.id.slice(5) ? "active" : ""}`} onClick={() => onSelect({ type: "page", id: b.id.slice(5) })} title={b.path}>
                    <span className="m m-get">Abrir</span>
                    <span className="sim-action-text"><b>{b.label}</b>{scene.pages.find((p) => `page:${p.route}` === b.id)?.calls.length === 0 ? <small>No llama al servidor</small> : <code>{b.path}</code>}</span>
                  </button>
                ))}
              </div>
            )}
            {groupByDomain(scene, clientEndpoints).map(([lane, keys]) => (
              <div key={lane} className="sim-group">
                <div className="sim-group-title" style={{ color: domainInk(lane) }}>{scene.lanes.find((l) => l.id === lane)?.name ?? lane}</div>
                {keys.map((key) => {
                  const ep = scene.ports.get(key)?.endpoint;
                  if (!ep) return null;
                  return (
                    <button key={key} className={`sim-action ${endpointSel === key ? "active" : ""}`} onClick={() => onSelect({ type: "endpoint", id: key })} title={key}>
                      <span className={`m m-${ep.method.toLowerCase()}`}>{ep.method}</span>
                      <span className="sim-action-text">
                        <b>{scene.endpointCaps.get(key) ?? (ep.summary || ep.function.replaceAll("_", " "))}</b>
                        <code>{ep.path}</code>
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {steps.length > 0 && current && (
        <div className="sim-run" onClick={(e) => e.stopPropagation()}>
          <div className="sim-run-head">
            <span className={`sim-kind k-${current.kind}`}>{STEP_LABEL[current.node?.layer ?? current.kind] ?? current.kind}</span>
            <span className="muted small nowrap">paso {step + 1} de {steps.length}</span>
            <span className="sim-ctrl">
              <button title="Anterior" disabled={step === 0} onClick={() => { setPlaying(false); setStep((s) => Math.max(0, s - 1)); }}>Anterior</button>
              <button title={playing ? "Pausa" : "Reproducir"} onClick={() => { if (step >= steps.length - 1) setStep(0); setPlaying(!playing || step >= steps.length - 1); }}>{playing ? "Pausa" : "Reproducir"}</button>
              <button title="Siguiente" disabled={step >= steps.length - 1} onClick={() => { setPlaying(false); setStep((s) => Math.min(steps.length - 1, s + 1)); }}>Siguiente</button>
              <button title="Cerrar (Esc)" onClick={() => onSelect(null)}>Cerrar</button>
            </span>
          </div>
          <b className="sim-run-title">{current.title}</b>
          {current.detail && <p>{current.detail}</p>}
          {current.tables.length > 0 && <p className="sim-tables">Toca tablas: {current.tables.map((t) => <code key={t}>{t}</code>)}</p>}
          {current.infra.length > 0 && <p className="sim-tables">Usa: {current.infra.map((i) => <code key={i}>{scene.infra.find((x) => x.part.id === i)?.part.name ?? snap.structure.service_names?.[i] ?? i}</code>)}</p>}
          <div className="sim-steps">
            {steps.map((s, i) => (
              <button key={i} className={`${i === step ? "on" : ""} ${i < step ? "done" : ""}`} style={{ marginLeft: (s.node?.depth ?? 0) * 8 }} onClick={() => { setPlaying(false); setStep(i); }} title={s.title}>
                {s.kind === "node" ? s.title : s.kind === "request" ? "→ petición" : s.kind === "guard" ? "guards" : "← respuesta"}
              </button>
            ))}
          </div>
          <details className="route-text" open>
            <summary>Recorrido en texto</summary>
            <ol>
              {steps.map((s, i) => (
                <li key={i} className={i === step ? "on" : ""}>
                  <b>{s.title}</b>
                  {s.detail && <> — {s.detail}</>}
                  {s.tables.length > 0 && <> Toca las tablas: {s.tables.join(", ")}.</>}
                  {s.infra.length > 0 && <> Usa: {s.infra.map((id) => scene.infra.find((x) => x.part.id === id)?.part.name ?? snap.structure.service_names?.[id] ?? id).join(", ")}.</>}
                </li>
              ))}
            </ol>
          </details>
          <p className="muted small">Recorrido estático: las llamadas que el código hace, en orden. Muestra todas las ramas posibles, no solo las de una petición concreta.</p>
        </div>
      )}

      {!steps.length && <div className="sc-legend" onClick={(e) => e.stopPropagation()}>
        {Object.entries(KIND_COLOR).map(([k, c]) => <span key={k}><i style={{ background: c }} />{KIND_LABEL[k as Block["kind"]]}</span>)}
        <span><i style={{ background: "#336791", borderRadius: "50%" }} />tabla</span>
        <span className="muted">Franja superior: apps que llegan a ese módulo · altura: líneas de código · arrastra para girar, rueda para acercar</span>
      </div>}

      {hover && <div className="sc-tip" style={{ left: hover.x + 14, top: hover.y + 12 }}><b>{hover.title}</b>{hover.body && <small>{hover.body}</small>}</div>}
      {!scene.hasTraces && <div className="sc-empty">Esta versión no tiene recorridos por endpoint. Pulsa «reanalizar».</div>}
    </div>
  );
}

const STEP_LABEL: Record<string, string> = { open: "Navegación", request: "Petición", guard: "Acceso", response: "Respuesta", api: "Endpoint", page: "Pantalla", service: "Servicio", data: "Acceso a datos", core: "Núcleo" };

function groupByDomain(scene: Scene, keys: string[]): [string, string[]][] {
  const out = new Map<string, string[]>();
  for (const l of scene.lanes) out.set(l.id, []);
  for (const k of keys) {
    const lane = scene.ports.get(k)?.lane;
    if (lane) out.get(lane)!.push(k);
  }
  return [...out.entries()].filter(([, v]) => v.length);
}

const lift = (p: Vec3, y: number): Vec3 => [p[0], p[1] + y, p[2]];

// ------------------------------------------------------------------ 3D pieces

const SIM_W = 330; // the simulator list on the left
const RUN_W = 430; // the step card on the right, when a route is playing
const FOV = 42;

/** Center the picture in the free area between the simulator (left) and the step card (right). */
function ViewOffset({ left, right }: { left: number; right: number }) {
  const { camera, size } = useThree();
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    if (size.width > left + right + 320) cam.setViewOffset(size.width, size.height, -(left - right) / 2, 0, size.width, size.height);
    else cam.clearViewOffset();
    cam.updateProjectionMatrix();
  }, [camera, size.width, size.height, left, right]);
  return null;
}

/** Orbit controls, with the camera placed so the whole scene fits the free area. */
function Controls({ scene, left, right }: { scene: Scene; left: number; right: number }) {
  const { camera, gl, size } = useThree();
  const ref = useRef<OrbitControls | null>(null);
  useEffect(() => {
    const front = scene.floors[0].z0 + 12, back = scene.floors[scene.floors.length - 1].z1;
    const target = new THREE.Vector3(0, 0, (front + back) / 2);
    const free = Math.max(320, size.width - (size.width > left + right + 320 ? left + right : 0));
    const tanV = Math.tan((FOV * Math.PI) / 360), tanH = tanV * (free / size.height);
    const dist = Math.max((scene.width / 2 + 20) / tanH, (((front - back) / 2) * 0.9) / tanV) * 1.15;
    camera.position.copy(target).addScaledVector(new THREE.Vector3(0, 0.78, 0.63).normalize(), dist);
    const c = new OrbitControls(camera, gl.domElement);
    c.enableDamping = true;
    c.dampingFactor = 0.08;
    c.maxPolarAngle = Math.PI * 0.48;
    c.minDistance = 8;
    c.maxDistance = Math.max(220, dist * 1.6);
    c.target.copy(target);
    c.update();
    ref.current = c;
    return () => c.dispose();
  }, [camera, gl, scene, left, right, size.width, size.height]);
  useFrame(() => ref.current?.update());
  return null;
}

interface WorldProps {
  scene: Scene;
  lit: { modules: Set<string>; tables: Set<string>; ports: Set<string>; infra: Set<string>; mode: "request" | "client" };
  sel: Selection | null;
  client: string;
  onSelect: Props["onSelect"];
  setClient: (id: string) => void;
  hoverProps: (title: string, body?: string) => object;
}

function World({ scene, lit, sel, onSelect, hoverProps, setClient, client }: WorldProps) {
  const w = scene.width + 3;
  const front = scene.floors[0].z0;
  const back = scene.floors[scene.floors.length - 1];
  const monoBack = scene.floors.find((f) => f.floor === "data")!.z1;
  const dimO = lit.mode === "request" ? 0.12 : 0.22;
  return (
    <group>
      {/* Monolith shell around every floor but the database */}
      <mesh position={[0, 2.2, (front + monoBack) / 2 + 0.4]}>
        <boxGeometry args={[w + 1.4, 4.6, front - monoBack + 2]} />
        <meshStandardMaterial color="#1e1e1e" transparent opacity={0.035} depthWrite={false} />
      </mesh>
      <lineSegments position={[0, 2.2, (front + monoBack) / 2 + 0.4]}>
        <edgesGeometry args={[new THREE.BoxGeometry(w + 1.4, 4.6, front - monoBack + 2)]} />
        <lineBasicMaterial color="#1e1e1e" transparent opacity={0.45} />
      </lineSegments>
      <Label text="Sistema Sinapsis" pos={[0, 0.4, front + 4.2]} size={1.3} weight={800} />

      {scene.floors.map((f) => {
        const isDb = f.floor === "database";
        const d = f.z0 - f.z1;
        return (
          <group key={f.floor}>
            <mesh position={[0, -0.12, (f.z0 + f.z1) / 2]} receiveShadow>
              <boxGeometry args={[w, 0.2, d]} />
              <meshStandardMaterial color={isDb ? "#cfdbe8" : "#ffffff"} />
            </mesh>
            <Label text={FLOOR_LABEL[f.floor]} pos={[-w / 2 - 0.6, 0.3, (f.z0 + f.z1) / 2]} size={1.1} anchor="right" color={isDb ? "#336791" : "#616161"} />
          </group>
        );
      })}
      <Label text="PostgreSQL" pos={[0, 2.2, back.z1 - 0.8]} size={1.2} weight={800} color="#336791" />

      {scene.lanes.map((l) => (
        <group key={l.id}>
          <Label text={l.name} pos={[l.x, 0.4, front + 0.9 + (scene.lanes.indexOf(l) % 2) * 1.3]} size={0.85} color={domainInk(l.id)} weight={800} />
          {scene.floors.map((f) => (
            <mesh key={f.floor} position={[l.x, -0.005, (f.z0 + f.z1) / 2]}>
              <boxGeometry args={[5.2, 0.02, f.z0 - f.z1 - 0.4]} />
              <meshStandardMaterial color={domainInk(l.id)} transparent opacity={0.07} />
            </mesh>
          ))}
        </group>
      ))}

      {[...scene.ports.values()].map((pt) => {
        const color = pt.internal ? INTERNAL : clientColor(pt.clients[0]);
        const on = lit.ports.has(pt.key);
        const selected = sel?.type === "endpoint" && sel.id === pt.key;
        return (
          <mesh key={pt.key} position={lift(pt.pos, 0.2)} onClick={(e) => { e.stopPropagation(); onSelect({ type: "endpoint", id: pt.key }); }} {...hoverProps(pt.key, `${scene.endpointCaps.get(pt.key) ?? (pt.endpoint.summary || pt.endpoint.function)} · ${pt.clients.length ? pt.clients.join(", ") : pt.internal ? "interno" : "sin asignar"}`)}>
            <boxGeometry args={selected ? [0.6, 0.6, 0.6] : [0.42, 0.4, 0.42]} />
            <meshStandardMaterial color={color} transparent opacity={on || selected ? 1 : dimO} emissive={selected ? color : "#000"} emissiveIntensity={selected ? 0.5 : 0} />
          </mesh>
        );
      })}

      {[...scene.blocks.values()].map((b) => (
        <BlockMesh key={b.id} b={b} on={lit.modules.has(b.id)} selected={(sel?.type === "module" && sel.id === b.id) || (sel?.type === "page" && b.id === pageId(sel.id))} dim={dimO} onSelect={onSelect} hoverProps={hoverProps} showLabel={lit.mode === "request" && lit.modules.has(b.id)} />
      ))}

      {[...scene.tables.values()].map((t) => {
        const on = lit.tables.has(t.table);
        const selected = sel?.type === "table" && sel.id === t.table;
        return (
          <group key={t.table} position={t.pos}>
            <mesh position={[0, 0.3, 0]} onClick={(e) => { e.stopPropagation(); onSelect({ type: "table", id: t.table }); }} {...hoverProps(t.table, t.clients.length ? `la usan: ${t.clients.join(", ")}` : "ninguna app asignada llega a ella")}>
              <cylinderGeometry args={[0.55, 0.55, 0.6, 24]} />
              <meshStandardMaterial color={selected ? "#2340c8" : "#336791"} transparent opacity={on || selected ? 1 : dimO + 0.08} emissive={on && lit.mode === "request" ? "#336791" : "#000"} emissiveIntensity={0.4} />
            </mesh>
            {(on && lit.mode === "request") || selected ? <Label text={t.table} pos={[0, 1.2, 0]} size={0.42} color="#1e3d5c" /> : null}
          </group>
        );
      })}

      {scene.devices.map((d) => (
        <DeviceMesh key={d.part.id} d={d} active={client === d.part.id} onClick={() => setClient(d.part.id)} hoverProps={hoverProps} />
      ))}

      {scene.infra.map((s) => {
        const on = lit.infra.has(s.part.id) || (sel?.type === "component" && sel.id === s.part.id);
        return (
          <group key={s.part.id} position={s.pos}>
            <mesh position={[0, 0.8, 0]} onClick={(e) => { e.stopPropagation(); onSelect({ type: "component", id: s.part.id }); }} {...hoverProps(s.part.name, s.part.role)}>
              {s.part.kind === "external" ? <sphereGeometry args={[1.1, 24, 16]} /> : <boxGeometry args={[1.8, 1.6, 1.8]} />}
              <meshStandardMaterial color={s.part.kind === "external" ? "#2340c8" : "#6b6b6b"} transparent opacity={on ? 1 : 0.55} emissive={on ? "#2340c8" : "#000"} emissiveIntensity={0.35} />
            </mesh>
            <Label text={s.part.name} pos={[0, 2.6, 0]} size={0.9} />
          </group>
        );
      })}
    </group>
  );
}

function BlockMesh({ b, on, selected, dim, onSelect, hoverProps, showLabel }: { b: Block; on: boolean; selected: boolean; dim: number; onSelect: Props["onSelect"]; hoverProps: WorldProps["hoverProps"]; showLabel: boolean }) {
  const opacity = on || selected ? 1 : dim;
  const stripeW = 1.2 / Math.max(1, b.clients.length);
  return (
    <group position={b.pos}>
      <mesh position={[0, b.height / 2, 0]} onClick={(e) => { e.stopPropagation(); onSelect(b.kind === "page" ? { type: "page", id: b.id.slice(5) } : { type: "module", id: b.id }); }} {...hoverProps(`${b.label} · ${KIND_LABEL[b.kind]}`, `${b.path}${b.doc ? `\n${b.doc}` : ""}${b.clients.length ? `\nLo usan: ${b.clients.join(", ")}` : ""}`)}>
        <boxGeometry args={[1.2, b.height, 1.1]} />
        <meshStandardMaterial color={selected ? "#2340c8" : KIND_COLOR[b.kind]} transparent opacity={opacity} emissive={on && showLabel ? KIND_COLOR[b.kind] : "#000"} emissiveIntensity={0.35} />
      </mesh>
      {b.clients.map((c, i) => (
        <mesh key={c} position={[-0.6 + stripeW * (i + 0.5), b.height + 0.04, 0]}>
          <boxGeometry args={[stripeW, 0.08, 1.1]} />
          <meshStandardMaterial color={clientColor(c)} transparent opacity={opacity} />
        </mesh>
      ))}
      {showLabel && <Label text={b.label} pos={[0, b.height + 0.8, 0]} size={0.45} />}
    </group>
  );
}

function DeviceMesh({ d, active, onClick, hoverProps }: { d: Scene["devices"][number]; active: boolean; onClick: () => void; hoverProps: WorldProps["hoverProps"] }) {
  const phone = d.kind === "phone";
  const [w, h] = phone ? [1.9, 3.6] : [5, 3.1];
  return (
    <group position={d.pos}>
      <mesh onClick={(e) => { e.stopPropagation(); onClick(); }} {...hoverProps(d.part.name, `${d.part.audience ?? ""} · ${d.part.endpoints.length} endpoints`)}>
        <boxGeometry args={[w, h, 0.25]} />
        <meshStandardMaterial color="#1e1e1e" />
      </mesh>
      <mesh position={[0, phone ? 0 : 0.05, 0.13]}>
        <planeGeometry args={[w - 0.25, h - (phone ? 0.5 : 0.3)]} />
        <meshStandardMaterial color={d.color} emissive={d.color} emissiveIntensity={active ? 0.55 : 0.15} />
      </mesh>
      {!phone && (
        <mesh position={[0, -h / 2 - 0.7, 0]}>
          <boxGeometry args={[0.35, 1.4, 0.25]} />
          <meshStandardMaterial color="#3a3a3a" />
        </mesh>
      )}
      <Label text={d.part.name} pos={[0, h / 2 + 0.9, 0]} size={0.9} weight={800} color={d.color} />
    </group>
  );
}

function arc(from: Vec3, to: Vec3) {
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const mid = a.clone().lerp(b, 0.5);
  mid.y += Math.max(1.2, a.distanceTo(b) * 0.22);
  return new THREE.QuadraticBezierCurve3(a, mid, b);
}

function Packet({ step, color }: { step: Step; color: string }) {
  const ref = useRef<THREE.Mesh>(null);
  const start = useRef<number | null>(null);
  const curve = useMemo(() => arc(step.from, step.to), [step]);
  useFrame(({ clock }) => {
    if (start.current == null) start.current = clock.elapsedTime;
    const t = Math.min(1, (clock.elapsedTime - start.current) / ((HOP_MS * 0.8) / 1000));
    const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    ref.current?.position.copy(curve.getPoint(eased));
  });
  return (
    <mesh ref={ref} position={step.from}>
      <sphereGeometry args={[0.38, 20, 14]} />
      <meshStandardMaterial color={step.kind === "response" ? "#1da23e" : color} emissive={step.kind === "response" ? "#1da23e" : color} emissiveIntensity={0.8} />
    </mesh>
  );
}

function Trail({ from, to, color, dashed }: { from: Vec3; to: Vec3; color: string; dashed?: boolean }) {
  const line = useMemo(() => {
    const g = new THREE.BufferGeometry().setFromPoints(arc(from, to).getPoints(32));
    const m = dashed ? new THREE.LineDashedMaterial({ color, dashSize: 0.35, gapSize: 0.25 }) : new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.85 });
    const l = new THREE.Line(g, m);
    if (dashed) l.computeLineDistances();
    return l;
  }, [from, to, color, dashed]);
  useEffect(() => () => { line.geometry.dispose(); (line.material as THREE.Material).dispose(); }, [line]);
  return <primitive object={line} />;
}

// Text as camera-facing sprites drawn on a canvas, cached by content.
const labelCache = new Map<string, { tex: THREE.CanvasTexture; aspect: number }>();
function labelTexture(text: string, color: string, weight: number) {
  const key = `${text}|${color}|${weight}`;
  let hit = labelCache.get(key);
  if (!hit) {
    const c = document.createElement("canvas");
    const ctx = c.getContext("2d")!;
    const font = `${weight} 64px Inter, system-ui, sans-serif`;
    ctx.font = font;
    const w = Math.ceil(ctx.measureText(text).width) + 40;
    c.width = w;
    c.height = 96;
    ctx.font = font;
    ctx.textBaseline = "middle";
    ctx.lineWidth = 12;
    ctx.strokeStyle = "rgba(255,255,255,0.92)";
    ctx.strokeText(text, 20, 50);
    ctx.fillStyle = color;
    ctx.fillText(text, 20, 50);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    hit = { tex, aspect: w / 96 };
    labelCache.set(key, hit);
  }
  return hit;
}

function Label({ text, pos, size = 0.6, color = "#1e1e1e", weight = 700, anchor = "center" }: { text: string; pos: Vec3; size?: number; color?: string; weight?: number; anchor?: "center" | "right" }) {
  const { tex, aspect } = labelTexture(text, color, weight);
  const w = size * aspect;
  const x = anchor === "right" ? pos[0] - w / 2 : pos[0];
  return (
    <sprite position={[x, pos[1], pos[2]]} scale={[w, size, 1]} raycast={() => null}>
      <spriteMaterial map={tex} transparent depthWrite={false} />
    </sprite>
  );
}

