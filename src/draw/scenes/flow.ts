import type { State, Step } from '../../course/lesson.ts';
import {
  AMBER,
  arrow,
  block,
  BLUE,
  cast,
  clamp,
  ease,
  fit,
  flat,
  hop,
  INK,
  lathe,
  type Mat,
  NAVY,
  slab,
  type Spot,
  stack,
  WHITE,
} from '../props.ts';
import { type Notes, type Say, step } from './step.ts';

/** A flow of machines joined by arrows, with values travelling through. */
export type Node = [x: number, y: number, label: string, mat?: Mat, w?: number, d?: number];

export interface Token {
  path: string[];
  labels: string[];
  mat: Mat;
  at?: number;
  w?: number;
}

export interface Flow {
  nodes: Record<string, Node>;
  edges: [string, string][];
  area?: [number, number, number, number];
  leg?: number;
}

const sizeOf = (n: Node): [number, number] => (n[2] === '⊕' ? [44, 44] : [n[4] ?? 110, n[5] ?? 64]);

export function run(
  f: Flow,
  tokens: Token[],
  o: { also?: (t: number, s: State) => string; len?: number } = {},
): { len: number; scene: Step['scene']; still: Step['still'] } {
  const leg = f.leg ?? 1,
    all = Object.values(f.nodes),
    xs = all.flatMap((n) => [n[0] - sizeOf(n)[0] / 2, n[0] + sizeOf(n)[0] / 2]),
    ys = all.flatMap((n) => [n[1] - sizeOf(n)[1] / 2, n[1] + sizeOf(n)[1] / 2]);
  const [x, y, w, d] = f.area ?? [
    Math.min(...xs) - 50,
    Math.min(...ys) - 50,
    Math.max(...xs) - Math.min(...xs) + 100,
    Math.max(...ys) - Math.min(...ys) + 150,
  ];
  const edge = ([a, b]: [string, string]) => {
    const A = f.nodes[a],
      B = f.nodes[b],
      [aw, ad] = sizeOf(A),
      [bw, bd] = sizeOf(B),
      dx = B[0] - A[0],
      dy = B[1] - A[1];
    const cut = (hw: number, hd: number) => Math.min(dx ? (hw + 5) / Math.abs(dx) : 9, dy ? (hd + 5) / Math.abs(dy) : 9),
      u = cut(aw / 2, ad / 2),
      v = cut(bw / 2, bd / 2);
    return arrow([A[0] + dx * u, A[1] + dy * u], [B[0] - dx * v, B[1] - dy * v], 1, '#8FA6C8', 4);
  };
  const arrive = tokens.flatMap((k) => k.path.map((id, i) => [id, (k.at ?? 0.4) + i * leg, k.mat] as const));
  const node = (n: Node, lit: number): string =>
    n[2] === '⊕'
      ? lathe(
          n[0],
          n[1],
          0,
          [
            [21, 0],
            [21, 18],
          ],
          lit ? AMBER : WHITE,
        ) + flat(n[0], n[1], 18, 34, '⊕')
      : cast(n[0] - sizeOf(n)[0] / 2, n[1] - sizeOf(n)[1] / 2, ...sizeOf(n), 8) +
        block([n[0], n[1]], n[2], lit ? BLUE : (n[3] ?? NAVY), {
          w: sizeOf(n)[0],
          d: sizeOf(n)[1],
          h: 26,
          size: Math.min(24, (sizeOf(n)[0] * 1.5) / n[2].length),
          ink: lit || !n[3] || n[3] === NAVY || n[3] === BLUE ? '#FFFFFF' : INK,
        });
  return {
    len: o.len ?? Math.max(1.5, ...tokens.map((k) => (k.at ?? 0.4) + (k.path.length - 1) * leg + 0.8)),
    still: () => slab(x, y, w, d) + f.edges.map(edge).join(''),
    scene: (t, s) => ({
      cam: fit(x, y, w, d, 40),
      art:
        stack(
          Object.entries(f.nodes).map(([id, n]): [Spot, string] => [
            [n[0], n[1]],
            node(n, arrive.some(([a, at]) => a === id && t >= at - 0.1 && t < at + 0.7) ? 1 : 0),
          ]),
        ) +
        tokens
          .map((k) => {
            const u = clamp((t - (k.at ?? 0.4)) / leg / Math.max(1, k.path.length - 1)) * (k.path.length - 1),
              i = Math.min(k.path.length - 2, Math.floor(u)),
              v = ease(u - i, 0.15, 0.7);
            // values wait in front of the last machine, and sink into one that passes something on
            const end = (k.at ?? 0.4) + (k.path.length - 1) * leg,
              sink = !f.edges.some((e) => e[0] === k.path[k.path.length - 1]);
            if (t < (k.at ?? 0.4) - 0.3 || (!sink && t > end + 0.2)) return '';
            const a = f.nodes[k.path[Math.max(0, i)]],
              b = f.nodes[k.path[Math.max(0, i) + 1]] ?? a,
              l = k.labels[Math.min(k.labels.length - 1, v < 0.5 ? Math.max(0, i) : i + 1)];
            return block(
              hop(v, [a[0], a[1], 26], sink && i === k.path.length - 2 ? [b[0], b[1] + sizeOf(b)[1] / 2 + 28, 0] : [b[0], b[1], 26], 34),
              l,
              k.mat,
              { w: k.w ?? Math.max(44, l.length * 13 + 14), d: 40, h: 22, size: 20 },
            );
          })
          .join('') +
        (o.also?.(t, s) ?? ''),
    }),
  };
}

export const flowStep = (
  title: string,
  line: Say,
  exam: Notes,
  f: Flow,
  tokens: Token[],
  o?: { also?: (t: number, s: State) => string; len?: number },
): Step => {
  const q = run(f, tokens, o);
  return step(title, line, exam, q.len, q.scene, q.still);
};
