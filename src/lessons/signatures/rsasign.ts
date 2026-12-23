import type { Lesson } from '../../course/lesson.ts';
import { pow } from '../../crypto/numbers.ts';
import { ALICE_BOB } from '../../draw/common.ts';
import { AMBER, BLUE, CORAL, NAVY, WHITE } from '../../draw/props.ts';
import { calc, match } from '../../draw/scenes/board.ts';
import { type Flow, flowStep } from '../../draw/scenes/flow.ts';
import { beat } from '../../draw/scenes/people.ts';
import { S } from './shared.ts';

const RN = 187,
  RE = 7,
  RD = 23;

const PSS: Flow = {
  area: [-390, -180, 780, 380],
  leg: 1,
  nodes: {
    M: [-320, -80, 'Message', WHITE, 100, 50],
    h: [-190, -80, 'Hash', NAVY, 90, 50],
    s: [-190, 80, 'Random', AMBER, 90, 50],
    H: [-40, 0, 'Hash', NAVY, 90, 50],
    m: [90, 80, 'Mask', NAVY, 90, 50],
    E: [200, 0, 'Block', BLUE, 90, 50],
    S: [320, 0, 'Sign', CORAL, 80, 50],
  },
  edges: [
    ['M', 'h'],
    ['h', 'H'],
    ['s', 'H'],
    ['H', 'm'],
    ['s', 'm'],
    ['H', 'E'],
    ['m', 'E'],
    ['E', 'S'],
  ],
};

const lesson: Lesson = {
  start: { h: '88' },
  inputs: [{ name: 'h', label: 'Hash', options: () => ['88', '42', '20', '9'].map((v) => [v, v]) }],
  steps: [
    beat(
      ALICE_BOB,
      'Reversing the key roles',
      'To encrypt for Bob, use his public key. To sign, Alice uses her own private key, and anyone can verify with her public key.',
      [
        'Sign the hash, not the whole message: it is faster and safer.',
        'The arithmetic is identical to RSA encryption, with the exponents exchanged.',
      ],
      { hold: { A: ['private:Private (23, 187)'], B: ['key:Public (7, 187)'] }, send: [['A', 'B', 'doc:Signed message']] },
    ),
    calc(
      'Sign the hash',
      (s) => `Let ‹H(M) = ${s.h}›. The signature is ‹S = H(M)^d mod n = ${s.h}^23 mod 187 = ${pow(+s.h, RD, RN)}›.`,
      ['S = H(M)^d mod n.', 'Keys: p = 17, q = 11, n = 187, e = 7, d = 23.', 'Small numbers for show. Real n has 2048 bits or more.'],
      (s) => [
        ['H(M)', s.h, 'given'],
        ['d', '23', 'given'],
        [`${s.h}^23 mod 187`, S(pow(+s.h, RD, RN)), 'answer'],
      ],
    ),
    match(
      'Verify',
      (s) => `Bob computes ‹S^e mod n = ${s.h}› and hashes the received message himself. If the two values agree, the signature is valid.`,
      (s) => [`S^e mod n = ${pow(+s.h, RD, RN)}^7 mod 187 = ${s.h}.`, 'Compare with H(M) worked out from the message.'],
      (s) => [
        ['S^7 mod 187', S(pow(pow(+s.h, RD, RN), RE, RN))],
        ['H(M)', s.h],
      ],
    ),
    match(
      'A modified message',
      () => 'If Eve changes M, then H(M) changes and S no longer matches. To make a new signature she needs d, which means factoring n.',
      ['She would need d, and that means factoring n.'],
      (s) => [
        ['S^7 mod 187', S(pow(pow(+s.h, RD, RN), RE, RN))],
        ['H(M)', S(+s.h + 5)],
      ],
    ),
    flowStep(
      'Padding: RSA-PSS',
      'With plain RSA, multiplying two signatures gives a valid signature on the product of the two messages, so Eve can make one without the key. PSS hashes in a random salt before signing, which stops that.',
      [
        'In RSA-PSS the encoded message is ‹EM = maskedDB ∥ H ∥ bc›.',
        'It has a proof of security. Older padding: PKCS #1 v1.5.',
        'Textbook RSA flaw: ‹S(M_1) × S(M_2) = S(M_1 × M_2)›.',
      ],
      PSS,
      [
        { path: ['M', 'h', 'H', 'E', 'S'], labels: ['M', 'M', 'h', 'H', 'EM'], mat: WHITE },
        { path: ['s', 'H'], labels: ['salt'], mat: AMBER, at: 1.4 },
        { path: ['s', 'm', 'E'], labels: ['salt', 'salt', 'DB'], mat: AMBER, at: 2.4 },
      ],
    ),
  ],
};
export default lesson;
