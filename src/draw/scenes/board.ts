import type { State, Step } from '../../course/lesson.ts';
import { label as notate } from '../notation.ts';
import { block, BLUE, box, cast, CORAL, ease, fit, INK, lerp, type Mat, NAVY, pane, slab, tag, TEAL, wall } from '../props.ts';
import { type Notes, type Say, step } from './step.ts';

/** A table of values on a standing board. */
export function chart(
  rows: string[][],
  o: {
    x?: number;
    y?: number;
    w?: number[];
    h?: number;
    size?: number;
    hi?: (r: number, c: number) => Mat | null;
    show?: (r: number, c: number) => boolean;
  } = {},
) {
  const ws = o.w ?? rows[0].map(() => 60),
    h = o.h ?? 34,
    W = ws.reduce((a, b) => a + b, 0) + 24,
    H = rows.length * h + 24,
    x = o.x ?? -W / 2,
    y = o.y ?? -100,
    f = wall('L', x, y, 0);
  let out = cast(x, y - 36, W, 36, 50) + box(x, y - 36, 0, W, 36, H, NAVY);
  rows.forEach((r, j) => {
    let u = 12;
    r.forEach((c, i) => {
      const v = H - 12 - (j + 1) * h,
        m = o.hi?.(j, i);
      if (!o.show || o.show(j, i)) {
        if (m) out += pane(f, u + 1, v + 1, ws[i] - 2, h - 2, m[1]);
        const [a, b] = f(u + ws[i] / 2, v + h / 2);
        out += `<text transform="matrix(.866 .5 0 1 ${a.toFixed(1)} ${b.toFixed(1)})" dy=".35em" font-size="${Math.min(o.size ?? h * 0.55, (ws[i] * 1.6) / Math.max(1, notate(c, 1).wide))}" fill="${m && m !== BLUE && m !== NAVY ? INK : '#FFFFFF'}">${notate(c, Math.min(o.size ?? h * 0.55, (ws[i] * 1.6) / Math.max(1, notate(c, 1).wide))).html}</text>`;
      }
      u += ws[i];
    });
  });
  return out;
}

/** A standing board that fills the view. */
export function look(rows: string[][], o: Parameters<typeof chart>[1] = {}) {
  const W = (o.w ?? rows[0].map(() => 60)).reduce((a, b) => a + b, 0) + 24,
    H = rows.length * (o.h ?? 34) + 24;
  return { cam: fit(-W / 2 - 30, -150, W + 60, 180, H - 10, 16), art: chart(rows, o) };
}

export const boardFloor = () => slab(-300, -150, 600, 190);

/** A worked sum: name on the left, value on the right, one line at a time. Blue lines are given, teal is the answer. */
export function calc(
  title: string,
  line: Say,
  exam: Notes,
  rows: (s: State) => [string, string, 'given' | 'answer' | ''][],
  w: [number, number] = [230, 130],
): Step {
  return step(
    title,
    line,
    exam,
    4,
    (t, s) => {
      const r = rows(s),
        gap = 3 / r.length;
      return look(
        r.map((q) => [q[0], q[1]]),
        {
          w,
          h: 40,
          size: 20,
          show: (i) => t > 0.2 + i * gap,
          hi: (i) => (r[i][2] === 'given' ? BLUE : r[i][2] === 'answer' ? TEAL : null),
        },
      );
    },
    boardFloor,
  );
}

/** Two results side by side: do they match? */
export function match(title: string, line: Say, exam: Notes, sides: (s: State) => [a: [string, string], b: [string, string]]): Step {
  return step(
    title,
    line,
    exam,
    3,
    (t, s) => {
      const both = sides(s),
        same = both[0][1] === both[1][1],
        done = t > 2,
        c = !done ? BLUE : same ? TEAL : CORAL;
      return {
        cam: fit(-280, -120, 560, 260, 60),
        art:
          both
            .map(([n, v], i) => {
              const u = ease(t, 0.3 + i * 0.7, 0.7),
                x = i ? lerp(210, 95, ease(t, 1.6, 0.5)) : lerp(-210, -95, ease(t, 1.6, 0.5));
              return u
                ? block([x, 0, (1 - u) * 90], v, c, { w: 150, d: 100, h: 44, size: Math.min(44, 210 / v.length) }) +
                    tag([x, 92], n, { size: 17 })
                : '';
            })
            .join('') +
          (done ? tag([0, -96, 60], same ? 'They match' : 'They do not match', { size: 22, fill: same ? '#BDEFE5' : '#FFD3CB' }) : ''),
      };
    },
    () => slab(-280, -120, 560, 260),
  );
}
