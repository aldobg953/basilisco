// View state lives in the URL hash so any view can be shared as a link.

export type Lens = "system" | "data" | "pages" | "architecture" | "capabilities" | "flows" | "evolution";
export const LENS_IDS: Lens[] = ["system", "data", "pages", "architecture", "capabilities", "flows", "evolution"];
export type SelType = "domain" | "capability" | "relationship" | "rule" | "flow" | "module" | "table" | "endpoint" | "component" | "link";
export interface Selection {
  type: SelType;
  id: string;
}

export interface ViewState {
  lens: Lens;
  sel: Selection | null;
  snap: string | null;
  cmp: string | null;
  step: number;
  tour: string | null;
  dec: string | null; // open decision
  opt: string | null; // option shown on the map
  foundation: boolean;
}

export const DEFAULT_VIEW: ViewState = { lens: "system", sel: null, snap: null, cmp: null, step: 0, tour: null, dec: null, opt: null, foundation: false };

export function readHash(): ViewState {
  const p = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const sel = p.get("sel");
  let selection: Selection | null = null;
  if (sel) {
    const i = sel.indexOf(":");
    selection = { type: sel.slice(0, i) as SelType, id: sel.slice(i + 1) };
  }
  const lens = (p.get("lens") as Lens) || DEFAULT_VIEW.lens;
  return {
    lens: LENS_IDS.includes(lens) ? lens : DEFAULT_VIEW.lens,
    sel: selection,
    snap: p.get("snap"),
    cmp: p.get("cmp"),
    step: Number(p.get("step") || 0),
    tour: p.get("tour"),
    dec: p.get("dec"),
    opt: p.get("opt"),
    foundation: p.get("foundation") === "1",
  };
}

export function writeHash(v: ViewState) {
  const p = new URLSearchParams();
  if (v.lens !== DEFAULT_VIEW.lens) p.set("lens", v.lens);
  if (v.sel) p.set("sel", `${v.sel.type}:${v.sel.id}`);
  if (v.snap) p.set("snap", v.snap);
  if (v.cmp) p.set("cmp", v.cmp);
  if (v.tour) p.set("tour", v.tour);
  if (v.dec) p.set("dec", v.dec);
  if (v.dec && v.opt) p.set("opt", v.opt);
  if ((v.sel?.type === "flow" || v.tour || v.dec) && v.step) p.set("step", String(v.step));
  if (v.foundation) p.set("foundation", "1");
  const hash = p.toString();
  const url = `${window.location.pathname}${window.location.search}${hash ? "#" + hash : ""}`;
  if (url !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
    window.history.replaceState(null, "", url);
  }
}
