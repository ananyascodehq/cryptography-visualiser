// Ciphers from before computers. Letters are 0 to 25.
import type { Lesson, State } from '../lesson.ts';
import { boardFloor, look, step, strip } from '../engines.ts';
import { AMBER, BLUE, CORAL, INK, NAVY, TEAL, WHITE, arrow, block, box, clamp, dial, ease, fit, flat, hop, lerp, slab, stack, tag, type Mat, type Spot } from '../props.ts';

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const AZ = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], n = (c: string) => c.charCodeAt(0) - 65, L = (v: number) => AZ[((v % 26) + 26) % 26];
export const caesar = (s: string, k: number) => [...s].map((c) => L(n(c) + k)).join('');
const T1 = () => slab(-330, -150, 660, 300), C1 = fit(-330, -150, 660, 300, 30);

const FREQ = [8.2, 1.5, 2.8, 4.3, 12.7, 2.2, 2, 6.1, 7, 0.2, 0.8, 4, 2.4, 6.7, 7.5, 1.9, 0.1, 6, 6.3, 9.1, 2.8, 1, 2.4, 0.2, 2, 0.1];
export const CAESAR: Lesson = {
  id: 'caesar', title: 'Caesar and frequency analysis', start: { k: '3' }, inputs: [{ name: 'k', label: 'Shift', options: () => range(25).map((i) => [String(i + 1), String(i + 1)]) }],
  steps: [
    step('Shift cipher', (s) => `Map A to Z onto 0 to 25 and add the key mod 26. With ‹K = ${s.k}›, A becomes ${L(+s.k)}, B becomes ${L(1 + +s.k)}, and Z wraps to ${L(25 + +s.k)}.`, (s) => [`C = (P + ${s.k}) mod 26 and P = (C − ${s.k}) mod 26.`, 'Caesar himself used a shift of 3.'], 3, (t, s) => {
      const u = ease(t, 0.5, 1.6) * +s.k, ring = (r: number, shift: number, sz: number, f: string, z: number) => AZ.map((_, i) => { const a = ((i - shift) / 26) * Math.PI * 2 - Math.PI * 0.75; return flat(r * Math.cos(a), r * Math.sin(a), z, sz, AZ[i], f); }).join('');
      const D = dial(0, 0, 200, 0), I = dial(0, 0, 148, 0);
      return { cam: fit(-230, -230, 460, 460, 20), art: D.art + ring(172, 0, 24, INK, 16) + `<g>${I.art.replace(/<g opacity[\s\S]*?<\/g>/, '')}</g>` + ring(122, u, 24, '#D4422F', 16) + flat(0, 0, 16, 34, `+${Math.round(u)}`) };
    }, () => slab(-230, -230, 460, 460)),
    step('Encrypt', (s) => `Encrypt letter by letter with ‹C = (P + ${s.k}) mod 26›. MEET ME becomes ${caesar('MEETME', +s.k).slice(0, 4)} ${caesar('MEETME', +s.k).slice(4)}.`, (s) => [`MEET becomes ${caesar('MEET', +s.k)}.`, 'It is a monoalphabetic substitution: each letter always turns into the same letter.'], 3.4, (t, s) => ({ cam: C1, art: [...'MEETME'].map((c, i) => { const u = ease(t, 0.5 + i * 0.3, 0.8), x = (i - 2.5) * 92; return block([x, -60], c, WHITE, { w: 66 }) + arrow([x, -18], [x, 26], u, '#8FA6C8') + (u > 0.5 ? block([x, 66], L(n(c) + +s.k), AMBER, { w: 66 }) : ''); }).join('') }), T1),
    step('Brute-force it', (s) => `The key space has only 25 useful keys, so try them all. Only shift ${s.k} gives readable English.`, ['Brute force works because the key space is only 25.', 'It also needs a known method and a language you can recognise.'], 4, (t, s) => {
      const c = caesar('MEETME', +s.k), from = Math.max(1, Math.min(18, +s.k - 4)), k = Math.floor(clamp((t - 0.4) / 3) * 8 + 0.01);
      return { ...look(range(8).map((i) => [`−${from + i}`, caesar(c, -(from + i))]), { w: [70, 190], h: 30, show: (r) => r < k, hi: (r) => (from + r === +s.k && t > 3.5 ? TEAL : null) }) };
    }, boardFloor),
    step('Frequency analysis', 'A general monoalphabetic substitution has ‹26! ≈ 4 × 10^26› keys, yet it still falls. Each letter keeps its frequency, so E at 12.7% gives itself away.', ['26! is about 4 × 10^26 keys, yet it is easy to break.', 'Most common in English: E 12.7%, T 9.1%, A 8.2%, O 7.5%, I 7.0%.', 'Match the tallest bars, then look for pairs such as TH.', 'Ciphers that hide these counts resist this attack.'], 3, (t) => ({ cam: fit(-340, -90, 680, 180, 150), art: FREQ.map((f, i) => block([(i - 12.5) * 25, 0], AZ[i], f > 7.4 ? AMBER : BLUE, { w: 22, h: Math.max(2, f * 13 * ease(t, 0.2 + i * 0.05, 0.8)), size: 16 })).join('') }), () => slab(-340, -90, 680, 180)),
  ],
};

