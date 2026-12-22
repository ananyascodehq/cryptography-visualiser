import { mod } from '../crypto/curve.ts';
import { gcd, inv, pow } from '../crypto/numbers.ts';
import { range } from '../lib/range.ts';
import { primitive } from './ciphers.ts';
import { powerWork } from './numbers.ts';
import { between, number, oneOf, type Pick, type Problem } from './problem.ts';

export function elgamalSignProblem(pick: Pick): Problem {
  const q = oneOf(pick, [11, 13, 17, 19, 23]),
    a = oneOf(pick, primitive(q).slice(0, 4)),
    x = between(pick, 2, q - 3),
    ks = range(q - 4, 3).filter((v) => gcd(v, q - 1) === 1);
  const k = oneOf(pick, ks),
    s1 = pow(a, k, q),
    ki = inv(k, q - 1),
    y = pow(a, x, q);
  let m: number;
  do m = between(pick, 2, q - 2);
  while (mod(ki * (m - x * s1), q - 1) === 0);
  const s2 = mod(ki * (m - x * s1), q - 1),
    v1 = pow(a, m, q);
  return {
    given: `ElGamal signature with ‹q = ${q}› and ‹α = ${a}›. Alice’s private key is ‹X_A = ${x}›. Sign the hash value ‹m = ${m}› with ‹K = ${k}›, then verify.`,
    parts: [
      number('Find the public key ‹Y_A›.', y, '‹Y_A = α^{X_A} mod q›.', powerWork(a, x, q), q),
      number('Find ‹S_1›.', s1, '‹S_1 = α^K mod q›.', powerWork(a, k, q), q),
      number('Find ‹K^{−1} mod (q − 1)›.', ki, 'The modulus is q − 1, not q.', `‹${k} × ${ki} = ${k * ki} ≡ 1 (mod ${q - 1})›.`, q - 1),
      number(
        'Find ‹S_2›.',
        s2,
        '‹S_2 = K^{−1}(m − X_A S_1) mod (q − 1)›.',
        `‹${ki} × (${m} − ${x} × ${s1}) = ${ki * (m - x * s1)} ≡ ${s2} (mod ${q - 1})›.`,
        q - 1,
      ),
      number('Verify: find ‹V_1 = α^m mod q›.', v1, 'Use the public values only.', powerWork(a, m, q), q),
      number(
        'Find ‹V_2 = Y_A^{S_1} S_1^{S_2} mod q›.',
        v1,
        'Work out the two powers, then multiply.',
        `‹${y}^{${s1}} ≡ ${pow(y, s1, q)}› and ‹${s1}^{${s2}} ≡ ${pow(s1, s2, q)}›, so ‹V_2 = ${pow(y, s1, q)} × ${pow(s1, s2, q)} mod ${q} = ${v1} = V_1›. The signature is valid.`,
        q,
      ),
    ],
  };
}

/** p and q are primes, q divides p − 1, and g has order q. */
const GROUPS = [
  [23, 11, 2],
  [23, 11, 3],
  [29, 7, 7],
  [31, 5, 2],
  [43, 7, 4],
  [47, 23, 2],
] as const;

export function schnorrProblem(pick: Pick): Problem {
  const [p, q, a] = oneOf(pick, GROUPS),
    s = between(pick, 2, q - 1),
    r = between(pick, 2, q - 1),
    e = between(pick, 1, q - 1),
    v = pow(a, q - s, p),
    x = pow(a, r, p),
    y = (r + s * e) % q;
  return {
    given: `Schnorr signature with ‹p = ${p}›, ‹q = ${q}› and ‹a = ${a}›. The private key is ‹s = ${s}› and the random value is ‹r = ${r}›. Take ‹e = H(M ∥ x) = ${e}›.`,
    parts: [
      number('Find the public key v.', v, `‹v = a^{−s} mod p›. Because ‹a^q ≡ 1›, that is ‹a^{q−s} mod p›.`, powerWork(a, q - s, p), p),
      number('Find x.', x, '‹x = a^r mod p›.', powerWork(a, r, p), p),
      number('Find y.', y, '‹y = (r + s e) mod q›. The modulus is q.', `‹${r} + ${s} × ${e} = ${r + s * e} ≡ ${y} (mod ${q})›.`, q),
      number(
        'The verifier finds ‹x′ = a^y v^e mod p›. What is it?',
        x,
        'Work out the two powers, then multiply mod p.',
        `‹${a}^{${y}} ≡ ${pow(a, y, p)}› and ‹${v}^{${e}} ≡ ${pow(v, e, p)}›, so ‹x′ = ${pow(a, y, p)} × ${pow(v, e, p)} mod ${p} = ${x} = x›. The hash gives e again, so the signature is valid.`,
        p,
      ),
    ],
  };
}

export function dsaProblem(pick: Pick): Problem {
  let v: { p: number; q: number; g: number; x: number; k: number; h: number; r: number; s: number };
  do {
    const [p, q, g] = oneOf(pick, GROUPS),
      x = between(pick, 2, q - 1),
      k = between(pick, 2, q - 1),
      h = between(pick, 1, q - 1),
      r = pow(g, k, p) % q;
    v = { p, q, g, x, k, h, r, s: (inv(k, q) * (h + x * r)) % q };
  } while (!v.r || !v.s);
  const { p, q, g, x, k, h, r, s } = v,
    y = pow(g, x, p),
    ki = inv(k, q),
    w = inv(s, q),
    u1 = (h * w) % q,
    u2 = (r * w) % q;
  return {
    given: `DSA with ‹p = ${p}›, ‹q = ${q}› and ‹g = ${g}›. The private key is ‹x = ${x}› and the per-message secret is ‹k = ${k}›. Sign ‹H(M) = ${h}›, then verify.`,
    parts: [
      number('Find the public key y.', y, '‹y = g^x mod p›.', powerWork(g, x, p), p),
      number('Find r.', r, '‹r = (g^k mod p) mod q›.', `${powerWork(g, k, p)} Then ‹${pow(g, k, p)} mod ${q} = ${r}›.`, q),
      number('Find ‹k^{−1} mod q›.', ki, 'The modulus is q.', `‹${k} × ${ki} = ${k * ki} ≡ 1 (mod ${q})›.`, q),
      number('Find s.', s, '‹s = k^{−1}(H(M) + x r) mod q›.', `‹${ki} × (${h} + ${x} × ${r}) = ${ki * (h + x * r)} ≡ ${s} (mod ${q})›.`, q),
      number('Verify: find w.', w, '‹w = s^{−1} mod q›.', `‹${s} × ${w} = ${s * w} ≡ 1 (mod ${q})›.`, q),
      number(
        'Find ‹u_1› and ‹u_2›.',
        [u1, u2],
        '‹u_1 = H(M) w mod q› and ‹u_2 = r w mod q›.',
        `‹u_1 = ${h} × ${w} mod ${q} = ${u1}› and ‹u_2 = ${r} × ${w} mod ${q} = ${u2}›.`,
        q,
      ),
      number(
        'Find v.',
        r,
        '‹v = ((g^{u_1} y^{u_2}) mod p) mod q›.',
        `‹${g}^{${u1}} ≡ ${pow(g, u1, p)}› and ‹${y}^{${u2}} ≡ ${pow(y, u2, p)}›. Their product mod ${p} is ${(pow(g, u1, p) * pow(y, u2, p)) % p}, and mod ${q} that is ${r} = r, so the signature is valid.`,
        q,
      ),
    ],
  };
}
