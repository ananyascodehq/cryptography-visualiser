import type { Lesson } from '../../course/lesson.ts';
import { trace } from '../../crypto/aes.ts';
import { AMBER, clamp, fit, iso, NAVY, poly, slab, TEAL, WHITE } from '../../draw/props.ts';
import { type Flow, flowStep, type Token } from '../../draw/scenes/flow.ts';
import { step } from '../../draw/scenes/step.ts';
import { AK } from './shared.ts';
import { range } from '../../lib/range.ts';

const PX = 32,
  PY = 16;

// each run of 4 pixels in a row is one 16-byte block
const art = range(PX * PY).map((i) => {
  const x = i % PX,
    y = Math.floor(i / PX),
    body = Math.hypot((x - 15.5) / 9, (y - 8.5) / 6.4) < 1,
    hoop = Math.abs(Math.hypot(x - 15.5, (y - 4) * 1.5) - 6) < 1.2 && y < 4,
    hole = Math.hypot(x - 15.5, (y - 8) * 1.4) < 2.4;
  return hole ? 1 : body || hoop ? 2 : 0;
});

const chunks = range((PX * PY) / 4).map((b) => range(16).map((k) => art[b * 4 + (k >> 2)] * 80));

const enc = (b: number[]) => trace(b, AK).after[10];

export const ecb = chunks.map(enc);

export const cbc = chunks.reduce<number[][]>((o, b) => {
  const prev = o.at(-1) ?? Array(16).fill(7);
  o.push(enc(b.map((v, i) => v ^ prev[i])));
  return o;
}, []);

const cbcPic = (c: number[][] | null, from: number[][] | null, u: number, x0: number) =>
  range(PX * PY)
    .map((i) => {
      const b = i >> 2,
        k = (i & 3) * 4,
        x = i % PX,
        y = Math.floor(i / PX),
        now = b / chunks.length < u,
        src = now && c ? c : from;
      const f = src
        ? '#' +
          src[b]
            .slice(k, k + 3)
            .map((v) => (70 + ((v * 0.72) | 0)).toString(16).padStart(2, '0'))
            .join('')
        : ['#EEF3F9', '#14233F', '#FFB62E'][art[i]];
      const X = x0 + x * 9,
        Y = y * 9 - 72;
      return poly(
        [
          [X, Y],
          [X + 9.4, Y],
          [X + 9.4, Y + 9.4],
          [X, Y + 9.4],
        ].map((q) => iso(q[0], q[1], 0)),
        f,
      );
    })
    .join('');

const PF = () => slab(-340, -110, 680, 220),
  PCAM = fit(-340, -110, 680, 220, 10);

const modeFlow = (
  n: number,
  x: (i: number) => number,
  link: (i: number) => [string, string][],
  node: (i: number) => Flow['nodes'],
): Flow => ({ area: [-340, -170, 680, 380], leg: 0.9, nodes: Object.assign({}, ...range(n).map(node)), edges: range(n).flatMap(link) });

const mx = (i: number) => (i - 1) * 200;

const ECBF = modeFlow(
  3,
  mx,
  (i) => [
    [`p${i}`, `e${i}`],
    [`e${i}`, `c${i}`],
  ],
  (i) => ({
    [`p${i}`]: [mx(i), -110, `P_${i + 1}`, WHITE, 80, 50],
    [`e${i}`]: [mx(i), 0, 'E', NAVY, 100, 50],
    [`c${i}`]: [mx(i), 110, `C${i + 1}`, TEAL, 80, 50],
  }),
);

const CBCF = modeFlow(
  3,
  mx,
  (i) => [
    [`p${i}`, `x${i}`],
    [`x${i}`, `e${i}`],
    [`e${i}`, `c${i}`],
    ...(i ? [[`c${i - 1}`, `x${i}`] as [string, string]] : [['iv', 'x0'] as [string, string]]),
  ],
  (i) =>
    ({
      ...(i ? {} : { iv: [-300, -60, 'IV', AMBER, 54, 44] }),
      [`p${i}`]: [mx(i), -140, `P_${i + 1}`, WHITE, 80, 44],
      [`x${i}`]: [mx(i), -60, '⊕'],
      [`e${i}`]: [mx(i), 30, 'E', NAVY, 100, 50],
      [`c${i}`]: [mx(i), 130, `C${i + 1}`, TEAL, 80, 50],
    }) as Flow['nodes'],
);

const streamF = (feed: 'c' | 'e' | 'ctr'): Flow =>
  modeFlow(
    3,
    mx,
    (i) => [
      [`n${i}`, `e${i}`],
      [`e${i}`, `x${i}`],
      [`p${i}`, `x${i}`],
      [`x${i}`, `c${i}`],
      ...(i && feed !== 'ctr' ? [[feed === 'c' ? `c${i - 1}` : `e${i - 1}`, `n${i}`] as [string, string]] : []),
    ],
    (i) =>
      ({
        [`n${i}`]: [mx(i), -145, feed === 'ctr' ? `count ${i + 1}` : i ? 'last' : 'IV', AMBER, 90, 40],
        [`e${i}`]: [mx(i), -60, 'E', NAVY, 90, 46],
        [`x${i}`]: [mx(i), 40, '⊕'],
        [`p${i}`]: [mx(i) + 84, 40, `P_${i + 1}`, WHITE, 50, 44],
        [`c${i}`]: [mx(i), 135, `C${i + 1}`, TEAL, 80, 46],
      }) as Flow['nodes'],
  );

