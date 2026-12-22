import type { Lesson } from '../../course/lesson.ts';
import { floor, FLOOR_CAM } from '../../draw/common.ts';
import { AMBER, block, BLUE, CORAL, ease, NAVY, tag, TEAL, WHITE } from '../../draw/props.ts';
import { boardFloor, look } from '../../draw/scenes/board.ts';
import { type Flow, flowStep } from '../../draw/scenes/flow.ts';
import { packet, type Part } from '../../draw/scenes/packet.ts';
import { pillars } from '../../draw/scenes/pillars.ts';
import { step } from '../../draw/scenes/step.ts';
import { strip } from '../../draw/scenes/strip.ts';

const SG: Part = ['S', 'Signature', CORAL, 110],
  T0: Part = ['M', 'Message', WHITE, 230];

/** Radix-64: three bytes become four letters. */
const R64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

export const radix64 = (b: number[]) => {
  const v = (b[0] << 16) | (b[1] << 8) | b[2];
  return [18, 12, 6, 0].map((k) => R64[(v >> k) & 63]).join('');
};

const RB = [0x23, 0x5c, 0x91],
  RBITS = RB.map((v) => v.toString(2).padStart(8, '0')).join('');

const TRUST: Flow = {
  area: [-370, -190, 740, 390],
  leg: 1,
  nodes: {
    y: [-280, 0, 'You', BLUE, 90, 60],
    a: [-90, -110, 'Asha', TEAL, 90, 56],
    b: [-90, 0, 'Ben', AMBER, 90, 56],
    c: [-90, 110, 'Cara', AMBER, 90, 56],
    d: [120, -110, 'Dev', TEAL, 90, 56],
    e: [120, 55, 'Elif', TEAL, 90, 56],
    f: [300, 55, 'Finn', CORAL, 90, 56],
  },
  edges: [
    ['y', 'a'],
    ['y', 'b'],
    ['y', 'c'],
    ['a', 'd'],
    ['b', 'e'],
    ['c', 'e'],
    ['e', 'f'],
  ],
};