/* ---------- Playfair ---------- */
export const square = (key: string) => [...new Set(key + 'ABCDEFGHIKLMNOPQRSTUVWXYZ')];
export const pairs = (s: string) => { const o: string[] = []; for (let i = 0; i < s.length;) { const a = s[i], b = s[i + 1]; if (!b || a === b) { o.push(a + 'X'); i++; } else { o.push(a + b); i += 2; } } return o; };
export const playfair = (q: string[], p: string) => { const [a, b] = [...p].map((c) => q.indexOf(c)), [ra, ca, rb, cb] = [a / 5 | 0, a % 5, b / 5 | 0, b % 5]; return ra === rb ? q[ra * 5 + (ca + 1) % 5] + q[rb * 5 + (cb + 1) % 5] : ca === cb ? q[((ra + 1) % 5) * 5 + ca] + q[((rb + 1) % 5) * 5 + cb] : q[ra * 5 + cb] + q[rb * 5 + ca]; };
const PQ = square('MONARCHY'), pc = (i: number): Spot => [(i % 5 - 2) * 62, ((i / 5 | 0) - 2) * 62];
const PT = () => slab(-190, -190, 380, 380), PCAM = fit(-190, -190, 380, 380, 20);
const pfScene = (from: string, t: number) => { const to = playfair(PQ, from), u = ease(t, 0.8, 0.6), v = ease(t, 1.6, 0.6); return PQ.map((c, i) => { const f = from.includes(c), o = to.includes(c); return block(pc(i), c === 'I' ? 'I/J' : c, o && v > 0.5 ? TEAL : f && u > 0.5 ? AMBER : WHITE, { w: 54, h: 22 + (f ? u * 14 : 0) + (o ? v * 14 : 0) }); }).join(''); };
export const PLAYFAIR: Lesson = {
  id: 'playfair', title: 'Playfair',
  steps: [
    step('Build the key matrix', 'Fill a 5 × 5 matrix with the keyword MONARCHY, skipping repeated letters, then the rest of the alphabet. I and J share a cell.', ['I and J share one square, so 25 letters fit.', 'Never write a letter twice.'], 4, (t) => ({ cam: PCAM, art: PQ.map((c, i) => { const u = ease(t, 0.2 + i * 0.12, 0.5); return u ? block([pc(i)[0], pc(i)[1], (1 - u) * 90], c === 'I' ? 'I/J' : c, i < 8 ? AMBER : WHITE, { w: 54, h: 22 }) : ''; }).join('') }), PT),
    step('Split into digrams', 'Encrypt two letters at a time. If a pair repeats a letter, insert a filler X: BALLOON becomes BA LX LO ON.', ['Add an X at the end if one letter is left over.', 'Working on pairs hides single letter counts: there are 676 possible pairs.'], 3, (t) => ({ cam: C1, art: pairs('BALLOON').flatMap((p, i) => [...p].map((c, j) => { const u = ease(t, 0.4 + i * 0.4, 0.6); return u ? block([(i - 1.5) * 150 + (j ? 32 : -32), 0, (1 - u) * 80], c, c === 'X' ? CORAL : WHITE, { w: 58 }) : ''; })).join('') }), T1),
    step('Rule 1: same row', 'A and R are in the same row, so replace each with the letter to its right, wrapping at the end. AR becomes RM.', ['AR becomes RM.', 'Decrypt: take the letter to the left.'], 2.6, (t) => ({ cam: PCAM, art: pfScene('AR', t) }), PT),
    step('Rule 2: same column', 'M and U are in the same column, so replace each with the letter below, wrapping at the bottom. MU becomes CM.', ['MU becomes CM.', 'Decrypt: take the letter above.'], 2.6, (t) => ({ cam: PCAM, art: pfScene('MU', t) }), PT),
    step('Rule 3: rectangle', 'Otherwise each letter keeps its own row and takes the column of its partner. HS becomes BP. Decryption reverses the direction in rules 1 and 2.', ['HS becomes BP.', 'Most pairs follow this rule.', 'Always keep your own row and take the other letter’s column.'], 2.6, (t) => ({ cam: PCAM, art: pfScene('HS', t) }), PT),
  ],
};