const streamT = (apart: number): Token[] =>
  range(3).flatMap((i): Token[] => [
    { path: [`n${i}`, `e${i}`, `x${i}`, `c${i}`], labels: ['', '', 'pad', 'C'], mat: AMBER, at: 0.4 + i * apart, w: 50 },
    { path: [`p${i}`, `x${i}`], labels: ['P'], mat: WHITE, at: 1.3 + i * apart },
  ]);

const lesson: Lesson = {
  steps: [
    flowStep(
      'ECB: independent blocks',
      'Each plaintext block ‹P_j› is encrypted on its own under the same key K, giving the ciphertext block ‹C_j = E(K, P_j)›.',
      ['Electronic codebook (ECB). C_j = E(K, P_j).', 'Good for one short value, such as a key.', 'An error in one block does not spread.'],
      ECBF,
      range(3).map((i) => ({ path: [`p${i}`, `e${i}`, `c${i}`], labels: ['P', 'P', 'C'], mat: WHITE, at: 0.4 + i * 0.3 })),
    ),
    step(
      'ECB leaks structure',
      'This is a real image encrypted with AES in ECB mode. Equal plaintext blocks give equal ciphertext blocks, so the padlock is still visible.',
      ['ECB leaks patterns. Never use it for long messages.', 'Blocks can also be swapped or repeated without anyone noticing.'],
      3.6,
      (t) => ({ cam: PCAM, art: cbcPic(ecb, null, clamp((t - 0.4) / 2.6), 20) }),
      () => PF() + cbcPic(null, null, 1, -310),
    ),
    flowStep(
      'CBC: chain the blocks',
      'XOR each plaintext block with the previous ciphertext block, then encrypt: ‹C_j = E(K, P_j ⊕ C_{j−1})›. The first block uses a random IV. Equal blocks no longer look equal.',
      [
        'Cipher block chaining. C_j = E(K, P_j ⊕ C_(j−1)).',
        'Decrypt: P_j = D(K, C_j) ⊕ C_(j−1).',
        'The IV must be unpredictable, but it need not be secret.',
        'A wrong bit in C_j ruins P_j and flips one bit in P_(j+1).',
      ],
      CBCF,
      range(3).flatMap((i): Token[] => [
        { path: [`p${i}`, `x${i}`, `e${i}`, `c${i}`], labels: ['P', 'P', '⊕', 'C'], mat: WHITE, at: 0.4 + i * 2.4 },
        { path: [i ? `c${i - 1}` : 'iv', `x${i}`], labels: [i ? 'C' : 'IV'], mat: i ? TEAL : AMBER, at: 0.4 + i * 2.4 },
      ]),
    ),
    step(
      'The same image in CBC',
      'Same image, same key. The output looks random, because each block now depends on all the plaintext before it.',
      ['Equal plaintext blocks now give different ciphertext blocks.', 'Cost: encryption is sequential. Decryption can run in parallel.'],
      3.6,
      (t) => ({ cam: PCAM, art: cbcPic(cbc, null, clamp((t - 0.4) / 2.6), 20) }),
      () => PF() + cbcPic(ecb, ecb, 1, -310),
    ),
    flowStep(
      'CFB: feed back ciphertext',
      'Encrypt the previous ciphertext block and XOR the result with the plaintext: ‹C_j = P_j ⊕ E(K, C_{j−1})›. The block cipher now works as a stream cipher, and it recovers by itself after an error.',
      [
        'Cipher feedback. C_j = P_j ⊕ E(K, C_(j−1)).',
        'It can work on s bits at a time, such as 8.',
        'Only the encrypt function is needed, even to decrypt.',
      ],
      streamF('c'),
      streamT(2.8),
    ),
    flowStep(
      'OFB: feed back the keystream',
      'Keep encrypting the last output: ‹O_j = E(K, O_{j−1})›. XOR each output with the plaintext: ‹C_j = P_j ⊕ O_j›. The keystream never sees the data, so one wrong bit in transit stays one wrong bit.',
      [
        'Output feedback. O_j = E(K, O_(j−1)), C_j = P_j ⊕ O_j.',
        'Good for noisy links such as satellite.',
        'The IV must never repeat with the same key.',
        'An attacker can flip chosen plaintext bits, so add a MAC.',
      ],
      streamF('e'),
      streamT(2.2),
    ),
    flowStep(
      'CTR: encrypt a counter',
      'Encrypt a counter ‹T_j› and XOR it with the plaintext: ‹C_j = P_j ⊕ E(K, T_j)›. Blocks can be done in any order, or all at once. A counter value must never repeat under one key.',
      [
        'Counter mode. ‹C_j = P_j ⊕ E(K, T_j)›, with ‹T_{j+1} = T_j + 1›.',
        'Fast, can run in parallel, and any block can be read directly.',
        'A counter value must never be used twice with one key.',
        'Used in IPsec and, as part of GCM, in TLS.',
      ],
      streamF('ctr'),
      streamT(0),
    ),
  ],
};
export default lesson;
