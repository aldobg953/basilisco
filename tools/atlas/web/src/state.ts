// View state lives in the URL hash so any view can be shared as a link.

export type Lens = "home" | "system" | "data" | "pages" | "architecture" | "capabilities" | "flows" | "plan" | "problems" | "evolution";
export const LENS_IDS: Lens[] = ["home", "system", "data", "pages", "architecture", "capabilities", "flows", "plan", "problems", "evolution"];
export type SelType = "domain" | "capability" | "relationship" | "rule" | "flow" | "module" | "table" | "endpoint" | "component" | "link" | "page" | "plan" | "problem" | "decision" | "storage" | "schema" | "env" | "term" | "permission";
export interface Selection {
  type: SelType;
  id: string;
}

/** Problem filters; an empty list means "all". Kept in the URL. */
export interface ProblemFilter {
  sev: string[];
  typ: string[];
  dom: string[];
  st: string[];
}
export const NO_FILTER: ProblemFilter = { sev: [], typ: [], dom: [], st: [] };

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
  pf: ProblemFilter;
  dtab: "tables" | "keys" | "contracts" | "env"; // what the data lens shows
}

export const DEFAULT_VIEW: ViewState = { lens: "home", sel: null, snap: null, cmp: null, step: 0, tour: null, dec: null, opt: null, foundation: false, pf: NO_FILTER, dtab: "tables" };

const list = (v: string | null) => (v ? v.split(",").filter(Boolean) : []);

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
    dtab: (["keys", "contracts", "env"] as const).find((t) => t === p.get("dtab")) ?? "tables",
    pf: { sev: list(p.get("sev")), typ: list(p.get("typ")), dom: list(p.get("dom")), st: list(p.get("st")) },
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
  if (v.dtab !== "tables" && v.lens === "data") p.set("dtab", v.dtab);
  if (v.lens === "problems") for (const k of ["sev", "typ", "dom", "st"] as const) if (v.pf[k].length) p.set(k, v.pf[k].join(","));
  const hash = p.toString();
  const url = `${window.location.pathname}${window.location.search}${hash ? "#" + hash : ""}`;
  if (url !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
    window.history.replaceState(null, "", url);
  }
}
