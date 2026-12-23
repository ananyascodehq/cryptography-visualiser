import type { Lesson } from '../../course/lesson.ts';
import { parse } from '../../crypto/aes.ts';
import { bytes, cmac, toHexs } from '../../crypto/hashes.ts';
import { ALICE_BOB_EVE, floor, FLOOR_CAM } from '../../draw/common.ts';
import { AMBER, BLUE, CORAL, type Mat, NAVY, tag, TEAL, WHITE } from '../../draw/props.ts';
import { calc } from '../../draw/scenes/board.ts';
import { type Flow, flowStep } from '../../draw/scenes/flow.ts';
import { beat } from '../../draw/scenes/people.ts';
import { step } from '../../draw/scenes/step.ts';
import { strip } from '../../draw/scenes/strip.ts';

const CK = parse('2b7e151628aed2a6abf7158809cf4f3c'),
  CM = bytes('Pay Bob 100 on Friday at the market by noon'),
  CR = cmac(CK, CM);

const CF: Flow = {
  area: [-370, -180, 740, 380],
  leg: 0.9,
  nodes: {
    a: [-230, -110, 'Block 1', WHITE, 100, 50],
    b: [0, -110, 'Block 2', WHITE, 100, 50],
    c: [230, -110, 'Block 3', WHITE, 100, 50],
    A: [-230, 60, 'E', NAVY, 100],
    x: [0, -20, '⊕'],
    B: [0, 80, 'E', NAVY, 100],
    y: [230, -20, '⊕'],
    C: [230, 80, 'E', NAVY, 100],
    k: [325, -20, 'K1', AMBER, 56, 44],
    t: [230, 170, 'Tag', TEAL, 90, 40],
  },
  edges: [
    ['a', 'A'],
    ['A', 'x'],
    ['b', 'x'],
    ['x', 'B'],
    ['B', 'y'],
    ['c', 'y'],
    ['k', 'y'],
    ['y', 'C'],
    ['C', 't'],
  ],
};

const lesson: Lesson = {
  steps: [
    flowStep(
      'CBC-MAC with a final key',
      'Run AES in CBC mode with a zero IV and keep only the last block. CMAC also XORs a subkey into the last block before it is encrypted.',
      [
        '‹C_1 = E(K, M_1)›, ‹C_i = E(K, M_i ⊕ C_{i−1})›, ‹C_n = E(K, M_n ⊕ C_{n−1} ⊕ K_1)›. The tag is the leftmost bits of ‹C_n›.',
        'The older version, CBC-MAC, had no extra key. (Data Authentication Algorithm, built on DES)',
      ],
      CF,
      [
        { path: ['a', 'A', 'x', 'B', 'y', 'C', 't'], labels: ['M1', 'M1', 'C1', '⊕', 'C2', '⊕', 'T'], mat: AMBER },
        { path: ['b', 'x'], labels: ['M2'], mat: WHITE, at: 1.3 },
        { path: ['c', 'y'], labels: ['M3'], mat: WHITE, at: 3.1 },
        { path: ['k', 'y'], labels: ['K1'], mat: AMBER, at: 3.1 },
      ],
    ),
    beat(
      ALICE_BOB_EVE,
      'Forgery on plain CBC-MAC',
      'Eve sees a one-block message X with tag T. She sends X followed by ‹X ⊕ T›. The chaining cancels T, so this longer message has the same tag. Plain CBC-MAC is unsafe when lengths vary.',
      ['If T = E(K, X), then the message X || (X ⊕ T) also has tag T.', 'So plain CBC-MAC is safe only for messages of one fixed length.'],
      {
        send: [
          ['A', 'E', 'hash:Tag T for X'],
          ['E', 'B', 'bad:X, X ⊕ T with tag T'],
        ],
      },
    ),
    step(
      'Subkeys ‹K_1› and ‹K_2›',
      'Encrypt a block of zeros to get L. Multiply it by x in ‹GF(2^128)› to get ‹K_1›, and by x again to get ‹K_2›. Use ‹K_1› if the last block is complete, ‹K_2› if it was padded.',
      [
        'L = E(K, 0^128). K1 = L · x. K2 = K1 · x, in GF(2^128).',
        'Doubling: shift left by one. If a 1 falls off, XOR the last byte with 87.',
        'Padding: a 1, then zeros.',
      ],
      3,
      (t) => ({
        cam: FLOOR_CAM,
        art: (
          [
            [CR.L, 'L', BLUE],
            [CR.k1, 'K1', AMBER],
            [CR.k2, 'K2', CORAL],
          ] as [number[], string, Mat][]
        )
          .map(
            ([b, n, m], j) =>
              tag([-300, -90 + j * 85, 14], n, { size: 18 }) +
              strip(
                b.slice(0, 10).map((v) => v.toString(16).padStart(2, '0')),
                30,
                -90 + j * 85,
                m,
                { w: 46, show: (i) => t > 0.2 + j * 0.8 + i * 0.05 },
              ),
          )
          .join(''),
      }),
      floor,
    ),
    calc(
      'A real AES-CMAC',
      `The message is ${CM.length} bytes, so the last block is ${CR.full ? 'complete' : 'padded and uses ‹K_2›'}. These are the chaining values after each AES call.`,
      [
        `Tag = ${toHexs(CR.out)}.`,
        'CMAC is a NIST standard (SP 800-38B) for AES and triple DES.',
        'Handy when a device already has AES hardware.',
      ],
      () => [
        ...CR.chain.slice(0, -1).map((c, i): [string, string, ''] => [`block ${i + 1}`, toHexs(c.slice(0, 7)) + '…', '']),
        ['last block', toHexs(CR.out.slice(0, 7)) + '…', 'answer'],
      ],
      [140, 250],
    ),
  ],
};
export default lesson;
