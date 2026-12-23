import type { Lesson } from '../../course/lesson.ts';
import { show } from '../../crypto/curve.ts';
import { ecdsa, G, N } from '../../crypto/signatures.ts';
import { calc, match } from '../../draw/scenes/board.ts';
import { S } from './shared.ts';

const lesson: Lesson = {
  start: { e: '13' },
  inputs: [{ name: 'e', label: 'Hash', options: () => ['13', '4', '9', '16'].map((v) => [v, v]) }],
  steps: [
    calc(
      'Key generation',
      'ECDSA is DSA over an elliptic curve group. Alice’s private key is ‹d = 7›, and her public key is ‹Q = dG = (0, 6)›.',
      [
        'Curve y² = x³ + 2x + 2 mod 17, G = (5, 1), order n = 19.',
        `d = 7, Q = 7G = ${show(ecdsa(13).Q)}.`,
        'ECDSA is part of DSS (FIPS 186) since 2000.',
      ],
      () => [
        ['G', show(G), 'given'],
        ['n', '19', 'given'],
        ['d', '7', 'given'],
        ['Q = 7 × G', show(ecdsa(13).Q), 'answer'],
      ],
    ),
    calc(
      'Sign',
      (s) =>
        `Pick a random ‹k = 10›. Take r as the x-coordinate of kG mod n, which is ${ecdsa(+s.e).r}. Then ‹s = k^{−1}(e + dr) mod n = ${ecdsa(+s.e).s}›.`,
      (s) => {
        const d = ecdsa(+s.e);
        return [
          `P = 10G = ${show(d.P)}. r = x mod n = ${d.r}.`,
          `s = k⁻¹(e + d·r) mod n = 2 × (${s.e} + 49) mod 19 = ${d.s}.`,
          'If r or s is 0, choose a new k.',
        ];
      },
      (s) => {
        const d = ecdsa(+s.e);
        return [
          ['e', s.e, 'given'],
          ['10 × G', show(d.P), ''],
          ['r', S(d.r), 'answer'],
          ['s', S(d.s), 'answer'],
        ];
      },
    ),
    calc(
      'Verify: compute the point',
      () =>
        'As in DSA, invert s: ‹w = s^{−1} mod n›. Then ‹u_1 = ew› and ‹u_2 = rw›, where e is the hash. Use them to add two multiples of public points: ‹X = u_1 G + u_2 Q›.',
      ['w = s⁻¹ mod n. u1 = e·w. u2 = r·w.', 'X = u1·G + u2·Q.'],
      (s) => {
        const d = ecdsa(+s.e);
        return [
          ['w = s^{−1} mod 19', S(d.w), ''],
          ['u1', S(d.u1), ''],
          ['u2', S(d.u2), ''],
          ['u1 G + u2 Q', show(d.X), 'answer'],
        ];
      },
    ),
    match(
      'Verify: compare with r',
      (s) =>
        `The x-coordinate of X is ${ecdsa(+s.e).X?.[0]}, which equals r. It works because ‹u_1 G + u_2 Q› comes out as kG, the point Alice started from.`,
      [
        'Valid if x mod n = r.',
        'Why: ‹u_1 G + u_2 Q = (e + dr)wG = kG›.',
        'A 256-bit curve gives a 64-byte signature. RSA needs 384 bytes for the same strength.',
      ],
      (s) => {
        const d = ecdsa(+s.e);
        return [
          ['x-coordinate of X', S(d.X![0] % N)],
          ['r', S(d.r)],
        ];
      },
    ),
  ],
};
export default lesson;
