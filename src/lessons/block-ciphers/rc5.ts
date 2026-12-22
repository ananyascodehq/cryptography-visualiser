import type { Lesson } from '../../course/lesson.ts';
import { rc5, rol } from '../../crypto/ciphers.ts';
import { PALE } from '../../draw/common.ts';
import { AMBER, block, BLUE, CORAL, dial, ease, fit, flat, slab, tag, TEAL } from '../../draw/props.ts';
import { boardFloor, look } from '../../draw/scenes/board.ts';
import { pillars } from '../../draw/scenes/pillars.ts';
import { step } from '../../draw/scenes/step.ts';
import { range } from '../../lib/range.ts';

const RK = range(16),
  RC = rc5(0x12345678, 0x9abcdef0, RK),
  h8 = (v: number) => v.toString(16).padStart(8, '0');

const [r0, r1] = RC.steps,
  rx = (r0.a ^ r0.b) >>> 0,
  turned = rol(rx, r0.b);

const lesson: Lesson = {
  steps: [
    pillars(
      'Parameters w, r, b',
      'RC5-w/r/b is a family of ciphers with variable word size, rounds and key length. Click each parameter.',
      [
        'Designed by Ron Rivest in 1994.',
        'Rivest’s suggested version is RC5-32/12/16: 64-bit blocks, 12 rounds, 128-bit key.',
        'It is fast, small and simple, and works on many processors.',
      ],
      [
        { name: 'w: word size', text: '16, 32 or 64 bits. A block is two words.', mat: BLUE, tall: 80 },
        { name: 'r: rounds', text: '0 to 255. More rounds cost time and add security.', mat: TEAL, tall: 80 },
        { name: 'b: key bytes', text: '0 to 255 bytes of secret key.', mat: AMBER, tall: 80 },
      ],
    ),
    pillars(
      'Three primitive operations',
      'RC5 uses only operations that a CPU does in one instruction each. Click each one.',
      ['The rotation amount depends on the data. That is RC5’s special feature, and its main source of strength.', 'There are no S-boxes.'],
      [
        { name: 'Add', text: 'addition of words mod 2^w.', mat: BLUE, tall: 70 },
        { name: 'XOR', text: 'bitwise XOR of two words.', mat: TEAL, tall: 70 },
        { name: 'Rotate', text: 'circular shift, with the amount taken from the data. This is the non-linear step.', mat: CORAL, tall: 70 },
      ],
      'op',
    ),
    step(
      'Data-dependent rotation',
      `Here is a real 32-bit word. The low five bits of the other half are ${r0.b & 31}, so rotate left by ${r0.b & 31}. The rotation amount depends on the data, and that is RC5’s main source of strength.`,
      [`A ⊕ B = ${h8(rx)}. Rotated left by ${r0.b & 31} = ${h8(turned)}.`, 'Only the last 5 bits of B are used, because 2^5 = 32.'],
      4,
      (t) => {
        const D = dial(0, 0, 200, 0),
          u = ease(t, 0.7, 2.4) * (r0.b & 31),
          a = (i: number) => ((i - u) / 32) * Math.PI * 2 - Math.PI * 0.75;
        return {
          cam: fit(-230, -230, 460, 460, 20),
          art:
            D.art +
            range(32)
              .map((i) => {
                const b = (rx >>> (31 - i)) & 1;
                return block([168 * Math.cos(a(i)), 168 * Math.sin(a(i)), 16], String(b), b ? AMBER : PALE, { w: 28, h: 12 });
              })
              .join('') +
            flat(0, 0, 16, 30, `<<< ${Math.round(u)}`) +
            tag([-150, -150, 40], 'first bit', { size: 15 }),
        };
      },
      () => slab(-230, -230, 460, 460),
    ),
    step(
      'One round',
      '‹A = ((A ⊕ B) <<< B) + S_{2i}›, then ‹B = ((B ⊕ A) <<< A) + S_{2i+1}› using the new A. Both halves change in each round.',
      [
        'A = ((A ⊕ B) <<< B) + S_(2i).',
        'B = ((B ⊕ A) <<< A) + S_(2i+1).',
        'Before round 1: A = A + S[0], B = B + S[1].',
        'The key fills a table S of 2(r + 1) words, starting from two magic constants made from e and the golden ratio.',
      ],
      4.4,
      (t) =>
        look(
          [
            ['A', h8(r0.a)],
            ['B', h8(r0.b)],
            ['A ⊕ B', h8(rx)],
            [`<<< ${r0.b & 31}`, h8(turned)],
            ['+ S[2]', h8(RC.S[2])],
            ['new A', h8(r1.a)],
            ['new B', h8(r1.b)],
          ],
          { w: [140, 190], h: 38, show: (r) => t > 0.2 + r * 0.6, hi: (r) => (r < 2 ? BLUE : r > 4 ? TEAL : null) },
        ),
      boardFloor,
    ),
    step(
      'Full encryption',
      `After 12 rounds the block is ${h8(RC.a)} ${h8(RC.b)}. To decrypt, run it backwards: subtract the subkey, rotate right, then XOR.`,
      ['12 rounds fell to 2^44 chosen plaintexts, so 18 to 20 rounds are advised.', 'RC6, an AES finalist, grew out of RC5.'],
      4,
      (t) =>
        look(
          [
            ['round', 'A', 'B', 'round', 'A', 'B'],
            ...range(6).map((i) => [
              String(i + 1),
              h8(RC.steps[i + 1].a),
              h8(RC.steps[i + 1].b),
              String(i + 7),
              h8(RC.steps[i + 7].a),
              h8(RC.steps[i + 7].b),
            ]),
          ],
          {
            w: [54, 104, 104, 54, 104, 104],
            h: 36,
            size: 16,
            show: (r, c) => !r || t > 0.2 + (r - 1 + (c > 2 ? 6 : 0)) * 0.28,
            hi: (r, c) => (!r || c % 3 === 0 ? BLUE : r === 6 && c > 3 && t > 3.6 ? TEAL : null),
          },
        ),
      boardFloor,
    ),
  ],
};
export default lesson;
