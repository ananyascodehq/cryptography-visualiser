import type { Lesson, State } from '../../course/lesson.ts';
import { type Bits, SD, sdes, sdesKeys, xorb } from '../../crypto/ciphers.ts';
import { floor, FLOOR_CAM, PALE } from '../../draw/common.ts';
import { AMBER, block, CORAL, ease, flat, hop, type Mat, tag, TEAL, WHITE } from '../../draw/props.ts';
import { boardFloor, look } from '../../draw/scenes/board.ts';
import { step } from '../../draw/scenes/step.ts';
import { strip } from '../../draw/scenes/strip.ts';
import { on } from './shared.ts';
import { range } from '../../lib/range.ts';

const S = (b: Bits) => b.map(String);

const row = (b: Bits, y: number, m: Mat, o: Parameters<typeof strip>[4] = {}) =>
  strip(S(b), 20, y, on(m)(S(b)), { w: b.length > 8 ? 44 : 50, ...o });

/** Bits fly from their places in one row to new places in another. */
const shuffle = (src: Bits, table: number[], y1: number, y2: number, m: Mat, t: number, at = 0.5) => {
  const x = (i: number, n: number) => 20 + (i - (n - 1) / 2) * 52;
  return (
    src.map((b, i) => block([x(i, src.length), y1], String(b), b ? WHITE : PALE, { w: 46 })).join('') +
    src.map((_, i) => flat(x(i, src.length), y1 - 42, 0, 15, String(i + 1), 'var(--mute)')).join('') +
    table
      .map((f, i) => {
        const p = ease(t, at + i * 0.22, 0.9);
        return p
          ? block(hop(p, [x(f - 1, src.length), y1, 4], [x(i, table.length), y2, 0], 50), String(src[f - 1]), src[f - 1] ? m : PALE, {
              w: 46,
            })
          : '';
      })
      .join('')
  );
};

const KEY10: Bits = [1, 0, 1, 0, 0, 0, 0, 0, 1, 0];

const sd = (s: State) => {
  const p = s.p.split('').map(Number);
  return { p, ...sdes(p, KEY10), keys: sdesKeys(KEY10) };
};

const three = (a: Bits, b: Bits, t: number, names: string[], mats: [Mat, Mat, Mat]) => {
  const c = xorb(a, b);
  return [a, b, c]
    .map(
      (r, j) =>
        tag([-270, [-90, -15, 85][j], 10], names[j], { size: 16 }) +
        row(r, [-90, -15, 85][j], mats[j], j === 2 ? { show: (i) => t > 0.8 + i * 0.25 } : {}),
    )
    .join('');
};

