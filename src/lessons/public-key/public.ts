import type { Lesson } from '../../course/lesson.ts';
import { ALICE_BOB, ALICE_BOB_EVE } from '../../draw/common.ts';
import { AMBER, BLUE, CORAL } from '../../draw/props.ts';
import { beat } from '../../draw/scenes/people.ts';
import { pillars } from '../../draw/scenes/pillars.ts';

const lesson: Lesson = {
  start: { pick: '-' },
  steps: [
    beat(
      ALICE_BOB,
      'Limits of symmetric keys',
      'n users need ‹n(n − 1)/2› pairwise keys, each shared in advance. And because both sides hold the same key, neither can prove to a third party who wrote a message.',
      [
        'Secret key problem 1: key distribution. n people need n(n − 1)/2 keys.',
        'Problem 2: no digital signature, because both sides hold the same key.',
      ],
      { hold: { A: ['shared:Secret'] }, send: [['A', 'B', 'shared:Secret']] },
    ),
    beat(
      ALICE_BOB,
      'Key pairs',
      'Each user generates a public key PU and a private key PR. Deriving PR from PU must be computationally infeasible.',
      [
        'Idea by Diffie and Hellman, 1976.',
        'What one key encrypts, only the other can decrypt.',
        'It must be infeasible to work out the private key from the public one.',
      ],
      { hold: { B: ['private:Private'] }, send: [['B', 'A', 'key:Bob’s public']] },
    ),
    beat(
      ALICE_BOB_EVE,
      'Confidentiality',
      'Alice encrypts with Bob’s public key: ‹C = E(PU_b, M)›. Only ‹PR_b› decrypts it. Eve knows ‹PU_b›, and that does not help her.',
      ['Secrecy: C = E(PUb, M), M = D(PRb, C).', 'Anyone can send, only Bob can read.'],
      { hold: { A: ['key:Bob’s public'], B: ['private:Private'], E: ['key:Bob’s public'] }, send: [['A', 'B', 'lock:For Bob']] },
    ),
    beat(
      ALICE_BOB,
      'Authentication',
      'Alice applies her private key: ‹C = E(PR_a, M)›. Anyone can open it with ‹PU_a›, and only Alice could have made it. This gives no confidentiality.',
      ['Authentication: C = E(PRa, M), M = D(PUa, C).', 'This is the idea behind digital signatures. It gives no secrecy.'],
      { hold: { A: ['private:Private'], B: ['key:Alice’s public'] }, send: [['A', 'B', 'doc:Signed by Alice']] },
    ),
    beat(
      ALICE_BOB,
      'Both together',
      'Alice signs with her private key, then encrypts with Bob’s public key: ‹Z = E(PU_b, E(PR_a, M))›. Bob gets proof of sender and secrecy, at the cost of four slow public-key operations.',
      ['Z = E(PUb, E(PRa, M)).', 'It takes four slow operations, so in practice only a small hash and a small key are handled this way.'],
      {
        hold: { A: ['private:Alice’s private', 'key:Bob’s public'], B: ['private:Bob’s private', 'key:Alice’s public'] },
        send: [['A', 'B', 'lock:Signed, encrypted']],
      },
    ),
    pillars(
      'Three uses',
      'Public-key operations are far slower than AES, so real systems use them for small values only. Click each use.',
      [
        'RSA and elliptic curves can do all three. Diffie-Hellman only exchanges keys. DSS only signs.',
        'It needs a trapdoor one-way function: easy forwards, hard backwards, easy backwards if you know the secret.',
        'Public-key encryption is not inherently more secure than symmetric encryption. Both depend on key length and the work to break them.',
      ],
      [
        { name: 'Encrypt', text: 'the sender encrypts with the receiver’s public key.', mat: BLUE, tall: 90 },
        { name: 'Sign', text: 'the sender signs with their own private key.', mat: CORAL, tall: 90 },
        { name: 'Key exchange', text: 'the two sides establish a session key.', mat: AMBER, tall: 90 },
      ],
    ),
  ],
};
export default lesson;