const lesson: Lesson = {
  start: { pick: '-' },
  steps: [
    pillars(
      'Five services',
      'PGP combines standard algorithms into one package for e-mail and files. Click each service.',
      [
        'Pretty Good Privacy, by Phil Zimmermann, 1991. Now the OpenPGP standard.',
        'Services: authentication, confidentiality, compression, e-mail compatibility, segmentation.',
      ],
      [
        { name: 'Authentication', text: 'hash with SHA, then sign with RSA or DSS.', mat: CORAL, tall: 80 },
        {
          name: 'Confidentiality',
          text: 'CAST-128, IDEA or 3DES under a one-time session key, which is sent with RSA or ElGamal.',
          mat: AMBER,
          tall: 80,
        },
        { name: 'Compression', text: 'ZIP, applied after signing and before encryption.', mat: BLUE, tall: 80 },
        { name: 'Compatibility', text: 'radix-64 conversion of binary data to printable ASCII.', mat: TEAL, tall: 80 },
        { name: 'Segmentation', text: 'split and reassemble messages that exceed the mail size limit.', mat: NAVY, tall: 80 },
      ],
    ),
    packet(
      'Authentication',
      'Hash the message, sign the digest with ‹PR_a›, and prepend the signature: ‹E(PR_a, H(M)) ∥ M›.',
      ['E(PRa, H(M)) || M.', 'Signatures can also be kept in a separate file, called detached.'],
      [T0],
      [SG, T0],
    ),
    packet(
      'Compression',
      'Compress after signing and before encrypting. The signature stays valid on the uncompressed message, and there is less redundancy left for cryptanalysis.',
      [
        'Sign before compressing: you can check the signature later without compressing the same way again.',
        'Compress before encrypting: less to encrypt, and harder to break.',
      ],
      [SG, T0],
      [['Z', 'Compressed', BLUE, 230]],
    ),
    packet(
      'Confidentiality',
      'Encrypt with a one-time session key and encrypt that key under ‹PU_b›: ‹E(PU_b, K_s) ∥ E(K_s, Z(…))›.',
      ['‹E(PU_b, K_s) ∥ E(K_s, Z(E(PR_a, H(M)) ∥ M))›.', 'Session keys are 128 bits (CAST-128 or IDEA) or 168 bits (3DES), in CFB mode.'],
      [['Z', 'Compressed', BLUE, 230]],
      [
        ['K', 'Encrypted key', AMBER, 120],
        ['Z', 'C', NAVY, 230],
      ],
    ),
    step(
      'Radix-64 conversion',
      `E-mail systems may only accept ASCII text. Each group of 3 bytes (24 bits) becomes four 6-bit values, each mapped to a printable character: ${radix64(RB)}.`,
      [
        'Radix-64 conversion. It makes the message 33% longer. Compression usually makes up for it.',
        `0x235c91 splits into 001000 110101 110010 010001, which maps to ${radix64(RB)}.`,
        'A 24-bit CRC is added to catch transmission errors.',
      ],
      4,
      (t) => {
        const g = ease(t, 1.2, 0.8);
        return {
          cam: FLOOR_CAM,
          art:
            RB.map((v, i) => tag([(i - 1) * 208, -130, 14], v.toString(16), { size: 18 })).join('') +
            [...RBITS]
              .map((b, i) =>
                block(
                  [(i - 11.5) * 26 + (Math.floor(i / 6) - 1.5) * 8 * g, -60],
                  b,
                  [BLUE, AMBER, TEAL, CORAL][t > 1.6 ? Math.floor(i / 6) : 0],
                  { w: 23, h: 14 },
                ),
              )
              .join('') +
            strip([...radix64(RB)], 0, 60, (i) => [BLUE, AMBER, TEAL, CORAL][i], { w: 80, gap: 84, show: (i) => t > 2.2 + i * 0.35 }),
        };
      },
      floor,
    ),
    step(
      'Key rings',
      'The private-key ring stores your own key pairs, encrypted under a passphrase. The public-key ring stores other users’ keys. Keys are looked up by a 64-bit key ID.',
      [
        'Key ID: the lowest 64 bits of the public key.',
        'Private ring: time, key ID, public key, encrypted private key, user ID.',
        'Public ring: adds owner trust, signatures and key legitimacy.',
        'The private key is encrypted under a key derived from the hash of the passphrase.',
      ],
      2.8,
      (t) =>
        look(
          [
            ['ring', 'key ID', 'owner', 'trust'],
            ['private', '9F31…', 'you', 'full'],
            ['public', '27C0…', 'Asha', 'full'],
            ['public', 'B85A…', 'Ben', 'some'],
            ['public', '40DE…', 'Finn', 'none'],
          ],
          {
            w: [100, 110, 90, 90],
            h: 42,
            show: (r) => t > 0.2 + r * 0.45,
            hi: (r, c) => (!r ? BLUE : r === 1 ? AMBER : c === 3 ? (r === 2 ? TEAL : r === 4 ? CORAL : null) : null),
          },
        ),
      boardFloor,
    ),
    flowStep(
      'The web of trust',
      'There is no CA. A key is legitimate if enough introducers you trust have signed it: one fully trusted (Asha for Dev) or two partially trusted (Ben and Cara for Elif).',
      [
        'A key is legitimate if enough trusted people signed it: one full, or two partial by default here.',
        'A good key does not mean you trust the owner to vouch for others. Finn’s key is signed only by Elif, so it stays unproven.',
        'To cancel a key, its owner issues a signed revocation certificate.',
      ],
      TRUST,
      [
        { path: ['y', 'a', 'd'], labels: ['full'], mat: TEAL, w: 64 },
        { path: ['y', 'b', 'e'], labels: ['some'], mat: AMBER, at: 2.4, w: 64 },
        { path: ['y', 'c', 'e'], labels: ['some'], mat: AMBER, at: 2.4, w: 64 },
      ],
    ),
  ],
};
export default lesson;
