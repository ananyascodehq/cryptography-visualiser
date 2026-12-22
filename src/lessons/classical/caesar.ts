import type { Lesson } from '../../course/lesson.ts';
import { ALPHABET, caesar, letterAt, letterIndex } from '../../crypto/classical.ts';
import { AMBER, arrow, block, BLUE, clamp, dial, ease, fit, flat, INK, slab, TEAL, WHITE } from '../../draw/props.ts';
import { boardFloor, look } from '../../draw/scenes/board.ts';
import { step } from '../../draw/scenes/step.ts';
import { C1, T1 } from './shared.ts';
import { range } from '../../lib/range.ts';

const FREQ = [8.2, 1.5, 2.8, 4.3, 12.7, 2.2, 2, 6.1, 7, 0.2, 0.8, 4, 2.4, 6.7, 7.5, 1.9, 0.1, 6, 6.3, 9.1, 2.8, 1, 2.4, 0.2, 2, 0.1];

const lesson: Lesson = {
  start: { k: '3' },
  inputs: [{ name: 'k', label: 'Shift', options: () => range(25).map((i) => [String(i + 1), String(i + 1)]) }],
  steps: [
    step(
      'Shift cipher',
      (s) =>
        `Map A to Z onto 0 to 25 and add the key mod 26. With ‹K = ${s.k}›, A becomes ${letterAt(+s.k)}, B becomes ${letterAt(1 + +s.k)}, and Z wraps to ${letterAt(25 + +s.k)}.`,
      (s) => [`C = (P + ${s.k}) mod 26 and P = (C − ${s.k}) mod 26.`, 'Caesar himself used a shift of 3.'],
      3,
      (t, s) => {
        const u = ease(t, 0.5, 1.6) * +s.k,
          ring = (r: number, shift: number, sz: number, f: string, z: number) =>
            ALPHABET.map((_, i) => {
              const a = ((i - shift) / 26) * Math.PI * 2 - Math.PI * 0.75;
              return flat(r * Math.cos(a), r * Math.sin(a), z, sz, ALPHABET[i], f);
            }).join('');
        const D = dial(0, 0, 200, 0),
          I = dial(0, 0, 148, 0);
        return {
          cam: fit(-230, -230, 460, 460, 20),
          art:
            D.art +
            ring(172, 0, 24, INK, 16) +
            `<g>${I.art.replace(/<g opacity[\s\S]*?<\/g>/, '')}</g>` +
            ring(122, u, 24, '#D4422F', 16) +
            flat(0, 0, 16, 34, `+${Math.round(u)}`),
        };
      },
      () => slab(-230, -230, 460, 460),
    ),
    step(
      'Encrypt',
      (s) =>
        `Encrypt letter by letter with ‹C = (P + ${s.k}) mod 26›. MEET ME becomes ${caesar('MEETME', +s.k).slice(0, 4)} ${caesar('MEETME', +s.k).slice(4)}.`,
      (s) => [
        `MEET becomes ${caesar('MEET', +s.k)}.`,
        'It is a monoalphabetic substitution: each letter always turns into the same letter.',
      ],
      3.4,
      (t, s) => ({
        cam: C1,
        art: [...'MEETME']
          .map((c, i) => {
            const u = ease(t, 0.5 + i * 0.3, 0.8),
              x = (i - 2.5) * 92;
            return (
              block([x, -60], c, WHITE, { w: 66 }) +
              arrow([x, -18], [x, 26], u, '#8FA6C8') +
              (u > 0.5 ? block([x, 66], letterAt(letterIndex(c) + +s.k), AMBER, { w: 66 }) : '')
            );
          })
          .join(''),
      }),
      T1,
    ),
    step(
      'Brute-force it',
      (s) => `The key space has only 25 useful keys, so try them all. Only shift ${s.k} gives readable English.`,
      ['Brute force works because the key space is only 25.', 'It also needs a known method and a language you can recognise.'],
      4,
      (t, s) => {
        const c = caesar('MEETME', +s.k),
          from = Math.max(1, Math.min(18, +s.k - 4)),
          k = Math.floor(clamp((t - 0.4) / 3) * 8 + 0.01);
        return {
          ...look(
            range(8).map((i) => [`−${from + i}`, caesar(c, -(from + i))]),
            { w: [70, 190], h: 30, show: (r) => r < k, hi: (r) => (from + r === +s.k && t > 3.5 ? TEAL : null) },
          ),
        };
      },
      boardFloor,
    ),
    step(
      'Frequency analysis',
      'A general monoalphabetic substitution has ‹26! ≈ 4 × 10^26› keys, yet it still falls. Each letter keeps its frequency, so E at 12.7% gives itself away.',
      [
        '26! is about 4 × 10^26 keys, yet it is easy to break.',
        'Most common in English: E 12.7%, T 9.1%, A 8.2%, O 7.5%, I 7.0%.',
        'Match the tallest bars, then look for pairs such as TH.',
        'Ciphers that hide these counts resist this attack.',
      ],
      3,
      (t) => ({
        cam: fit(-340, -90, 680, 180, 150),
        art: FREQ.map((f, i) =>
          block([(i - 12.5) * 25, 0], ALPHABET[i], f > 7.4 ? AMBER : BLUE, {
            w: 22,
            h: Math.max(2, f * 13 * ease(t, 0.2 + i * 0.05, 0.8)),
            size: 16,
          }),
        ).join(''),
      }),
      () => slab(-340, -90, 680, 180),
    ),
  ],
};
export default lesson;
