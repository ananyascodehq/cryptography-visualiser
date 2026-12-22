import { BLUE, fit, type Mat, slab } from '../../draw/props.ts';
import { boardFloor, look } from '../../draw/scenes/board.ts';
import { range } from '../../lib/range.ts';

export const SQ = () => slab(-230, -230, 460, 460),
  SC = fit(-230, -230, 460, 460, 30);

export const WIDE = () => slab(-340, -140, 680, 290),
  WC = fit(-340, -140, 680, 290, 40);

export const BT = boardFloor;

export const table = (
  n: number,
  op: (a: number, b: number) => number,
  head: string,
  t: number,
  hi: (v: number, r: number, c: number) => Mat | null,
) =>
  look([[head, ...range(n).map(String)], ...range(n).map((a) => [String(a), ...range(n).map((b) => String(op(a, b) % n))])], {
    w: Array(n + 1).fill(36),
    h: 30,
    size: 17,
    show: (r, c) => !r || !c || t > 0.3 + (r * n + c) * 0.03,
    hi: (r, c) => (!r || !c ? BLUE : hi(op(r - 1, c - 1) % n, r - 1, c - 1)),
  });