/* ---------- Hill ---------- */
export const HK = [[17, 17, 5], [21, 18, 21], [2, 2, 19]], HI = [[4, 9, 15], [15, 17, 6], [24, 0, 17]];
export const hill = (p: number[], k: number[][]) => range(3).map((j) => p.reduce((s, v, i) => s + v * k[i][j], 0) % 26);
const hillScene = (t: number, P: number[], K: number[][], col: number, m: Mat) => {
  const g = (i: number, j: number): Spot => [(j - 1) * 66 + 60, (i - 1) * 66];
  const done = Math.min(3, Math.floor(clamp((t - 0.6) / 3) * 3 + 0.01)), c = col < 0 ? done : col, sum = (j: number) => P.reduce((s, v, i) => s + v * K[i][j], 0);
  return P.map((v, i) => block([-150, (i - 1) * 66], String(v), WHITE, { w: 56 })).join('') + K.flatMap((r, i) => r.map((v, j) => block(g(i, j), String(v), j === c && done < 3 ? m : NAVY, { w: 56 }))).join('')
    + range(3).map((j) => (j < done ? block([(j - 1) * 66 + 60, 150], String(sum(j) % 26), TEAL, { w: 56 }) : '')).join('') + (done < 3 && t > 0.5 ? tag([-120, 160], `${P.map((v, i) => `${v}×${K[i][done]}`).join(' + ')} = ${sum(done)}`, { size: 15 }) : '');
};
const HT = () => slab(-230, -130, 440, 330), HC = fit(-230, -130, 440, 330, 40);
export const HILL: Lesson = {
  id: 'hill', title: 'Hill cipher',
  steps: [
    step('Encode as a vector', 'Take m letters at a time as a row vector over ‹Z_26›. With ‹m = 3›, PAY becomes ‹(15, 0, 24)›.', ['The block size is the size of the key matrix, here 3.', 'Always start counting from A = 0.'], 2.4, (t) => ({ cam: C1, art: [...'PAY'].map((c, i) => { const u = ease(t, 0.5 + i * 0.4, 0.7), x = (i - 1) * 130; return block([x, -50], c, WHITE, { w: 74 }) + arrow([x, -6], [x, 34], u, '#8FA6C8') + (u > 0.5 ? block([x, 74], String(n(c)), AMBER, { w: 74 }) : ''); }).join('') }), T1),
    step('Multiply by the key matrix', 'Compute ‹C = PK mod 26›. Each output letter is a linear combination of all three plaintext letters.', ['C = P K mod 26, with P written as a row (Stallings 6e).', '15×17 + 0×21 + 24×2 = 303, and 303 mod 26 = 17.', 'Results: 17, 17, 11.'], 4.2, (t) => ({ cam: HC, art: hillScene(t, [15, 0, 24], HK, -1, AMBER) }), HT),
    step('Decode the ciphertext', '‹(17, 17, 11)› is RRL. Changing one plaintext letter can change the whole block, so single-letter and digram frequencies are hidden for ‹m = 3›.', ['PAY becomes RRL with this key.', 'A 3 by 3 Hill cipher hides single letters and pairs.'], 2.4, (t) => ({ cam: C1, art: hill([15, 0, 24], HK).map((v, i) => { const u = ease(t, 0.5 + i * 0.4, 0.7), x = (i - 1) * 130; return block([x, -50], String(v), TEAL, { w: 74 }) + arrow([x, -6], [x, 34], u, '#8FA6C8') + (u > 0.5 ? block([x, 74], L(v), AMBER, { w: 74 }) : ''); }).join('') }), T1),
    step('Decrypt with the inverse', '‹P = CK^{−1} mod 26›. The key matrix must be invertible mod 26, which needs ‹gcd(det K, 26) = 1›.', ['P = C K⁻¹ mod 26.', '‹K^{−1} = (det K)^{−1} adj(K) mod 26›.', 'The key only works if gcd(det K, 26) = 1.', 'Here ‹det K = −939 ≡ 23 (mod 26)›, and ‹23^{−1} ≡ 17 (mod 26)›.'], 4.2, (t) => ({ cam: HC, art: hillScene(t, [17, 17, 11], HI, -1, CORAL) }), HT),
    step('Known-plaintext attack', 'The cipher is completely linear. Collect m independent plaintext and ciphertext pairs and solve ‹K = P^{−1}C mod 26›. That is why modern ciphers need non-linear S-boxes.', ['The Hill cipher is strong against ciphertext-only attacks.', 'It breaks with a known plaintext attack: K = P⁻¹ C mod 26, using m pairs for an m × m key.', 'Modern ciphers add a non-linear step, the S-box, to stop this.'], 3, (t) => ({ cam: HC, art: HK.flatMap((r, i) => r.map((v, j) => { const u = ease(t, 0.4 + (i * 3 + j) * 0.22, 0.3); return block([(j - 1) * 66, (i - 1) * 66 + 30], u > 0.5 ? String(v) : '?', u > 0.5 ? CORAL : NAVY, { w: 56 }); })).join('') }), HT),
  ],
};

