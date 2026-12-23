// Things that stand on the table, shared by every lesson.
import { label as notate } from './notation.ts';
import {
  AMBER,
  BLUE,
  CORAL,
  INK,
  NAVY,
  TEAL,
  WHITE,
  box,
  cast,
  dome,
  iso,
  lathe,
  mix,
  ngon,
  pane,
  poly,
  prism,
  wall,
  type Mat,
  type P3,
} from './art.ts';
export { AMBER, BLUE, CORAL, INK, NAVY, TEAL, WHITE, box, cast, iso, mix, ngon, pane, poly, wall, type Mat, type P3 };

export const clamp = (u: number) => Math.max(0, Math.min(1, u));
/** 0 to 1 between `at` and `at + d`, easing in and out */
export const ease = (t: number, at: number, d: number) => {
  const u = clamp((t - at) / d);
  return u < 0.5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2;
};
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
/** centre x, centre y, width, height that must stay in view */
export type Cam = [number, number, number, number];
export const blend = (a: Cam, b: Cam, u: number) => a.map((v, i) => lerp(v, b[i], u)) as Cam;
/** Fits a stretch of table, with room for things up to `tall` standing at the back. */
export const fit = (x: number, y: number, w: number, d: number, tall = 0, pad = 30): Cam => {
  const l = iso(x, y + d)[0],
    r = iso(x + w, y)[0],
    t = iso(x, y)[1] - tall,
    b = iso(x + w, y + d)[1] + 24;
  return [(l + r) / 2, (t + b) / 2, r - l + pad * 2, b - t + pad * 2];
};
export type Spot = [x: number, y: number, z?: number];
/** A point p of the way from a to b, hopping `lift` high. */
export const hop = (p: number, a: Spot, b: Spot, lift = 60): [number, number, number] => [
  lerp(a[0], b[0], p),
  lerp(a[1], b[1], p),
  lerp(a[2] ?? 0, b[2] ?? 0, p) + Math.sin(Math.PI * p) * lift,
];
export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export const slab = (x: number, y: number, w: number, d: number) =>
  box(x, y, -24, w, d, 24, ['var(--slab-l)', 'var(--slab-r)', 'var(--slab)']);
const at = (p: P3) => p.map((v) => v.toFixed(1)).join(' ');
/** Text lying flat, reading down to the right. */
export const flat = (x: number, y: number, z: number, size: number, s: string, fill = z < 2 ? 'var(--on-slab)' : INK) =>
  `<text transform="matrix(.866 .5 -.866 .5 ${at(iso(x, y, z))})" dy=".35em" font-size="${size.toFixed(1)}" fill="${fill}">${notate(s, size).html}</text>`;
export interface BlockLook {
  w?: number;
  h?: number;
  d?: number;
  glow?: number;
  size?: number;
  ink?: string;
  fade?: number;
  data?: string;
}
/** A block standing on x, y with a label on top. */
export function block([x, y, z = 0]: Spot, label: string, mat: Mat, o: BlockLook = {}) {
  const w = o.w ?? 40,
    d = o.d ?? w,
    h = o.h ?? w * 0.68,
    m: Mat = o.glow ? [mat[0], mat[1], mix(mat[2], '#5F8DFA', o.glow)] : mat;
  const size = o.size ?? Math.min(d * 0.62, (w * 1.5) / Math.max(2, notate(label, 1).wide));
  const art =
    box(x - w / 2, y - d / 2, z, w, d, h, m) +
    (label ? flat(x, y, z + h, size, label, o.ink ?? (mat === NAVY || mat === BLUE ? '#FFFFFF' : INK)) : '');
  return o.data || o.fade !== undefined
    ? `<g${o.data ? ` class="pick" ${o.data}` : ''}${o.fade !== undefined ? ` opacity="${o.fade.toFixed(2)}"` : ''}>${art}</g>`
    : art;
}
/** Draws things back to front. */
export const stack = (items: [Spot, string][]) =>
  [...items]
    .sort((a, b) => a[0][0] + a[0][1] - b[0][0] - b[0][1] || (a[0][2] ?? 0) - (b[0][2] ?? 0))
    .map((i) => i[1])
    .join('');
