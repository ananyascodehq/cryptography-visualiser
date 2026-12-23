// Drawing kit. Solids are flat-shaded, no outlines, one raised corner view, sun on the right.
// prism, lathe and wall follow the kit made for Pastlight.
export type P3 = [number, number];
export type Mat = [string, string, string]; // shaded side, sunlit side, top
const n1 = (v: number) => v.toFixed(1);
export const iso = (x: number, y: number, z = 0): P3 => [(x - y) * 0.866, (x + y) * 0.5 - z];
/** Ground position that appears at screen point X, Y. */
export const ground = (X: number, Y: number): P3 => [X / 1.732 + Y, Y - X / 1.732];
export const path = (d: string, fill: string, op = 1) => `<path fill="${fill}" d="${d}"${op < 1 ? ` opacity="${op}"` : ''}/>`;
const line = (ps: P3[]) => 'M' + ps.map((p) => n1(p[0]) + ' ' + n1(p[1])).join('L') + 'Z';
export const poly = (ps: P3[], f: string, op = 1) => path(line(ps), f, op);
/** A face with softened corners. */
const soft = (ps: P3[], f: string) => `<path fill="${f}" stroke="${f}" stroke-width="2.4" stroke-linejoin="round" d="${line(ps)}"/>`;
const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a: string, b: string, t: number) => {
  if (a[0] !== '#') return t < 0.5 ? a : b; // a theme colour, which only CSS knows
  const B = rgb(b);
  return (
    '#' +
    rgb(a)
      .map((v, i) =>
        Math.round(v + (B[i] - v) * t)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
};

export const INK = '#14233F';
export const WHITE: Mat = ['#B7C7DB', '#DCE6F1', '#FFFFFF'],
  NAVY: Mat = ['#14294D', '#21406F', '#345A95'],
  BLUE: Mat = ['#1D49B5', '#2F66E8', '#5F8DFA'],
  AMBER: Mat = ['#D98A12', '#FFB62E', '#FFDF9A'],
  CORAL: Mat = ['#D4422F', '#FF7660', '#FFD3CB'],
  TEAL: Mat = ['#0E8274', '#22B8A4', '#BDEFE5'];

export const rect = (x: number, y: number, w: number, d: number): P3[] => [
  [x, y],
  [x + w, y],
  [x + w, y + d],
  [x, y + d],
];
export const ngon = (x: number, y: number, r: number, n: number, a = 0): P3[] =>
  Array.from({ length: n }, (_, i) => [x + r * Math.cos(a + (i * Math.PI * 2) / n), y + r * Math.sin(a + (i * Math.PI * 2) / n)]);
export function prism(foot: P3[], z: number, h: number, m: Mat, k = 1) {
  const c = foot.reduce((s, p) => [s[0] + p[0] / foot.length, s[1] + p[1] / foot.length], [0, 0]);
  const up = foot.map((p) => [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k]);
  let o = '';
  foot.forEach((p, i) => {
    const j = (i + 1) % foot.length,
      q = foot[j],
      nx = q[1] - p[1],
      ny = p[0] - q[0],
      L = Math.hypot(nx, ny);
    if ((nx + ny) / L > 0.001)
      o += soft(
        [iso(p[0], p[1], z), iso(q[0], q[1], z), iso(up[j][0], up[j][1], z + h), iso(up[i][0], up[i][1], z + h)],
        mix(m[0], m[1], Math.min(1, Math.max(0, 0.5 + ((nx - ny) / L) * 0.5))),
      );
  });
  return (
    o +
    (k > 0.02
      ? soft(
          up.map((p) => iso(p[0], p[1], z + h)),
          m[2],
        )
      : '')
  );
}
export const box = (x: number, y: number, z: number, w: number, d: number, h: number, m: Mat, k?: number) =>
  prism(rect(x, y, w, d), z, h, m, k);
export const cast = (x: number, y: number, w: number, d: number, k: number, o = 0.1) =>
  poly(
    (
      [
        [x, y],
        [x + w, y],
        [x + w, y + d],
        [x + w - k, y + d + k],
        [x - k, y + d + k],
        [x - k, y + k],
      ] as P3[]
    ).map((p) => iso(...p)),
    INK,
    o,
  );
/** Round solid from [radius, height] pairs. */
export function lathe(x: number, y: number, z: number, pf: P3[], m: Mat) {
  const [X, Y] = iso(x, y, z),
    at = (u: number, [r, h]: P3): P3 => [X + u * r * 1.2247, Y - h + Math.sqrt(1 - u * u) * r * 0.7071];
  const arc = (a: number, b: number) => Array.from({ length: 11 }, (_, i) => a + ((b - a) * i) / 10),
    top = pf[pf.length - 1];
  const band = (a: number, b: number, f: string) =>
    poly(
      [
        ...pf.map((p) => at(b, p)),
        ...arc(b, a).map((u) => at(u, top)),
        ...[...pf].reverse().map((p) => at(a, p)),
        ...arc(a, b).map((u) => at(u, pf[0])),
      ],
      f,
    );
  return (
    band(-1, 1, mix(m[0], m[1], 0.55)) +
    band(-1, -0.45, m[0]) +
    band(0.15, 0.86, m[1]) +
    (top[0] > 1
      ? `<ellipse cx="${n1(X)}" cy="${n1(Y - top[1])}" rx="${n1(top[0] * 1.2247)}" ry="${n1(top[0] * 0.7071)}" fill="${m[2]}"/>`
      : '')
  );
}
export const dome = (r: number, h: number): P3[] =>
  Array.from({ length: 9 }, (_, i) => [r * Math.cos((i * Math.PI) / 16) + 0.01, h * Math.sin((i * Math.PI) / 16)]);
export type Wall = (u: number, v: number) => P3;
/** Draw on a wall: L faces left, R faces right. */
export const wall = (side: 'L' | 'R', x: number, y: number, z: number): Wall =>
  side === 'L' ? (u, v) => iso(x + u, y, z + v) : (u, v) => iso(x, y - u, z + v);
export const pane = (w: Wall, u: number, v: number, a: number, b: number, f: string, op?: number) =>
  poly([w(u, v), w(u + a, v), w(u + a, v + b), w(u, v + b)], f, op);
export const disc = (w: Wall, u: number, v: number, r: number, f: string) =>
  poly(
    Array.from({ length: 28 }, (_, i) => w(u + r * Math.cos(i * 0.2244), v + r * Math.sin(i * 0.2244))),
    f,
  );
export const door = (w: Wall, u: number, v: number, a: number, b: number, f: string) =>
  poly(
    [
      [-0.5, 0],
      [-0.5, 0.6],
      [-0.4, 0.82],
      [-0.2, 0.96],
      [0, 1],
      [0.2, 0.96],
      [0.4, 0.82],
      [0.5, 0.6],
      [0.5, 0],
    ].map(([p, q]) => w(u + p * a, v + q * b)),
    f,
  );
export const patch = (x: number, y: number, w: number, d: number, f: string, op?: number) =>
  poly(
    rect(x, y, w, d).map((p) => iso(...p)),
    f,
    op,
  );