/* ---------- Vigenère ---------- */
const VP = 'WEAREDISCOVERED', VK = 'DECEPTIVEDECEPT';
export const vigenere = (p: string, k: string) => [...p].map((c, i) => L(n(c) + n(k[i % k.length]))).join('');
const vrow = (s: string, y: number, m: Mat | ((i: number) => Mat), o = {}) => strip([...s], 20, y, m, { w: 38, gap: 4, ...o });
const VT = () => slab(-370, -140, 740, 280), VC = fit(-370, -140, 740, 280, 30);
export const VIGENERE: Lesson = {
  id: 'vigenere', title: 'Vigenère and the one-time pad',
  steps: [
    step('Repeat the keyword', 'Write the keyword DECEPTIVE repeatedly under the plaintext. Each key letter selects one of 26 Caesar shifts, so the cipher is polyalphabetic.', ['It is polyalphabetic: the shift changes from letter to letter.', 'Key letter A means shift 0, B means 1, and so on.'], 2.8, (t) => ({ cam: VC, art: vrow(VP, -80, WHITE) + vrow(VK, -10, (i) => (i % 18 < 9 ? AMBER : BLUE), { show: (i: number) => t > 0.4 + i * 0.12 }) }), VT),
    step('Encrypt', '‹C_i = (P_i + K_{i mod m}) mod 26›. The plaintext letter E encrypts to I, T and G in different positions, which flattens the frequencies.', [`WEAREDISCOVERED becomes ${vigenere(VP, VK)}.`, 'C_i = (P_i + K_i) mod 26.'], 4, (t) => ({ cam: VC, art: vrow(VP, -80, (i) => (VP[i] === 'E' && t > 3.4 ? CORAL : WHITE)) + vrow(VK, -10, AMBER) + vrow(vigenere(VP, VK), 80, (i) => (VP[i] === 'E' && t > 3.4 ? CORAL : TEAL), { show: (i: number) => t > 0.5 + i * 0.18 }) }), VT),
    step('Kasiski’s attack', 'Repeated plaintext at a multiple of the key length gives repeated ciphertext. The gaps reveal m, and then the cipher splits into m separate Caesar ciphers.', ['VTW appears twice in the full example, 9 apart: the key length is 9 or 3.', 'This is the Kasiski method.', 'Once the length is known, it is just several Caesar ciphers.'], 3, (t) => { const c = 'ZICVTWQNGRZGVTWAV', hit = (i: number) => (i >= 3 && i < 6) || (i >= 12 && i < 15); return { cam: VC, art: strip([...c], 0, -20, (i) => (hit(i) && t > 1 ? CORAL : TEAL), { w: 36, gap: 4, z: (i) => (hit(i) ? ease(t, 1, 0.6) * 20 : 0) }) + (t > 1.8 ? arrow([(3 - 8) * 40, 60], [(12 - 8) * 40, 60], ease(t, 1.8, 0.7), '#FF7660') + tag([0, 95], '9 letters apart', { size: 19 }) : '') }; }, VT),
    step('The one-time pad', 'Use a truly random key as long as the message, only once. Every plaintext of that length is then equally consistent with C, which gives perfect secrecy.', ['This is the one-time pad. It is the only cipher with perfect secrecy.', 'Rules: truly random, as long as the message, never used again.', 'Problem: making and sharing that much key is impractical.'], 3.6, (t) => { const k = 'QMZPTXVGADKWUBH'; return { cam: VC, art: vrow(VP, -80, WHITE) + vrow(k, -10, AMBER, { show: (i: number) => t > 0.4 + i * 0.1 }) + vrow(vigenere(VP, k), 80, TEAL, { show: (i: number) => t > 1.8 + i * 0.1 }) }; }, VT),
  ],
};

