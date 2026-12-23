import type { Lesson } from '../../course/lesson.ts';
import { floor, FLOOR_CAM } from '../../draw/common.ts';
import { AMBER, BLUE, clamp, CORAL, tag, TEAL, WHITE } from '../../draw/props.ts';
import { boardFloor, look } from '../../draw/scenes/board.ts';
import { flowStep } from '../../draw/scenes/flow.ts';
import { pillars } from '../../draw/scenes/pillars.ts';
import { step } from '../../draw/scenes/step.ts';
import { strip } from '../../draw/scenes/strip.ts';
import { FEIS } from './shared.ts';
import { range } from '../../lib/range.ts';

const lesson: Lesson = {
  start: { pick: '-' },
  steps: [
    step(
      'Stream and block ciphers',
      'A stream cipher encrypts one bit or byte at a time by XOR with a keystream. A block cipher maps an n-bit block to an n-bit block, and every output bit depends on the whole block.',
      [
        'Stream: Vernam, RC4. Block: DES (64 bits), AES (128 bits).',
        'A block cipher can also work as a stream cipher, using certain modes.',
      ],
      4,
      (t) => ({
        cam: FLOOR_CAM,
        art:
          tag([-290, -70, 20], 'Stream') +
          strip([...'HELLO YOU'], 20, -70, (i) => (t > 0.4 + i * 0.3 ? AMBER : WHITE), { w: 46 }) +
          tag([-290, 70, 20], 'Block') +
          strip([...'HELLO YOU'], 20, 70, (i) => (t > 1.4 + Math.floor(i / 3) * 1 ? TEAL : WHITE), {
            w: 46,
            z: (i) => Math.sin(Math.PI * clamp((t - 1.2 - Math.floor(i / 3)) / 0.5)) * 20,
          }),
      }),
      floor,
    ),
    step(
      'The ideal block cipher',
      'An arbitrary reversible n-bit mapping needs a key of ‹n × 2^n› bits, the whole table. For ‹n = 64› that is about ‹10^21› bits, so practical ciphers approximate it.',
      [
        'Key size of the ideal cipher: n × 2^n bits.',
        'For n = 64 that is about 10^21 bits.',
        'With small blocks, letter counting works again. So blocks must be large.',
      ],
      3.4,
      (t) => {
        const m = [14, 4, 13, 1, 2, 15, 11, 8, 3, 10, 6, 12, 5, 9, 0, 7];
        return look(
          [
            ['in', ...range(8).map((i) => i.toString(2).padStart(4, '0'))],
            ['out', ...range(8).map((i) => m[i].toString(2).padStart(4, '0'))],
            ['in', ...range(8).map((i) => (i + 8).toString(2).padStart(4, '0'))],
            ['out', ...range(8).map((i) => m[i + 8].toString(2).padStart(4, '0'))],
          ],
          {
            w: [50, ...Array(8).fill(54)],
            h: 42,
            show: (r, c) => !c || t > 0.3 + ((r >> 1) * 8 + c) * 0.17,
            hi: (r, c) => (!c ? BLUE : r % 2 ? TEAL : null),
          },
        );
      },
      boardFloor,
    ),
    flowStep(
      'The Feistel round',
      'Split the block into halves L and R. The new left half is the old R. The new right half is the old L, XORed with F(R, K), where F mixes R with the round key. F never has to be inverted.',
      [
        'L_i = R_(i−1). R_i = L_(i−1) ⊕ F(R_(i−1), K_i).',
        'F can be anything at all. It never has to be undone.',
        'DES and Blowfish use this. AES does not.',
      ],
      FEIS,
      [
        { path: ['L', 'X', 'NR'], labels: ['L', 'L', 'L⊕F'], mat: AMBER, at: 1.6 },
        { path: ['R', 'F', 'X'], labels: ['R', 'R', 'F'], mat: CORAL, at: 0.6 },
        { path: ['K', 'F'], labels: ['K'], mat: AMBER, at: 0.6 },
        { path: ['R', 'NL'], labels: ['R', 'R'], mat: WHITE, at: 2.4 },
      ],
    ),
    flowStep(
      'Feistel decryption',
      'Run the same rounds with the round keys in reverse order. Each round XORs in the same F output a second time, which cancels it: ‹L ⊕ F ⊕ F = L›.',
      [
        'L ⊕ F ⊕ F = L.',
        'So the same hardware or code encrypts and decrypts.',
        'Design choices: block size, key size, number of rounds, key schedule, and F.',
      ],
      FEIS,
      [
        { path: ['L', 'X', 'NR'], labels: ['L⊕F', 'L⊕F', 'L'], mat: TEAL, at: 1.6 },
        { path: ['R', 'F', 'X'], labels: ['R', 'R', 'F'], mat: CORAL, at: 0.6 },
        { path: ['K', 'F'], labels: ['K'], mat: AMBER, at: 0.6 },
        { path: ['R', 'NL'], labels: ['R', 'R'], mat: WHITE, at: 2.4 },
      ],
    ),
    pillars(
      'Diffusion and confusion',
      'Shannon’s two design goals for resisting statistical cryptanalysis. Click each one.',
      [
        'Diffusion comes from permutations. Confusion comes from S-boxes.',
        'Avalanche effect: change one bit of the message or key, and about half the output bits change.',
      ],
      [
        {
          name: 'Diffusion',
          text: 'each plaintext bit affects many ciphertext bits, which dissipates the statistical structure of the plaintext.',
          mat: BLUE,
          tall: 90,
        },
        {
          name: 'Confusion',
          text: 'make the relation between the ciphertext and the key as complex as possible, using non-linear substitution.',
          mat: CORAL,
          tall: 90,
        },
      ],
    ),
  ],
};
export default lesson;
