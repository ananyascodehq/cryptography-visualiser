import type { Lesson, State } from '../../course/lesson.ts';
import { bytes, hmac, toHexs } from '../../crypto/hashes.ts';
import { ALICE_BOB_EVE, floor, FLOOR_CAM } from '../../draw/common.ts';
import { AMBER, BLUE, CORAL, type Mat, NAVY, tag, TEAL, WHITE } from '../../draw/props.ts';
import { calc } from '../../draw/scenes/board.ts';
import { type Flow, flowStep } from '../../draw/scenes/flow.ts';
import { beat } from '../../draw/scenes/people.ts';
import { pillars } from '../../draw/scenes/pillars.ts';
import { step } from '../../draw/scenes/step.ts';
import { strip } from '../../draw/scenes/strip.ts';
import { MSG } from './shared.ts';

const HF: Flow = {
  area: [-390, -190, 780, 400],
  leg: 1,
  nodes: {
    k: [-320, -30, 'Key', AMBER, 70],
    i: [-190, -120, '⊕ 36', NAVY, 90, 50],
    o: [-190, 90, '⊕ 5c', NAVY, 90, 50],
    h1: [-20, -120, 'Hash', NAVY, 100],
    m: [-20, -10, 'Message', WHITE, 100, 46],
    h2: [140, 90, 'Hash', NAVY, 100],
    t: [310, 90, 'Tag', TEAL, 90],
  },
  edges: [
    ['k', 'i'],
    ['k', 'o'],
    ['i', 'h1'],
    ['m', 'h1'],
    ['h1', 'h2'],
    ['o', 'h2'],
    ['h2', 't'],
  ],
};

const HM = (s: State) => hmac(bytes(s.k), bytes(MSG[0]));

const lesson: Lesson = {
  start: { k: 'secret' },
  inputs: [{ name: 'k', label: 'Key', options: () => ['secret', 'Secret', 'letmein'].map((v) => [v, v]) }],
  steps: [
    beat(
      ALICE_BOB_EVE,
      'Why not ‹H(K ∥ M)›',
      'The digest of such a hash is also its internal state. Eve can carry on hashing from the tag, add her own text ‹M′› after the message, and get a valid tag without knowing K. This is the length extension attack.',
      ['H(K || M) is open to a length extension attack with MD5, SHA-1 and SHA-2.', 'HMAC fixes this by hashing twice. (RFC 2104)'],
      {
        send: [
          ['A', 'B', 'msg:Pay 100 + tag'],
          ['A', 'E', 'num:Copy of tag'],
          ['E', 'B', 'bad:Extended message'],
        ],
      },
    ),
    flowStep(
      'Nested hashing',
      'Hash the message with one version of the key, then hash that result with another version of the key. The outer hash hides the inner state, so Eve has nothing to extend.',
      [
        'HMAC(K, M) = H[(K⁺ ⊕ opad) || H[(K⁺ ⊕ ipad) || M]].',
        'K⁺ is the key padded with zeros to one block.',
        'ipad = 36 repeated. opad = 5c repeated.',
      ],
      HF,
      [
        { path: ['k', 'i', 'h1', 'h2', 't'], labels: ['K', 'K', 'Si', 'h', 'tag'], mat: AMBER },
        { path: ['m', 'h1'], labels: ['M'], mat: WHITE, at: 1.4 },
        { path: ['k', 'o', 'h2'], labels: ['K', 'K', 'So'], mat: CORAL, at: 1.4 },
      ],
    ),
    step(
      'Inner and outer keys',
      (s) =>
        `Pad "${s.k}" with zeros to one block to get ‹K^+›. XOR with ipad (0x36…) and opad (0x5c…) derives two keys that differ in half of their bits.`,
      ['Shown: the first 10 bytes of real values.', 'A key longer than a block is hashed first.'],
      3,
      (t, s) => {
        const h = HM(s);
        return {
          cam: FLOOR_CAM,
          art: (
            [
              [h.k, 'Key', AMBER],
              [h.si, 'Inner', BLUE],
              [h.so, 'Outer', CORAL],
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
        };
      },
      floor,
    ),
    calc(
      'A real tag',
      (s) => `HMAC-SHA-512 of "${MSG[0]}" under the key "${s.k}". Change the key by one letter and the tag is completely different.`,
      (s) => [
        `HMAC-SHA-512 = ${toHexs(HM(s).out.slice(0, 16))}…`,
        'It works with any hash. You can swap in a better one later.',
        'It is almost as fast as the hash alone for long messages.',
        'Used in TLS and IPsec.',
      ],
      (s) => {
        const h = HM(s);
        return [
          ['message', MSG[0], 'given'],
          ['key', s.k, 'given'],
          ['inner hash', toHexs(h.inner.slice(0, 6)) + '…', ''],
          ['tag', toHexs(h.out.slice(0, 6)) + '…', 'answer'],
        ];
      },
      [130, 240],
    ),
    pillars(
      'Security of HMAC',
      'The security of HMAC can be proved from assumptions about the underlying compression function. Click each point.',
      [
        'To break HMAC you must find the hash output with a random secret start value, or collisions with a secret start value.',
        'So even HMAC-MD5 is not directly broken by MD5 collisions, but new systems should not use it.',
      ],
      [
        { name: 'Key search', text: '2^k tries for k bits of key.', mat: AMBER, tall: 80 },
        {
          name: 'Birthday attack',
          text: 'needs about 2^(n/2) message and tag pairs under the same key, so it cannot be done offline.',
          mat: CORAL,
          tall: 80,
        },
        { name: 'Replaceable hash', text: 'if the hash function is broken, replace it and keep the construction.', mat: TEAL, tall: 80 },
      ],
    ),
  ],
};
export default lesson;