/* ---------- transposition ---------- */
export const columns = (s: string, key: string) => [...key].map((_, i) => i).sort((a, b) => Number(key[a]) - Number(key[b])).map((c) => [...s].filter((_, i) => i % key.length === c).join('')).join('');
const RF = 'MEETMEAFTERTHETOGAPARTY', CT = 'ATTACKPOSTPONEDUNTILTWOAMXYZ', CK = '4312567';
export const TRANSPOSE: Lesson = {
  id: 'transpose', title: 'Transposition',
  steps: [
    step('Rail fence', 'Write the plaintext along diagonals over two rows. No letter changes. Only the positions are permuted.', ['This is the rail fence cipher with depth 2.', 'A substitution cipher changes letters. A transposition cipher moves them.'], 3.6, (t) => ({ cam: VC, art: [...RF].map((c, i) => { const u = ease(t, 0.3 + i * 0.1, 0.5); return u ? block([(i - 11) * 31, i % 2 ? 50 : -50, (1 - u) * 70], c, i % 2 ? BLUE : AMBER, { w: 42 }) : ''; }).join('') }), VT),
    step('Read off the rows', 'Concatenate the rows to get the ciphertext. Letter frequencies match plain English, which tells an analyst it is a transposition.', [`Result: ${[...RF].filter((_, i) => i % 2 === 0).join('') + [...RF].filter((_, i) => i % 2).join('')}.`, 'It is easy to break, and letter counts match normal English.'], 3, (t) => { const o = [...RF].map((_, i) => i).sort((a, b) => a % 2 - b % 2 || a - b); return { cam: VC, art: o.map((i, k) => block(hop(ease(t, 0.4 + k * 0.05, 1), [(i - 11) * 31, i % 2 ? 50 : -50], [(k - 11) * 31, 0], 40), RF[i], i % 2 ? BLUE : AMBER, { w: 29 })).join('') }; }, VT),
    step('Columnar transposition', 'Write the plaintext row by row in a grid. The key 4312567 gives the order in which the columns will be read.', ['The key is the order in which the columns are read.', 'Fill empty places at the end with X, Y, Z.'], 3.4, (t) => ({ cam: fit(-230, -190, 460, 380, 10), art: strip([...CK], 0, -130, AMBER, { w: 50 }) + [...CT].map((c, i) => { const u = ease(t, 0.3 + i * 0.09, 0.4); return u ? block([((i % 7) - 3) * 56, ((i / 7) | 0) * 56 - 60, (1 - u) * 60], c, WHITE, { w: 50, h: 24 }) : ''; }).join('') }), () => slab(-230, -190, 460, 380)),
    step('Read the columns in key order', 'Read column 1, then 2, and so on. A second pass breaks up the regular structure. DES and AES repeat this idea, alternating substitution with permutation.', [`Result: ${columns(CT, CK)}.`, 'Doing it twice makes it much harder to break.', 'DES and AES mix both ideas: substitution and transposition.'], 4.6, (t) => { const k = clamp((t - 0.4) / 3.8) * 7; return { cam: fit(-230, -190, 460, 380, 10), art: strip([...CK], 0, -130, AMBER, { w: 50 }) + [...CT].map((c, i) => { const o = Number(CK[i % 7]) - 1, on = o < k; return block([((i % 7) - 3) * 56, ((i / 7) | 0) * 56 - 60], c, on ? TEAL : WHITE, { w: 50, h: o === Math.floor(k) || (on && k - o < 1) ? 36 : 24 }); }).join('') }; }, () => slab(-230, -190, 460, 380)),
  ],
};
export const FENCE = [...RF].filter((_, i) => i % 2 === 0).join('') + [...RF].filter((_, i) => i % 2).join('');

