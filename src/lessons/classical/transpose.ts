import type { Lesson } from '../../course/lesson.ts';
import { columns } from '../../crypto/classical.ts';
import { AMBER, block, BLUE, clamp, ease, fit, hop, slab, TEAL, WHITE } from '../../draw/props.ts';
import { step } from '../../draw/scenes/step.ts';
import { strip } from '../../draw/scenes/strip.ts';
import { VC, VT } from './shared.ts';

const RF = 'MEETMEAFTERTHETOGAPARTY',
  CT = 'ATTACKPOSTPONEDUNTILTWOAMXYZ',
  CK = '4312567';

const lesson: Lesson = {
  steps: [
    step(
      'Rail fence',
      'Write the plaintext along diagonals over two rows. No letter changes. Only the positions are permuted.',
      ['This is the rail fence cipher with depth 2.', 'A substitution cipher changes letters. A transposition cipher moves them.'],
      3.6,
      (t) => ({
        cam: VC,
        art: [...RF]
          .map((c, i) => {
            const u = ease(t, 0.3 + i * 0.1, 0.5);
            return u ? block([(i - 11) * 31, i % 2 ? 50 : -50, (1 - u) * 70], c, i % 2 ? BLUE : AMBER, { w: 42 }) : '';
          })
          .join(''),
      }),
      VT,
    ),
    step(
      'Read off the rows',
      'Concatenate the rows to get the ciphertext. Letter frequencies match plain English, which tells an analyst it is a transposition.',
      [
        `Result: ${[...RF].filter((_, i) => i % 2 === 0).join('') + [...RF].filter((_, i) => i % 2).join('')}.`,
        'It is easy to break, and letter counts match normal English.',
      ],
      3,
      (t) => {
        const o = [...RF].map((_, i) => i).sort((a, b) => (a % 2) - (b % 2) || a - b);
        return {
          cam: VC,
          art: o
            .map((i, k) =>
              block(
                hop(ease(t, 0.4 + k * 0.05, 1), [(i - 11) * 31, i % 2 ? 50 : -50], [(k - 11) * 31, 0], 40),
                RF[i],
                i % 2 ? BLUE : AMBER,
                { w: 29 },
              ),
            )
            .join(''),
        };
      },
      VT,
    ),
    step(
      'Columnar transposition',
      'Write the plaintext row by row in a grid. The key 4312567 gives the order in which the columns will be read.',
      ['The key is the order in which the columns are read.', 'Fill empty places at the end with X, Y, Z.'],
      3.4,
      (t) => ({
        cam: fit(-230, -190, 460, 380, 10),
        art:
          strip([...CK], 0, -130, AMBER, { w: 50 }) +
          [...CT]
            .map((c, i) => {
              const u = ease(t, 0.3 + i * 0.09, 0.4);
              return u ? block([((i % 7) - 3) * 56, ((i / 7) | 0) * 56 - 60, (1 - u) * 60], c, WHITE, { w: 50, h: 24 }) : '';
            })
            .join(''),
      }),
      () => slab(-230, -190, 460, 380),
    ),
    step(
      'Read the columns in key order',
      'Read column 1, then 2, and so on. A second pass breaks up the regular structure. DES and AES repeat this idea, alternating substitution with permutation.',
      [
        `Result: ${columns(CT, CK)}.`,
        'Doing it twice makes it much harder to break.',
        'DES and AES mix both ideas: substitution and transposition.',
      ],
      4.6,
      (t) => {
        const k = clamp((t - 0.4) / 3.8) * 7;
        return {
          cam: fit(-230, -190, 460, 380, 10),
          art:
            strip([...CK], 0, -130, AMBER, { w: 50 }) +
            [...CT]
              .map((c, i) => {
                const o = Number(CK[i % 7]) - 1,
                  on = o < k;
                return block([((i % 7) - 3) * 56, ((i / 7) | 0) * 56 - 60], c, on ? TEAL : WHITE, {
                  w: 50,
                  h: o === Math.floor(k) || (on && k - o < 1) ? 36 : 24,
                });
              })
              .join(''),
        };
      },
      () => slab(-230, -190, 460, 380),
    ),
  ],
};
export default lesson;

export const FENCE = [...RF].filter((_, i) => i % 2 === 0).join('') + [...RF].filter((_, i) => i % 2).join('');
