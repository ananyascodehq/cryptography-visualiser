import type { Lesson } from '../../course/lesson.ts';
import { PALE } from '../../draw/common.ts';
import { AMBER, block, clamp, CORAL, ease, fit, type Mat, slab, tag, TEAL, WHITE } from '../../draw/props.ts';
import { step } from '../../draw/scenes/step.ts';
import { strip } from '../../draw/scenes/strip.ts';
import { bits } from './shared.ts';

const XM = 0b01001000,
  XK = 0b01101011;

const rows3 = (a: number, b: number, t: number, names: [string, string, string], mats: [Mat, Mat, Mat]) => {
  const k = Math.floor(clamp((t - 0.8) / 2.4) * 8 + 0.001),
    y = [-80, -10, 80];
  return (
    strip(bits(a), 20, y[0], mats[0], { w: 46 }) +
    strip(bits(b), 20, y[1], mats[1], { w: 46 }) +
    strip(bits(a ^ b), 20, y[2], mats[2], { w: 46, show: (i) => i < k, glow: (i) => (i === k - 1 && k < 8 ? 1 : 0) }) +
    names.map((n, i) => tag([-255, y[i], 10], n, { size: 17 })).join('')
  );
};

const XB = () => slab(-320, -140, 640, 280),
  XC = fit(-320, -140, 640, 280, 40);

const lesson: Lesson = {
  steps: [
    step(
      'XOR truth table',
      'XOR is addition mod 2: the output is 1 exactly when the inputs differ. It is linear and it is its own inverse.',
      ['0 ⊕ 0 = 0, 0 ⊕ 1 = 1, 1 ⊕ 0 = 1, 1 ⊕ 1 = 0.', 'It is also adding without carrying (addition mod 2).'],
      3,
      (t) => ({
        cam: XC,
        art: [
          [0, 0],
          [0, 1],
          [1, 0],
          [1, 1],
        ]
          .map(([a, b], i) => {
            const x = (i - 1.5) * 140,
              u = ease(t, 0.3 + i * 0.5, 0.6),
              gap = 34;
            return (
              block([x - gap, -40], String(a), a ? AMBER : PALE, { w: 52 }) +
              block([x + gap, -40], String(b), b ? AMBER : PALE, { w: 52 }) +
              (u ? block([x, 50, (1 - u) * 70], String(a ^ b), a ^ b ? TEAL : PALE, { w: 60 }) : '')
            );
          })
          .join(''),
      }),
      XB,
    ),
    step(
      'Encrypt with XOR',
      'Combine plaintext and key bit by bit: ‹C = M ⊕ K›. If K is random and used once, C on its own says nothing about M.',
      ['C = M ⊕ K.', '01001000 ⊕ 01101011 = 00100011. In hex: 48 ⊕ 6b = 23.'],
      3.6,
      (t) => ({ cam: XC, art: rows3(XM, XK, t, ['Message', 'Key', 'C'], [WHITE, AMBER, CORAL]) }),
      XB,
    ),
    step(
      'Decrypt with XOR',
      'Apply the same key again: ‹C ⊕ K = M ⊕ K ⊕ K = M›. One circuit does both encryption and decryption.',
      [
        'C ⊕ K = M ⊕ K ⊕ K = M ⊕ 0 = M.',
        'This is why XOR is in almost every cipher: the same step locks and unlocks.',
        'Anything XOR itself is 0. Anything XOR 0 is unchanged.',
      ],
      3.6,
      (t) => ({ cam: XC, art: rows3(XM ^ XK, XK, t, ['C', 'Key', 'Message'], [CORAL, AMBER, WHITE]) }),
      XB,
    ),
    step(
      'Key reuse breaks it',
      'Encrypt two messages under one key and XOR the ciphertexts: ‹C_1 ⊕ C_2 = M_1 ⊕ M_2›. The key cancels, and the messages leak. This is the two-time pad attack.',
      ['C1 ⊕ C2 = M1 ⊕ M2. The key is gone.', 'This is why a one-time pad or stream cipher key must never repeat.'],
      3.6,
      (t) => ({ cam: XC, art: rows3(XM ^ XK, 0b01000010 ^ XK, t, ['C1', 'C2', 'M1 ⊕ M2'], [CORAL, CORAL, TEAL]) }),
      XB,
    ),
  ],
};
export default lesson;
