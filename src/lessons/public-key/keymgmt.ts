import type { Lesson } from '../../course/lesson.ts';
import { ALICE_BOB, ALICE_BOB_EVE } from '../../draw/common.ts';
import { NAVY } from '../../draw/props.ts';
import { beat, type Cast } from '../../draw/scenes/people.ts';

const PA: Cast = { ...ALICE_BOB, D: ['Authority', NAVY, -40, -185] };

const lesson: Lesson = {
  steps: [
    beat(
      ALICE_BOB_EVE,
      'Public announcement',
      'Bob publishes his key openly. Nothing ties the key to Bob, so Eve can publish her own key under his name.',
      ['Way 1: public announcement.', 'Weakness: anyone can forge one.'],
      {
        send: [
          ['B', 'A', 'key:Bob’s key'],
          ['E', 'A', 'red:"I am Bob, use this"'],
        ],
      },
    ),
    beat(
      PA,
      'Public directory',
      'A trusted authority keeps a table of names and public keys, with registration in person or over an authenticated channel. The directory becomes a single point of failure.',
      [
        'Way 2: publicly available directory of name and public key pairs.',
        'Weakness: if someone steals the directory’s private key, they can fake every entry.',
      ],
      {
        send: [
          ['B', 'D', 'key:Bob’s key'],
          ['A', 'D', 'msg:Bob’s key?'],
          ['D', 'A', 'key:Bob’s key'],
        ],
      },
    ),
    beat(
      PA,
      'Public-key authority',
      'The authority signs each reply, and a time stamp proves it is fresh. It is secure, but every new contact needs an online request, so it is a bottleneck.',
      [
        'Way 3: public-key authority. Seven messages in total.',
        '1. A asks, with a time. 2. Authority to A: ‹E(PR_{auth}, [PU_b, request, T_1])›. 3. A to B: ‹E(PU_b, [ID_A, N_1])›.',
        '4 and 5. B gets A’s key the same way. 6 and 7. Nonces N1 and N2 prove both are present.',
      ],
      {
        send: [
          ['A', 'D', 'msg:Bob’s key? 9:00'],
          ['D', 'A', 'doc:Signed: Bob’s key, 9:00'],
          ['A', 'B', 'lock:Alice, N1'],
        ],
      },
    ),
    beat(
      PA,
      'Public-key certificates',
      'The authority signs a statement that ties an identity to a public key, once. Anyone with ‹PU_{auth}› can verify it offline. X.509 uses this model.',
      [
        'Certificate for A: C_A = E(PRauth, [T, IDA, PUa]).',
        'Anyone can read and check it. Only the authority can make it. It has an end date.',
        'X.509 is the standard format.',
      ],
      {
        send: [
          ['B', 'D', 'key:Bob’s key'],
          ['D', 'B', 'doc:Certificate'],
          ['B', 'A', 'doc:Certificate'],
        ],
      },
    ),
    beat(
      ALICE_BOB_EVE,
      'Simple secret key distribution',
      'Alice sends ‹PU_a›, and Bob replies with a session key encrypted under it. An active attacker can substitute her own public key and read everything.',
      ['Simple secret key distribution (Merkle).', 'Open to a man-in-the-middle attack.'],
      {
        hold: { A: ['private:Private'] },
        send: [
          ['A', 'B', 'key:Alice’s public'],
          ['B', 'A', 'lock:Session key inside'],
        ],
      },
    ),
    beat(
      ALICE_BOB,
      'Distribution with authentication',
      'With authentic public keys, nonces ‹N_1› and ‹N_2› prove both parties are live. Alice then sends the session key, signed and encrypted.',
      [
        '1. E(PUb, [N1, IDA]). 2. E(PUa, [N1, N2]). 3. E(PUb, N2). 4. E(PUb, E(PRa, Ks)).',
        'It gives secrecy and authentication. (Needham and Schroeder.)',
      ],
      {
        hold: { A: ['key:Bob’s public'], B: ['key:Alice’s public'] },
        send: [
          ['A', 'B', 'lock:Alice, N1'],
          ['B', 'A', 'lock:N1, N2'],
          ['A', 'B', 'lock:N2'],
          ['A', 'B', 'lock:Session key'],
        ],
      },
    ),
  ],
};
export default lesson;
