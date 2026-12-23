import type { Lesson } from '../../course/lesson.ts';
import { inverse } from '../../crypto/curve.ts';
import { dsa } from '../../crypto/signatures.ts';
import { AMBER, CORAL, NAVY, TEAL, WHITE } from '../../draw/props.ts';
import { calc, match } from '../../draw/scenes/board.ts';
import { type Flow, flowStep } from '../../draw/scenes/flow.ts';
import { S } from './shared.ts';

const DF: Flow = {
  area: [-390, -180, 780, 380],
  leg: 1,
  nodes: {
    M: [-310, -90, 'Message', WHITE, 100, 50],
    H: [-170, -90, 'Hash', NAVY, 90, 50],
    k: [-310, 80, 'Random k', AMBER, 100, 50],
    r: [-140, 80, 'Power', NAVY, 90, 50],
    S: [40, -90, 'Sign', NAVY, 100, 60],
    x: [40, -170 + 340 - 20, 'Private', CORAL, 90, 44],
    O: [230, -90, 's', TEAL, 80, 50],
    R: [230, 60, 'r', TEAL, 80, 50],
  },
  edges: [
    ['M', 'H'],
    ['H', 'S'],
    ['k', 'r'],
    ['r', 'S'],
    ['x', 'S'],
    ['r', 'R'],
    ['S', 'O'],
  ],
};

const lesson: Lesson = {
  start: { h: '6' },
  inputs: [{ name: 'h', label: 'Hash', options: () => ['6', '5', '9', '10'].map((v) => [v, v]) }],
  steps: [
    flowStep(
      'DSS and DSA',
      'DSS is the NIST standard FIPS 186, and DSA is its original algorithm. DSA only signs. It combines ElGamal signatures with Schnorr’s small subgroup.',
      [
        'DSS = Digital Signature Standard, FIPS 186 (1994). DSA is the algorithm.',
        'Current status: FIPS 186-5 (2023) no longer approves DSA for new signatures, only for verifying old ones.',
        'Based on ElGamal and Schnorr. Rests on discrete logs.',
        'RSA approach: encrypt the hash with the private key. DSS approach: hash, random k, private key and global values go in; r and s come out.',
      ],
      DF,
      [
        { path: ['M', 'H', 'S', 'O'], labels: ['M', 'M', 'H', 's'], mat: WHITE, at: 0.4 },
        { path: ['k', 'r', 'R'], labels: ['k', 'k', 'r'], mat: AMBER, at: 0.4 },
        { path: ['r', 'S'], labels: ['r'], mat: AMBER, at: 1.4 },
        { path: ['x', 'S'], labels: ['x'], mat: CORAL, at: 1.4 },
      ],
    ),
    calc(
      'Parameters and keys',
      'Global values: ‹p = 23›, ‹q = 11› with ‹q | p − 1›, and ‹g = 2› of order q. Alice’s private key is ‹x = 3›, and her public key is ‹y = g^x mod p = 8›.',
      [
        'p = 23, q = 11 divides p − 1, g = 2. x = 3, y = g^x mod p = 8.',
        'g = h^((p−1)/q) mod p, and must be more than 1.',
        'Real sizes: p 2048 or 3072 bits, q 224 or 256 bits.',
      ],
      () => [
        ['p', '23', 'given'],
        ['q', '11', 'given'],
        ['g', '2', 'given'],
        ['x', '3', 'given'],
        ['y = 2^3', '8', 'answer'],
      ],
    ),
    calc(
      'Sign',
      (s) => `Pick a random ‹k = 4›. Then ‹r = (g^k mod p) mod q = ${dsa(+s.h).r}› and ‹s = k^{−1}(H(M) + xr) mod q = ${dsa(+s.h).s}›.`,
      (s) => {
        const d = dsa(+s.h);
        return [
          `r = (g^k mod p) mod q = 16 mod 11 = ${d.r}.`,
          `s = k⁻¹(H(M) + x·r) mod q = 3 × (${s.h} + 15) mod 11 = ${d.s}.`,
          'If r or s is 0, choose a new k.',
          'r does not depend on the message, so it can be prepared early.',
        ];
      },
      (s) => {
        const d = dsa(+s.h);
        return [
          ['H(M)', s.h, 'given'],
          ['k', '4', 'given'],
          ['r', S(d.r), 'answer'],
          ['k^{−1} mod 11', S(inverse(4, 11)), ''],
          ['s', S(d.s), 'answer'],
        ];
      },
    ),
    calc(
      'Verify: compute ‹u_1› and ‹u_2›',
      () =>
        'Bob inverts s to get ‹w = s^{−1} mod q›. He multiplies it by the hash and by r, giving two exponents: ‹u_1 = H(M)w mod q› and ‹u_2 = rw mod q›.',
      ['w = s⁻¹ mod q.', 'u1 = H(M)·w mod q. u2 = r·w mod q.'],
      (s) => {
        const d = dsa(+s.h);
        return [
          ['s', S(d.s), 'given'],
          ['w = s^{−1} mod 11', S(d.w), ''],
          ['u1 = H(M)w', S(d.u1), 'answer'],
          ['u2 = rw', S(d.u2), 'answer'],
        ];
      },
    ),
    match(
      'Verify: compare with r',
      (s) => `‹v = (g^{u_1} y^{u_2} mod p) mod q = ${dsa(+s.h).v}›, which equals r, so the signature is valid.`,
      (s) => {
        const d = dsa(+s.h);
        return [
          `v = [(g^u1 × y^u2) mod p] mod q = [(2^${d.u1} × 8^${d.u2}) mod 23] mod 11 = ${d.v}.`,
          'Valid if v = r.',
          'Signing is quick. Checking takes two powers, so RSA is faster to check.',
        ];
      },
      (s) => {
        const d = dsa(+s.h);
        return [
          [`2^${d.u1} × 8^${d.u2}`, S(d.v)],
          ['r', S(d.r)],
        ];
      },
    ),
  ],
};
export default lesson;
