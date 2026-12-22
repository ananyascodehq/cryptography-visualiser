import type { Lesson } from '../../course/lesson.ts';
import { gcd, pow } from '../../crypto/numbers.ts';
import { PALE } from '../../draw/common.ts';
import { AMBER, arrow, block, BLUE, clamp, dial, ease, flat, iso, lerp, TEAL, WHITE } from '../../draw/props.ts';
import { look } from '../../draw/scenes/board.ts';
import { step } from '../../draw/scenes/step.ts';
import { BT, SC, SQ, WC, WIDE } from './shared.ts';
import { range } from '../../lib/range.ts';

const lesson: Lesson = {
  start: { a: '3' },
  inputs: [{ name: 'a', label: 'a', options: () => ['2', '3', '4', '5'].map((v) => [v, v]) }],
  steps: [
    step(
      'Multiplication permutes ‹Z_p^*›',
      (s) =>
        `Multiply 1 to 6 by ${s.a} mod 7. You get the same set, reordered. Taking the product of both sides and cancelling 6! proves Fermat’s theorem.`,
      (s) => [
        `${range(6, 1)
          .map((k) => `${k}×${s.a}=${(k * +s.a) % 7}`)
          .join(', ')} (mod 7).`,
        'This is the heart of the proof of Fermat’s theorem.',
      ],
      3.8,
      (t, s) => ({
        cam: WC,
        art: range(6, 1)
          .map((k) => {
            const v = (k * +s.a) % 7,
              u = ease(t, 0.4 + k * 0.3, 1),
              x = (k - 3.5) * 84,
              y = (v - 3.5) * 84;
            return (
              block([x, -80], String(k), WHITE, { w: 56 }) +
              arrow([x, -44], [y, 38], u, '#8FA6C8', 4) +
              (u === 1 ? block([y, 76], String(v), TEAL, { w: 56 }) : '')
            );
          })
          .join(''),
      }),
      WIDE,
    ),
    step(
      'Fermat’s little theorem',
      (s) =>
        `For prime p and ‹gcd(a, p) = 1›, ‹a^{p−1} ≡ 1 (mod p)›. With ‹a = ${s.a}› and ‹p = 7›, the powers always return to 1 at exponent 6.`,
      (s) => [
        'Fermat’s little theorem: if ‹p› is prime and ‹p ∤ a›, then ‹a^{p−1} ≡ 1 (mod p)›.',
        'Another form: a^p ≡ a (mod p).',
        `Powers of ${s.a} mod 7: ${range(6, 1)
          .map((k) => pow(+s.a, k, 7))
          .join(', ')}.`,
        'Use it to shrink big powers: 3^100 mod 7 = 3^(100 mod 6) = 3^4 = 4.',
      ],
      5,
      (t, s) => {
        const D = dial(0, 0, 190, 7),
          p = clamp((t - 0.5) / 4) * 6,
          i = Math.min(5, Math.floor(p)),
          u = ease(p - i, 0, 1),
          A = D.spot(pow(+s.a, i, 7), 118),
          B = D.spot(pow(+s.a, i + 1, 7), 118);
        return {
          cam: SC,
          art:
            D.art +
            range(i + (u > 0.5 ? 1 : 0))
              .map((k) => {
                const a = D.spot(pow(+s.a, k, 7), 118),
                  b = D.spot(pow(+s.a, k + 1, 7), 118);
                return `<path d="M${iso(a[0], a[1], 17).join(' ')}L${iso(b[0], b[1], 17).join(' ')}" stroke="#5F8DFA" stroke-width="3" opacity=".6"/>`;
              })
              .join('') +
            flat(0, 0, 16, 28, `${s.a}^${i + (u > 0.5 ? 1 : 0)}`) +
            block(
              [lerp(A[0], B[0], u), lerp(A[1], B[1], u), 16 + Math.sin(Math.PI * u) * 40],
              String(pow(+s.a, i + (u > 0.5 ? 1 : 0), 7)),
              i === 5 && u > 0.5 ? TEAL : AMBER,
              { w: 42 },
            ),
        };
      },
      SQ,
    ),
    step(
      'Euler’s totient ‹φ(n)›',
      '‹φ(n)› counts the integers from 1 to n that are coprime to n. For ‹n = 10› they are 1, 3, 7 and 9, so ‹φ(10) = 4›.',
      [
        'This count is φ(n), Euler’s totient. φ(10) = 4.',
        'φ(p) = p − 1 for a prime p.',
        'φ(pq) = (p − 1)(q − 1) for two different primes.',
      ],
      3,
      (t) => ({
        cam: WC,
        art: range(10, 1)
          .map((k) => {
            const ok = gcd(k, 10) === 1,
              u = ease(t, 0.4 + k * 0.18, 0.4);
            return block([(k - 5.5) * 58, 0], String(k), u > 0.5 ? (ok ? TEAL : PALE) : WHITE, { w: 50, h: u > 0.5 && !ok ? 6 : 30 });
          })
          .join(''),
      }),
      WIDE,
    ),
    step(
      'Euler’s theorem',
      '‹a^{φ(n)} ≡ 1 (mod n)› whenever ‹gcd(a, n) = 1›. Here ‹3^4 = 81 ≡ 1 (mod 10)›. Fermat is the case where n is prime, and RSA decryption relies on it.',
      [
        'Euler’s theorem: a^φ(n) ≡ 1 (mod n) when gcd(a, n) = 1.',
        'Fermat is the special case where n is prime.',
        'RSA works because of this: M^(ed) = M^(kφ(n)+1) = M.',
      ],
      3,
      (t) => ({
        ...look([['a', 'a^2', 'a^3', 'a^4'], ...[1, 3, 7, 9].map((a) => range(4, 1).map((k) => String(pow(a, k, 10))))], {
          w: [80, 80, 80, 80],
          h: 38,
          show: (r, c) => t > 0.2 + r * 0.2 + c * 0.45,
          hi: (r, c) => (!r ? BLUE : c === 3 && t > 2.4 ? TEAL : null),
        }),
      }),
      BT,
    ),
  ],
};
export default lesson;