/** An upright label that always faces the reader. */
export function tag([x, y, z = 0]: Spot, s: string, o: { size?: number; fill?: string; ink?: string; fade?: number; left?: boolean } = {}) {
  const [X, Y] = iso(x, y, z),
    size = o.size ?? 17,
    L = notate(s, size),
    w = L.wide * size * 0.56 + size * 1.3,
    h = size * 1.75;
  return `<g transform="translate(${at([X, Y])})"${o.fade !== undefined ? ` opacity="${o.fade.toFixed(2)}"` : ''}><rect x="${o.left ? 0 : -w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${size * 0.45}" fill="${o.fill ?? (o.ink ? '#FFFFFF' : 'var(--paper)')}"/><text class="say" x="${o.left ? w / 2 : 0}" dy=".35em" font-size="${size}" fill="${o.ink ?? (o.fill ? INK : 'var(--ink)')}">${L.html}</text></g>`;
}
/** A standing board. `text` and `cell` draw on its face, measured from the bottom left. */
export function board(x: number, y: number, w: number, h: number) {
  const f = wall('L', x, y, 0);
  return {
    art: cast(x, y - 36, w, 36, 50) + box(x, y - 36, 0, w, 36, h, NAVY),
    cell: (u: number, v: number, a: number, b: number, fill: string, op?: number) => pane(f, u, v, a, b, fill, op),
    text: (u: number, v: number, size: number, s: string, fill = '#FFFFFF', anchor: 'start' | 'middle' | 'end' = 'start') =>
      `<text transform="matrix(.866 .5 0 1 ${at(f(u, v))})" dy=".35em" font-size="${size}" fill="${fill}" style="text-anchor:${anchor}">${notate(s, size).html}</text>`,
  };
}
/** A person, as a game piece. */
export const pawn = ([x, y, z = 0]: Spot, mat: Mat, name = '') => {
  const [X, Y] = iso(x, y, z),
    top = z + 82;
  const [hx, hy] = iso(x, y, z + 74);
  return (
    `<ellipse cx="${(X - 16).toFixed(1)}" cy="${(Y + 5).toFixed(1)}" rx="38" ry="17" fill="${INK}" opacity=".1"/>` +
    lathe(
      x,
      y,
      z,
      [
        [24, 0],
        [24, 8],
        [15, 16],
        [9, 50],
        [13, 56],
      ],
      mat,
    ) +
    `<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="19" fill="${mat[1]}"/><path d="M${(hx - 13).toFixed(1)} ${(hy + 14).toFixed(1)}A19 19 0 0 1 ${(hx - 4).toFixed(1)} ${(hy - 18.5).toFixed(1)}A26 26 0 0 0 ${(hx - 13).toFixed(1)} ${(hy + 14).toFixed(1)}Z" fill="${mat[0]}"/>` +
    (name ? tag([x, y, top + 36], name) : '')
  );
};
/** A box with rounded corners. */
const soft = (x: number, y: number, z: number, w: number, d: number, h: number, r: number, m: Mat) =>
  prism(
    [
      [x + w - r, y + r, -90],
      [x + w - r, y + d - r, 0],
      [x + r, y + d - r, 90],
      [x + r, y + r, 180],
    ].flatMap(([cx, cy, a]) =>
      [0, 18, 36, 54, 72, 90].map((k): P3 => {
        const t = ((a + k) * Math.PI) / 180;
        return [cx + r * Math.cos(t), cy + r * Math.sin(t)];
      }),
    ),
    z,
    h,
    m,
  );
