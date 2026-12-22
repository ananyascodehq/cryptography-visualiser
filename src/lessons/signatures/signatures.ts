import type { Lesson } from '../../course/lesson.ts';
import { ALICE_BOB, ALICE_BOB_EVE, ALICE_BOB_KDC } from '../../draw/common.ts';
import { AMBER, BLUE, TEAL } from '../../draw/props.ts';
import { beat } from '../../draw/scenes/people.ts';
import { pillars } from '../../draw/scenes/pillars.ts';

const lesson: Lesson = {
  start: { pick: '-' },
  steps: [
    pillars(
      'Signature properties',
      'A digital signature is the public-key counterpart of a MAC, and it can be verified by a third party. Click each property.',
      [
        'Must depend on the message, use something only the sender has, be easy to make and check, and be infeasible to forge.',
        'It solves disputes between sender and receiver. A MAC cannot.',
      ],
      [
        { name: 'Author and time', text: 'it proves the author, and the date and time of signing.', mat: BLUE, tall: 90 },
        { name: 'Contents', text: 'it proves the contents at the time of signing. Change one letter and it fails.', mat: TEAL, tall: 90 },
        { name: 'Third parties', text: 'a judge or other third party can check it.', mat: AMBER, tall: 90 },
      ],
    ),
    beat(
      ALICE_BOB,
      'Direct signature',
      'Alice signs the hash with her private key. Bob verifies with her public key, and no third party is involved. Its validity depends on Alice keeping her key secret.',
      [
        'Direct digital signature. Sign first, then encrypt, so a judge can check it without the secret key.',
        'Weakness: Alice can claim her private key was stolen. Cure: time stamps and quick reporting.',
      ],
      { hold: { A: ['private:Private'], B: ['key:Alice’s public'] }, send: [['A', 'B', 'doc:Signed message']] },
    ),
    beat(
      ALICE_BOB_KDC,
      'Arbitrated signature',
      'Every signed message passes through a trusted arbiter, who verifies it, time-stamps it and forwards it. Alice can no longer claim the key was stolen beforehand.',
      ['Arbitrated digital signature.', 'Both sides must fully trust the arbiter.'],
      {
        send: [
          ['A', 'K', 'doc:Signed message'],
          ['K', 'B', 'doc:Time-stamped'],
        ],
      },
    ),
    beat(
      ALICE_BOB_KDC,
      'Needham-Schroeder: get the session key',
      'Alice asks the key distribution centre (KDC) for a session key ‹K_s›. She gets it with a ticket encrypted under ‹K_b›, which only Bob can open, and forwards that ticket.',
      [
        'Needham-Schroeder, mutual authentication with secret keys.',
        '1. A → KDC: IDA, IDB, N1. 2. KDC → A: E(Ka, [Ks, IDB, N1, E(Kb, [Ks, IDA])]).',
        '3. A → B: E(Kb, [Ks, IDA]).',
      ],
      {
        send: [
          ['A', 'K', 'msg:Alice, Bob, N1'],
          ['K', 'A', 'lock:Session key + ticket'],
          ['A', 'B', 'ticket:Ticket for Bob'],
        ],
      },
    ),
    beat(
      ALICE_BOB,
      'Challenge and response',
      'Bob sends a nonce encrypted under ‹K_s›. Alice returns ‹f(N_2)›. Only someone who knows ‹K_s› can do this, so Bob knows she is live.',
      ['4. B → A: E(Ks, N2). 5. A → B: E(Ks, f(N2)), for example N2 − 1.', 'This stops simple replays.'],
      {
        hold: { A: ['shared:Session'], B: ['shared:Session'] },
        send: [
          ['B', 'A', 'lock:N2'],
          ['A', 'B', 'lock:N2 − 1'],
        ],
      },
    ),
    beat(
      ALICE_BOB_EVE,
      'The Denning-Sacco attack',
      'If an old ‹K_s› is ever compromised, Eve can replay the old ticket and complete the handshake as Alice. Putting a time stamp in the ticket prevents this.',
      [
        'Weakness found by Denning and Sacco. Denning’s fix: a time stamp T in the ticket.',
        'That needs clocks that agree. Other ways: sequence numbers, challenge and response.',
        'Kerberos is built on these ideas.',
      ],
      { hold: { E: ['shared:Old key'] }, send: [['E', 'B', 'bad:Old ticket']], dim: ['A'] },
    ),
    beat(
      ALICE_BOB,
      'One-way authentication',
      'In e-mail the receiver is offline, so no challenge is possible. One message must carry the encrypted session key, the ciphertext and a signature.',
      ['One-way authentication: no challenge is possible.', 'E(PUb, Ks) || E(Ks, M), plus a signature if needed.'],
      {
        send: [
          ['A', 'B', 'lock:Session key'],
          ['A', 'B', 'lock:Message'],
          ['A', 'B', 'doc:Signature'],
        ],
      },
    ),
  ],
};
export default lesson;
