import type { Lesson } from '../../course/lesson.ts';
import { floor, FLOOR_CAM } from '../../draw/common.ts';
import { AMBER, block, BLUE, clamp, CORAL, ease, NAVY, TEAL, WHITE } from '../../draw/props.ts';
import { type Flow, flowStep, type Token } from '../../draw/scenes/flow.ts';
import { step } from '../../draw/scenes/step.ts';
import { range } from '../../lib/range.ts';

const BFLOW: Flow = {
  area: [-330, -180, 660, 420],
  leg: 1,
  nodes: {
    L: [-250, -100, 'Left', WHITE, 90],
    X1: [-130, -100, '⊕'],
    P: [-130, -190 + 40, 'P1', AMBER, 60, 44],
    F: [0, 0, 'F', NAVY, 80],
    R: [-250, 100, 'Right', WHITE, 90],
    X2: [130, 100, '⊕'],
    NR: [250, -100, 'New R', TEAL, 100],
    NL: [250, 100, 'New L', TEAL, 100],
  },
  edges: [
    ['L', 'X1'],
    ['X1', 'F'],
    ['F', 'X2'],
    ['R', 'X2'],
    ['X2', 'NL'],
    ['X1', 'NR'],
  ],
};

const BF: Flow = {
  area: [-380, -200, 770, 400],
  leg: 0.9,
  nodes: {
    x: [-310, 0, '32 bits', WHITE, 90],
    a: [-150, -135, 'S1', NAVY, 70, 50],
    b: [-150, -45, 'S2', NAVY, 70, 50],
    c: [-150, 45, 'S3', NAVY, 70, 50],
    d: [-150, 135, 'S4', NAVY, 70, 50],
    p: [0, -90, 'add', BLUE, 70, 50],
    q: [110, -20, '⊕'],
    r: [220, 50, 'add', BLUE, 70, 50],
    o: [330, 50, 'out', TEAL, 70, 50],
  },
  edges: [
    ['x', 'a'],
    ['x', 'b'],
    ['x', 'c'],
    ['x', 'd'],
    ['a', 'p'],
    ['b', 'p'],
    ['p', 'q'],
    ['c', 'q'],
    ['q', 'r'],
    ['d', 'r'],
    ['r', 'o'],
  ],
};

const lesson: Lesson = {
  steps: [
    step(
      'Initialise P and S from ‹π›',
      'Blowfish keeps 18 subkeys (the P-array) and four S-boxes, first filled with digits of ‹π›. The key is XORed over the P-array, cycling as needed.',
      [
        'Designed by Bruce Schneier in 1993. Free to use.',
        'Block 64 bits. Key 32 to 448 bits. 16 rounds.',
        '18 subkeys of 32 bits (P1 to P18), and four S-boxes of 256 entries each.',
      ],
      4,
      (t) => ({
        cam: FLOOR_CAM,
        art: range(18)
          .map((i) => {
            const x = ((i % 9) - 4) * 68,
              y = i > 8 ? 60 : -60,
              u = ease(t, 0.4 + i * 0.15, 0.6);
            return (
              block([x, y], `P_${i + 1}`, u > 0.7 ? AMBER : NAVY, { w: 58 }) +
              (u && u < 1 ? block([x, y, 40 + (1 - u) * 80], 'k', AMBER, { w: 30 }) : '')
            );
          })
          .join(''),
      }),
      floor,
    ),
    step(
      'Key schedule',
      'Encrypt the zero block, store the output in ‹P_1› and ‹P_2›, encrypt that output, and continue until P and all S-boxes are replaced. That is 521 encryptions per key.',
      [
        'It takes 521 runs of the cipher to set up one key.',
        'That makes each password guess slow. bcrypt is built on this idea.',
        'The tables need about 4 KB of memory.',
      ],
      4,
      (t) => ({
        cam: FLOOR_CAM,
        art: range(18)
          .map((i) => {
            const x = ((i % 9) - 4) * 68,
              y = i > 8 ? 60 : -60,
              k = Math.floor(i / 2),
              d = t > 0.5 + k * 0.35;
            return block([x, y, Math.sin(Math.PI * clamp((t - 0.4 - k * 0.35) / 0.4)) * 26], `P_${i + 1}`, d ? TEAL : AMBER, { w: 58 });
          })
          .join(''),
      }),
      floor,
    ),
    flowStep(
      'One round',
      'XOR the left half with the subkey ‹P_i›. Put the result through F and XOR it into the right half. Then swap the halves. After 16 rounds, ‹P_17› and ‹P_18› are XORed in at the end.',
      [
        'L = L ⊕ P_i. R = R ⊕ F(L). Then swap L and R.',
        'After 16 rounds, undo the last swap, then XOR with P17 and P18.',
        'To decrypt, use P1 to P18 in reverse order.',
        'Unlike DES, both halves change in every round.',
      ],
      BFLOW,
      [
        { path: ['L', 'X1', 'F', 'X2'], labels: ['L', 'L⊕P', 'L⊕P', 'F'], mat: AMBER },
        { path: ['X1', 'NR'], labels: ['L⊕P', 'L⊕P'], mat: AMBER, at: 1.6 },
        { path: ['R', 'X2', 'NL'], labels: ['R', 'R', 'R⊕F'], mat: WHITE, at: 2.4 },
      ],
    ),
    flowStep(
      'The function F',
      'Split 32 bits into bytes a, b, c, d and combine four S-box outputs by mixing addition mod ‹2^32› with XOR. The mix of operations makes F non-linear.',
      [
        '‹F(a, b, c, d) = ((S_{1,a} + S_{2,b}) ⊕ S_{3,c}) + S_{4,d}›.',
        'All additions are mod 2^32.',
        'The S-boxes depend on the key, which makes them hard to analyse.',
      ],
      BF,
      [
        ...['a', 'b', 'c', 'd'].map((k): Token => ({ path: ['x', k], labels: [k], mat: CORAL })),
        { path: ['a', 'p', 'q', 'r', 'o'], labels: ['·', '+', '⊕', '+', 'F'], mat: AMBER, at: 1.5 },
        { path: ['b', 'p'], labels: ['·'], mat: AMBER, at: 1.5 },
        { path: ['c', 'q'], labels: ['·'], mat: AMBER, at: 2.3 },
        { path: ['d', 'r'], labels: ['·'], mat: AMBER, at: 3.2 },
      ],
    ),
  ],
};
export default lesson;
