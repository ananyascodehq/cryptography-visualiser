import type { Lesson } from '../../course/lesson.ts';
import { PALE } from '../../draw/common.ts';
import { AMBER, arrow, block, ease, fit, type Mat, slab, type Spot, tag, TEAL, WHITE } from '../../draw/props.ts';
import { step } from '../../draw/scenes/step.ts';
import { range } from '../../lib/range.ts';

const SC = 40,
  sx = (k: number): Spot => [(((k - 1) % 10) - 4.5) * SC, (Math.floor((k - 1) / 10) - 4.5) * SC];

const PB = () => slab(-240, -240, 480, 480),
  PC = fit(-240, -240, 480, 480, 20);

const least = (k: number) => {
  for (let p = 2; p * p <= k; p++) if (k % p === 0) return p;
  return k;
};

const lesson: Lesson = {
  steps: [
    step(
      'Sieve of Eratosthenes',
      'Strike out the multiples of 2, 3, 5 and 7. Any composite ‹n ≤ 100› has a prime factor ‹≤ √n = 10›, so the 25 numbers left are the primes.',
      [
        'This is the sieve of Eratosthenes.',
        'You only need to test divisors up to the square root: 7 is enough for 100.',
        'It is far too slow for the huge primes in RSA, which use Miller-Rabin instead.',
      ],
      5.4,
      (t) => ({
        cam: PC,
        art: range(100)
          .map((i) => {
            const k = i + 1,
              p = least(k),
              prime = k > 1 && p === k,
              idx = [2, 3, 5, 7].indexOf(p),
              gone = k === 1 || (!prime && t > 0.7 + idx * 1.1 + (k / 100) * 0.9);
            return block(sx(k), gone ? '' : String(k), gone ? PALE : prime && t > 4.8 ? TEAL : WHITE, {
              w: 35,
              h: gone ? 2 : 12,
              size: 16,
            });
          })
          .join(''),
      }),
      PB,
    ),
    step(
      'Unique factorisation',
      'Every integer above 1 has exactly one prime factorisation: ‹60 = 2^2 × 3 × 5›. Multiplying is easy. No efficient classical algorithm is known for factoring, and RSA depends on that.',
      [
        'This is the fundamental theorem of arithmetic.',
        '60 = 2² × 3 × 5.',
        'Multiplying primes is easy. Finding them again from the answer is hard for big numbers. RSA relies on that.',
      ],
      4.4,
      (t) => {
        const N: [string, number, number, number, Mat][] = [
            ['60', 0, -150, 0.2, WHITE],
            ['6', -90, -50, 1, WHITE],
            ['10', 90, -50, 1, WHITE],
            ['2', -140, 70, 2.2, TEAL],
            ['3', -40, 70, 2.2, TEAL],
            ['2', 40, 70, 2.8, TEAL],
            ['5', 140, 70, 2.8, TEAL],
          ],
          L = [
            [0, 1],
            [0, 2],
            [1, 3],
            [1, 4],
            [2, 5],
            [2, 6],
          ];
        return {
          cam: PC,
          art:
            L.map(([a, b]) =>
              arrow([N[a][1], N[a][2]], [lerp2(N[a][1], N[b][1]), lerp2(N[a][2], N[b][2])], ease(t, N[b][3] - 0.4, 0.5), '#8FA6C8', 4),
            ).join('') +
            N.map(([s, x, y, at, m]) => {
              const u = ease(t, at, 0.4);
              return u ? block([x, y], s, m, { w: 54 * u }) : '';
            }).join(''),
        };
      },
      PB,
    ),
    step(
      'Coprime numbers',
      '8 and 15 have no common prime factor, so ‹gcd(8, 15) = 1›. Coprimality decides which numbers have inverses mod n, and which exponents e are legal in RSA.',
      ['gcd(8, 15) = 1, so they are relatively prime.', 'Neither number has to be prime itself.', 'RSA needs e relatively prime to φ(n).'],
      2.8,
      (t) => ({
        cam: PC,
        art:
          ['2', '2', '2']
            .map((s, i) => block([(i - 1) * 66 - 60, -90, (1 - ease(t, 0.3 + i * 0.2, 0.6)) * 90], s, AMBER, { w: 54 }))
            .join('') +
          tag([-215, -90, 14], '8') +
          ['3', '5'].map((s, i) => block([(i - 1) * 66 - 60, 70, (1 - ease(t, 1.1 + i * 0.2, 0.6)) * 90], s, TEAL, { w: 54 })).join('') +
          tag([-215, 70, 14], '15'),
      }),
      PB,
    ),
  ],
};
export default lesson;

const lerp2 = (a: number, b: number) => a + (b - a) * 0.72;
