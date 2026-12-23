import type { Lesson } from '../../course/lesson.ts';
import { gcd, inv } from '../../crypto/numbers.ts';
import { AMBER, arrow, block, BLUE, CORAL, ease, flat, TEAL, WHITE } from '../../draw/props.ts';
import { step } from '../../draw/scenes/step.ts';
import { BT, SC, SQ, table, WC, WIDE } from './shared.ts';
import { range } from '../../lib/range.ts';

const lesson: Lesson = {
  start: { n: '8' },
  inputs: [{ name: 'n', label: 'n', options: () => ['5', '6', '7', '8', '9'].map((v) => [v, v]) }],
  steps: [
    step(
      'Quotient and remainder',
      (s) =>
        `Divide a by n and you get a quotient q and a remainder r smaller than n. ‹a mod n› means that remainder. Here ‹23 = ${Math.floor(23 / +s.n)} × ${s.n} + ${23 % +s.n}›, so ‹23 mod ${s.n} = ${23 % +s.n}›.`,
      (s) => [
        `a = qn + r: 23 = ${Math.floor(23 / +s.n)} × ${s.n} + ${23 % +s.n}.`,
        'q is the quotient, r is the remainder (residue), with 0 ≤ r < n.',
        '−11 mod 7 = 3, because −11 = −2 × 7 + 3.',
      ],
      3.6,
      (t, s) => {
        const n = +s.n;
        return {
          cam: SC,
          art: range(23)
            .map((i) => {
              const u = ease(t, 0.2 + i * 0.11, 0.4),
                r = Math.floor(i / n);
              return u
                ? block([((i % n) - (n - 1) / 2) * 44, r * 44 - 90, (1 - u) * 70], '', r === Math.floor(23 / n) ? CORAL : BLUE, {
                    w: 38,
                    h: 20,
                  })
                : '';
            })
            .join(''),
        };
      },
      SQ,
    ),
    step(
      'Residue classes',
      (s) =>
        `Numbers in the same column differ by a multiple of ${s.n}, so they are congruent. Arithmetic mod ${s.n} works on these ${s.n} classes, and any member can stand for its class.`,
      (s) => [`These are the residue classes modulo ${s.n}.`, `a ≡ b (mod ${s.n}) when ${s.n} divides a − b.`],
      3.2,
      (t, s) => {
        const n = +s.n;
        return {
          cam: SC,
          art: range(n * 4)
            .map((i) =>
              t > 0.2 + i * 0.07
                ? block([((i % n) - (n - 1) / 2) * 44, Math.floor(i / n) * 48 - 80], String(i), i % n === 3 ? AMBER : WHITE, {
                    w: 40,
                    h: 18,
                  })
                : '',
            )
            .join(''),
        };
      },
      SQ,
    ),
    step(
      'Reduce at any point',
      (s) =>
        `You can take remainders before or after you add and multiply. The answer is the same. ‹11 × 15 = 165›, or reduce first: ‹${11 % +s.n} × ${15 % +s.n} = ${(11 % +s.n) * (15 % +s.n)}›. Both give ${165 % +s.n}. This keeps the numbers small in modular exponentiation.`,
      (s) => [
        '(a + b) mod n = [(a mod n) + (b mod n)] mod n.',
        '(a × b) mod n = [(a mod n) × (b mod n)] mod n.',
        `11^7 mod 13 = 2: square step by step instead of working out 11^7.`,
        `165 mod ${s.n} = ${165 % +s.n}.`,
      ],
      3.8,
      (t, s) => {
        const n = +s.n,
          r = [
            [`11`, `15`, `165`],
            [String(11 % n), String(15 % n), String((11 % n) * (15 % n))],
          ];
        return {
          cam: WC,
          art:
            r
              .map((q, j) =>
                q
                  .map((v, i) => {
                    const u = ease(t, 0.3 + j * 1.4 + i * 0.35, 0.5);
                    return u
                      ? block([(i - 1) * 130 - 60, j * 130 - 60, (1 - u) * 70], v, i === 2 ? BLUE : j ? AMBER : WHITE, { w: 78 }) +
                          (i < 2 ? flat((i - 0.5) * 130 - 60, j * 130 - 60, 0, 36, i ? '=' : '×') : '')
                      : '';
                  })
                  .join(''),
              )
              .join('') +
            (t > 3.1
              ? arrow([110, -60], [220, -20], 1, '#8FA6C8') +
                arrow([110, 70], [220, 30], 1, '#8FA6C8') +
                block([265, 5], String(165 % n), TEAL, { w: 78 })
              : ''),
        };
      },
      WIDE,
    ),
    step(
      'Multiplicative inverses',
      (s) =>
        `a has an inverse mod n exactly when ‹gcd(a, n) = 1›, so its row contains a 1. For ‹n = ${s.n}› the units are ${range(+s.n)
          .filter((k) => gcd(k, +s.n) === 1)
          .join(', ')}.`,
      (s) => [
        '‹b = a^{−1}› when ‹ab ≡ 1 (mod n)›.',
        'It exists only when gcd(a, n) = 1.',
        `Inverses mod ${s.n}: ${range(+s.n)
          .filter((k) => k && gcd(k, +s.n) === 1)
          .map((k) => `${k} and ${inv(k, +s.n)}`)
          .join('; ')}.`,
      ],
      3.4,
      (t, s) => ({
        ...table(
          +s.n,
          (a, b) => a * b,
          '×',
          t,
          (v) => (t > 2.6 && v === 1 ? TEAL : null),
        ),
      }),
      BT,
    ),
  ],
};
export default lesson;
