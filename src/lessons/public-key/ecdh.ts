import type { Lesson } from '../../course/lesson.ts';
import { show } from '../../crypto/curve.ts';
import { ecdh } from '../../crypto/exchange.ts';
import { ALICE_BOB, ALICE_BOB_EVE } from '../../draw/common.ts';
import { calc, match } from '../../draw/scenes/board.ts';
import { beat } from '../../draw/scenes/people.ts';

const D0 = ecdh(121, 203);

const lesson: Lesson = {
  steps: [
    beat(
      ALICE_BOB,
      'Domain parameters',
      'The protocol is Diffie-Hellman with a different group. Both sides agree on the curve ‹E_211(0, −4)› and a base point ‹G = (2, 2)› of order n.',
      [
        'Public: curve E211(0, −4), y² = x³ − 4 mod 211, and G = (2, 2).',
        'The order n of G is the smallest n with nG = O. Here n = 241.',
        'Some notes print ‹240G = O›. That is a slip: ‹240G = (2, 209) = −G›, so ‹241G = O›.',
      ],
      { send: [['A', 'B', 'num:Curve and G = (2, 2)']] },
    ),
    calc(
      'Key generation',
      'Alice picks ‹n_A = 121› and computes ‹P_A = n_A G›. Bob picks ‹n_B = 203› and computes ‹P_B = n_B G›. The points are public.',
      [`PA = 121 × G = ${show(D0.pa)}.`, `PB = 203 × G = ${show(D0.pb)}.`, 'Private keys must be less than n.'],
      () => [
        ['n_A', '121', 'given'],
        ['121 × G', show(D0.pa), 'answer'],
        ['n_B', '203', 'given'],
        ['203 × G', show(D0.pb), 'answer'],
      ],
      [200, 170],
    ),
    beat(
      ALICE_BOB_EVE,
      'Exchange',
      'They exchange ‹P_A› and ‹P_B›. Eve would have to solve the ECDLP to recover ‹n_A› or ‹n_B›.',
      ['Going back from ‹kG› to ‹k› is the elliptic curve discrete log problem.'],
      {
        send: [
          ['A', 'B', 'num:(115, 48)'],
          ['B', 'A', 'num:(130, 203)'],
          ['A', 'E', 'num:Both points'],
        ],
      },
    ),
    match(
      'The shared point',
      `‹K = n_A P_B = n_B P_A = n_A n_B G›. Both sides reach ${show(D0.k1)}. In practice the x-coordinate goes into a key derivation function.`,
      ['K = nA × PB = nB × PA.', `121 × (130, 203) = 203 × (115, 48) = ${show(D0.k1)}.`, 'The x coordinate alone can be used as the key.'],
      () => [
        ['121 × Bob’s point', show(D0.k1)],
        ['203 × Alice’s point', show(D0.k2)],
      ],
    ),
  ],
};
export default lesson;
