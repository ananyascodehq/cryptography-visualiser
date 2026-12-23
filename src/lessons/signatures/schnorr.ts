import type { Lesson } from '../../course/lesson.ts';
import { pow } from '../../crypto/numbers.ts';
import { schnorr } from '../../crypto/signatures.ts';
import { ALICE_BOB } from '../../draw/common.ts';
import { calc, match } from '../../draw/scenes/board.ts';
import { beat } from '../../draw/scenes/people.ts';
import { S } from './shared.ts';

const lesson: Lesson = {
  start: { e: '5' },
  inputs: [{ name: 'e', label: 'Hash', options: () => ['5', '3', '7', '9'].map((v) => [v, v]) }],
  steps: [
    calc(
      'Working in a subgroup',
      'Take a large prime p and a smaller prime q that divides ‹p − 1›. Here ‹p = 23› and ‹q = 11›. The number a repeats after q powers, so exponents stay below q and signatures stay short.',
      [
        'p = 23, q = 11 divides p − 1 = 22, a = 2, and a^q mod p = 1.',
        'Private key s = 4. Public key v = a^(−s) mod p = 13.',
        'Real sizes: p 2048 bits, q 256 bits.',
      ],
      () => {
        const d = schnorr(5);
        return [
          ['p', '23', 'given'],
          ['q', '11', 'given'],
          ['2^11 mod 23', S(pow(2, 11, 23)), ''],
          ['s', '4', 'given'],
          ['v = 2^{−4}', S(d.v), 'answer'],
        ];
      },
    ),
    beat(
      ALICE_BOB,
      'Precomputation',
      'The costly step ‹x = a^r mod p› does not depend on the message, so it can be done in advance. That suits smart cards.',
      ['x = a^r mod p, with random r. It does not depend on the message.', 'r = 6 gives x = 2^6 mod 23 = 18.', 'Good for smart cards.'],
      { hold: { A: ['private:Secret s', 'num:r = 6, x = 18'] }, send: [['A', 'B', 'doc:Signature e, y']] },
    ),
    calc(
      'Sign',
      (s) =>
        `Compute ‹e = H(M ∥ x)›, here ${s.e}, then ‹y = (r + se) mod q = ${schnorr(+s.e).y}›. That is one multiplication and one addition online.`,
      (s) => ['e = H(M || x).', `y = (r + s·e) mod q = (6 + 4 × ${s.e}) mod 11 = ${schnorr(+s.e).y}.`, 'The signature is the pair (e, y).'],
      (s) => [
        ['r', '6', 'given'],
        ['e', s.e, 'given'],
        [`4 × ${s.e}`, S(4 * +s.e), ''],
        ['y = 6 + 4 × 5', S(schnorr(+s.e).y), 'answer'],
      ],
    ),
    match(
      'Verify',
      () =>
        'Bob rebuilds x from the signature and Alice’s public key: ‹x′ = a^y v^e mod p = 18›. He hashes the message with it. If the hash equals e, the signature is valid.',
      (s) => {
        const d = schnorr(+s.e);
        return [
          `x' = a^y × v^e mod p = 2^${d.y} × 13^${s.e} mod 23 = ${d.back}.`,
          "Then check that e = H(M || x').",
          'Why: a^(r + se) × a^(−se) = a^r.',
        ];
      },
      (s) => {
        const d = schnorr(+s.e);
        return [
          ['Alice’s x', S(d.x)],
          [`2^${d.y} × 13^${s.e}`, S(d.back)],
        ];
      },
    ),
  ],
};
export default lesson;
