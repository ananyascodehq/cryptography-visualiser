import type { Lesson } from '../../course/lesson.ts';
import { hex, SBOX } from '../../crypto/aes.ts';
import { floor, FLOOR_CAM } from '../../draw/common.ts';
import { AMBER, block, BLUE, CORAL, ease, hop, type Mat, type Spot, stack, tag, TEAL } from '../../draw/props.ts';
import { boardFloor, look } from '../../draw/scenes/board.ts';
import { step } from '../../draw/scenes/step.ts';
import { strip } from '../../draw/scenes/strip.ts';
import { W } from './shared.ts';
import { range } from '../../lib/range.ts';

const w8 = (b: number[]) => b.map(hex).join(' ');

const word = (b: number[], y: number, m: Mat, x = 0, o: Parameters<typeof strip>[4] = {}) => strip(b.map(hex), x, y, m, { w: 58, ...o });

const lesson: Lesson = {
  steps: [
    step(
      '44 words from 4',
      'AES-128 needs 11 round keys, or 44 four-byte words. The first four words, ‹w_0› to ‹w_3›, are the cipher key itself.',
      [
        'A column is called a word. The first four words, w0 to w3, are the key itself.',
        '10 rounds and 1 initial key: ‹11 × 4 = 44› words.',
      ],
      3.4,
      (t) => ({
        cam: FLOOR_CAM,
        art: range(44)
          .map((i) => {
            const x = ((i % 22) - 10.5) * 29,
              y = i > 21 ? 70 : -60,
              on = i < 4 || t > 0.5 + i * 0.06;
            return on ? block([x, y], `w${i}`, i < 4 ? AMBER : Math.floor(i / 4) % 2 ? BLUE : TEAL, { w: 26, d: 90, h: 20, size: 11 }) : '';
          })
          .join(''),
      }),
      floor,
    ),
    step(
      'The general case',
      'Most words are one XOR: the word just before, and the word four places back. ‹w_i = w_{i−1} ⊕ w_{i−4}›, whenever i is not a multiple of 4.',
      ['‹w_i = w_{i−1} ⊕ w_{i−4}›, when ‹4 ∤ i›.', `‹w_5 = w_4 ⊕ w_1›: ${w8(W[4])} XOR ${w8(W[1])} = ${w8(W[5])}.`],
      2.8,
      (t) => ({
        cam: FLOOR_CAM,
        art:
          ['w4', 'w1', 'w5'].map((n, i) => tag([-200, [-90, -10, 85][i], 14], n, { size: 20 })).join('') +
          word(W[4], -90, BLUE, 20) +
          word(W[1], -10, AMBER, 20) +
          word(W[5], 85, TEAL, 20, { show: (i) => t > 0.8 + i * 0.35 }),
      }),
      floor,
    ),
    step(
      'Every fourth word: RotWord',
      'When i is a multiple of 4, first pass ‹w_{i−1}› through a function g. Its first step rotates the word left by one byte.',
      ['This is RotWord.', `${w8(W[3])} becomes ${w8([...W[3].slice(1), W[3][0]])}.`],
      2.6,
      (t) => ({
        cam: FLOOR_CAM,
        art: stack(
          W[3].map((b, i): [Spot, string] => {
            const p = ease(t, 0.6, 1.3),
              a: [number, number] = [(i - 1.5) * 80, 0],
              c: [number, number] = [(((i + 3) % 4) - 1.5) * 80, 0];
            const at = hop(p, a, c, i ? 0 : 90);
            return [at, block(at, hex(b), i ? BLUE : CORAL, { w: 68 })];
          }),
        ),
      }),
      floor,
    ),
    step(
      'SubWord and Rcon',
      'Apply the S-box to each byte, then XOR a round constant into the first byte. SubWord adds non-linearity, and Rcon removes the symmetry between rounds.',
      [
        'SubWord, then XOR with Rcon.',
        'Rcon first bytes: 01, 02, 04, 08, 10, 20, 40, 80, 1b, 36.',
        'cf 4f 3c 09 becomes 8a 84 eb 01, then 8b 84 eb 01.',
        `‹w_4 = g(w_3) ⊕ w_0›: 8b 84 eb 01 XOR ${w8(W[0])} = ${w8(W[4])}.`,
      ],
      4.4,
      (t) => {
        const r = [...W[3].slice(1), W[3][0]],
          s = r.map((v) => SBOX[v]),
          g = s.map((v, i) => (i ? v : v ^ 1));
        return {
          cam: FLOOR_CAM,
          art: [
            [r, 'RotWord', BLUE],
            [s, 'S-box', CORAL],
            [g, 'Rcon 01', AMBER],
            [W[4], 'w4', TEAL],
          ]
            .map(([b, n, m], j) =>
              t > 0.2 + j * 1.05
                ? word(b as number[], -110 + j * 72, m as Mat, 30, { w: 54, show: (i) => t > 0.3 + j * 1.05 + i * 0.15 }) +
                  tag([-190, -110 + j * 72, 14], n as string, { size: 17 })
                : '',
            )
            .join(''),
        };
      },
      floor,
    ),
    step(
      'Diffusion in the key schedule',
      'Repeat up to ‹w_43›. One changed key bit affects many round-key bits. The schedule is invertible, so any 4 consecutive words recover the AES-128 key.',
      ['Longer keys: AES-192 needs 52 words, AES-256 needs 60.', 'Goals: no weak keys, fast, and no symmetry between rounds.'],
      4,
      (t) =>
        look(
          [
            ['round', 'round key'],
            ...range(6).map((r) => [
              String(r),
              W.slice(r * 4, r * 4 + 4)
                .map((b) => b.map(hex).join(''))
                .join(' '),
            ]),
          ],
          { w: [60, 400], h: 38, size: 17, show: (r) => t > 0.2 + r * 0.5, hi: (r, c) => (!r ? BLUE : !c ? AMBER : null) },
        ),
      boardFloor,
    ),
  ],
};
export default lesson;
