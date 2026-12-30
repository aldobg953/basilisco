// Lines between table cards that go around the other cards: shortest path on a grid,
// where turns and cells already used by another line cost more.

export interface Box { x: number; y: number; w: number; h: number }
type Pt = [number, number];

const G = 12;
const PAD = 8;
const DIRS: Pt[] = [[1, 0], [0, 1], [-1, 0], [0, -1]];

export function routeLinks(boxes: Map<string, Box>, links: { id: string; from: string; to: string }[], bounds: Box): Map<string, Pt[]> {
  const cols = Math.ceil(bounds.w / G), rows = Math.ceil(bounds.h / G);
  const px = (c: number): number => bounds.x + (c + 0.5) * G;
  const py = (r: number): number => bounds.y + (r + 0.5) * G;
  const blocked = new Uint8Array(cols * rows);
  for (const b of boxes.values()) {
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (px(c) > b.x - PAD && px(c) < b.x + b.w + PAD && py(r) > b.y - PAD && py(r) < b.y + b.h + PAD) blocked[r * cols + c] = 1;
    }
  }
  const used = [new Uint8Array(cols * rows), new Uint8Array(cols * rows)]; // horizontal, vertical
  const ports = new Uint8Array(cols * rows);

  /** Free cells right outside a card, with the direction that leaves it. */
  const gates = (b: Box): { cell: number; dir: number }[] => {
    const out: { cell: number; dir: number }[] = [];
    for (let c = 0; c < cols; c++) if (px(c) > b.x + 10 && px(c) < b.x + b.w - 10) {
      const down = Math.ceil((b.y + b.h + PAD - bounds.y) / G - 0.5), up = Math.floor((b.y - PAD - bounds.y) / G - 0.5);
      out.push({ cell: down * cols + c, dir: 1 }, { cell: up * cols + c, dir: 3 });
    }
    for (let r = 0; r < rows; r++) if (py(r) > b.y + 6 && py(r) < b.y + b.h - 6) {
      const right = Math.ceil((b.x + b.w + PAD - bounds.x) / G - 0.5), left = Math.floor((b.x - PAD - bounds.x) / G - 0.5);
      out.push({ cell: r * cols + right, dir: 0 }, { cell: r * cols + left, dir: 2 });
    }
    return out.filter((g) => !blocked[g.cell]);
  };
  const border = (b: Box, cell: number, dir: number): Pt => {
    const x = px(cell % cols), y = py(Math.floor(cell / cols));
    return dir === 0 ? [b.x + b.w, y] : dir === 2 ? [b.x, y] : dir === 1 ? [x, b.y + b.h] : [x, b.y];
  };

  const result = new Map<string, Pt[]>();
  const length = (l: { from: string; to: string }): number => {
    const a = boxes.get(l.from)!, b = boxes.get(l.to)!;
    return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  };
  for (const link of [...links].sort((a, b) => length(a) - length(b))) {
    const A = boxes.get(link.from)!, B = boxes.get(link.to)!;
    if (link.from === link.to) {
      const x = A.x + A.w;
      result.set(link.id, [[x - 34, A.y], [x - 34, A.y - 14], [x + 14, A.y - 14], [x + 14, A.y + 20], [x, A.y + 20]]);
      continue;
    }
    const goal = new Map<number, number>();
    for (const g of gates(B)) goal.set(g.cell * 4 + ((g.dir + 2) % 4), g.dir);
    const dist = new Float64Array(cols * rows * 4).fill(Infinity);
    const prev = new Int32Array(cols * rows * 4).fill(-1);
    const buckets: number[][] = [];
    const push = (state: number, d: number, from: number) => {
      if (d >= dist[state]) return;
      dist[state] = d; prev[state] = from;
      (buckets[Math.floor(d)] ??= []).push(state);
    };
    for (const g of gates(A)) push(g.cell * 4 + g.dir, ports[g.cell] * 6, -1);
    let end = -1, best = Infinity;
    for (let k = 0; k < buckets.length && k < best; k++) {
      for (const s of buckets[k] ?? []) {
        if (Math.floor(dist[s]) !== k) continue;
        const cell = s >> 2, dir = s & 3;
        const total = dist[s] + ports[cell] * 6;
        if (goal.has(s) && total < best) { best = total; end = s; }
        const c = cell % cols, r = (cell - c) / cols;
        for (let nd = 0; nd < 4; nd++) {
          if ((nd + 2) % 4 === dir) continue;
          const nc = c + DIRS[nd][0], nr = r + DIRS[nd][1];
          if (nc < 0 || nr < 0 || nc >= cols || nr >= rows) continue;
          const next = nr * cols + nc;
          if (blocked[next]) continue;
          push(next * 4 + nd, dist[s] + 1 + (nd !== dir ? 5 : 0) + used[nd & 1][next] * 4 + used[(nd & 1) ^ 1][next] * 0.5, s);
        }
      }
    }
    if (end < 0) { // walled in: straight line rather than no line
      result.set(link.id, [[A.x + A.w / 2, A.y + A.h / 2], [B.x + B.w / 2, B.y + B.h / 2]]);
      continue;
    }
    const pts: Pt[] = [border(B, end >> 2, goal.get(end)!)];
    let s = end, first = end;
    while (s >= 0) {
      const cell = s >> 2;
      used[(s & 3) & 1][cell] = Math.min(4, used[(s & 3) & 1][cell] + 1);
      pts.push([px(cell % cols), py(Math.floor(cell / cols))]);
      first = s; s = prev[s];
    }
    ports[end >> 2]++; ports[first >> 2]++;
    pts.push(border(A, first >> 2, first & 3));
    result.set(link.id, simplify(pts.reverse()));
  }
  return result;
}

function simplify(pts: Pt[]): Pt[] {
  return pts.filter((p, i) => {
    if (i === 0 || i === pts.length - 1) return true;
    const a = pts[i - 1], b = pts[i + 1];
    return !((a[0] === p[0] && p[0] === b[0]) || (a[1] === p[1] && p[1] === b[1]));
  });
}

/** SVG path with rounded corners. */
export function roundedPath(pts: Pt[], radius = 9): string {
  let d = `M${pts[0]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [p, q, n] = [pts[i - 1], pts[i], pts[i + 1]];
    const toward = (t: Pt): Pt => {
      const len = Math.hypot(t[0] - q[0], t[1] - q[1]) || 1, k = Math.min(radius, len / 2) / len;
      return [q[0] + (t[0] - q[0]) * k, q[1] + (t[1] - q[1]) * k];
    };
    d += ` L${toward(p)} Q${q} ${toward(n)}`;
  }
  return `${d} L${pts[pts.length - 1]}`;
}
