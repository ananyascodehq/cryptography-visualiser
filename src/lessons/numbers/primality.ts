import type { Lesson } from '../../course/lesson.ts';
import { chain, passes } from '../../crypto/numbers.ts';
import { AMBER, arrow, block, clamp, ease, NAVY, tag, TEAL, WHITE } from '../../draw/props.ts';
import { step } from '../../draw/scenes/step.ts';
import { strip } from '../../draw/scenes/strip.ts';
import { WC, WIDE } from './shared.ts';

const mrScene = (n: number, a: number) => (t: number) => {
  const { q, k, o } = chain(n, a),
    good = passes(n, a),
    names = o.map((_, i) => (i ? 'squared' : `${a}^${q}`)),
    w = 150;
  return {
    cam: WC,
    art:
      tag([-140, -140, 40], `${n} − 1 = 2^${k} × ${q}`, { size: 20 }) +
      o
        .map((v, i) => {
          const x = (i - (o.length - 1) / 2) * w,
            u = ease(t, 0.6 + i * 1.1, 0.6),
            hit = v === n - 1 || (!i && v === 1);
          return (
            (i ? arrow([x - w + 48, 0], [x - 48, 0], ease(t, 0.1 + i * 1.1, 0.5), '#8FA6C8') : '') +
            (u ? block([x, 0, (1 - u) * 80], String(v), hit ? TEAL : AMBER, { w: 82 }) + tag([x + 60, 60], names[i], { size: 15 }) : '')
          );
        })
        .join('') +
      (t > 0.9 + o.length * 1.1
        ? tag([165, 165], good ? `Inconclusive: probably prime` : 'Composite', { size: 22, fill: good ? '#BDEFE5' : '#FFD3CB' })
        : ''),
  };
};

const lesson: Lesson = {
  steps: [
    step(
      'Why test, not factor',
      'A 1024-bit prime has about 309 digits, so trial division up to ‹√n› is hopeless. By the prime number theorem about 1 in ‹ln n ≈ 710› numbers of that size is prime.',
      [
        'About 1 in 710 numbers near 2^1024 is prime. Skipping even numbers, 1 in 355.',
        'Trial division needs about √n steps.',
        'The test is Miller-Rabin. It says either "composite" or "maybe prime".',
      ],
      3,
      (t) => ({
        cam: WC,
        art: strip([...'?????????????'], 0, 0, (i) => (i === Math.floor(clamp(t / 2.4) * 12.9) ? AMBER : NAVY), { w: 44 }),
      }),
      WIDE,
    ),
    step(
      'Miller-Rabin: decompose ‹n − 1›',
      'Write ‹n − 1 = 2^k q› with q odd. For ‹n = 29›, ‹28 = 2^2 × 7›, so ‹k = 2› and ‹q = 7›.',
      ['Find k and q with n − 1 = 2^k × q, and q odd.', 'For 29: k = 2 and q = 7.'],
      3,
      (t) => ({
        cam: WC,
        art: [28, 14, 7]
          .map((v, i) => {
            const u = ease(t, 0.4 + i * 0.8, 0.6),
              x = (i - 1) * 160;
            return (
              (i ? arrow([x - 112, 0], [x - 48, 0], ease(t, i * 0.8, 0.4), '#8FA6C8') : '') +
              (u ? block([x, 0, (1 - u) * 80], String(v), i === 2 ? TEAL : WHITE, { w: 82 }) : '')
            );
          })
          .join(''),
      }),
      WIDE,
    ),
    step(
      'The witness loop',
      'Pick a base a, compute ‹a^q mod n›, then keep squaring. For a prime, the sequence starts at 1 or hits ‹n − 1›, because 1 has only the square roots ‹±1›. Here ‹10^7 ≡ 17› and ‹17^2 ≡ 28 ≡ −1›.',
      ['10^7 mod 29 = 17. 17² mod 29 = 28 = n − 1. The test passes.', 'Why: for a prime, x² = 1 only when x is 1 or −1.'],
      4,
      mrScene(29, 10),
      WIDE,
    ),
    step(
      'A witness for 221',
      '‹5^{55} ≡ 112› and ‹112^2 ≡ 168 (mod 221)›. It never reaches 220, so 221 is definitely composite. The test proves that without giving the factors 13 and 17.',
      ['221 − 1 = 2² × 55. 5^55 mod 221 = 112, 112² mod 221 = 168.', 'A "composite" answer is always right.'],
      4,
      mrScene(221, 5),
      WIDE,
    ),
    step(
      'Strong liars',
      'Base 21 passes even though ‹221 = 13 × 17›. For an odd composite, fewer than 1 in 4 bases lie, so t random bases leave an error below ‹4^{−t}›.',
      [
        '21^55 mod 221 = 200, and 200² mod 221 = 220. It passes, although 221 is composite.',
        'A composite fools a random question less than 1 time in 4.',
        'After t passes, the chance of being fooled is below (1/4)^t. Ten passes: under one in a million.',
      ],
      4,
      mrScene(221, 21),
      WIDE,
    ),
  ],
};
export default lesson;
