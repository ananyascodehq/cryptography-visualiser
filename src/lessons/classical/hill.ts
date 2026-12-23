import type { Lesson } from '../../course/lesson.ts';
import { HI, hill, HK, letterAt, letterIndex } from '../../crypto/classical.ts';
import { AMBER, arrow, block, clamp, CORAL, ease, fit, type Mat, NAVY, slab, type Spot, tag, TEAL, WHITE } from '../../draw/props.ts';
import { step } from '../../draw/scenes/step.ts';
import { C1, T1 } from './shared.ts';
import { range } from '../../lib/range.ts';

const hillScene = (t: number, P: number[], K: number[][], col: number, m: Mat) => {
  const g = (i: number, j: number): Spot => [(j - 1) * 66 + 60, (i - 1) * 66];
  const done = Math.min(3, Math.floor(clamp((t - 0.6) / 3) * 3 + 0.01)),
    c = col < 0 ? done : col,
    sum = (j: number) => P.reduce((s, v, i) => s + v * K[i][j], 0);
  return (
    P.map((v, i) => block([-150, (i - 1) * 66], String(v), WHITE, { w: 56 })).join('') +
    K.flatMap((r, i) => r.map((v, j) => block(g(i, j), String(v), j === c && done < 3 ? m : NAVY, { w: 56 }))).join('') +
    range(3)
      .map((j) => (j < done ? block([(j - 1) * 66 + 60, 150], String(sum(j) % 26), TEAL, { w: 56 }) : ''))
      .join('') +
    (done < 3 && t > 0.5 ? tag([-120, 160], `${P.map((v, i) => `${v}×${K[i][done]}`).join(' + ')} = ${sum(done)}`, { size: 15 }) : '')
  );
};

const HT = () => slab(-230, -130, 440, 330),
  HC = fit(-230, -130, 440, 330, 40);

const lesson: Lesson = {
  steps: [
    step(
      'Encode as a vector',
      'Turn letters into numbers, A = 0 to Z = 25, and take m of them at a time as a row. With ‹m = 3›, PAY becomes ‹(15, 0, 24)›.',
      ['The block size is the size of the key matrix, here 3.', 'Always start counting from A = 0.'],
      2.4,
      (t) => ({
        cam: C1,
        art: [...'PAY']
          .map((c, i) => {
            const u = ease(t, 0.5 + i * 0.4, 0.7),
              x = (i - 1) * 130;
            return (
              block([x, -50], c, WHITE, { w: 74 }) +
              arrow([x, -6], [x, 34], u, '#8FA6C8') +
              (u > 0.5 ? block([x, 74], String(letterIndex(c)), AMBER, { w: 74 }) : '')
            );
          })
          .join(''),
      }),
      T1,
    ),
    step(
      'Multiply by the key matrix',
      'Multiply the plaintext row P by the key matrix K and take the remainder mod 26: ‹C = PK mod 26›. Every ciphertext letter now depends on all three plaintext letters.',
      [
        'C = P K mod 26, with P written as a row (Stallings 6e).',
        '15×17 + 0×21 + 24×2 = 303, and 303 mod 26 = 17.',
        'Results: 17, 17, 11.',
      ],
      4.2,
      (t) => ({ cam: HC, art: hillScene(t, [15, 0, 24], HK, -1, AMBER) }),
      HT,
    ),
    step(
      'Decode the ciphertext',
      '‹(17, 17, 11)› is RRL. Changing one plaintext letter can change the whole block, so single-letter and digram frequencies are hidden for ‹m = 3›.',
      ['PAY becomes RRL with this key.', 'A 3 by 3 Hill cipher hides single letters and pairs.'],
      2.4,
      (t) => ({
        cam: C1,
        art: hill([15, 0, 24], HK)
          .map((v, i) => {
            const u = ease(t, 0.5 + i * 0.4, 0.7),
              x = (i - 1) * 130;
            return (
              block([x, -50], String(v), TEAL, { w: 74 }) +
              arrow([x, -6], [x, 34], u, '#8FA6C8') +
              (u > 0.5 ? block([x, 74], letterAt(v), AMBER, { w: 74 }) : '')
            );
          })
          .join(''),
      }),
      T1,
    ),
    step(
      'Decrypt with the inverse',
      'Multiply the ciphertext by the inverse of the key matrix: ‹P = CK^{−1} mod 26›. The inverse exists only if the determinant of K shares no factor with 26: ‹gcd(det K, 26) = 1›.',
      [
        'P = C K⁻¹ mod 26.',
        '‹K^{−1} = (det K)^{−1} adj(K) mod 26›.',
        'The key only works if gcd(det K, 26) = 1.',
        'Here ‹det K = −939 ≡ 23 (mod 26)›, and ‹23^{−1} ≡ 17 (mod 26)›.',
      ],
      4.2,
      (t) => ({ cam: HC, art: hillScene(t, [17, 17, 11], HI, -1, CORAL) }),
      HT,
    ),
    step(
      'Known-plaintext attack',
      'Everything here is multiplication and addition, so the key can be solved for. With m known plaintext blocks and their ciphertexts, ‹K = P^{−1}C mod 26›. Modern ciphers add S-boxes to break this linearity.',
      [
        'The Hill cipher is strong against ciphertext-only attacks.',
        'It breaks with a known plaintext attack: K = P⁻¹ C mod 26, using m pairs for an m × m key.',
        'Modern ciphers add a non-linear step, the S-box, to stop this.',
      ],
      3,
      (t) => ({
        cam: HC,
        art: HK.flatMap((r, i) =>
          r.map((v, j) => {
            const u = ease(t, 0.4 + (i * 3 + j) * 0.22, 0.3);
            return block([(j - 1) * 66, (i - 1) * 66 + 30], u > 0.5 ? String(v) : '?', u > 0.5 ? CORAL : NAVY, { w: 56 });
          }),
        ).join(''),
      }),
      HT,
    ),
  ],
};
export default lesson;
