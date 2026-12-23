import type { Lesson } from '../../course/lesson.ts';
import { des, DES_S, toBits, toHex, xorb } from '../../crypto/ciphers.ts';
import { AMBER, block, BLUE, CORAL, ease, fit, flat, NAVY, slab, tag, TEAL, WHITE } from '../../draw/props.ts';
import { boardFloor, look } from '../../draw/scenes/board.ts';
import { type Flow, flowStep } from '../../draw/scenes/flow.ts';
import { pillars } from '../../draw/scenes/pillars.ts';
import { step } from '../../draw/scenes/step.ts';
import { FEIS } from './shared.ts';
import { range } from '../../lib/range.ts';

const DP = toBits('02468aceeca86420'),
  DK = toBits('0f1571c947d9e859'),
  D1 = des(DP, DK),
  D2 = des(
    DP.map((b, i) => (i === 3 ? b ^ 1 : b)),
    DK,
  );

export const desChange = D1.rounds.map((r, i) => xorb([...r.l, ...r.r], [...D2.rounds[i].l, ...D2.rounds[i].r]).reduce((a, b) => a + b, 0));

const R = (i: number) => [toHex(D1.rounds[i].l), toHex(D1.rounds[i].r)];

const DFLOW: Flow = {
  area: [-330, -180, 660, 420],
  leg: 1.1,
  nodes: {
    L: [-240, -100, 'L0', WHITE, 90],
    R: [-240, 100, 'R0', WHITE, 90],
    F: [-30, 0, 'F', NAVY, 80],
    K: [-30, -130, 'K1', AMBER, 70, 50],
    X: [130, -100, '⊕'],
    NL: [260, 100, 'L1', TEAL, 90],
    NR: [260, -100, 'R1', TEAL, 90],
  },
  edges: FEIS.edges,
};

const FFLOW: Flow = {
  area: [-390, -160, 790, 330],
  leg: 0.9,
  nodes: {
    R: [-330, 0, '32 bits', WHITE, 90],
    E: [-200, 0, 'E', NAVY, 100],
    X: [-85, 0, '⊕'],
    K: [-85, -110, 'Key', AMBER, 70, 50],
    S: [40, 0, '8 S-boxes', NAVY, 120],
    P: [180, 0, 'P', NAVY, 100],
    O: [320, 0, '32 bits', TEAL, 90],
  },
  edges: [
    ['R', 'E'],
    ['E', 'X'],
    ['K', 'X'],
    ['X', 'S'],
    ['S', 'P'],
    ['P', 'O'],
  ],
};

