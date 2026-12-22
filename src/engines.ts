// Scene types used by many lessons.
import { ground } from './art.ts';
import { label as notate } from './math.ts';
import type { State, Step } from './lesson.ts';
import { AMBER, BLUE, CORAL, INK, NAVY, TEAL, WHITE, arrow, block, box, cast, clamp, ease, fit, flat, hop, iso, key, letter, lerp, lathe, locked, ngon, pane, pawn, poly, slab, stack, tag, wall, type Cam, type Mat, type P3, type Spot } from './props.ts';

export const step = (title: string, line: string | ((s: State) => string), exam: string[] | ((s: State) => string[]), len: number, scene: Step['scene'], still?: Step['still']): Step =>
  ({ title, line: typeof line === 'string' ? () => line : line, exam: typeof exam === 'function' ? exam : () => exam, len, scene, still });

/* People passing things to each other. */
export type Item = `${'key' | 'private' | 'shared' | 'msg' | 'bad' | 'lock' | 'doc' | 'hash' | 'ticket' | 'num' | 'red'}:${string}`;
export type Cast = Record<string, [name: string, mat: Mat, X: number, Y: number]>;
const drawItem = (it: Item, p: Spot, label = true) => {
  const i = it.indexOf(':'), kind = it.slice(0, i), text = it.slice(i + 1), [x, y, z = 0] = p;
  const art = kind === 'key' ? key(p, BLUE, 0.85) : kind === 'private' ? key(p, CORAL, 0.85) : kind === 'shared' ? key(p, AMBER, 0.85) : kind === 'msg' ? letter(p, 0.8, null) : kind === 'bad' ? letter(p, 0.8, CORAL) : kind === 'lock' ? locked(p, '', 0.62)
    : kind === 'doc' ? box(x - 24, y - 32, z, 48, 64, 5, WHITE) + poly(ngon(x + 8, y + 14, 9, 16).map((q) => iso(q[0], q[1], z + 5)), CORAL[1]) + [-20, -10, 0].map((k) => poly([[x - 16, y + k], [x + 16, y + k], [x + 16, y + k + 4], [x - 16, y + k + 4]].map((q) => iso(q[0], q[1], z + 5)), '#B7C7DB')).join('')
      : kind === 'ticket' ? block(p, '', AMBER, { w: 58, d: 34, h: 6 }) : block(p, '', kind === 'hash' ? TEAL : kind === 'red' ? CORAL : WHITE, { w: 34, h: 22 });
  const [X, Y] = iso(x, y, z), [a, b] = ground(X + 44, Y);
  return art + (label && text ? tag([a, b, 2], text, { size: 15, left: true }) : '');
};
const YARD = slab(-280, -280, 560, 560), YARD_CAM: Cam = [0, -26, 820, 545], DROP = 24;
export interface Tell { hold?: Record<string, Item[]>; send?: [from: string, to: string, what: Item][]; also?: (t: number, s: State) => string; dim?: string[] }
/** One step of a story: who holds what, then what is sent, one after another. */
export function tell(people: Cast, o: Tell): { len: number; scene: Step['scene']; still: Step['still'] } {
  const spot = (who: string, k: number): Spot => ground(people[who][2] - 14, people[who][3] + 40 + DROP + k * 46), count: Record<string, number> = {};
  const sends = (o.send ?? []).map(([a, b, what], i) => { const k = (o.hold?.[b]?.length ?? 0) + (count[b] = (count[b] ?? 0) + 1) - 1; return { a, b, what, at: 0.5 + i * 1.35, from: spot(a, Math.max(0, (o.hold?.[a]?.length ?? 1) - 1)), to: spot(b, k) }; });
  const held = Object.entries(o.hold ?? {}).flatMap(([w, its]) => its.map((it, k): [Spot, string] => [spot(w, k), drawItem(it, spot(w, k))]));
  const near = (a: string, b: string): [P3, P3] => { const A = people[a], B = people[b], dx = B[2] - A[2], dy = B[3] - A[3], L = Math.hypot(dx, dy), u = 74 / L; return [ground(A[2] + dx * u, A[3] + DROP + dy * u), ground(B[2] - dx * u, B[3] + DROP - dy * u)]; };
  return {
    len: 1.2 + sends.length * 1.35, still: () => YARD,
    scene: (t, s) => ({ cam: YARD_CAM, art: sends.map((q) => arrow(...near(q.a, q.b), ease(t, q.at, 1), '#9DBBF5')).join('')
      + stack([...Object.entries(people).map(([w, [n, m, X, Y]]): [Spot, string] => { const p = ground(X, Y + DROP); return [p, o.dim?.includes(w) ? `<g opacity=".3">${pawn(p, m, n)}</g>` : pawn(p, m, n)]; }), ...held])
      + sends.map((q) => { const p = ease(t, q.at, 1); return t < q.at - 0.15 ? '' : drawItem(q.what, hop(p, q.from, q.to, 70), p === 1 || p === 0); }).join('') + (o.also?.(t, s) ?? '') }),
  };
}
/** Builds a step from a story beat. */
export const beat = (people: Cast, title: string, line: string | ((s: State) => string), exam: string[] | ((s: State) => string[]), o: Tell): Step => { const q = tell(people, o); return step(title, line, exam, q.len, q.scene, q.still); };

