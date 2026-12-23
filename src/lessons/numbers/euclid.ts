import type { Lesson, State } from '../../course/lesson.ts';
import { divisions, extended, gcd } from '../../crypto/numbers.ts';
import { PALE } from '../../draw/common.ts';
import { AMBER, BLUE, box, CORAL, ease, fit, flat, NAVY, slab, tag, TEAL, WHITE } from '../../draw/props.ts';
import { look } from '../../draw/scenes/board.ts';
import { step } from '../../draw/scenes/step.ts';
import { BT } from './shared.ts';

/* Euclid: cut squares off a rectangle until nothing is left. */
export const cuts = (a: number, b: number) => {
  const o: [x: number, y: number, s: number, turn: number][] = [];
  let x = 0,
    y = 0,
    w = a,
    h = b,
    k = 0;
  while (w && h) {
    const s = Math.min(w, h);
    o.push([x, y, s, k]);
    if (w >= h) {
      x += s;
      w -= s;
    } else {
      y += s;
      h -= s;
    }
    const n = Math.min(w, h);
    if (n !== s) k++;
  }
  return o;
};

const ab = (s: State) => s.pair.split(',').map(Number);

const CUTC = [BLUE, AMBER, TEAL, CORAL, NAVY, WHITE];

const EB = () => slab(-300, -200, 600, 400),
  EC = fit(-300, -200, 600, 400, 20);

const rectAt = (a: number, b: number) => {
  const u = Math.min(500 / a, 320 / b);
  return { u, X: (-a * u) / 2, Y: (-b * u) / 2 };
};

const lesson: Lesson = {
  start: { pair: '60,24' },
  inputs: [
    {
      name: 'pair',
      label: 'Numbers',
      options: () => ['60,24', '35,20', '48,18', '34,21', '45,16'].map((v) => [v, v.replace(',', ' and ')]),
    },
  ],
  steps: [
    step(
      'gcd as a tiling',
      (s) => {
        const [a, b] = ab(s);
        return `‹gcd(${a}, ${b})› is the side of the largest square that tiles a ${a} × ${b} rectangle exactly. Euclid’s algorithm finds it without factoring.`;
      },
      ['gcd(a, b) is the largest number that divides both.', 'gcd(a, 0) = a.'],
      1.8,
      (t, s) => {
        const [a, b] = ab(s),
          { u, X, Y } = rectAt(a, b),
          p = ease(t, 0.3, 1);
        return {
          cam: EC,
          art:
            box(X, Y, 0, a * u * p, b * u, 10, WHITE) +
            tag([0, Y - 24, 24], String(a), { size: 22 }) +
            tag([X - 24, 0, 24], String(b), { size: 22 }),
        };
      },
      EB,
    ),
    step(
      'The reduction step',
      (s) => {
        const [a, b] = ab(s);
        return `Use ‹gcd(a, b) = gcd(b, a mod b)›. Cutting off the largest squares leaves the remainder each time, and it ends at ‹gcd = ${gcd(a, b)}›.`;
      },
      (s) => {
        const [a, b] = ab(s);
        return [`gcd(${a}, ${b}) = ${gcd(a, b)}.`, 'Each cut replaces ‹(a, b)› with ‹(b, a mod b)›. The answer stays the same.'];
      },
      5,
      (t, s) => {
        const [a, b] = ab(s),
          { u, X, Y } = rectAt(a, b),
          c = cuts(a, b),
          each = 4 / c.length;
        return {
          cam: EC,
          art:
            box(X, Y, 0, a * u, b * u, 4, PALE) +
            c
              .map(([x, y, n, k], i) => {
                const p = ease(t, 0.3 + i * each, Math.max(0.3, each)),
                  m = CUTC[k % 6];
                return p
                  ? box(X + x * u + 1, Y + y * u + 1, 4 + (1 - p) * 60, n * u - 2, n * u - 2, 12, m) +
                      (n * u > 26
                        ? flat(
                            X + (x + n / 2) * u,
                            Y + (y + n / 2) * u,
                            16 + (1 - p) * 60,
                            Math.min(40, n * u * 0.45),
                            String(n),
                            m === NAVY || m === BLUE ? '#FFFFFF' : undefined,
                          )
                        : '')
                  : '';
              })
              .join(''),
        };
      },
      EB,
    ),
    step(
      'The division table',
      (s) => {
        const [a, b] = ab(s);
        return `Divide, replace ‹(a, b)› with ‹(b, a mod b)›, and stop at remainder 0. The last non-zero remainder is ${gcd(a, b)}. It takes ‹O(log b)› divisions.`;
      },
      (s) => {
        const [a, b] = ab(s);
        return divisions(a, b)
          .map(([x, q, y, r]) => `${x} = ${q} × ${y} + ${r}`)
          .concat(['Write every line like this in the exam.']);
      },
      4,
      (t, s) => {
        const [a, b] = ab(s),
          d = divisions(a, b);
        return {
          ...look(
            d.map(([x, q, y, r]) => [String(x), '=', String(q), '×', String(y), '+', String(r)]),
            {
              w: [70, 34, 50, 34, 70, 34, 70],
              h: 38,
              show: (r) => t > 0.3 + r * (3 / d.length),
              hi: (r, c) => (r === d.length - 1 && c === 4 && t > 3.4 ? TEAL : (c === 4 || c === 6) && r < d.length - 1 ? BLUE : null),
            },
          ),
        };
      },
      BT,
    ),
    step(
      'Extended Euclid',
      'Run Euclid again, this time keeping track of x and y so that ‹ax + by = gcd(a, b)›. If the gcd is 1, one of them is a modular inverse. Here ‹7^{−1} mod 160 = 23›, which is the RSA private exponent.',
      [
        'This is the extended Euclidean algorithm: it finds x and y with ax + by = gcd(a, b).',
        'Rule for both columns: ‹x_i = x_{i−2} − q_i x_{i−1}›.',
        '160 = 22 × 7 + 6, then 7 = 1 × 6 + 1.',
        'If the answer is negative, add n.',
      ],
      3.6,
      (t) => ({
        ...look([['q', 'remainder', 'times 7'], ...extended(7, 160)], {
          w: [70, 150, 150],
          h: 40,
          show: (r) => t > 0.2 + r * 0.7,
          hi: (r) => (r === 0 ? BLUE : r === 4 && t > 3.2 ? TEAL : null),
        }),
      }),
      BT,
    ),
  ],
};
export default lesson;
