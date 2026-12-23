import type { Lesson } from '../../course/lesson.ts';
import { elg } from '../../crypto/signatures.ts';
import { ALICE_BOB_EVE } from '../../draw/common.ts';
import { calc, match } from '../../draw/scenes/board.ts';
import { beat } from '../../draw/scenes/people.ts';
import { S } from './shared.ts';

const lesson: Lesson = {
  start: { m: '14' },
  inputs: [{ name: 'm', label: 'Hash', options: () => ['14', '3', '8', '11'].map((v) => [v, v]) }],
  steps: [
    calc(
      'Key generation',
      'Public parameters: prime ‹q = 19› and primitive root ‹α = 10›. Alice’s private key is ‹X_A = 16›, and her public key is ‹Y_A = α^{X_A} mod q = 4›.',
      [
        'q = 19 is prime, α = 10 is a primitive root. XA = 16.',
        '‹Y_A = α^{X_A} mod q = 4›. Public key: ‹{q, α, Y_A} = {19, 10, 4}›.',
        'Safety rests on discrete logs.',
      ],
      () => [
        ['prime q', '19', 'given'],
        ['α', '10', 'given'],
        ['X_A', '16', 'given'],
        ['10^16 mod 19', S(elg(14).y), 'answer'],
      ],
    ),
    calc(
      'Sign',
      (s) =>
        `Pick a random ‹K = 5› with ‹gcd(K, q − 1) = 1›. Then ‹S_1 = α^K mod q = ${elg(+s.m).s1}› and ‹S_2 = K^{−1}(m − X_A S_1) mod (q − 1) = ${elg(+s.m).s2}›.`,
      (s) => {
        const e = elg(+s.m);
        return [
          'K must have no common factor with q − 1 = 18.',
          `S1 = α^K mod q = ${e.s1}.`,
          `K⁻¹ mod 18 = ${e.ki}.`,
          `S2 = K⁻¹(m − XA·S1) mod 18 = 11 × (${s.m} − 48) mod 18 = ${e.s2}.`,
        ];
      },
      (s) => {
        const e = elg(+s.m);
        return [
          ['m', s.m, 'given'],
          ['K', '5', 'given'],
          ['S1 = 10^5', S(e.s1), 'answer'],
          ['K^{−1} mod 18', S(e.ki), ''],
          ['S2', S(e.s2), 'answer'],
        ];
      },
    ),
    match(
      'Verify',
      (s) =>
        `Bob gets one value from the message, ‹V_1 = α^m mod q›, and one from the signature and Alice’s public key, ‹V_2 = (Y_A)^{S_1} (S_1)^{S_2} mod q›. Both equal ${elg(+s.m).v1}, so the signature is valid.`,
      (s) => {
        const e = elg(+s.m);
        return [
          `V1 = α^m mod q = 10^${s.m} mod 19 = ${e.v1}.`,
          `V2 = YA^S1 × S1^S2 mod q = 4^3 × 3^${e.s2} mod 19 = ${e.v2}.`,
          'Why: α^m = α^(XA·S1) × α^(K·S2).',
        ];
      },
      (s) => {
        const e = elg(+s.m);
        return [
          [`10^${s.m}`, S(e.v1)],
          [`4^3 × 3^${e.s2}`, S(e.v2)],
        ];
      },
    ),
    beat(
      ALICE_BOB_EVE,
      'Reusing K leaks the key',
      'Two signatures made with the same K have the same ‹S_1›, so Eve can spot them. They give her two equations with two unknowns, K and the private key ‹X_A›, and she can solve for both.',
      [
        'Two signatures with the same K give the same S1. Then K, and after it XA, can be worked out.',
        'Sony’s PlayStation 3 key leaked this way in 2010, with elliptic curve signatures.',
      ],
      {
        hold: { A: ['private:Secret'] },
        send: [
          ['A', 'B', 'doc:Signed, K = 5'],
          ['A', 'B', 'doc:Signed, K = 5 again'],
          ['A', 'E', 'private:Secret'],
        ],
      },
    ),
  ],
};
export default lesson;
