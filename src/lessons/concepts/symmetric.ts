import type { Lesson } from '../../course/lesson.ts';
import { AMBER, CORAL, TEAL, WHITE } from '../../draw/props.ts';
import { boardFloor, look } from '../../draw/scenes/board.ts';
import { type Flow, flowStep } from '../../draw/scenes/flow.ts';
import { pillars } from '../../draw/scenes/pillars.ts';
import { step } from '../../draw/scenes/step.ts';

const F: Flow = {
  nodes: {
    p: [-280, 0, 'Plaintext', WHITE],
    e: [-110, 0, 'Encrypt'],
    k: [-110, -120, 'Key', AMBER, 80],
    c: [40, 0, 'Channel', TEAL],
    d: [190, 0, 'Decrypt'],
    k2: [190, -120, 'Key', AMBER, 80],
    o: [350, 0, 'Plaintext', WHITE],
  },
  edges: [
    ['p', 'e'],
    ['k', 'e'],
    ['e', 'c'],
    ['c', 'd'],
    ['k2', 'd'],
    ['d', 'o'],
  ],
};

const lesson: Lesson = {
  steps: [
    flowStep(
      'Five components',
      'Plaintext, encryption algorithm, secret key, ciphertext, decryption algorithm. By Kerckhoffs’s principle everything except the key is assumed public.',
      [
        'Five parts: plaintext, encryption algorithm, secret key, ciphertext, decryption algorithm.',
        'C = E(K, P) and P = D(K, C).',
        'The algorithm is public. Only the key is secret (Kerckhoffs’s principle).',
      ],
      F,
      [
        { path: ['k', 'e'], labels: ['k'], mat: AMBER },
        { path: ['p', 'e', 'c', 'd', 'o'], labels: ['HELLO', 'HELLO', 'KHOOR', 'KHOOR', 'HELLO'], mat: WHITE, at: 0.8 },
        { path: ['k2', 'd'], labels: ['k'], mat: AMBER, at: 2.8 },
      ],
    ),
    step(
      'Brute force',
      'Every extra key bit doubles the search. At ‹10^18› keys a second, the whole 56-bit key space takes 0.07 s, while half the 128-bit space takes about ‹5 × 10^12› years.',
      [
        'Brute force tries half the keys on average.',
        'DES: 56 bits, about 7.2 × 10^16 keys.',
        'AES: 128 bits, about 3.4 × 10^38 keys.',
        '128 bits at 10^18 a second still needs about 5 × 10^12 years.',
      ],
      3.4,
      (t) => ({
        ...look(
          [
            ['Key', 'Number of keys', 'Average time'],
            ['26', '4 × 10^26', '6 years'],
            ['56', '7.2 × 10^16', '0.04 seconds'],
            ['128', '3.4 × 10^38', '5 × 10^12 years'],
            ['256', '1.2 × 10^77', 'longer still'],
          ].map((r, i) => (i === 1 ? ['A-Z mix', r[1], r[2]] : i > 1 ? [`${r[0]} bits`, r[1], r[2]] : r)),
          { w: [100, 170, 190], h: 36, size: 17, show: (r) => t > 0.2 + r * 0.6, hi: (r) => (r === 2 ? CORAL : r === 3 ? TEAL : null) },
        ),
      }),
      boardFloor,
    ),
    pillars(
      'Attack models',
      'Cryptanalysis is classified by what the attacker has. Each model here gives more power than the last. Click each one.',
      [
        'A cipher is computationally secure if breaking it costs more than the information is worth, or takes longer than its useful life.',
        'Unconditionally secure: cannot be broken with any amount of computing. Only the one-time pad is.',
      ],
      [
        { name: 'Ciphertext only', text: 'only the ciphertext and the algorithm. The weakest attacker.', mat: CORAL },
        { name: 'Known plaintext', text: 'one or more plaintext and ciphertext pairs under the same key.', mat: CORAL },
        {
          name: 'Chosen plaintext',
          text: 'plaintexts chosen by the attacker, with their ciphertexts. Differential cryptanalysis uses this.',
          mat: CORAL,
        },
        {
          name: 'Chosen ciphertext',
          text: 'ciphertexts chosen by the attacker, with their decryptions. Textbook RSA falls to this.',
          mat: CORAL,
        },
      ],
    ),
  ],
};
export default lesson;
