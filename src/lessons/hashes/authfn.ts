import type { Lesson } from '../../course/lesson.ts';
import { ALICE_BOB, ALICE_BOB_EVE } from '../../draw/common.ts';
import { AMBER, BLUE, CORAL, TEAL, WHITE } from '../../draw/props.ts';
import { packet } from '../../draw/scenes/packet.ts';
import { beat } from '../../draw/scenes/people.ts';
import { pillars } from '../../draw/scenes/pillars.ts';

const lesson: Lesson = {
  start: { pick: '-' },
  steps: [
    pillars(
      'Authentication requirements',
      'Eight kinds of attack on a message in transit. Message authentication deals with numbers 3 to 6. Click each one.',
      [
        '1 and 2 are stopped by encryption.',
        '3 to 6 are stopped by message authentication.',
        '7 is stopped by a digital signature. 8 needs a signature and a special protocol.',
      ],
      [
        { name: 'Disclosure', text: 'release of message contents to someone without the key. Counter: encryption.', mat: BLUE, tall: 40 },
        {
          name: 'Traffic analysis',
          text: 'discovery of the pattern of traffic between parties. Counter: encryption and padding.',
          mat: BLUE,
          tall: 40,
        },
        { name: 'Masquerade', text: 'insertion of messages from a fraudulent source.', mat: CORAL, tall: 70 },
        { name: 'Content', text: 'content modification: insertion, deletion, transposition or change.', mat: CORAL, tall: 70 },
        { name: 'Sequence', text: 'sequence modification: insertion, deletion or reordering of messages.', mat: CORAL, tall: 70 },
        { name: 'Timing', text: 'timing modification: delay or replay of messages.', mat: CORAL, tall: 70 },
        {
          name: 'Source repudiation',
          text: 'the sender denies having sent the message. Cure: a digital signature.',
          mat: AMBER,
          tall: 100,
        },
        {
          name: 'Destination repudiation',
          text: 'the receiver denies having received the message. Cure: a signature plus a receipt protocol.',
          mat: AMBER,
          tall: 100,
        },
      ],
    ),
    pillars(
      'Three classes of authenticator',
      'An authenticator is a value used to verify a message. There are three ways to produce one. Click each one.',
      [
        'The three classes of authentication function: message encryption, MAC, hash function.',
        'All produce an "authenticator", a value used to check the message.',
      ],
      [
        { name: 'Encryption', text: 'the ciphertext of the whole message serves as its authenticator.', mat: BLUE, tall: 90 },
        { name: 'MAC', text: 'a public function of the message and a secret key gives a fixed-length tag.', mat: AMBER, tall: 90 },
        { name: 'Hash', text: 'a public function maps the message to a fixed-length digest. No key.', mat: TEAL, tall: 90 },
      ],
      'tool',
    ),
    beat(
      ALICE_BOB,
      'Symmetric encryption',
      'If only Alice and Bob share K, a ciphertext that decrypts to valid plaintext must have come from one of them. But any ciphertext decrypts to something, so "valid" has to be checkable.',
      [
        'Symmetric encryption gives secrecy and some authentication.',
        'Problem: any ciphertext decrypts to some bit pattern, so the plaintext needs recognisable structure.',
      ],
      { hold: { A: ['shared:Secret'], B: ['shared:Secret'] }, send: [['A', 'B', 'lock:Message']] },
    ),
    packet(
      'Internal error control',
      'Append a checksum (FCS), then encrypt both. A forged ciphertext decrypts to a wrong FCS. If the FCS is added after encryption, an attacker can compute a valid one.',
      [
        'The checksum is called an FCS (frame check sequence).',
        'Internal error control: checksum first, then encrypt. Good.',
        'External error control: encrypt, then checksum. Weak, because an attacker can compute a matching checksum.',
      ],
      [['M', 'Message', WHITE, 280]],
      [
        ['M', 'Message', WHITE, 280],
        ['F', 'FCS', TEAL, 90],
      ],
      [{ from: 'M', to: 'F', label: 'Encrypted together', mat: AMBER }],
    ),
    beat(
      ALICE_BOB_EVE,
      'Public-key encryption',
      'Encrypting with ‹PU_b› gives confidentiality only, since anyone can do it. Authentication needs Alice’s private key: ‹E(PR_a, M)›.',
      ['E(PUb, M): secrecy only.', 'E(PRa, M): authentication and signature only.', 'E(PUb, E(PRa, M)): all three.'],
      {
        hold: { A: ['private:Alice’s private'], E: ['key:Bob’s public'] },
        send: [
          ['E', 'B', 'red:From Alice?'],
          ['A', 'B', 'doc:Signed by Alice'],
        ],
      },
    ),
  ],
};
export default lesson;
