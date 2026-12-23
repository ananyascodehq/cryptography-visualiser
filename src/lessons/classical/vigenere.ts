import type { Lesson } from '../../course/lesson.ts';
import { vigenere } from '../../crypto/classical.ts';
import { AMBER, arrow, BLUE, CORAL, ease, type Mat, tag, TEAL, WHITE } from '../../draw/props.ts';
import { step } from '../../draw/scenes/step.ts';
import { strip } from '../../draw/scenes/strip.ts';
import { VC, VT } from './shared.ts';

const VP = 'WEAREDISCOVERED',
  VK = 'DECEPTIVEDECEPT';

const vrow = (s: string, y: number, m: Mat | ((i: number) => Mat), o = {}) => strip([...s], 20, y, m, { w: 38, gap: 4, ...o });

const lesson: Lesson = {
  steps: [
    step(
      'Repeat the keyword',
      'Write the keyword DECEPTIVE repeatedly under the plaintext. Each key letter selects one of 26 Caesar shifts, so the cipher is polyalphabetic.',
      ['It is polyalphabetic: the shift changes from letter to letter.', 'Key letter A means shift 0, B means 1, and so on.'],
      2.8,
      (t) => ({
        cam: VC,
        art: vrow(VP, -80, WHITE) + vrow(VK, -10, (i) => (i % 18 < 9 ? AMBER : BLUE), { show: (i: number) => t > 0.4 + i * 0.12 }),
      }),
      VT,
    ),
    step(
      'Encrypt',
      'Add each plaintext letter to the key letter above it, mod 26: ‹C_i = (P_i + K_{i mod m}) mod 26›. The letter E encrypts to I, T and G in different positions, which flattens the frequencies.',
      [`WEAREDISCOVERED becomes ${vigenere(VP, VK)}.`, 'C_i = (P_i + K_i) mod 26.'],
      4,
      (t) => ({
        cam: VC,
        art:
          vrow(VP, -80, (i) => (VP[i] === 'E' && t > 3.4 ? CORAL : WHITE)) +
          vrow(VK, -10, AMBER) +
          vrow(vigenere(VP, VK), 80, (i) => (VP[i] === 'E' && t > 3.4 ? CORAL : TEAL), { show: (i: number) => t > 0.5 + i * 0.18 }),
      }),
      VT,
    ),
    step(
      'Kasiski’s attack',
      'Repeated plaintext at a multiple of the key length gives repeated ciphertext. The gaps reveal m, and then the cipher splits into m separate Caesar ciphers.',
      [
        'VTW appears twice in the full example, 9 apart: the key length is 9 or 3.',
        'This is the Kasiski method.',
        'Once the length is known, it is just several Caesar ciphers.',
      ],
      3,
      (t) => {
        const c = 'ZICVTWQNGRZGVTWAV',
          hit = (i: number) => (i >= 3 && i < 6) || (i >= 12 && i < 15);
        return {
          cam: VC,
          art:
            strip([...c], 0, -20, (i) => (hit(i) && t > 1 ? CORAL : TEAL), {
              w: 36,
              gap: 4,
              z: (i) => (hit(i) ? ease(t, 1, 0.6) * 20 : 0),
            }) +
            (t > 1.8
              ? arrow([(3 - 8) * 40, 60], [(12 - 8) * 40, 60], ease(t, 1.8, 0.7), '#FF7660') + tag([0, 95], '9 letters apart', { size: 19 })
              : ''),
        };
      },
      VT,
    ),
    step(
      'The one-time pad',
      'Use a truly random key as long as the message, only once. For any message of that length, some key would give the same ciphertext, so Eve cannot tell which message is real. This is perfect secrecy.',
      [
        'This is the one-time pad. It is the only cipher with perfect secrecy.',
        'Rules: truly random, as long as the message, never used again.',
        'Problem: making and sharing that much key is impractical.',
      ],
      3.6,
      (t) => {
        const k = 'QMZPTXVGADKWUBH';
        return {
          cam: VC,
          art:
            vrow(VP, -80, WHITE) +
            vrow(k, -10, AMBER, { show: (i: number) => t > 0.4 + i * 0.1 }) +
            vrow(vigenere(VP, k), 80, TEAL, { show: (i: number) => t > 1.8 + i * 0.1 }),
        };
      },
      VT,
    ),
  ],
};
export default lesson;
