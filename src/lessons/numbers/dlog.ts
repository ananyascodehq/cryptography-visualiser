import type { Lesson } from '../../course/lesson.ts';
import { pow } from '../../crypto/numbers.ts';
import { PALE } from '../../draw/common.ts';
import { AMBER, block, clamp, CORAL, dial, ease, flat, iso, lerp, NAVY, TEAL } from '../../draw/props.ts';
import { step } from '../../draw/scenes/step.ts';
import { SC, SQ, WC, WIDE } from './shared.ts';
import { range } from '../../lib/range.ts';

const lesson: Lesson = {
  start: { g: '2' },
  inputs: [{ name: 'g', label: 'Base', options: () => ['2', '3', '7', '4'].map((v) => [v, v]) }],
  steps: [
    step(
      'Powers of a generator',
      (s) =>
        `Compute ‹${s.g}^i mod 19› for i = 1, 2, 3, … The sequence looks irregular, yet each power takes only ‹O(log i)› multiplications by repeated squaring.`,
      (s) => [
        `Powers of ${s.g} mod 19: ${range(18, 1)
          .map((k) => pow(+s.g, k, 19))
          .join(', ')}.`,
        'Computing a power is fast, even for huge numbers, by repeated squaring.',
      ],
      6.4,
      (t, s) => {
        const D = dial(0, 0, 195, 19),
          p = clamp((t - 0.4) / 5.6) * 18,
          i = Math.min(17, Math.floor(p)),
          u = ease(p - i, 0, 0.7),
          A = D.spot(pow(+s.g, i, 19), 130),
          B = D.spot(pow(+s.g, i + 1, 19), 130);
        return {
          cam: SC,
          art:
            D.art +
            `<path d="M${range(i + 1)
              .map((k) =>
                iso(...D.spot(pow(+s.g, k, 19), 130), 17)
                  .map((v) => v.toFixed(1))
                  .join(' '),
              )
              .join('L')}" fill="none" stroke="#5F8DFA" stroke-width="2.5" opacity=".5"/>` +
            flat(0, 0, 16, 28, `${s.g}^${i + (u > 0.5 ? 1 : 0)}`) +
            block([lerp(A[0], B[0], u), lerp(A[1], B[1], u), 16], String(pow(+s.g, i + (u > 0.5 ? 1 : 0), 19)), AMBER, { w: 40 }),
        };
      },
      SQ,
    ),
    step(
      'Primitive roots',
      (s) => {
        const seen = new Set(range(18, 1).map((k) => pow(+s.g, k, 19))).size;
        return seen === 18
          ? `The powers of ${s.g} mod 19 reach every number from 1 to 18 before they repeat. A number that does this is called a primitive root of 19.`
          : `The order of ${s.g} mod 19 is only ${seen}, so it generates a subgroup and is not a primitive root.`;
      },
      [
        'A primitive root of p generates every number from 1 to p − 1.',
        'Primitive roots of 19: 2, 3, 10, 13, 14, 15.',
        'The length of the cycle always divides p − 1.',
      ],
      3.4,
      (t, s) => {
        const seen = range(18, 1).map((k) => pow(+s.g, k, 19));
        return {
          cam: WC,
          art: range(18, 1)
            .map((v) => {
              const k = seen.indexOf(v),
                on = k >= 0 && t > 0.3 + k * 0.15;
              return block([(((v - 1) % 9) - 4) * 66, v > 9 ? 50 : -40], String(v), on ? TEAL : PALE, { w: 54, h: on ? 34 : 8 });
            })
            .join(''),
        };
      },
      WIDE,
    ),
    step(
      'The discrete log problem',
      (s) =>
        `Given ‹y = g^x mod p›, find x. For ‹${s.g}^x ≡ ${pow(+s.g, 13, 19)} (mod 19)› you can try all 18. For a 2048-bit p, no efficient classical algorithm is known.`,
      (s) => [
        `The answer is 13: ${s.g}^13 mod 19 = ${pow(+s.g, 13, 19)}. It is written dlog.`,
        'Easy one way, hard the other: a one-way function.',
        'Diffie-Hellman, ElGamal and DSS all rest on this.',
      ],
      4,
      (t, s) => {
        const want = pow(+s.g, 13, 19),
          first = range(18, 1).find((k) => pow(+s.g, k, 19) === want)!,
          k = Math.floor(clamp((t - 0.4) / 3) * first + 0.001);
        return {
          cam: WC,
          art: range(18, 1)
            .map((e) => {
              const x = (e - 9.5) * 35;
              return (
                block([x, 0], e <= k ? String(pow(+s.g, e, 19)) : '?', e === first && k === first ? TEAL : e <= k ? CORAL : NAVY, {
                  w: 32,
                  h: 26,
                }) + flat(x, 40, 0, 15, String(e), 'var(--mute)')
              );
            })
            .join(''),
        };
      },
      WIDE,
    ),
  ],
};
export default lesson;
