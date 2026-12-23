import type { Lesson } from '../../course/lesson.ts';
import { bytes, sha512, toHexs } from '../../crypto/hashes.ts';
import { floor, FLOOR_CAM, PALE } from '../../draw/common.ts';
import { AMBER, block, BLUE, CORAL, NAVY, TEAL, WHITE } from '../../draw/props.ts';
import { type Flow, flowStep } from '../../draw/scenes/flow.ts';
import { pillars } from '../../draw/scenes/pillars.ts';
import { step } from '../../draw/scenes/step.ts';
import { strip } from '../../draw/scenes/strip.ts';
import { MSG, short } from './shared.ts';
import { range } from '../../lib/range.ts';

const bits = (b: number[]) => b.flatMap((v) => range(8).map((k) => (v >> (7 - k)) & 1));

export const xorHash = (b: number[]) => range(4).map((i) => b.filter((_, k) => k % 4 === i).reduce((a, v) => a ^ v, 0));

const FUN: Flow = {
  area: [-330, -130, 660, 300],
  leg: 1.2,
  nodes: { M: [-220, 0, 'Any length', WHITE, 170, 120], H: [20, 0, 'Hash', NAVY, 130, 100], O: [220, 0, '512 bits', TEAL, 110] },
  edges: [
    ['M', 'H'],
    ['H', 'O'],
  ],
};

const MD: Flow = {
  area: [-390, -160, 780, 330],
  leg: 1,
  nodes: {
    IV: [-330, 40, 'IV', AMBER, 60],
    a: [-190, 40, 'f', NAVY, 80],
    b: [-20, 40, 'f', NAVY, 80],
    c: [150, 40, 'f', NAVY, 80],
    A: [-190, -90, 'Block 1', WHITE],
    B: [-20, -90, 'Block 2', WHITE],
    C: [150, -90, 'Block 3', WHITE],
    O: [310, 40, 'Hash', TEAL, 80],
  },
  edges: [
    ['IV', 'a'],
    ['A', 'a'],
    ['a', 'b'],
    ['B', 'b'],
    ['b', 'c'],
    ['C', 'c'],
    ['c', 'O'],
  ],
};

const grid = (a: number[], b: number[], t: number, x0: number) =>
  a
    .slice(0, 64)
    .map((v, i) => {
      const on = t > 0.3 + i * 0.015,
        d = v !== b[i];
      return on
        ? block([x0 + ((i % 8) - 3.5) * 32, (Math.floor(i / 8) - 3.5) * 32], String(v), d ? CORAL : v ? BLUE : PALE, {
            w: 28,
            h: d ? 20 : 10,
          })
        : '';
    })
    .join('');

const lesson: Lesson = {
  start: { m: MSG[1], pick: '-' },
  steps: [
    flowStep(
      'Fixed-size digest',
      'A hash takes a message M of any length and gives a digest of fixed length: ‹h = H(M)›. There is no key. There are more messages than digests, so some messages must share one. That is a collision.',
      [
        'h = H(M). There is no key.',
        'Used in MACs, signatures, password files and checking for changes.',
        'It is a many-to-one function, so collisions must exist.',
      ],
      FUN,
      [{ path: ['M', 'H', 'O'], labels: ['message', '...', short(sha512(bytes('message')).out, 3)], mat: AMBER, w: 100 }],
    ),
    step(
      'A weak hash: column XOR',
      'XOR the message together in 32-bit blocks. It catches accidental errors, but swapping two blocks leaves the digest unchanged, so forging is trivial.',
      [
        `"${MSG[0]} " gives ${toHexs(xorHash(bytes(MSG[0] + ' ')))}.`,
        '‹C_i = b_{i1} ⊕ b_{i2} ⊕ … ⊕ b_{im}›.',
        'Good for catching accidents, useless against an attacker.',
      ],
      3.4,
      (t) => {
        const m = MSG[0] + ' ',
          h = xorHash(bytes(m));
        return {
          cam: FLOOR_CAM,
          art:
            range(3)
              .map((r) =>
                strip([...m.slice(r * 4, r * 4 + 4)], 0, -115 + r * 60, (i) => (t > 1.4 + i * 0.35 && t < 1.8 + i * 0.35 ? AMBER : WHITE), {
                  w: 54,
                  show: () => t > 0.2 + r * 0.3,
                }),
              )
              .join('') +
            strip(
              h.map((v) => v.toString(16).padStart(2, '0')),
              0,
              100,
              TEAL,
              { w: 54, show: (i) => t > 1.7 + i * 0.35 },
            ),
        };
      },
      floor,
    ),
    step(
      'Avalanche in SHA-512',
      (s) => {
        const a = bits(sha512(bytes(MSG[0])).out),
          b = bits(sha512(bytes(s.m)).out);
        return `Compare SHA-512 of "${MSG[0]}" and "${s.m}". ${a.filter((v, i) => v !== b[i]).length} of the 512 output bits differ (red). For unrelated digests you would expect about 256.`;
      },
      [
        'This is the avalanche effect again.',
        'About half of the bits should change for any change to the message.',
        'Shown: the first 64 bits of real SHA-512.',
      ],
      2.4,
      (t, s) => {
        const a = bits(sha512(bytes(MSG[0])).out),
          b = bits(sha512(bytes(s.m)).out);
        return { cam: FLOOR_CAM, art: grid(a, a, t, -165) + grid(b, a, t - 0.5, 165) };
      },
      floor,
    ),
    pillars(
      'Three security properties',
      'A cryptographic hash function has to resist three attacks, from hardest to easiest. Click each one.',
      [
        'Also needed: any input size, fixed output, easy to compute, output looks random.',
        'A collision-resistant hash is also second-preimage resistant.',
        'Work for n bits: 2^n, 2^n and 2^(n/2).',
      ],
      [
        { name: 'Preimage', text: 'one-way: given h, it is infeasible to find any x with H(x) = h.', mat: BLUE, tall: 60 },
        {
          name: 'Second preimage',
          text: 'weak collision resistance: given x, it is infeasible to find y ≠ x with H(y) = H(x).',
          mat: TEAL,
          tall: 90,
        },
        {
          name: 'Collision',
          text: 'strong collision resistance: it is infeasible to find any pair x ≠ y with H(x) = H(y).',
          mat: CORAL,
          tall: 120,
        },
      ],
    ),
    flowStep(
      'Merkle-Damgård construction',
      'Split the padded message into blocks. A compression function f takes the result so far and the next block, and gives a new result. The last result is the digest. MD5, SHA-1 and SHA-2 all work this way.',
      [
        'This is the Merkle-Damgård design. f is the compression function.',
        'CV_i = f(CV_(i−1), Y_(i−1)). IV = CV_0.',
        'If f is collision resistant, so is the whole hash.',
        'The message is padded, and its length is added at the end.',
      ],
      MD,
      [
        { path: ['IV', 'a', 'b', 'c', 'O'], labels: ['IV', 'IV', 'CV1', 'CV2', 'h'], mat: AMBER },
        ...['A', 'B', 'C'].map((k, i) => ({ path: [k, 'abc'[i]], labels: ['Y' + i], mat: WHITE, at: 0.4 + i })),
      ],
    ),
  ],
};
export default lesson;