const lesson: Lesson = {
  start: { p: '10010111' },
  inputs: [{ name: 'p', label: 'Message', options: () => ['10010111', '11110011', '00101000', '01110010'].map((v) => [v, v]) }],
  steps: [
    step(
      'Permute the key (P10)',
      'S-DES has a 10-bit key and an 8-bit block. The key 1010000010 first goes through the fixed permutation P10.',
      [
        `P10: ${SD.P10.join(' ')}.`,
        'Output bit 1 is input bit 3, output bit 2 is input bit 5, and so on.',
        'Result: 1000001100.',
        'S-DES was designed by Edward Schaefer for teaching.',
      ],
      4,
      (t) => ({ cam: FLOOR_CAM, art: shuffle(KEY10, SD.P10, -60, 70, AMBER, t) }),
      floor,
    ),
    step(
      'Derive ‹K_1› and ‹K_2›',
      'Rotate each 5-bit half left by 1 and apply P8 to get ‹K_1›. Rotate by 2 more and apply P8 again to get ‹K_2›.',
      [
        `P8: ${SD.P8.join(' ')}.`,
        'After the first shift (LS-1): 0000111000. K1 = 10100100.',
        'After the second shift (LS-2): 0010000011. K2 = 01000011.',
      ],
      4,
      (t) => {
        const k = sdesKeys(KEY10);
        return look(
          [
            ['P10', k.p.join('')],
            ['LS-1', k.a.join('')],
            ['K1', k.k1.join('')],
            ['LS-2 again', k.b.join('')],
            ['K2', k.k2.join('')],
          ],
          { w: [130, 220], h: 42, show: (r) => t > 0.2 + r * 0.7, hi: (r) => (r === 2 || r === 4 ? AMBER : null) },
        );
      },
      boardFloor,
    ),
    step(
      'Initial permutation',
      (s) => `The plaintext ${s.p} goes through ‹IP›, then splits into 4-bit halves L and R. ‹IP› adds no security. DES has one too.`,
      (s) => [`IP: ${SD.IP.join(' ')}.`, `After IP: ${sd(s).ip.join('')}.`],
      3.6,
      (t, s) => ({ cam: FLOOR_CAM, art: shuffle(sd(s).p, SD.IP, -60, 70, TEAL, t) }),
      floor,
    ),
    step(
      'Expand and add the key',
      (s) =>
        `E/P expands the right half ${sd(s).ip.slice(4).join('')} from 4 to 8 bits by using each bit twice. XOR the result with ‹K_1›.`,
      (s) => [`E/P: ${SD.EP.join(' ')}.`, `${sd(s).f1.wide.join('')} ⊕ 10100100 = ${sd(s).f1.mixed.join('')}.`],
      3.6,
      (t, s) => ({ cam: FLOOR_CAM, art: three(sd(s).f1.wide, sd(s).k1, t, ['E/P output', 'K1', 'Result'], [WHITE, AMBER, CORAL]) }),
      floor,
    ),
    step(
      'S-box substitution',
      (s) => {
        const f = sd(s).f1;
        return `Bits 1 and 4 of each half select the row, bits 2 and 3 the column. S0 gives ${f.vals[0]} and S1 gives ${f.vals[1]}, so the output is ${f.small.join('')}. This is the only non-linear step.`;
      },
      (s) => {
        const f = sd(s).f1;
        return [
          'Row: bits 1 and 4. Column: bits 2 and 3.',
          `S0: row ${f.at[0][0]}, column ${f.at[0][1]} gives ${f.vals[0]}.`,
          `S1: row ${f.at[1][0]}, column ${f.at[1][1]} gives ${f.vals[1]}.`,
          'This is the only non-linear part.',
        ];
      },
      2.8,
      (t, s) => {
        const f = sd(s).f1,
          g = (i: number, x: number) =>
            range(16)
              .map((q) => {
                const r = q >> 2,
                  c = q & 3,
                  hit = r === f.at[i][0] && c === f.at[i][1],
                  lit = (r === f.at[i][0] && t > 0.7) || (c === f.at[i][1] && t > 1.3);
                return block([x + (c - 1.5) * 56, (r - 1.5) * 56], String(SD.S[i][r][c]), hit && t > 1.9 ? TEAL : lit ? AMBER : WHITE, {
                  w: 50,
                  h: hit && t > 1.9 ? 38 : 20,
                });
              })
              .join('') + tag([x, -145, 20], `S${i}: ${f.mixed.slice(i * 4, i * 4 + 4).join('')}`, { size: 18 });
        return { cam: FLOOR_CAM, art: g(0, -150) + g(1, 150) };
      },
      floor,
    ),
    step(
      'P4, then XOR into L',
      (s) =>
        `Permute the 4 bits with P4 and XOR them into the left half. That completes ‹f_{K1}›. The right half is unchanged, as in any Feistel round.`,
      (s) => {
        const d = sd(s);
        return [
          `P4 is ${SD.P4.join(' ')}, so ${d.f1.small.join('')} becomes ${d.f1.out.join('')}.`,
          `${d.ip.slice(0, 4).join('')} ⊕ ${d.f1.out.join('')} = ${d.one.slice(0, 4).join('')}.`,
          `After round 1: ${d.one.join('')}.`,
        ];
      },
      2.8,
      (t, s) => {
        const d = sd(s);
        return { cam: FLOOR_CAM, art: three(d.ip.slice(0, 4), d.f1.out, t, ['L', 'P4 output', 'New L'], [WHITE, CORAL, TEAL]) };
      },
      floor,
    ),
    step(
      'Swap and second round',
      (s) =>
        `Swap the halves, apply ‹f_{K2}›, then ‹IP^{−1}›. The ciphertext is ${sd(s).out.join('')}. Decryption is the same with ‹K_2› first.`,
      (s) => {
        const d = sd(s);
        return [
          `After the swap: ${d.sw.join('')}.`,
          `After round 2: ${d.two.join('')}.`,
          `‹IP^{−1}›: ${SD.FP.join(' ')}. Ciphertext: ${d.out.join('')}.`,
          'To decrypt, use key 2 first, then key 1.',
          '‹C = IP^{−1}(f_{K_2}(SW(f_{K_1}(IP(P)))))›.',
        ];
      },
      4,
      (t, s) => {
        const d = sd(s);
        return look(
          [
            ['plaintext', d.p.join('')],
            ['IP', d.ip.join('')],
            ['round 1', d.one.join('')],
            ['swap', d.sw.join('')],
            ['round 2', d.two.join('')],
            ['IP⁻¹', d.out.join('')],
          ],
          { w: [130, 200], h: 40, show: (r) => t > 0.2 + r * 0.6, hi: (r) => (r === 5 ? TEAL : null) },
        );
      },
      boardFloor,
    ),
  ],
};
export default lesson;
