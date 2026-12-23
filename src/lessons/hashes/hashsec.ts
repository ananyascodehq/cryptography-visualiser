import type { Lesson } from '../../course/lesson.ts';
import { ALICE_BOB_EVE } from '../../draw/common.ts';
import { AMBER, block, BLUE, CORAL, ease, fit, flat, pawn, slab, type Spot, stack, tag, TEAL } from '../../draw/props.ts';
import { boardFloor, look } from '../../draw/scenes/board.ts';
import { beat } from '../../draw/scenes/people.ts';
import { pillars } from '../../draw/scenes/pillars.ts';
import { step } from '../../draw/scenes/step.ts';
import { range } from '../../lib/range.ts';

export const shared = (n: number, days = 365) => 1 - range(n).reduce((p, i) => (p * (days - i)) / days, 1);

const DAYS = [12, 201, 45, 330, 87, 154, 290, 9, 118, 243, 61, 175, 302, 28, 219, 140, 356, 73, 268, 96, 187, 311, 45];

const lesson: Lesson = {
  start: { n: '23', pick: '-' },
  inputs: [{ name: 'n', label: 'People', options: () => ['10', '23', '40', '60'].map((v) => [v, v]) }],
  steps: [
    step(
      'The birthday paradox',
      'In a group of 23 people, two share a birthday with probability 50.7%. What matters is the number of pairs, ‹23 × 22/2 = 253›, not the number of people.',
      ['The chance is 50.7% with 23 people.', 'Why so few: 23 people make 253 pairs.'],
      3.6,
      (t) => ({
        cam: fit(-340, -190, 680, 400, 60),
        art: stack(
          DAYS.map((d, i): [Spot, string] => {
            const p: Spot = [((i % 8) - 3.5) * 78, (Math.floor(i / 8) - 1) * 120],
              hit = d === 45 && t > 2.9;
            return [
              p,
              t > 0.1 + i * 0.11
                ? `<g transform="translate(0 ${(-40 * (1 - ease(t, 0.1 + i * 0.11, 0.4))).toFixed(1)})">${pawn(p, hit ? CORAL : BLUE)}${flat(p[0] + 2, p[1] + 44, 0, 20, String(d), hit ? '#C8321C' : undefined)}</g>`
                : '',
            ];
          }),
        ),
      }),
      () => slab(-340, -190, 680, 400),
    ),
    step(
      'Collision probability',
      (s) =>
        `With ${s.n} people the probability is ${Math.round(shared(+s.n) * 100)}%. For a hash with ‹2^n› outputs, a collision becomes likely after about ‹2^{n/2}› random messages.`,
      (s) => [
        `P(365, ${s.n}) = ${shared(+s.n).toFixed(3)}.`,
        'For a hash with 2^n outputs, about 2^(n/2) messages give a 50% chance of a collision.',
        'So a 64-bit hash falls after about 2^32 tries.',
      ],
      3,
      (t, s) => ({
        cam: fit(-340, -90, 680, 190, 190),
        art:
          range(30)
            .map((i) => {
              const n = (i + 1) * 2 + (i === 10 ? 1 : 0),
                v = shared(n),
                hit = Math.abs(n - +s.n) <= 1;
              return block([(i - 14.5) * 21, 0], '', hit ? TEAL : v > 0.5 ? CORAL : AMBER, {
                w: 18,
                d: 60,
                h: Math.max(1, v * 180 * ease(t, 0.2 + i * 0.06, 0.6)),
              });
            })
            .join('') + tag([0, 90], 'people: 2 to 60', { size: 17 }),
      }),
      () => slab(-340, -90, 680, 190),
    ),
    beat(
      ALICE_BOB_EVE,
      'Birthday attack on signatures',
      'Eve writes about ‹2^{n/2}› versions of a fair contract and as many of a fake one, and looks for two with the same digest. Alice’s signature on the fair one is then valid on the other.',
      [
        'Yuval’s birthday attack. Work: 2^(n/2) versions of each.',
        'Small changes such as an extra space make new versions.',
        'Cure: a hash long enough that 2^(n/2) is out of reach.',
      ],
      {
        send: [
          ['E', 'A', 'msg:Fair contract'],
          ['A', 'E', 'doc:Signed hash'],
          ['E', 'B', 'bad:Fraud, same hash'],
        ],
      },
    ),
    step(
      'Choosing a digest length',
      'Collision resistance is at most half the digest length. MD5 offers 64 bits at best, and SHA-256 offers 128. MD5 and SHA-1 have both been broken in practice.',
      [
        'Brute force: preimage 2^n, second preimage 2^n, collision 2^(n/2).',
        'SHA-1 was meant to cost 2^80. A real collision was found in 2017 with about 2^63 work.',
      ],
      2.6,
      (t) =>
        look(
          [
            ['Hash', 'Bits', 'Collision'],
            ['MD5', '128', 'broken'],
            ['SHA-1', '160', 'broken'],
            ['SHA-256', '256', '2^128'],
            ['SHA-512', '512', '2^256'],
          ],
          {
            w: [130, 80, 190],
            h: 42,
            show: (r) => t > 0.2 + r * 0.45,
            hi: (r, c) => (!r ? BLUE : c === 2 ? (r < 3 ? CORAL : TEAL) : null),
          },
        ),
      boardFloor,
    ),
    pillars(
      'Attacks on a MAC',
      'An attacker can search for the key or forge a tag directly. The cheaper of the two sets the security level. Click each one.',
      [
        'Effort is min(2^k, 2^n) for a k-bit key and n-bit tag.',
        'Attacks on a MAC need message and tag pairs, so they cannot be done alone at home.',
        'Both should be at least 128 bits.',
      ],
      [
        { name: 'Key search', text: 'try every key on a known message and tag. About 2^k tries for k bits.', mat: CORAL, tall: 80 },
        { name: 'Tag forgery', text: 'send a fake message with a random tag. About 2^n tries for n bits.', mat: AMBER, tall: 80 },
        {
          name: 'Cryptanalysis',
          text: 'exploit the structure of the algorithm. An ideal MAC needs at least brute-force effort.',
          mat: BLUE,
          tall: 80,
        },
      ],
    ),
  ],
};
export default lesson;