const lesson: Lesson = {
  steps: [
    flowStep(
      'One Feistel round',
      'DES is a 16-round Feistel cipher on 64-bit blocks with a 56-bit key. These are real round 1 values from the worked example.',
      [
        'Block 64 bits, key 56 bits (64 with parity bits), 16 rounds.',
        'The block is shuffled first by the initial permutation IP.',
        `L0 = ${R(0)[0]}, R0 = ${R(0)[1]}, so L1 = ${R(1)[0]}, R1 = ${R(1)[1]}.`,
      ],
      DFLOW,
      [
        { path: ['R', 'F', 'X'], labels: [R(0)[1], R(0)[1], 'F'], mat: CORAL, at: 0.6 },
        { path: ['K', 'F'], labels: ['K1'], mat: AMBER, at: 0.6 },
        { path: ['L', 'X', 'NR'], labels: [R(0)[0], R(0)[0], R(1)[1]], mat: AMBER, at: 1.8 },
        { path: ['R', 'NL'], labels: [R(0)[1], R(1)[0]], mat: WHITE, at: 2.8 },
      ],
    ),
    flowStep(
      'The round function F',
      'Expand the right half from 32 bits to 48 (E), XOR the 48-bit round key, shrink back to 32 bits with eight S-boxes (S), then permute (P). In short, ‹F(R, K) = P(S(E(R) ⊕ K))›.',
      [
        'F(R, K) = P(S(E(R) ⊕ K)).',
        'E repeats 16 of the bits to get 48.',
        'Each S-box takes 6 bits and gives 4.',
        'P spreads each box’s output over the next round.',
      ],
      FFLOW,
      [
        { path: ['R', 'E', 'X', 'S', 'P', 'O'], labels: ['32', '48', '48', '32', '32', '32'], mat: CORAL },
        { path: ['K', 'X'], labels: ['48'], mat: AMBER, at: 1.3 },
      ],
    ),
    step(
      'Reading an S-box',
      'Input 011001: the outer bits 01 give row 1, the inner bits 1100 give column 12. ‹S_1› returns 9, which is 1001.',
      [
        'Row: first and last bits. Column: middle 4 bits. Both count from 0.',
        '‹S_1›, row 1, column 12 holds 9.',
        'The S-boxes are the only non-linear part of DES, and the source of its strength.',
      ],
      3.4,
      (t) => {
        const v = range(4).map((r) => range(16).map((c) => String(DES_S[0][r * 16 + c])));
        return look([['', ...range(16).map(String)], ...v.map((r, i) => [String(i), ...r])], {
          w: Array(17).fill(29),
          h: 40,
          size: 17,
          hi: (r, c) =>
            r === 2 && c === 13 && t > 2.4
              ? TEAL
              : (r === 2 && t > 0.8 && c) || (c === 13 && t > 1.6 && r)
                ? AMBER
                : !r || !c
                  ? BLUE
                  : null,
        });
      },
      boardFloor,
    ),
    step(
      'All 16 rounds',
      'The key schedule supplies a new 48-bit subkey each round. ‹R_{i−1}› always becomes ‹L_i›. The final ciphertext is da02ce3a89ecac3b.',
      [
        'Plaintext 02468aceeca86420, key 0f1571c947d9e859, ciphertext da02ce3a89ecac3b.',
        'Key schedule: PC-1, split into two 28-bit halves, rotate by 1 or 2, then PC-2 picks 48 bits.',
        'Rotate by 1 in rounds 1, 2, 9 and 16. By 2 in the others.',
      ],
      5,
      (t) =>
        look(
          [
            ['round', 'L_i', 'R_i', 'round', 'L_i', 'R_i'],
            ...range(8).map((i) => [String(i + 1), ...R(i + 1), String(i + 9), ...R(i + 9)]),
          ],
          {
            w: [54, 104, 104, 54, 104, 104],
            h: 32,
            size: 16,
            show: (r, c) => !r || t > 0.2 + (r - 1 + (c > 2 ? 8 : 0)) * 0.28,
            hi: (r, c) => (!r || c % 3 === 0 ? BLUE : r === 8 && c > 3 && t > 4.6 ? TEAL : null),
          },
        ),
      boardFloor,
    ),
    step(
      'The avalanche effect',
      'Flip one plaintext bit and encrypt again. The two states soon differ in about half of their 64 bits, which is what good diffusion looks like.',
      [
        `Bits that differ after rounds 1 to 16: ${desChange.slice(1).join(', ')}.`,
        'This is the avalanche effect. DES shows a strong one.',
        'The same happens if one key bit changes.',
      ],
      3.6,
      (t) => ({
        cam: fit(-340, -90, 680, 190, 120),
        art:
          desChange
            .map((v, i) => {
              const x = (i - 8) * 38;
              return (
                block([x, 0], '', v > 24 ? CORAL : AMBER, { w: 32, h: Math.max(1, v * 4 * ease(t, 0.2 + i * 0.15, 0.6)) }) +
                (t > 0.6 + i * 0.15 ? flat(x, 34, 0, 16, String(v)) : '')
              );
            })
            .join('') + tag([-150, 130], 'bits that differ, start to round 16', { size: 17 }),
      }),
      () => slab(-340, -90, 680, 190),
    ),
    pillars(
      'Security of DES',
      'The structure held up well. The 56-bit key did not. Click each attack.',
      [
        '56 bits = 7.2 × 10^16 keys.',
        'Replaced by triple DES, then by AES in 2001.',
        'Differential cryptanalysis needs 2^47 chosen plaintexts; linear needs 2^43 known plaintexts.',
      ],
      [
        { name: 'Short key', text: '56 bits. In 1998 the EFF’s Deep Crack recovered a key in under three days.', mat: CORAL },
        {
          name: 'Differential',
          text: 'tracks how input differences propagate. Needs 2^47 chosen plaintexts. The S-boxes were designed to resist it.',
          mat: AMBER,
        },
        { name: 'Linear', text: 'approximates the S-boxes with linear equations. Needs 2^43 known plaintexts.', mat: AMBER },
        { name: 'Timing', text: 'derives key bits from decryption time. DES is fairly resistant.', mat: TEAL },
      ],
      'why',
    ),
  ],
};
export default lesson;
