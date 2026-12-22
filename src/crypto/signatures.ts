import { add, type Curve, inverse, mod, type Pt, times } from './curve.ts';
import { pow } from './numbers.ts';

export const elg = (m: number) => {
  const q = 19,
    a = 10,
    x = 16,
    k = 5,
    y = pow(a, x, q),
    s1 = pow(a, k, q),
    ki = inverse(k, q - 1),
    s2 = mod(ki * (m - x * s1), q - 1);
  return { q, a, x, k, y, s1, ki, s2, v1: pow(a, m, q), v2: (pow(y, s1, q) * pow(s1, s2, q)) % q };
};

export const schnorr = (e: number) => {
  const p = 23,
    q = 11,
    a = 2,
    s = 4,
    r = 6,
    v = pow(a, q - s, p),
    x = pow(a, r, p),
    y = (r + s * e) % q;
  return { p, q, a, s, r, v, x, y, back: (pow(a, y, p) * pow(v, e, p)) % p };
};

export const dsa = (h: number) => {
  const p = 23,
    q = 11,
    g = 2,
    x = 3,
    k = 4,
    y = pow(g, x, p),
    r = pow(g, k, p) % q,
    s = (inverse(k, q) * (h + x * r)) % q,
    w = s ? inverse(s, q) : 0,
    u1 = (h * w) % q,
    u2 = (r * w) % q;
  return { p, q, g, x, k, y, r, s, w, u1, u2, v: ((pow(g, u1, p) * pow(y, u2, p)) % p) % q };
};

export const EC: Curve = { a: 2, b: 2, p: 17 },
  G: Pt = [5, 1],
  N = 19;

export const ecdsa = (e: number) => {
  const d = 7,
    k = 10,
    Q = times(d, G, EC),
    P = times(k, G, EC)!,
    r = P[0] % N,
    s = (inverse(k, N) * (e + d * r)) % N,
    w = s ? inverse(s, N) : 0,
    u1 = (e * w) % N,
    u2 = (r * w) % N,
    X = add(times(u1, G, EC), times(u2, Q, EC), EC);
  return { d, k, Q, P, r, s, w, u1, u2, X };
};
