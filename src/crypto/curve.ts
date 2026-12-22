// Points on y² = x³ + ax + b, counting on a clock of p. null is the point at infinity, O.
export type Pt = [number, number] | null;
export interface Curve {
  a: number;
  b: number;
  p: number;
}
export const mod = (v: number, n: number) => ((v % n) + n) % n;
export const inverse = (v: number, n: number) => {
  v = mod(v, n);
  for (let k = 1; k < n; k++) if ((v * k) % n === 1) return k;
  throw Error(`${v} has no inverse mod ${n}`);
};
export function add(P: Pt, Q: Pt, { a, p }: Curve): Pt {
  if (!P) return Q;
  if (!Q) return P;
  if (P[0] === Q[0] && mod(P[1] + Q[1], p) === 0) return null;
  const m = P[0] === Q[0] ? mod((3 * P[0] ** 2 + a) * inverse(2 * P[1], p), p) : mod((Q[1] - P[1]) * inverse(Q[0] - P[0], p), p),
    x = mod(m * m - P[0] - Q[0], p);
  return [x, mod(m * (P[0] - x) - P[1], p)];
}
export const times = (k: number, P: Pt, c: Curve): Pt => {
  let r: Pt = null;
  for (; k; k >>= 1, P = add(P, P, c)) if (k & 1) r = add(r, P, c);
  return r;
};
export const points = (c: Curve) =>
  Array.from({ length: c.p * c.p }, (_, i): [number, number] => [Math.floor(i / c.p), i % c.p]).filter(
    ([x, y]) => mod(y * y - x ** 3 - c.a * x - c.b, c.p) === 0,
  );
export const show = (P: Pt) => (P ? `(${P[0]}, ${P[1]})` : 'O');
