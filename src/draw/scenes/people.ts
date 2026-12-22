import type { State, Step } from '../../course/lesson.ts';
import { ground } from '../art.ts';
import {
  AMBER,
  arrow,
  block,
  BLUE,
  box,
  type Cam,
  CORAL,
  ease,
  hop,
  iso,
  key,
  letter,
  locked,
  type Mat,
  ngon,
  type P3,
  pawn,
  poly,
  slab,
  type Spot,
  stack,
  tag,
  TEAL,
  WHITE,
} from '../props.ts';
import { type Notes, type Say, step } from './step.ts';

/** People passing things to each other. */
export type Item = `${'key' | 'private' | 'shared' | 'msg' | 'bad' | 'lock' | 'doc' | 'hash' | 'ticket' | 'num' | 'red'}:${string}`;

export type Cast = Record<string, [name: string, mat: Mat, X: number, Y: number]>;

const drawItem = (it: Item, p: Spot, label = true) => {
  const i = it.indexOf(':'),
    kind = it.slice(0, i),
    text = it.slice(i + 1),
    [x, y, z = 0] = p;
  const art =
    kind === 'key'
      ? key(p, BLUE, 0.85)
      : kind === 'private'
        ? key(p, CORAL, 0.85)
        : kind === 'shared'
          ? key(p, AMBER, 0.85)
          : kind === 'msg'
            ? letter(p, 0.8, null)
            : kind === 'bad'
              ? letter(p, 0.8, CORAL)
              : kind === 'lock'
                ? locked(p, '', 0.62)
                : kind === 'doc'
                  ? box(x - 24, y - 32, z, 48, 64, 5, WHITE) +
                    poly(
                      ngon(x + 8, y + 14, 9, 16).map((q) => iso(q[0], q[1], z + 5)),
                      CORAL[1],
                    ) +
                    [-20, -10, 0]
                      .map((k) =>
                        poly(
                          [
                            [x - 16, y + k],
                            [x + 16, y + k],
                            [x + 16, y + k + 4],
                            [x - 16, y + k + 4],
                          ].map((q) => iso(q[0], q[1], z + 5)),
                          '#B7C7DB',
                        ),
                      )
                      .join('')
                  : kind === 'ticket'
                    ? block(p, '', AMBER, { w: 58, d: 34, h: 6 })
                    : block(p, '', kind === 'hash' ? TEAL : kind === 'red' ? CORAL : WHITE, { w: 34, h: 22 });
  const [X, Y] = iso(x, y, z),
    [a, b] = ground(X + 44, Y);
  return art + (label && text ? tag([a, b, 2], text, { size: 15, left: true }) : '');
};

const YARD = slab(-280, -280, 560, 560),
  YARD_CAM: Cam = [0, -26, 820, 545],
  DROP = 24;

export interface Tell {
  hold?: Record<string, Item[]>;
  send?: [from: string, to: string, what: Item][];
  also?: (t: number, s: State) => string;
  dim?: string[];
}

/** One step of a story: who holds what, then what is sent, one after another. */
export function tell(people: Cast, o: Tell): { len: number; scene: Step['scene']; still: Step['still'] } {
  const spot = (who: string, k: number): Spot => ground(people[who][2] - 14, people[who][3] + 40 + DROP + k * 46),
    count: Record<string, number> = {};
  const sends = (o.send ?? []).map(([a, b, what], i) => {
    const k = (o.hold?.[b]?.length ?? 0) + (count[b] = (count[b] ?? 0) + 1) - 1;
    return { a, b, what, at: 0.5 + i * 1.35, from: spot(a, Math.max(0, (o.hold?.[a]?.length ?? 1) - 1)), to: spot(b, k) };
  });
  const held = Object.entries(o.hold ?? {}).flatMap(([w, its]) =>
    its.map((it, k): [Spot, string] => [spot(w, k), drawItem(it, spot(w, k))]),
  );
  const near = (a: string, b: string): [P3, P3] => {
    const A = people[a],
      B = people[b],
      dx = B[2] - A[2],
      dy = B[3] - A[3],
      L = Math.hypot(dx, dy),
      u = 74 / L;
    return [ground(A[2] + dx * u, A[3] + DROP + dy * u), ground(B[2] - dx * u, B[3] + DROP - dy * u)];
  };
  return {
    len: 1.2 + sends.length * 1.35,
    still: () => YARD,
    scene: (t, s) => ({
      cam: YARD_CAM,
      art:
        sends.map((q) => arrow(...near(q.a, q.b), ease(t, q.at, 1), '#9DBBF5')).join('') +
        stack([
          ...Object.entries(people).map(([w, [n, m, X, Y]]): [Spot, string] => {
            const p = ground(X, Y + DROP);
            return [p, o.dim?.includes(w) ? `<g opacity=".3">${pawn(p, m, n)}</g>` : pawn(p, m, n)];
          }),
          ...held,
        ]) +
        sends
          .map((q) => {
            const p = ease(t, q.at, 1);
            return t < q.at - 0.15 ? '' : drawItem(q.what, hop(p, q.from, q.to, 70), p === 1 || p === 0);
          })
          .join('') +
        (o.also?.(t, s) ?? ''),
    }),
  };
}

/** Builds a step from a story beat. */
export const beat = (people: Cast, title: string, line: Say, exam: Notes, o: Tell): Step => {
  const q = tell(people, o);
  return step(title, line, exam, q.len, q.scene, q.still);
};
