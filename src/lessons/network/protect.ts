import type { Lesson } from '../../course/lesson.ts';
import { ALICE_BOB } from '../../draw/common.ts';
import { AMBER, CORAL, NAVY, WHITE } from '../../draw/props.ts';
import { packet, type Part } from '../../draw/scenes/packet.ts';
import { beat } from '../../draw/scenes/people.ts';

const MSGP: Part = ['M', 'Message', WHITE, 240],
  SIG: Part = ['S', 'Signature', CORAL, 110],
  KEY: Part = ['K', 'Encrypted key', AMBER, 120];

const lesson: Lesson = {
  steps: [
    beat(
      ALICE_BOB,
      'Establishing keys',
      'There is no handshake in e-mail. The sender needs the recipient’s authentic public key beforehand, or a ticket from a key distribution centre.',
      [
        'With public keys: get Bob’s key from a certificate or directory.',
        'With secret keys: use a key centre and send a ticket along with the message.',
      ],
      { hold: { B: ['private:Private'] }, send: [['B', 'A', 'doc:Bob’s certificate']] },
    ),
    packet(
      'Privacy: hybrid encryption',
      'Encrypt the message with a random session key S, then encrypt S with Bob’s public key: ‹E(S, M) ∥ E(PU_b, S)›. This is a digital envelope.',
      ['Session key S: E(S, M) || E(PUb, S).', 'This is called a digital envelope, or hybrid encryption.'],
      [MSGP],
      [KEY, ['M', 'Ciphertext', NAVY, 240]],
    ),
    packet(
      'Several recipients',
      'Encrypt the message once under S, and S once per recipient. For a distribution list, either the list server or the sender expands the list.',
      [
        'One ciphertext, plus one encrypted session key per recipient.',
        'For a mailing list: a server can do this for you (remote exploder), or your computer can (local exploder).',
      ],
      [KEY, ['M', 'Ciphertext', NAVY, 240]],
      [
        ['K', 'Key for Bob', AMBER, 120],
        ['K2', 'Key for Raj', AMBER, 120],
        ['K3', 'Key for Mei', AMBER, 120],
        ['M', 'Ciphertext', NAVY, 240],
      ],
    ),
    packet(
      'Authentication and integrity',
      'Sign the hash of the message with the sender’s private key. With public keys, the same signature also gives non-repudiation.',
      [
        'Source authentication, integrity and non-repudiation all come from the signature.',
        'With a shared secret key and a MAC you get the first two, but not non-repudiation.',
      ],
      [MSGP],
      [SIG, MSGP],
    ),
    beat(
      { ...ALICE_BOB, N: ['Notary', AMBER, -40, -180] },
      'Proof of submission and delivery',
      'The mail system can sign a digest with the time as proof of submission. The recipient, or the recipient’s mail service, signs a receipt as proof of delivery.',
      [
        'Proof of submission: the mail system signs a hash with the time.',
        'Proof of delivery: the receiver, or their mail service, signs.',
        'Plausible deniability is the opposite: only Bob can tell it was Alice.',
      ],
      {
        send: [
          ['A', 'N', 'hash:Hash'],
          ['N', 'A', 'doc:Dated and signed'],
          ['B', 'A', 'doc:Receipt'],
        ],
      },
    ),
  ],
};
export default lesson;
