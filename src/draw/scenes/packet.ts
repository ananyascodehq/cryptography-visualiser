import type { Step } from '../../course/lesson.ts';
import { block, box, cast, clamp, ease, fit, lerp, type Mat, slab, type Spot, stack, tag } from '../props.ts';
import { step } from './step.ts';

/** A packet: a train of labelled boxes that gains and loses parts. */
export type Part = [id: string, label: string, mat: Mat, w: number];

export interface Cover {
  from: string;
  to: string;
  label: string;
  mat: Mat;
}

export function train(prev: Part[], next: Part[], covers: Cover[] = []): { len: number; scene: Step['scene']; still: Step['still'] } {
  const place = (ps: Part[]) => {
    const total = ps.reduce((n, p) => n + p[3] + 4, 0);
    let x = -total / 2;
    const m: Record<string, number> = {};
    for (const p of ps) {
      m[p[0]] = x + p[3] / 2 + 2;
      x += p[3] + 4;
    }
    return m;
  };
  const A = place(prev),
    B = place(next),
    gone = prev.filter((p) => !(p[0] in B)),
    wide = Math.max(560, ...[prev, next].map((q) => q.reduce((n, p) => n + p[3] + 4, 0))) + 120;
  return {
    len: 2.6 + covers.length * 0.6,
    still: () => slab(-wide / 2, -130, wide, 290),
    scene: (t) => {
      const p = ease(t, 0.4, 1),
        look = (q: Part, x: number, z: number, fade?: number): [Spot, string] => [
          [x, 0],
          block([x, 0, z], q[1], q[2], { w: q[3], d: 74, h: 46, size: Math.min(28, (q[3] * 1.5) / q[1].length), fade }),
        ];
      return {
        cam: fit(-wide / 2, -130, wide, 290, 60),
        art:
          cast(-wide / 2 + 50, -37, wide - 100, 74, 14, 0.04) +
          stack([
            ...gone.map((q) => look(q, A[q[0]], p * 160, 1 - p)),
            ...next.map((q, i) =>
              q[0] in A
                ? look(q, lerp(A[q[0]], B[q[0]], p), 0)
                : look(q, B[q[0]], (1 - ease(t, 0.9 + i * 0.12, 0.8)) * 190, clamp((t - 0.9 - i * 0.12) * 4)),
            ),
          ]) +
          covers
            .map((c, i) => {
              const f = next.find((q) => q[0] === c.from)!,
                g = next.find((q) => q[0] === c.to)!,
                l = B[c.from] - f[3] / 2,
                r = B[c.to] + g[3] / 2,
                u = ease(t, 1.8 + i * 0.6, 0.6),
                y = 58 + i * 54;
              return u
                ? box(l, y, 0, (r - l) * u, 16, 6, c.mat) +
                    (u > 0.9 ? tag([l + (r - l) * 0.5 + (i % 2 ? -50 : 0), y + 8, 14], c.label, { size: 16 }) : '')
                : '';
            })
            .join(''),
      };
    },
  };
}

export const packet = (title: string, line: string, exam: string[], prev: Part[], next: Part[], covers?: Cover[]): Step => {
  const q = train(prev, next, covers);
  return step(title, line, exam, q.len, q.scene, q.still);
};
