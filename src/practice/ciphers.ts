import { type Bits, pick as permute, SD, sdes, sdesKeys } from '../crypto/ciphers.ts';
import { add, type Curve, inverse, mod, points, type Pt, show, times } from '../crypto/curve.ts';
import { gcd, inv, pow } from '../crypto/numbers.ts';
import { EC, G, N } from '../crypto/signatures.ts';
import { range } from '../lib/range.ts';
import { powerWork } from './numbers.ts';
import { between, bits, number, oneOf, type Pick, type Problem } from './problem.ts';

const word = (b: Bits, cut = 4) => b.join('').replace(new RegExp(`(.{${cut}})(?=.)`, 'g'), '$1 ');
export function sdesProblem(pick: Pick): Problem {
  const key = range(10).map(() => pick(2)),
    text = range(8).map(() => pick(2)),
    K = sdesKeys(key),
    r = sdes(text, key),
    box = (f: typeof r.f1) =>
      `S0 row ${f.at[0][0]}, column ${f.at[0][1]} gives ${f.vals[0]}. S1 row ${f.at[1][0]}, column ${f.at[1][1]} gives ${f.vals[1]}.`;
  const half = (b: Bits) => [word(b.slice(0, 4)), word(b.slice(4))];
  return {
    given: `Encrypt the block ${word(text)} with Simplified DES and the key ${word(key, 5)}.`,
    tables: [
      {
        name: 'Permutations',
        rows: (['P10', 'P8', 'IP', 'EP', 'P4', 'FP'] as const).map((n) => [n === 'EP' ? 'E/P' : n === 'FP' ? 'IP⁻¹' : n, SD[n].join(' ')]),
      },
      { name: 'S0', rows: SD.S[0] },
      { name: 'S1', rows: SD.S[1] },
    ],
    parts: [
      bits('Apply P10 to the key.', K.p, 'P10 lists which key bit goes to each place.', word(K.p, 5)),
      bits(
        'Find ‹K_1›.',
        K.k1,
        'Rotate each 5-bit half left by 1, then apply P8.',
        `After the rotation: ${word(K.a, 5)}. P8 picks ${word(K.k1)}.`,
      ),
      bits(
        'Find ‹K_2›.',
        K.k2,
        'Rotate the halves left by 2 more, then apply P8.',
        `After the rotation: ${word(K.b, 5)}. P8 picks ${word(K.k2)}.`,
      ),
      bits(
        'Apply IP to the plaintext.',
        r.ip,
        'IP lists which plaintext bit goes to each place.',
        `The halves are L = ${half(r.ip)[0]} and R = ${half(r.ip)[1]}.`,
      ),
      bits(
        'Round 1: find ‹E/P(R) ⊕ K_1›.',
        r.f1.mixed,
        'Expand the right half to 8 bits, then XOR with the key.',
        `E/P gives ${word(permute(r.ip.slice(4), SD.EP))}. XOR with ${word(K.k1)} gives ${word(r.f1.mixed)}.`,
      ),
      bits(
        'Round 1: find the output of F, after P4.',
        r.f1.out,
        'In each half, bits 1 and 4 give the row, and bits 2 and 3 the column. Then apply P4.',
        `${box(r.f1)} P4 turns ${word(r.f1.small)} into ${word(r.f1.out)}.`,
      ),
      bits(
        'XOR with the left half, then swap the halves. What are the 8 bits?',
        r.sw,
        'The new left half is the old right half.',
        `${half(r.ip)[0]} ⊕ ${word(r.f1.out)} = ${half(r.one)[0]}. After the swap: ${word(r.sw)}.`,
      ),
      bits(
        'Do round 2 with ‹K_2›, without a swap. What are the 8 bits?',
        r.two,
        'Same F, with K2. XOR its output with the left half.',
        `E/P ⊕ K2 gives ${word(r.f2.mixed)}. ${box(r.f2)} P4 gives ${word(r.f2.out)}, and the block becomes ${word(r.two)}.`,
      ),
      bits('Apply the inverse of IP. What is the ciphertext?', r.out, 'Use the row IP⁻¹.', word(r.out)),
    ],
  };
}

