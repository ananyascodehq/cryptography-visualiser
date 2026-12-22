import { range } from '../lib/range.ts';

export const inv = (a: number, n: number) => range(n).find((k) => (a * k) % n === 1 % n) ?? 0;

export const divisions = (a: number, b: number) => {
  const o: number[][] = [];
  while (b) {
    o.push([a, Math.floor(a / b), b, a % b]);
    [a, b] = [b, a % b];
  }
  return o;
};

export const extended = (a: number, m: number) => {
  const o = [
    ['', String(m), '0'],
    ['', String(a), '1'],
  ];
  let [r0, r1, y0, y1] = [m, a, 0, 1];
  while (r1 > 1) {
    const q = Math.floor(r0 / r1);
    [r0, r1, y0, y1] = [r1, r0 - q * r1, y1, y0 - q * y1];
    o.push([String(q), String(r1), String(y1)]);
  }
  return o;
};

/** a^q, then keep squaring: the numbers the test looks at. */
export const chain = (n: number, a: number) => {
  let q = n - 1,
    k = 0;
  while (q % 2 === 0) {
    q /= 2;
    k++;
  }
  const o = [pow(a, q, n)];
  for (let i = 1; i < k; i++) o.push((o[i - 1] * o[i - 1]) % n);
  return { q, k, o };
};

export const passes = (n: number, a: number) => {
  const { o } = chain(n, a);
  return o[0] === 1 || o.includes(n - 1);
};

export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

export const pow = (b: number, e: number, n: number) => {
  let r = 1;
  for (b %= n; e; e >>= 1, b = (b * b) % n) if (e & 1) r = (r * b) % n;
  return r;
};

/** Square again and again; keep the powers whose bit is set in the exponent. */
export const ladder = (b: number, e: number, n: number) =>
  Array.from({ length: e.toString(2).length }, (_, i) => ({ power: 2 ** i, value: pow(b, 2 ** i, n), used: ((e >> i) & 1) === 1 }));