/* ---------- steganography ---------- */
const PIC = range(80).map((i) => { const x = i % 10, y = (i / 10) | 0, sun = Math.hypot(x - 7, y - 2) < 1.7, hill1 = y > 5.4 - 1.6 * Math.sin(x / 2.6); return hill1 ? [70 + y * 6, 150 + x * 2, 110] : sun ? [250, 190, 60] : [150 + y * 8, 200 + y * 3, 240]; });
const SECRET = [...'HI'].flatMap((c) => [...c.charCodeAt(0).toString(2).padStart(8, '0')].map(Number));
const colour = (c: number[]) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
const hide = PIC.map((c, i) => (i < 16 ? [c[0], c[1], (c[2] & ~1) | SECRET[i]] : c));
const photo = (p: number[][], x: number, lift = (_: number) => 0) => stack(p.map((c, i): [Spot, string] => { const a = x + (i % 10) * 30, b = ((i / 10) | 0) * 30 - 105, f = colour(c); return [[a, b], box(a, b, 0, 29, 29, 8 + lift(i), [f, f, f])]; }));
export const STEGO: Lesson = {
  id: 'stego', title: 'Steganography',
  steps: [
    step('Hide the message', 'Encryption hides what a message says. Steganography hides that a message exists. This ordinary image will be the cover.', ['Older tricks: invisible ink, pin holes, marked letters.', 'It needs a lot of cover data to hide a little, and it fails once the trick is known.'], 2.4, (t) => ({ cam: fit(-200, -150, 400, 330, 10), art: photo(PIC.map((c, i) => (t > 0.2 + i * 0.02 ? c : [230, 238, 248])), -150) }), () => slab(-200, -150, 400, 330)),
    step('LSB embedding', (_s: State) => 'Replace the least significant bit of each 8-bit pixel value with one message bit. A value changes by at most 1, which the eye cannot see. Here the message is HI.', ['This is least significant bit (LSB) hiding.', 'H is 01001000 and I is 01001001 in ASCII, so 16 dots carry two letters.', 'Changing 240 to 241 cannot be seen.'], 4, (t) => ({ cam: fit(-200, -150, 400, 330, 60), art: photo(hide, -150, (i) => (i < 16 ? Math.sin(Math.PI * clamp((t - 0.4 - i * 0.18) / 0.7)) * 34 : 0)) + SECRET.map((b, i) => (t > 0.5 + i * 0.18 ? flat(-135 + (i % 10) * 30, ((i / 10) | 0) * 30 - 90, 8, 17, String(b), INK) : '')).join('') }), () => slab(-200, -150, 400, 330)),
    step('Compare the images', 'The image on the right carries the payload. They look the same, but statistical tests can detect LSB embedding, so encrypt the message before hiding it.', ['The one on the right holds HI.', 'You can encrypt the message first, then hide it. That gives both.'], 2, (t) => ({ cam: fit(-350, -150, 700, 330, 10), art: photo(PIC, -330) + photo(hide, lerp(60, 30, ease(t, 0.2, 0.8))) }), () => slab(-350, -150, 700, 330)),
  ],
};