export function rsaProblem(pick: Pick): Problem {
  const P = [5, 7, 11, 13, 17, 19, 23],
    p = oneOf(pick, P),
    q = oneOf(
      pick,
      P.filter((v) => v !== p && v * p > 50 && v * p < 400),
    ),
    n = p * q,
    phi = (p - 1) * (q - 1);
  const e = oneOf(
      pick,
      [3, 5, 7, 11, 13, 17].filter((v) => v < phi && gcd(v, phi) === 1 && inv(v, phi) !== v),
    ),
    d = inv(e, phi);
  let m: number;
  do m = between(pick, 2, n - 2);
  while (gcd(m, n) !== 1);
  const c = pow(m, e, n);
  return {
    given: `RSA with ‹p = ${p}›, ‹q = ${q}› and ‹e = ${e}›. Encrypt ‹M = ${m}›, then decrypt the result.`,
    parts: [
      number('Find n.', n, '‹n = pq›.', `‹n = ${p} × ${q} = ${n}›.`),
      number('Find ‹φ(n)›.', phi, '‹φ(n) = (p − 1)(q − 1)›.', `‹φ(n) = ${p - 1} × ${q - 1} = ${phi}›.`),
      number(
        'Find d.',
        d,
        '‹d ≡ e^{−1} (mod φ(n))›. Use the extended Euclidean algorithm.',
        `‹${e} × ${d} = ${e * d} = ${(e * d - 1) / phi} × ${phi} + 1›.`,
        phi,
      ),
      number('Find the ciphertext ‹C›.', c, '‹C = M^e mod n›.', powerWork(m, e, n), n),
      number('Decrypt ‹C›. What do you get?', m, '‹M = C^d mod n›.', powerWork(c, d, n), n),
    ],
  };
}

const primitive = (q: number) => range(q - 2, 2).filter((g) => range(q - 2, 1).every((e) => pow(g, e, q) !== 1));
export function dhProblem(pick: Pick): Problem {
  const q = oneOf(pick, [11, 13, 17, 19, 23, 29, 31, 37]),
    g = oneOf(pick, primitive(q).slice(0, 4)),
    a = between(pick, 3, q - 3);
  let b: number;
  do b = between(pick, 3, q - 3);
  while (b === a);
  const ya = pow(g, a, q),
    yb = pow(g, b, q),
    k = pow(yb, a, q);
  return {
    given: `Diffie-Hellman with ‹q = ${q}› and the primitive root ‹α = ${g}›. Alice’s private key is ‹X_A = ${a}› and Bob’s is ‹X_B = ${b}›.`,
    parts: [
      number('Find Alice’s public key ‹Y_A›.', ya, '‹Y_A = α^{X_A} mod q›.', powerWork(g, a, q), q),
      number('Find Bob’s public key ‹Y_B›.', yb, '‹Y_B = α^{X_B} mod q›.', powerWork(g, b, q), q),
      number('Alice computes the shared key from ‹Y_B›. What is ‹K›?', k, '‹K = Y_B^{X_A} mod q›.', powerWork(yb, a, q), q),
      number(
        'Bob computes it from ‹Y_A›. What does he get?',
        k,
        '‹K = Y_A^{X_B} mod q›.',
        `${powerWork(ya, b, q)} Both have the same key.`,
        q,
      ),
    ],
  };
}

