import type { Lesson } from '../../course/lesson.ts';
import { floor, FLOOR_CAM } from '../../draw/common.ts';
import { AMBER, arrow, block, BLUE, CORAL, ease, lerp, NAVY, tag, TEAL, WHITE } from '../../draw/props.ts';
import { type Flow, flowStep, type Token } from '../../draw/scenes/flow.ts';
import { step } from '../../draw/scenes/step.ts';
import { range } from '../../lib/range.ts';

const chainFlow = (names: string[], keys: string[]): Flow => {
  const n = names.length,
    x = (i: number) => (i - (n + 1) / 2) * 130;
  return {
    nodes: {
      in: [x(0), 0, 'Message', WHITE, 100],
      ...Object.fromEntries(
        names.flatMap((m, i) => [
          [`m${i}`, [x(i + 1), 0, m, m === 'D' ? CORAL : NAVY, 90]],
          [`k${i}`, [x(i + 1), -110, keys[i], AMBER, 70, 50]],
        ]),
      ),
      out: [x(n + 1), 0, 'C', TEAL, 100],
    } as Flow['nodes'],
    edges: [
      ['in', 'm0'],
      ...names.map((_, i): [string, string] => [`k${i}`, `m${i}`]),
      ...names.slice(1).map((_, i): [string, string] => [`m${i}`, `m${i + 1}`]),
      [`m${n - 1}`, 'out'],
    ],
  };
};

const chainTokens = (n: number): Token[] => [
  { path: ['in', ...range(n).map((i) => `m${i}`), 'out'], labels: ['P', 'P', ...range(n - 1).map((i) => 'XYZ'[i]), 'C'], mat: WHITE },
  ...range(n).map((i): Token => ({ path: [`k${i}`, `m${i}`], labels: ['k'], mat: AMBER, at: 0.4 + i })),
];

const lesson: Lesson = {
  steps: [
    flowStep(
      'Double DES',
      'Encrypt with one key, then again with a second: ‹C = E(K_2, E(K_1, P))›. That is 112 key bits. No single DES key does the same as the two together, so it should be stronger.',
      [
        'C = E(K2, E(K1, P)).',
        'Double DES is not equivalent to single DES under a third key, because DES is not a group (Campbell and Wiener, 1992).',
      ],
      chainFlow(['E', 'E'], ['K1', 'K2']),
      chainTokens(2),
    ),
    step(
      'Meet in the middle',
      'Eve knows one plaintext P and its ciphertext C. She encrypts P under all ‹2^56› first keys, decrypts C under all second keys, and looks for a match in the middle. That is about ‹2^57› work, not ‹2^112›.',
      [
        'X = E(K1, P) = D(K2, C).',
        'Work: about 2 × 2^56 = 2^57 steps, not 2^112. It also needs a huge table.',
        'So double DES is hardly safer than single DES.',
      ],
      4.4,
      (t) => {
        const a = ['9c', '41', 'e7', '2b', '70', 'd3'],
          b = ['5e', 'b8', '2b', '16', 'fa', '03'];
        return {
          cam: FLOOR_CAM,
          art:
            a
              .map((v, i) => {
                const y = (i - 2.5) * 46,
                  u = ease(t, 0.4 + i * 0.2, 0.7),
                  w = ease(t, 0.6 + i * 0.2, 0.7),
                  hitA = i === 3 && t > 3,
                  hitB = i === 2 && t > 3;
                return (
                  block([-250, y], 'P', WHITE, { w: 36 }) +
                  block([lerp(-250, -70, u), y], u > 0.6 ? v : '', hitA ? TEAL : BLUE, { w: 44 }) +
                  block([290, y], 'C', WHITE, { w: 36 }) +
                  block([lerp(290, 110, w), y], w > 0.6 ? b[i] : '', hitB ? TEAL : CORAL, { w: 44 })
                );
              })
              .join('') +
            (t > 3
              ? arrow([-42, 23], [80, -23], ease(t, 3, 0.6), '#22B8A4', 6) + tag([20, 130, 10], 'Same value: both keys found', { size: 18 })
              : ''),
        };
      },
      floor,
    ),
    flowStep(
      'Triple DES with two keys',
      'Encrypt, decrypt, encrypt: ‹C = E(K_1, D(K_2, E(K_1, P)))›. The middle step decrypts for one reason: if ‹K_1 = K_2›, it undoes the first step and you get single DES, so old systems still work.',
      [
        'EDE: C = E(K1, D(K2, E(K1, P))).',
        'The middle step is D only so that K1 = K2 gives plain old DES. It adds no strength by itself.',
        'Two keys: 112 bits.',
      ],
      chainFlow(['E', 'D', 'E'], ['K1', 'K2', 'K1']),
      chainTokens(3),
    ),
    flowStep(
      'Triple DES with three keys',
      'Three independent keys give 168 key bits but about 112 bits of strength, again because of meet in the middle. NIST disallowed encryption with it after 2023.',
      [
        'Key length: 168 bits. Effective strength is about 112 bits because of meet in the middle.',
        'The 64-bit block is now too small. NIST ended its use for encryption after 2023.',
        'AES is faster and stronger.',
      ],
      chainFlow(['E', 'D', 'E'], ['K1', 'K2', 'K3']),
      chainTokens(3),
    ),
  ],
};
export default lesson;
