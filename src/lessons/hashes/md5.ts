import type { Lesson, State } from '../../course/lesson.ts';
import { bytes, md5, toHexs } from '../../crypto/hashes.ts';
import { floor, FLOOR_CAM, PALE } from '../../draw/common.ts';
import { AMBER, block, BLUE, clamp, CORAL, fit, NAVY, tag, TEAL, WHITE } from '../../draw/props.ts';
import { type Flow, flowStep } from '../../draw/scenes/flow.ts';
import { packet } from '../../draw/scenes/packet.ts';
import { step } from '../../draw/scenes/step.ts';
import { strip } from '../../draw/scenes/strip.ts';
import { MSG, msgs } from './shared.ts';
import { range } from '../../lib/range.ts';

const h8 = (v: number) => v.toString(16).padStart(8, '0');

const M5: Flow = {
  area: [-390, -190, 780, 390],
  leg: 0.9,
  nodes: {
    A: [-310, -120, 'A', WHITE, 60, 50],
    g: [-310, 10, 'g(B,C,D)', AMBER, 120, 50],
    p: [-170, -120, 'add', BLUE, 70, 50],
    W: [-50, 30, 'Word', TEAL, 80, 50],
    q: [-50, -120, 'add', BLUE, 70, 50],
    K: [70, 30, 'T_i', TEAL, 100, 50],
    r: [70, -120, 'add', BLUE, 70, 50],
    s: [180, -120, '<<< s', NAVY, 70, 50],
    u: [270, -120, 'add', BLUE, 60, 50],
    O: [320, 40, 'New B', CORAL, 100, 50],
  },
  edges: [
    ['A', 'p'],
    ['g', 'p'],
    ['p', 'q'],
    ['W', 'q'],
    ['q', 'r'],
    ['K', 'r'],
    ['r', 's'],
    ['s', 'u'],
    ['u', 'O'],
  ],
};

const run5 = (s: State) => md5(bytes(s.m));

const lesson: Lesson = {
  start: { m: MSG[0] },
  inputs: [msgs],
  steps: [
    packet(
      'Padding',
      'Append a 1 bit, then zeros until the length is ‹448 mod 512›, then the original length as a 64-bit little-endian integer.',
      [
        'Pad until the length is 448 mod 512. Always add at least 1 bit.',
        'Then append the original length as 64 bits, lowest byte first.',
        'Designed by Ron Rivest in 1991. Output 128 bits.',
      ],
      [['M', 'Message', WHITE, 260]],
      [
        ['M', 'Message', WHITE, 260],
        ['P', '100…0', AMBER, 130],
        ['L', 'Length', TEAL, 100],
      ],
      [{ from: 'M', to: 'L', label: 'a multiple of 512 bits', mat: BLUE }],
    ),
    step(
      'Initialise the buffer',
      'Four 32-bit registers A, B, C and D hold the 128-bit state. Their initial values are fixed constants, stored little-endian.',
      [
        'A: 67452301. B: efcdab89. C: 98badcfe. D: 10325476.',
        'Stored lowest byte first: 01 23 45 67, 89 ab cd ef, fe dc ba 98, 76 54 32 10.',
        'Together they hold the 128-bit hash as it grows.',
      ],
      2.6,
      (t) => ({
        cam: FLOOR_CAM,
        art: ['01 23 45 67', '89 ab cd ef', 'fe dc ba 98', '76 54 32 10']
          .map(
            (r, j) =>
              tag([-230, -110 + j * 72, 14], 'ABCD'[j], { size: 20 }) +
              strip(r.split(' '), 20, -110 + j * 72, [AMBER, BLUE, TEAL, CORAL][j], { w: 58, show: (i) => t > 0.2 + (j * 4 + i) * 0.12 }),
          )
          .join(''),
      }),
      floor,
    ),
    flowStep(
      'One step',
      '‹B = B + ((A + g(B, C, D) + X_k + T_i) <<< s)›, with all additions mod ‹2^32›. Then the registers rotate roles.',
      [
        'B = B + ((A + g(B, C, D) + X[k] + T[i]) <<< s).',
        'Then A takes D, D takes C, C takes the old B.',
        '‹T_i = ⌊2^32 × |sin i|⌋›, with ‹i› in radians.',
      ],
      M5,
      [
        { path: ['A', 'p', 'q', 'r', 's', 'u', 'O'], labels: ['A', 'A', '+', '+', '+', '<<<', 'B'], mat: AMBER },
        { path: ['g', 'p'], labels: ['g'], mat: AMBER },
        { path: ['W', 'q'], labels: ['X'], mat: TEAL, at: 1.3 },
        { path: ['K', 'r'], labels: ['T'], mat: TEAL, at: 2.2 },
      ],
    ),
    step(
      'Four rounds of 16 steps',
      'Each 512-bit block goes through 64 steps. Each round uses its own Boolean function, message word order and shift amounts.',
      ['Round 1: F = (B ∧ C) ∨ (¬B ∧ D).', 'Round 2: G = (B ∧ D) ∨ (C ∧ ¬D).', 'Round 3: H = B ⊕ C ⊕ D.', 'Round 4: I = C ⊕ (B ∨ ¬D).'],
      4,
      (t, s) => {
        const q = run5(s).steps,
          k = Math.round(clamp((t - 0.3) / 3.2) * 64);
        return {
          cam: fit(-340, -150, 680, 310, 60),
          art:
            range(64)
              .map((i) =>
                block(
                  [((i % 16) - 7.5) * 40, (Math.floor(i / 16) - 1.5) * 44 - 30],
                  '',
                  i < k ? [AMBER, BLUE, TEAL, CORAL][i >> 4] : PALE,
                  { w: 34, h: i === k - 1 && k < 64 ? 40 : 14 },
                ),
              )
              .join('') +
            tag([-60, 118, 0], `step ${k}`, { size: 18 }) +
            tag([150, 118, 0], `B = ${h8(q[k][1])}`, { size: 18 }),
        };
      },
      floor,
    ),
    step(
      'Output',
      (s) =>
        `Add the block’s starting values to A, B, C and D. For "${s.m}" the digest starts ${toHexs(run5(s).out.slice(0, 4))}. MD5 collisions take seconds to find, so never use it for security.`,
      (s) => [
        `MD5("${s.m}") = ${toHexs(run5(s).out)}.`,
        'MD5 is broken: two different files with the same MD5 can be made in seconds.',
        'Never use it for signatures or passwords.',
        'MD5 is little-endian. SHA is big-endian.',
      ],
      2.4,
      (t, s) => ({
        cam: FLOOR_CAM,
        art: range(4)
          .map((j) =>
            strip(
              run5(s)
                .out.slice(j * 4, j * 4 + 4)
                .map((v) => v.toString(16).padStart(2, '0')),
              0,
              -110 + j * 72,
              TEAL,
              { w: 62, show: (i) => t > 0.2 + (j * 4 + i) * 0.1 },
            ),
          )
          .join(''),
      }),
      floor,
    ),
  ],
};
export default lesson;
