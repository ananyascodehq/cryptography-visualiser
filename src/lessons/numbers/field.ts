import type { Lesson } from '../../course/lesson.ts';
import { double, hex, mul } from '../../crypto/aes.ts';
import { PALE } from '../../draw/common.ts';
import { AMBER, block, BLUE, CORAL, ease, flat, type Mat, tag, TEAL } from '../../draw/props.ts';
import { look } from '../../draw/scenes/board.ts';
import { step } from '../../draw/scenes/step.ts';
import { strip } from '../../draw/scenes/strip.ts';
import { BT, WC, WIDE } from './shared.ts';
import { range } from '../../lib/range.ts';

const bit8 = (v: number, n = 8) => [...v.toString(2).padStart(n, '0')];

const pw = ['x⁷', 'x⁶', 'x⁵', 'x⁴', 'x³', 'x²', 'x', '1'];

const GR = (v: number, y: number, m: Mat, o = {}) => strip(bit8(v), 20, y, (i) => (bit8(v)[i] === '1' ? m : PALE), { w: 48, ...o });

const lesson: Lesson = {
  steps: [
    step(
      'Bytes as polynomials',
      'Read the 8 bits of a byte as the coefficients of a polynomial, from ‹x^7› down to 1. This is how ‹GF(2^8)› treats bytes. 0x57 is ‹x^6 + x^4 + x^2 + x + 1›.',
      [
        'The field is GF(2^8). It has 256 elements, one for each byte.',
        '57 in hex is 0101 0111.',
        'Ordinary arithmetic mod 256 will not do: 256 is not prime, so many bytes would have no inverse.',
      ],
      2.4,
      (t) => ({
        cam: WC,
        art:
          GR(0x57, -20, AMBER) +
          pw
            .map((p, i) =>
              t > 0.4 + i * 0.15 ? flat(20 + (i - 3.5) * 54, 46, 0, 24, p, bit8(0x57)[i] === '1' ? 'var(--on-slab)' : 'var(--dim)') : '',
            )
            .join(''),
      }),
      WIDE,
    ),
    step(
      'Addition is XOR',
      'Coefficients add mod 2, so addition is bitwise XOR and there are no carries. ‹{57} + {83} = {d4}›. Subtraction is the same operation.',
      ['(x⁶+x⁴+x²+x+1) + (x⁷+x+1) = x⁷+x⁶+x⁴+x².', 'Adding and subtracting are the same thing here.', '57 ⊕ 83 = d4.'],
      3,
      (t) => ({
        cam: WC,
        art:
          GR(0x57, -90, AMBER) +
          GR(0x83, -20, BLUE) +
          GR(0xd4, 80, TEAL, { show: (i: number) => t > 0.6 + i * 0.25 }) +
          ['57', '83', 'd4'].map((n, i) => tag([-240, [-90, -20, 80][i], 10], n)).join(''),
      }),
      WIDE,
    ),
    step(
      'Multiply by x (xtime)',
      'Shift left by one. If the degree reaches 8, reduce by ‹m(x) = x^8 + x^4 + x^3 + x + 1›, which means XOR with 0x1b.',
      [
        'x · {57} = {ae}: no 1 falls off.',
        'x · {ae} = {47}: a 1 falls off, so {5c} ⊕ {1b} = {47}.',
        '1b comes from the AES polynomial x⁸ + x⁴ + x³ + x + 1.',
      ],
      4.4,
      (t) => {
        const u = ease(t, 0.5, 1),
          done = t > 2.6;
        return {
          cam: WC,
          art:
            strip(bit8(0xae), 20 - u * 54, -70, (i) => (i === 0 && u > 0.6 ? CORAL : bit8(0xae)[i] === '1' ? AMBER : PALE), {
              w: 48,
              z: (i) => (i === 0 ? -0 : 0),
            }) +
            (u === 1 ? block([20 + 3.5 * 54, -70], '0', PALE, { w: 48 }) : '') +
            (t > 1.7 ? GR(0x1b, 0, CORAL) + tag([-240, 0, 10], '1b') : '') +
            (done ? GR(0x47, 80, TEAL, { show: (i: number) => t > 2.6 + i * 0.15 }) + tag([-240, 80, 10], '47') : ''),
        };
      },
      WIDE,
    ),
    step(
      'General multiplication',
      'Split one factor into powers of x and use xtime repeatedly. ‹{83} = {80} + {02} + {01}›, so XOR those three multiples of 0x57 to get ‹{c1}›.',
      [
        '{57} · {83} = {c1}. This is the worked example in FIPS 197.',
        '{57} ⊕ {ae} ⊕ {38} = {c1}.',
        'MixColumns in AES multiplies by 2 and 3 in just this way.',
      ],
      4.6,
      (t) => {
        let v = 0x57;
        const rows = range(8).map((i) => {
          const r = [`× ${hex(1 << i)}`, hex(v), bit8(v).join('')];
          v = double(v);
          return r;
        });
        return {
          ...look([...rows, ['', hex(mul(0x57, 0x83)), bit8(mul(0x57, 0x83)).join('')]], {
            w: [90, 70, 180],
            h: 30,
            size: 18,
            show: (r) => t > 0.2 + r * 0.35 + (r === 8 ? 1 : 0),
            hi: (r) => (r === 8 ? TEAL : t > 3.2 && (0x83 >> r) & 1 ? AMBER : null),
          }),
        };
      },
      BT,
    ),
  ],
};
export default lesson;