/* A packet: a train of labelled boxes that gains and loses parts. */
export type Part = [id: string, label: string, mat: Mat, w: number];
export interface Cover { from: string; to: string; label: string; mat: Mat }
export function train(prev: Part[], next: Part[], covers: Cover[] = []): { len: number; scene: Step['scene']; still: Step['still'] } {
  const place = (ps: Part[]) => { const total = ps.reduce((n, p) => n + p[3] + 4, 0); let x = -total / 2; const m: Record<string, number> = {}; for (const p of ps) { m[p[0]] = x + p[3] / 2 + 2; x += p[3] + 4; } return m; };
  const A = place(prev), B = place(next), gone = prev.filter((p) => !(p[0] in B)), wide = Math.max(560, ...[prev, next].map((q) => q.reduce((n, p) => n + p[3] + 4, 0))) + 120;
  return {
    len: 2.6 + covers.length * 0.6, still: () => slab(-wide / 2, -130, wide, 290),
    scene: (t) => {
      const p = ease(t, 0.4, 1), look = (q: Part, x: number, z: number, fade?: number): [Spot, string] => [[x, 0], block([x, 0, z], q[1], q[2], { w: q[3], d: 74, h: 46, size: Math.min(28, (q[3] * 1.5) / q[1].length), fade })];
      return { cam: fit(-wide / 2, -130, wide, 290, 60), art: cast(-wide / 2 + 50, -37, wide - 100, 74, 14, 0.04) + stack([...gone.map((q) => look(q, A[q[0]], p * 160, 1 - p)), ...next.map((q, i) => (q[0] in A ? look(q, lerp(A[q[0]], B[q[0]], p), 0) : look(q, B[q[0]], (1 - ease(t, 0.9 + i * 0.12, 0.8)) * 190, clamp((t - 0.9 - i * 0.12) * 4))))])
        + covers.map((c, i) => { const f = next.find((q) => q[0] === c.from)!, g = next.find((q) => q[0] === c.to)!, l = B[c.from] - f[3] / 2, r = B[c.to] + g[3] / 2, u = ease(t, 1.8 + i * 0.6, 0.6), y = 58 + i * 54; return u ? box(l, y, 0, (r - l) * u, 16, 6, c.mat) + (u > 0.9 ? tag([l + (r - l) * 0.5 + (i % 2 ? -50 : 0), y + 8, 14], c.label, { size: 16 }) : '') : ''; }).join('') };
    },
  };
}
export const packet = (title: string, line: string, exam: string[], prev: Part[], next: Part[], covers?: Cover[]): Step => { const q = train(prev, next, covers); return step(title, line, exam, q.len, q.scene, q.still); };