const STEEL: Mat = ['#7E8FA9', '#B9C5D6', '#EEF3F9'];
/** A padlock standing up: rounded body, steel shackle, keyhole plate. `open` from 0 to 1 lifts and swings the shackle. */
export function padlock([x, y, z = 0]: Spot, mat: Mat = AMBER, s = 1, open = 0) {
  const w = 56 * s,
    d = 26 * s,
    h = 42 * s,
    X = x - w / 2,
    f = wall('L', X, y + d / 2, z),
    up = z + h + open * 13 * s,
    r = 16 * s,
    leg = 13 * s;
  // the shackle turns about its left leg as it opens
  const turn = open * 0.6,
    at3 = (u: number, v: number): P3 => {
      const k = u + r;
      return iso(x - r + k * Math.cos(turn), y - k * Math.sin(turn), up + v) as unknown as P3;
    };
  const line = [
    [-r, -open * 9 * s],
    [-r, leg],
    ...Array.from({ length: 19 }, (_, i) => {
      const a = Math.PI - (i / 18) * Math.PI;
      return [r * Math.cos(a), leg + r * Math.sin(a)];
    }),
    [r, open ? 2 * s : 0],
  ].map(([u, v]) => at3(u, v));
  const path = 'M' + line.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('L'),
    bar = (c: string, k: number, dx = 0) =>
      `<path d="${path}" fill="none" stroke="${c}" stroke-width="${(k * s).toFixed(1)}" stroke-linejoin="round" stroke-linecap="butt"${dx ? ` transform="translate(${(dx * s).toFixed(1)} ${(-0.6 * s).toFixed(1)})"` : ''}/>`;
  const cx = w / 2,
    hole = (rr: number, v: number) =>
      Array.from({ length: 22 }, (_, i) => f(cx + rr * s * Math.cos(i * 0.2856), v + rr * s * Math.sin(i * 0.2856)));
  return (
    soft(X, y - d / 2, z, w, d, h, 8 * s, mat) +
    [-r, r]
      .map((u) =>
        poly(
          ngon(x + u, y, 6 * s, 14).map((q) => iso(q[0], q[1], z + h)),
          mat[0],
        ),
      )
      .join('') +
    bar(STEEL[0], 9.5) +
    bar(STEEL[1], 7, -0.7) +
    bar(STEEL[2], 2.2, -2) +
    poly([f(9 * s, h - 6 * s), f(w - 9 * s, h - 6 * s), f(w - 9 * s, h - 8.5 * s), f(9 * s, h - 8.5 * s)], mat[2]) +
    poly(hole(11.5, h * 0.44), mat[0]) +
    poly(hole(4.4, h * 0.5), INK) +
    poly([f(cx - 1.8 * s, h * 0.5), f(cx + 1.8 * s, h * 0.5), f(cx + 3.2 * s, h * 0.26), f(cx - 3.2 * s, h * 0.26)], INK)
  );
}
/** A key lying flat: ring to the left, a collar, then the bit with its teeth. */
export function key([x, y, z = 0]: Spot, mat: Mat = AMBER, s = 1) {
  const bar = (a: number, b: number, w: number, d: number, zz: number, c: string) =>
      poly(
        [
          [a, b],
          [a + w, b],
          [a + w, b + d],
          [a, b + d],
        ].map((q) => iso(x + q[0] * s, y + q[1] * s, zz)),
        c,
      ),
    ring = (r: number, zz: number, c: string) =>
      poly(
        ngon(x - 24 * s, y, r * s, 30).map((q) => iso(q[0], q[1], zz)),
        c,
      );
  const layer = (zz: number, c: string, hole: string) =>
      bar(-9, -4, 56, 8, zz, c) +
      bar(-7, -7, 5, 14, zz, c) +
      bar(23, 4, 6, 12, zz, c) +
      bar(32, 4, 5, 8, zz, c) +
      bar(40, 4, 7, 12, zz, c) +
      ring(18, zz, c) +
      ring(9, zz, hole),
    top = z + 7 * s;
  return (
    `<g opacity=".12">${ring(20, 0, INK)}</g>` +
    [0, 2, 4, 6].map((k) => layer(z + k * s, mat[0], mat[0])).join('') +
    layer(top, mat[1], mix(mat[0], INK, 0.35)) +
    ring(16, top, mat[2]) +
    ring(13.6, top, mat[1]) +
    ring(9, top, mix(mat[0], INK, 0.35)) +
    bar(-2, -2.6, 47, 1.8, top, mat[2])
  );
}
/** An envelope lying flat, flap closed and sealed with wax. */
export function letter([x, y, z = 0]: Spot, s = 1, seal: Mat | null = CORAL) {
  const w = 78 * s,
    d = 54 * s,
    h = 7 * s,
    a = x - w / 2,
    b = y - d / 2,
    p = (u: number, v: number, up = 0) => iso(a + u * w, b + v * d, z + h + up),
    wax = (r: number, up: number, c: string) =>
      poly(
        ngon(x, y + d * 0.09, r * s, 20).map((q) => iso(q[0], q[1], z + h + up)),
        c,
      );
  return (
    soft(a, b, z, w, d, h, 4 * s, WHITE) +
    poly([p(0.03, 0.96), p(0.42, 0.5), p(0.58, 0.5), p(0.97, 0.96)], '#F4F7FB') +
    poly([p(0.03, 0.05), p(0.03, 0.95), p(0.4, 0.5)], '#E6EDF6') +
    poly([p(0.97, 0.05), p(0.97, 0.95), p(0.6, 0.5)], '#E6EDF6') +
    poly([p(0.02, 0.05), p(0.98, 0.05), p(0.53, 0.65), p(0.47, 0.65)], '#C6D3E4') +
    poly([p(0.03, 0.03), p(0.97, 0.03), p(0.53, 0.61), p(0.47, 0.61)], '#FFFFFF') +
    (seal ? wax(9, 0, seal[0]) + wax(9, 1.6 * s, seal[1]) + wax(5.6, 1.6 * s, seal[2]) : '')
  );
}
/** A strip on the table from a to b with an arrow head, drawn p of the way. */
export function arrow(a: P3, b: P3, p = 1, fill = '#5F8DFA', w = 5) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) * p;
  if (L < 1) return '';
  const [ux, uy] = [(b[0] - a[0]) / (L / p), (b[1] - a[1]) / (L / p)],
    at2 = (l: number, o: number) => iso(a[0] + ux * l - uy * o, a[1] + uy * l + ux * o, 0.5),
    k = Math.max(0, L - w * 3);
  return poly([at2(0, -w / 2), at2(k, -w / 2), at2(k, -w * 1.6), at2(L, 0), at2(k, w * 1.6), at2(k, w / 2), at2(0, w / 2)], fill);
}
/** A round dial with n marks. `spot(k)` is where mark k sits. */
export function dial(x: number, y: number, r: number, n: number) {
  const spot = (k: number, rr = r * 0.88): P3 => {
    const a = (k / n) * Math.PI * 2 - Math.PI * 0.75;
    return [x + rr * Math.cos(a), y + rr * Math.sin(a)];
  };
  const ring = (rr: number, z: number, f: string) =>
    poly(
      ngon(x, y, rr, 72).map((p) => iso(p[0], p[1], z)),
      f,
    );
  const marks = Array.from({ length: n }, (_, k) => {
    const [a, b] = spot(k);
    return n > 40
      ? poly(
          [spot(k - 0.18, r * 0.82), spot(k + 0.18, r * 0.82), spot(k + 0.18, r * 0.94), spot(k - 0.18, r * 0.94)].map((p) =>
            iso(p[0], p[1], 16),
          ),
          k % 10 ? '#9DB2D0' : NAVY[1],
        )
      : flat(a, b, 16, Math.min(26, (r * 3.6) / n + 6), String(k));
  }).join('');
  return {
    spot,
    art:
      `<g opacity=".1">${ring(r + 6, 0, INK)}</g>` +
      lathe(
        x,
        y,
        0,
        [
          [r, 0],
          [r, 16],
        ],
        BLUE,
      ) +
      ring(r * 0.97, 16, '#FFFFFF') +
      marks,
  };
}
export { dome, lathe };
/** A machine that things go into: a box with a dark mouth on its left side and a name on top. */
export function machine(x: number, y: number, w: number, d: number, h: number, name: string, mat: Mat = NAVY) {
  const f = wall('L', x, y + d, 0);
  return (
    cast(x, y, w, d, 30) +
    box(x, y, 0, w, d, h, mat) +
    flat(x + w / 2, y + d / 2, h, Math.min(d * 0.4, (w * 1.55) / name.length), name, mat === WHITE || mat === AMBER ? INK : '#FFFFFF') +
    pane(f, w * 0.2, 0, w * 0.6, h * 0.55, INK, 0.35)
  );
}
/** A strongbox with steel straps: the padlock at one end, the label at the other. */
export function locked([x, y, z = 0]: Spot, label: string, s = 1, open = 0, mat: Mat = AMBER) {
  const w = 104 * s,
    d = 58 * s,
    h = 27 * s,
    X = x - w / 2,
    Y = y - d / 2,
    f = wall('L', X, Y + d, z),
    top = z + h,
    strap = (u: number) =>
      pane(f, u, 0, 7 * s, h, mat[0]) +
      poly(
        [
          [X + u, Y],
          [X + u + 7 * s, Y],
          [X + u + 7 * s, Y + d],
          [X + u, Y + d],
        ].map((q) => iso(q[0], q[1], top)),
        mat[1],
      );
  return (
    soft(X, Y, z, w, d, h, 6 * s, mat) +
    strap(8 * s) +
    strap(w - 15 * s) +
    poly([f(4 * s, h * 0.7), f(w - 4 * s, h * 0.7), f(w - 4 * s, h * 0.64), f(4 * s, h * 0.64)], mat[0]) +
    padlock([x - 22 * s, y, top], CORAL, 0.56 * s, open) +
    (label ? flat(x + 18 * s, y, top, Math.min(26, 78 / Math.max(2, label.length)) * s, label) : '')
  );
}
