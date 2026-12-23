import type { Lesson } from '../../course/lesson.ts';
import { show } from '../../crypto/curve.ts';
import { elgamal, Pm } from '../../crypto/exchange.ts';
import { ALICE_BOB, ALICE_BOB_EVE } from '../../draw/common.ts';
import { calc } from '../../draw/scenes/board.ts';
import { beat } from '../../draw/scenes/people.ts';

const L0 = elgamal();

const lesson: Lesson = {
  steps: [
    beat(
      ALICE_BOB,
      'Bob’s key pair',
      `Bob’s private key is ‹n_B = 101›. His public key is ‹P_B = n_B G = ${show(L0.PB)}› on ‹E_257(0, −4)›.`,
      ['Curve E257(0, −4), G = (2, 2).', `PB = 101 × G = ${show(L0.PB)}.`],
      { hold: { B: ['private:n_B = 101'] }, send: [['B', 'A', 'key:P_B']] },
    ),
    calc(
      'Encryption',
      'Write the message as a point ‹P_m›. Alice picks a random ‹k = 41› and adds the mask ‹kP_B›, made from Bob’s public key. She sends the masked point together with kG.',
      [
        'Cm = {kG, Pm + kPB}. Two points are sent for each message point.',
        'k must be random and new every time.',
        'Turning a message into a point is called encoding.',
      ],
      () => [
        ['P_m', show(Pm), 'given'],
        ['41 × G', show(L0.c1), 'answer'],
        ['kP_B', show(L0.mask), ''],
        ['P_m + kP_B', show(L0.c2), 'answer'],
      ],
      [190, 180],
    ),
    beat(
      ALICE_BOB_EVE,
      'The ciphertext is two points',
      'Alice sends kG and the masked point. Without k or ‹n_B›, Eve cannot compute the mask ‹kP_B›.',
      ['First point: ‹kG›. Second point: ‹P_m + kP_B›.', 'Eve would have to find ‹k› from ‹kG›.'],
      {
        send: [
          ['A', 'B', `num:kG = ${show(L0.c1)}`],
          ['A', 'B', `lock:${show(L0.c2)}`],
        ],
      },
    ),
    calc(
      'Decryption',
      'Bob multiplies kG by his private key. That gives the same mask, ‹n_B(kG) = kP_B›. He subtracts it from the masked point and is left with the message ‹P_m›.',
      ['Pm + kPB − nB(kG) = Pm + k(nB·G) − nB(kG) = Pm.', 'Subtracting a point means adding its mirror image.'],
      () => [
        ['kG', show(L0.c1), 'given'],
        ['n_B(kG)', show(L0.m2), ''],
        ['C_m, 2nd point', show(L0.c2), 'given'],
        ['P_m', show(L0.back), 'answer'],
      ],
      [220, 180],
    ),
  ],
};
export default lesson;