const at = (P: Pt) => P as number[];
export function ecProblem(pick: Pick): Problem {
  let c: Curve, all: [number, number][];
  do {
    c = { p: oneOf(pick, [11, 13, 17, 19, 23]), a: between(pick, 1, 6), b: between(pick, 1, 9) };
    all = points(c).filter(([, y]) => y);
  } while ((4 * c.a ** 3 + 27 * c.b ** 2) % c.p === 0 || new Set(all.map((x) => x[0])).size < 3);
  const P = oneOf(pick, all),
    Q = oneOf(
      pick,
      all.filter((x) => x[0] !== P[0]),
    ),
    { p, a } = c,
    l = mod((Q[1] - P[1]) * inverse(Q[0] - P[0], p), p),
    l2 = mod((3 * P[0] ** 2 + a) * inverse(2 * P[1], p), p),
    S = at(add(P, Q, c)),
    D = at(add(P, P, c));
  const dx = mod(Q[0] - P[0], p),
    dy = mod(Q[1] - P[1], p);
  const sum = (m: number, x2: number, R: number[]) =>
    `‹x_R = ${m}^2 − ${P[0]} − ${x2} ≡ ${R[0]}› and ‹y_R = ${m}(${P[0]} − ${R[0]}) − ${P[1]} ≡ ${R[1]} (mod ${p})›.`;
  return {
    given: `On the curve ‹y^2 = x^3 + ${a === 1 ? '' : a}x + ${c.b}› over ‹Z_{${p}}›, take ‹P = ${show(P)}› and ‹Q = ${show(Q)}›. Find ‹P + Q› and ‹2P›.`,
    parts: [
      number(
        'Find the slope λ for ‹P + Q›.',
        l,
        '‹λ = (y_Q − y_P)(x_Q − x_P)^{−1} mod p›.',
        `‹λ = ${dy} × ${dx}^{−1} = ${dy} × ${inverse(dx, p)} ≡ ${l} (mod ${p})›.`,
        p,
      ),
      number('Find ‹P + Q›. Give x, then y.', S, '‹x_R = λ^2 − x_P − x_Q› and ‹y_R = λ(x_P − x_R) − y_P›.', sum(l, Q[0], S), p),
      number(
        'Find the slope λ for ‹2P›.',
        l2,
        '‹λ = (3 x_P^2 + a)(2 y_P)^{−1} mod p›.',
        `‹λ = ${mod(3 * P[0] ** 2 + a, p)} × ${mod(2 * P[1], p)}^{−1} = ${mod(3 * P[0] ** 2 + a, p)} × ${inverse(2 * P[1], p)} ≡ ${l2} (mod ${p})›.`,
        p,
      ),
      number('Find ‹2P›. Give x, then y.', D, 'Use the same formulas with Q = P.', sum(l2, P[0], D), p),
    ],
  };
}

export function ecElgamalProblem(pick: Pick): Problem {
  const d = between(pick, 2, 9),
    k = between(pick, 2, 9);
  let j: number;
  do j = between(pick, 2, 17);
  while ((j + d * k) % N === 0);
  const g = (n: number) => times(n % N, G, EC),
    PB = g(d),
    C1 = g(k),
    mask = g(k * d),
    Pm = g(j),
    C2 = g(j + k * d);
  return {
    given: `ElGamal on the curve ‹y^2 = x^3 + 2x + 2› over ‹Z_{17}› with ‹G = (5, 1)› of order 19. Bob’s private key is ‹n_B = ${d}›. Alice sends the point ‹P_m = ${show(Pm)}› with the random value ‹k = ${k}›. The table gives every multiple of G.`,
    tables: [{ name: 'nG for n = 1 to 18', rows: range(3).map((r) => range(6, 1).map((i) => `${r * 6 + i}G = ${show(g(r * 6 + i))}`)) }],
    parts: [
      number('Find Bob’s public key ‹P_B›.', at(PB), '‹P_B = n_B G›.', `‹P_B = ${d}G = ${show(PB)}›.`),
      number('Find the first half of the ciphertext, ‹C_1›.', at(C1), '‹C_1 = kG›.', `‹C_1 = ${k}G = ${show(C1)}›.`),
      number(
        'Find the mask ‹k P_B›.',
        at(mask),
        `‹k P_B = k n_B G›. Count multiples of G mod 19.`,
        `‹${k} × ${d} = ${k * d} ≡ ${(k * d) % N} (mod 19)›, so the mask is ‹${(k * d) % N}G = ${show(mask)}›.`,
      ),
      number(
        'Find the second half, ‹C_2›.',
        at(C2),
        '‹C_2 = P_m + k P_B›. Look up both points in the table and add the multiples.',
        `‹P_m = ${j}G›, so ‹C_2 = ${j}G + ${(k * d) % N}G = ${(j + k * d) % N}G = ${show(C2)}›.`,
      ),
      number(
        'Bob finds ‹n_B C_1›. Which point is it?',
        at(mask),
        '‹n_B C_1 = n_B k G›.',
        `It is the mask ‹${show(mask)}› again. Then ‹C_2 − n_B C_1 = ${show(Pm)} = P_m›.`,
      ),
    ],
  };
}

export { primitive };
