import type { Lesson } from '../../course/lesson.ts';
import { AMBER, block, BLUE, clamp, CORAL, dial, ease, flat, tag, TEAL, WHITE } from '../../draw/props.ts';
import { look } from '../../draw/scenes/board.ts';
import { step } from '../../draw/scenes/step.ts';
import { BT, SC, SQ, WC, WIDE } from './shared.ts';
import { range } from '../../lib/range.ts';

const MODS = [3, 5, 7],
  WANT = [2, 3, 2];

const lesson: Lesson = {
  steps: [
    step(
      'Simultaneous congruences',
      'Find x with ‹x ≡ 2 (mod 3)›, ‹x ≡ 3 (mod 5)› and ‹x ≡ 2 (mod 7)›. This is Sun Zi’s original problem.',
      ['x ≡ 2 (mod 3), x ≡ 3 (mod 5), x ≡ 2 (mod 7).', 'This puzzle is by Sun Zi, more than 1500 years ago.'],
      3,
      (t) => ({
        cam: WC,
        art: MODS.map((m, i) => {
          const y = (i - 1) * 84,
            k = Math.min(3, Math.floor(20 / m));
          return (
            tag([-290, y, 10], `mod ${m}`) +
            range(k * m + WANT[i])
              .map((j) =>
                t > 0.2 + j * 0.06
                  ? block([-220 + j * 18 + Math.floor(j / m) * 12, y], '', j >= k * m ? CORAL : AMBER, { w: 15, d: 30, h: 16 })
                  : '',
              )
              .join('')
          );
        }).join(''),
      }),
      WIDE,
    ),
    step(
      'One solution mod 105',
      'Because 3, 5 and 7 are pairwise coprime, exactly one x in ‹[0, 105)› fits: 23. The next one is ‹23 + 105 = 128›.',
      ['23 = 7 × 3 + 2 = 4 × 5 + 3 = 3 × 7 + 2.', 'The next answer is 23 + 105 = 128, because 3 × 5 × 7 = 105.'],
      6.6,
      (t) => {
        const x = clamp((t - 0.5) / 5.4) * 23,
          k = Math.floor(x + 1e-6);
        return {
          cam: WC,
          art:
            MODS.map((m, i) => {
              const D = dial((i - 1) * 215, 20, 88, m),
                ok = k % m === WANT[i],
                [a, b] = D.spot(x, 44);
              return D.art + block([a, b, 16], String(k % m), ok ? TEAL : AMBER, { w: 34 });
            }).join('') + tag([0, -120, 20], `count: ${k}`, { size: 26 }),
        };
      },
      WIDE,
    ),
    step(
      '‹Z_15 ≅ Z_3 × Z_5›',
      'Every number from 0 to 14 has its own pair of remainders, ‹(x mod 3, x mod 5)›, and no two numbers share one. You can compute on the small residues separately and recombine at the end.',
      [
        'CRT: if the moduli are pairwise relatively prime, the remainders fix x uniquely modulo their product.',
        'It fails if the moduli share a factor.',
      ],
      3.6,
      (t) => ({
        cam: SC,
        art:
          range(5)
            .map((c) => flat((c - 1.5) * 66, -160, 0, 22, String(c), 'var(--mute)'))
            .join('') +
          range(3)
            .map((r) => flat(-180, (r - 1) * 66 - 30, 0, 22, String(r), 'var(--mute)'))
            .join('') +
          range(15)
            .map((i) => {
              const u = ease(t, 0.3 + i * 0.18, 0.4);
              return u
                ? block([((i % 5) - 1.5) * 66, ((i % 3) - 1) * 66 - 30, (1 - u) * 80], String(i), i === 8 ? TEAL : WHITE, { w: 58, h: 24 })
                : '';
            })
            .join(''),
      }),
      SQ,
    ),
    step(
      'Construct the solution',
      'The weights are 70, 21 and 15. Each leaves remainder 1 for its own modulus and 0 for the other two. Multiply each remainder by its weight, add them up, and reduce mod 105.',
      [
        'M = 105. M1 = 35, M2 = 21, M3 = 15.',
        'Inverses: 35⁻¹ mod 3 = 2, 21⁻¹ mod 5 = 1, 15⁻¹ mod 7 = 1.',
        'x = 2×70 + 3×21 + 2×15 = 233, and 233 mod 105 = 23.',
        'RSA uses this trick to decrypt about 4 times faster.',
      ],
      3.8,
      (t) => ({
        ...look(
          [
            ['m_i', 'a_i', 'weight', 'product'],
            ['3', '2', '35×2=70', '140'],
            ['5', '3', '21×1=21', '63'],
            ['7', '2', '15×1=15', '30'],
            ['', '', '233 mod 105', '23'],
          ],
          {
            w: [70, 70, 140, 100],
            h: 38,
            size: 18,
            show: (r) => t > 0.2 + r * 0.7,
            hi: (r, c) => (!r ? BLUE : r === 4 && c === 3 ? TEAL : null),
          },
        ),
      }),
      BT,
    ),
  ],
};
export default lesson;
