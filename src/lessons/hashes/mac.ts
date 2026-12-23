import type { Lesson } from '../../course/lesson.ts';
import { bytes, hmac } from '../../crypto/hashes.ts';
import { ALICE_BOB } from '../../draw/common.ts';
import { AMBER, TEAL, WHITE } from '../../draw/props.ts';
import { match } from '../../draw/scenes/board.ts';
import { packet } from '../../draw/scenes/packet.ts';
import { beat } from '../../draw/scenes/people.ts';
import { MSG, short } from './shared.ts';

const lesson: Lesson = {
  steps: [
    beat(
      ALICE_BOB,
      'Generate the tag',
      'Alice puts the key K and the message M through a MAC function and gets a short tag: ‹T = MAC(K, M)›. Change one bit of either and the tag changes. She sends M and T.',
      [
        'MAC = C(K, M). It is also called a cryptographic checksum.',
        'The message is not hidden. Only its origin and contents are protected.',
      ],
      {
        hold: { A: ['shared:Secret'], B: ['shared:Secret'] },
        send: [
          ['A', 'B', 'msg:Pay Bob 100'],
          ['A', 'B', 'hash:Tag'],
        ],
      },
    ),
    match(
      'Verify the tag',
      'Bob recomputes the tag with his copy of K. A match shows the message is unaltered and came from someone who holds K.',
      [
        'If they match: the message was not altered, and it came from someone with the key.',
        'A sequence number inside also protects the order.',
        `Real value shown: HMAC-SHA-512 with key "secret", first 4 bytes.`,
      ],
      () => {
        const v = short(hmac(bytes('secret'), bytes(MSG[0])).out);
        return [
          ['Alice’s tag', v],
          ['Bob’s tag', v],
        ];
      },
    ),
    match(
      'Detecting modification',
      'Eve changes 100 to 900. Bob’s recomputed tag no longer matches, and Eve cannot produce a valid one without K.',
      ['Eve would have to guess the tag. For n bits that takes about 2^n tries.'],
      () => [
        ['Received tag', short(hmac(bytes('secret'), bytes(MSG[0])).out)],
        ['Bob’s tag', short(hmac(bytes('secret'), bytes(MSG[1])).out)],
      ],
    ),
    packet(
      'Adding confidentiality',
      'Compute the tag, then encrypt message and tag under a second, independent key. Encrypting first and then tagging the ciphertext is the other option.',
      [
        'E(K2, [M || C(K1, M)]): tied to the message.',
        'Or tie the tag to the ciphertext: E(K2, M) || C(K1, E(K2, M)).',
        'Use different keys for the two jobs.',
      ],
      [['M', 'Message', WHITE, 280]],
      [
        ['M', 'Message', WHITE, 280],
        ['T', 'Tag', TEAL, 90],
      ],
      [
        { from: 'M', to: 'M', label: 'K_1 for the MAC', mat: TEAL },
        { from: 'M', to: 'T', label: 'K_2 for encryption', mat: AMBER },
      ],
    ),
    beat(
      ALICE_BOB,
      'A MAC is not a signature',
      'Bob also holds K, so he could have produced the tag himself. A MAC cannot settle a dispute, so it gives no non-repudiation.',
      ['A MAC does not give non-repudiation.', 'A MAC need not be reversible. Many messages can share one tag.'],
      { hold: { A: ['shared:Secret'], B: ['shared:Secret', 'msg:Pay Bob 900', 'hash:Tag'] } },
    ),
  ],
};
export default lesson;