/* A flow of machines joined by arrows, with values travelling through. */
export type Node = [x: number, y: number, label: string, mat?: Mat, w?: number, d?: number];
export interface Token { path: string[]; labels: string[]; mat: Mat; at?: number; w?: number }
export interface Flow { nodes: Record<string, Node>; edges: [string, string][]; area?: [number, number, number, number]; leg?: number }
const sizeOf = (n: Node): [number, number] => (n[2] === '⊕' ? [44, 44] : [n[4] ?? 110, n[5] ?? 64]);
export function run(f: Flow, tokens: Token[], o: { also?: (t: number, s: State) => string; len?: number } = {}): { len: number; scene: Step['scene']; still: Step['still'] } {
  const leg = f.leg ?? 1, all = Object.values(f.nodes), xs = all.flatMap((n) => [n[0] - sizeOf(n)[0] / 2, n[0] + sizeOf(n)[0] / 2]), ys = all.flatMap((n) => [n[1] - sizeOf(n)[1] / 2, n[1] + sizeOf(n)[1] / 2]);
  const [x, y, w, d] = f.area ?? [Math.min(...xs) - 50, Math.min(...ys) - 50, Math.max(...xs) - Math.min(...xs) + 100, Math.max(...ys) - Math.min(...ys) + 150];
  const edge = ([a, b]: [string, string]) => {
    const A = f.nodes[a], B = f.nodes[b], [aw, ad] = sizeOf(A), [bw, bd] = sizeOf(B), dx = B[0] - A[0], dy = B[1] - A[1];
    const cut = (hw: number, hd: number) => Math.min(dx ? (hw + 5) / Math.abs(dx) : 9, dy ? (hd + 5) / Math.abs(dy) : 9), u = cut(aw / 2, ad / 2), v = cut(bw / 2, bd / 2);
    return arrow([A[0] + dx * u, A[1] + dy * u], [B[0] - dx * v, B[1] - dy * v], 1, '#8FA6C8', 4);
  };
  const arrive = tokens.flatMap((k) => k.path.map((id, i) => [id, (k.at ?? 0.4) + i * leg, k.mat] as const));
  const node = (n: Node, lit: number): string => (n[2] === '⊕' ? lathe(n[0], n[1], 0, [[21, 0], [21, 18]], lit ? AMBER : WHITE) + flat(n[0], n[1], 18, 34, '⊕') : cast(n[0] - sizeOf(n)[0] / 2, n[1] - sizeOf(n)[1] / 2, ...sizeOf(n), 8) + block([n[0], n[1]], n[2], lit ? BLUE : n[3] ?? NAVY, { w: sizeOf(n)[0], d: sizeOf(n)[1], h: 26, size: Math.min(24, (sizeOf(n)[0] * 1.5) / n[2].length), ink: lit || !n[3] || n[3] === NAVY || n[3] === BLUE ? '#FFFFFF' : INK }));
  return {
    len: o.len ?? Math.max(1.5, ...tokens.map((k) => (k.at ?? 0.4) + (k.path.length - 1) * leg + 0.8)), still: () => slab(x, y, w, d) + f.edges.map(edge).join(''),
    scene: (t, s) => ({ cam: fit(x, y, w, d, 40), art: stack(Object.entries(f.nodes).map(([id, n]): [Spot, string] => [[n[0], n[1]], node(n, arrive.some(([a, at]) => a === id && t >= at - 0.1 && t < at + 0.7) ? 1 : 0)]))
      + tokens.map((k) => {
        const u = clamp((t - (k.at ?? 0.4)) / leg / Math.max(1, k.path.length - 1)) * (k.path.length - 1), i = Math.min(k.path.length - 2, Math.floor(u)), v = ease(u - i, 0.15, 0.7);
        // values wait in front of the last machine, and sink into one that passes something on
        const end = (k.at ?? 0.4) + (k.path.length - 1) * leg, sink = !f.edges.some((e) => e[0] === k.path[k.path.length - 1]);
        if (t < (k.at ?? 0.4) - 0.3 || (!sink && t > end + 0.2)) return '';
        const a = f.nodes[k.path[Math.max(0, i)]], b = f.nodes[k.path[Math.max(0, i) + 1]] ?? a, l = k.labels[Math.min(k.labels.length - 1, v < 0.5 ? Math.max(0, i) : i + 1)];
        return block(hop(v, [a[0], a[1], 26], sink && i === k.path.length - 2 ? [b[0], b[1] + sizeOf(b)[1] / 2 + 28, 0] : [b[0], b[1], 26], 34), l, k.mat, { w: k.w ?? Math.max(44, l.length * 13 + 14), d: 40, h: 22, size: 20 });
      }).join('') + (o.also?.(t, s) ?? '') }),
  };
}
export const flowStep = (title: string, line: string | ((s: State) => string), exam: string[] | ((s: State) => string[]), f: Flow, tokens: Token[], o?: { also?: (t: number, s: State) => string; len?: number }): Step => { const q = run(f, tokens, o); return step(title, line, exam, q.len, q.scene, q.still); };

/* A row of small blocks, one per letter or bit. */
export const strip = (text: string[], x: number, y: number, mat: Mat | ((i: number) => Mat), o: { w?: number; gap?: number; z?: (i: number) => number; show?: (i: number) => boolean; glow?: (i: number) => number; h?: number; data?: (i: number) => string } = {}) => {
  const w = o.w ?? 40, g = o.gap ?? 6;
  return text.map((c, i) => (o.show && !o.show(i) ? '' : block([x + (i - (text.length - 1) / 2) * (w + g), y, o.z?.(i) ?? 0], c, typeof mat === 'function' ? mat(i) : mat, { w, h: o.h ?? w * 0.55, glow: o.glow?.(i), data: o.data?.(i) }))).join('');
};

