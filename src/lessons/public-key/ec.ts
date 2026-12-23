import type { Lesson } from '../../course/lesson.ts';
import { type Curve, points, type Pt, show, times } from '../../crypto/curve.ts';
import { AMBER, block, BLUE, clamp, CORAL, ease, fit, iso, lerp, type Mat, slab, tag, TEAL, WHITE } from '../../draw/props.ts';
import { pillars } from '../../draw/scenes/pillars.ts';
import { step } from '../../draw/scenes/step.ts';

const PLOT = () => slab(-260, -210, 520, 420),
  PC = fit(-260, -210, 520, 420, 20);

const px = (x: number, y: number): [number, number] => [(x - 1.1) * 90, -y * 30];

const half = (s: number) => {
  const o: number[][] = [];
  for (let x = -1.3247; x <= 3.4; x += 0.02) o.push(px(x, s * Math.sqrt(Math.max(0, x ** 3 - x + 1))));
  return o;
};

const ink = (pts: number[][], c: string, w = 3, u = 1) =>
  `<path d="M${pts
    .slice(0, Math.max(2, Math.ceil(pts.length * u)))
    .map((q) =>
      iso(q[0], q[1], 0)
        .map((v) => v.toFixed(1))
        .join(' '),
    )
    .join('L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

const AXES = ink([px(-1.6, 0), px(3.7, 0)], '#9DB2D0', 2) + ink([px(0, -6.4), px(0, 6.4)], '#9DB2D0', 2);

const CURVE = ink([...half(-1)].reverse().concat(half(1)), 'var(--blue)', 5);

const dot = (x: number, y: number, l: string, m: Mat, u = 1) =>
  u
    ? block([...px(x, y), (1 - u) * 70], '', m, { w: 20, h: 14 }) +
      (u === 1 && l ? tag([px(x, y)[0] + 34, px(x, y)[1] - 14, 14], l, { size: 17 }) : '')
    : '';

const E23: Curve = { a: 1, b: 1, p: 23 },
  E23P = points(E23),
  G23: Pt = [3, 10],
  g23 = (v: number) => (v - 11) * 17;

const field = (lit: (p: [number, number]) => Mat | null) =>
  E23P.map((p) => {
    const m = lit(p);
    return block([g23(p[0]), -g23(p[1])], '', m ?? BLUE, { w: 14, h: m ? 22 : 8 });
  }).join('');

const F23 = () =>
    slab(-225, -225, 450, 450) +
    Array.from(
      { length: 23 },
      (_, i) =>
        ink(
          [
            [g23(i), g23(0)],
            [g23(i), g23(22)],
          ],
          'var(--slab-r)',
          1,
        ) +
        ink(
          [
            [g23(0), g23(i)],
            [g23(22), g23(i)],
          ],
          'var(--slab-r)',
          1,
        ),
    ).join(''),
  C23 = fit(-225, -225, 450, 450, 20);

const lesson: Lesson = {
  start: { k: '5' },
  inputs: [{ name: 'k', label: 'Multiply by', options: () => ['2', '3', '5', '8', '13', '27'].map((v) => [v, v]) }],
  steps: [
    step(
      'The curve',
      'An elliptic curve is the set of points on ‹y^2 = x^3 + ax + b›, plus a point at infinity O. It is symmetric about the x-axis. We will define addition on its points.',
      [
        'General form: y² = x³ + ax + b. Shown: y² = x³ − x + 1.',
        'We need 4a³ + 27b² ≠ 0, so the curve has no sharp point or crossing.',
        'An extra point O, "at infinity", plays the part of zero.',
      ],
      2.4,
      (t) => ({ cam: PC, art: AXES + ink([...half(-1)].reverse().concat(half(1)), 'var(--blue)', 5, ease(t, 0.3, 1.8)) }),
      PLOT,
    ),
    step(
      'Point addition',
      'Draw the line through P and Q. It meets the curve at a third point. Reflect that in the x-axis to get ‹P + Q›. With this operation the points form an abelian group with identity O.',
      [
        'Here (0, −1) + (1, 1) = (3, −5).',
        'Slope λ = (yQ − yP)/(xQ − xP). xR = λ² − xP − xQ. yR = λ(xP − xR) − yP.',
        'P + (−P) = O, because that line is straight up and never hits again.',
      ],
      4,
      (t) => {
        const u = ease(t, 0.9, 1),
          v = ease(t, 2.4, 0.9);
        return {
          cam: PC,
          art:
            AXES +
            CURVE +
            ink([px(-0.4, -1.8), px(lerp(-0.4, 3.25, u), lerp(-1.8, 5.5, u))], '#FFB62E', 4) +
            (v ? ink([px(3, 5), px(3, lerp(5, -5, v))], '#FF7A63', 4) : '') +
            dot(0, -1, 'P', AMBER, ease(t, 0.1, 0.5)) +
            dot(1, 1, 'Q', AMBER, ease(t, 0.4, 0.5)) +
            (u === 1 ? dot(3, 5, '', WHITE) : '') +
            (v === 1 ? dot(3, -5, 'P + Q', TEAL) : ''),
        };
      },
      PLOT,
    ),
    step(
      'Point doubling',
      'For ‹P + P›, use the tangent at P, then reflect. Double-and-add computes kP in ‹O(log k)› steps, just as square-and-multiply does for powers.',
      [
        'Here 2 × (1, 1) = (−1, 1).',
        'Slope ‹λ = (3x^2 + a)/2y›. Then the same formulas.',
        'Multiplying: 5P = P + P + P + P + P. Doubling makes it fast.',
      ],
      3.6,
      (t) => {
        const u = ease(t, 0.6, 1),
          v = ease(t, 2, 0.8);
        return {
          cam: PC,
          art:
            AXES +
            CURVE +
            ink([px(2.4, 2.4), px(lerp(2.4, -1.5, u), lerp(2.4, -1.5, u))], '#FFB62E', 4) +
            (v ? ink([px(-1, -1), px(-1, lerp(-1, 1, v))], '#FF7A63', 4) : '') +
            dot(1, 1, 'P', AMBER) +
            (u === 1 ? dot(-1, -1, '', WHITE) : '') +
            (v === 1 ? dot(-1, 1, '2P', TEAL) : ''),
        };
      },
      PLOT,
    ),
    step(
      'Curves over ‹Z_p›',
      'Cryptography uses the same equation mod p, so results are exact. ‹E_23(1, 1)› has 27 affine points plus O. The addition formulas are unchanged.',
      [
        'E23(1, 1): y² = x³ + x + 1 mod 23. It has 27 points plus O, so 28 in all.',
        'Number of points N lies between p + 1 − 2√p and p + 1 + 2√p (Hasse).',
        'E.g. (3, 10) + (9, 7) = (17, 20), and 2 × (3, 10) = (7, 12).',
      ],
      2.6,
      (t) => ({
        cam: C23,
        art: E23P.map((p, i) => (t > 0.3 + i * 0.07 ? block([g23(p[0]), -g23(p[1])], '', BLUE, { w: 14, h: 10 }) : '')).join(''),
      }),
      F23,
    ),
    step(
      'The elliptic curve discrete log',
      (s) =>
        `Start from ‹P = (3, 10)›. Then ‹${s.k}P = ${show(times(+s.k, G23, E23))}›. Computing kP is fast. Finding k from P and kP is the ECDLP, with no known efficient classical algorithm.`,
      (s) => [
        `${s.k} × (3, 10) = ${show(times(+s.k, G23, E23))} mod 23.`,
        'Given ‹P› and ‹kP›, finding ‹k› is the elliptic curve discrete log problem. No fast way is known.',
        '28 × (3, 10) = O, then it starts again.',
      ],
      4,
      (t, s) => {
        const n = +s.k,
          path = Array.from({ length: n }, (_, i) => times(i + 1, G23, E23)!),
          u = clamp((t - 0.4) / 3) * (n - 1),
          i = Math.floor(u),
          at = path[i];
        return {
          cam: C23,
          art:
            field((p) => (p[0] === at[0] && p[1] === at[1] ? (i === n - 1 ? TEAL : AMBER) : null)) +
            ink(
              [
                ...path.slice(0, i + 1),
                ...(i < n - 1 ? [[lerp(at[0], path[i + 1][0], u - i), lerp(at[1], path[i + 1][1], u - i)]] : [at]),
              ].map((q) => [g23(q[0]), -g23(q[1])]),
              '#FFB62E',
              3,
            ) +
            tag([g23(at[0]), -g23(at[1]) - 26, 30], `${i + 1}P ${show(at)}`, { size: 18 }),
        };
      },
      F23,
    ),
    pillars(
      'Comparable key sizes',
      'The best general attack on ECDLP takes about ‹√n› steps, while sub-exponential algorithms exist for factoring. So ECC needs much shorter keys. Click each size.',
      [
        'ECC 256 bits matches RSA 3072 bits and AES 128 bits.',
        'Smaller keys mean less computing, power and memory. Good for phones and smart cards.',
        'Curves over GF(2^m) are used too: y² + xy = x³ + ax² + b.',
      ],
      [
        { name: 'ECC 224', text: 'as strong as RSA with 2048 bits, or a 112-bit secret key.', mat: TEAL, tall: 20 },
        { name: 'RSA 2048', text: 'the same strength as a 224-bit curve.', mat: CORAL, tall: 80 },
        { name: 'ECC 256', text: 'as strong as RSA with 3072 bits, or a 128-bit secret key.', mat: TEAL, tall: 24 },
        { name: 'RSA 3072', text: 'the same strength as a 256-bit curve.', mat: CORAL, tall: 120 },
      ],
      'size',
    ),
  ],
};
export default lesson;