/* A line of labelled columns. Click one to read about it. */
export interface Pillar { name: string; text: string; mat: Mat; tall?: number }
export function pillars(title: string, intro: string, exam: string[], ps: Pillar[], name = 'pick'): Step {
  const w = Math.min(120, 660 / ps.length), g = 22, total = ps.length * (w + g), X = -total / 2;
  return step(title, (s) => (ps[Number(s[name])] ? `${ps[Number(s[name])].name}: ${ps[Number(s[name])].text}` : intro), exam, 1 + ps.length * 0.25, (t, s) => ({
    cam: fit(X - 40, -110, total + 80, 230, 130),
    // names come last so a tall neighbour never covers one
    art: [false, true].flatMap((names) => ps.map((p, i) => { const u = ease(t, 0.3 + i * 0.2, 0.7), h = Math.max(2, (p.tall ?? 60 + i * 12) * u), on = s[name] === String(i), x = X + i * (w + g) + w / 2; return `<g class="pick" data-set="${name}=${i}">${names ? (u > 0.9 ? tag([x, 0, h + 26], p.name, { size: 17, fill: on ? '#14233F' : '#FFFFFF', ink: on ? '#FFFFFF' : INK }) : '') : cast(x - w / 2, -w / 2, w, w, h * 0.4) + box(x - w / 2, -w / 2, 0, w, w, h, on ? AMBER : p.mat)}</g>`; })).join(''),
  }), () => slab(X - 40, -110, total + 80, 230));
}

/* A table of values on a standing board. */
export function chart(rows: string[][], o: { x?: number; y?: number; w?: number[]; h?: number; size?: number; hi?: (r: number, c: number) => Mat | null; show?: (r: number, c: number) => boolean } = {}) {
  const ws = o.w ?? rows[0].map(() => 60), h = o.h ?? 34, W = ws.reduce((a, b) => a + b, 0) + 24, H = rows.length * h + 24, x = o.x ?? -W / 2, y = o.y ?? -100, f = wall('L', x, y, 0);
  let out = cast(x, y - 36, W, 36, 50) + box(x, y - 36, 0, W, 36, H, NAVY);
  rows.forEach((r, j) => { let u = 12; r.forEach((c, i) => { const v = H - 12 - (j + 1) * h, m = o.hi?.(j, i); if (!o.show || o.show(j, i)) { if (m) out += pane(f, u + 1, v + 1, ws[i] - 2, h - 2, m[1]); const [a, b] = f(u + ws[i] / 2, v + h / 2); out += `<text transform="matrix(.866 .5 0 1 ${a.toFixed(1)} ${b.toFixed(1)})" dy=".35em" font-size="${Math.min(o.size ?? h * 0.55, (ws[i] * 1.6) / Math.max(1, notate(c, 1).wide))}" fill="${m && m !== BLUE && m !== NAVY ? INK : '#FFFFFF'}">${notate(c, Math.min(o.size ?? h * 0.55, (ws[i] * 1.6) / Math.max(1, notate(c, 1).wide))).html}</text>`; } u += ws[i]; }); });
  return out;
}
/** A standing board that fills the view. */
export function look(rows: string[][], o: Parameters<typeof chart>[1] = {}) {
  const W = (o.w ?? rows[0].map(() => 60)).reduce((a, b) => a + b, 0) + 24, H = rows.length * (o.h ?? 34) + 24;
  return { cam: fit(-W / 2 - 30, -150, W + 60, 180, H - 10, 16), art: chart(rows, o) };
}
export const boardFloor = () => slab(-300, -150, 600, 190);
/** A worked sum: name on the left, value on the right, one line at a time. Blue lines are given, teal is the answer. */
export function calc(title: string, line: string | ((s: State) => string), exam: string[] | ((s: State) => string[]), rows: (s: State) => [string, string, 'given' | 'answer' | ''][], w: [number, number] = [230, 130]): Step {
  return step(title, line, exam, 4, (t, s) => { const r = rows(s), gap = 3 / r.length; return look(r.map((q) => [q[0], q[1]]), { w, h: 40, size: 20, show: (i) => t > 0.2 + i * gap, hi: (i) => (r[i][2] === 'given' ? BLUE : r[i][2] === 'answer' ? TEAL : null) }); }, boardFloor);
}
/** Two results side by side: do they match? */
export function match(title: string, line: string | ((s: State) => string), exam: string[] | ((s: State) => string[]), sides: (s: State) => [a: [string, string], b: [string, string]]): Step {
  return step(title, line, exam, 3, (t, s) => {
    const both = sides(s), same = both[0][1] === both[1][1], done = t > 2, c = !done ? BLUE : same ? TEAL : CORAL;
    return { cam: fit(-280, -120, 560, 260, 60), art: both.map(([n, v], i) => { const u = ease(t, 0.3 + i * 0.7, 0.7), x = i ? lerp(210, 95, ease(t, 1.6, 0.5)) : lerp(-210, -95, ease(t, 1.6, 0.5)); return u ? block([x, 0, (1 - u) * 90], v, c, { w: 150, d: 100, h: 44, size: Math.min(44, 210 / v.length) }) + tag([x, 92], n, { size: 17 }) : ''; }).join('') + (done ? tag([0, -96, 60], same ? 'They match' : 'They do not match', { size: 22, fill: same ? '#BDEFE5' : '#FFD3CB' }) : '') };
  }, () => slab(-280, -120, 560, 260));
}
