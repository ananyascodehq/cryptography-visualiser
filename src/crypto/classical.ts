import { range } from '../lib/range.ts';

export const ALPHABET = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'],
  letterIndex = (c: string) => c.charCodeAt(0) - 65,
  letterAt = (v: number) => ALPHABET[((v % 26) + 26) % 26];

export const caesar = (s: string, k: number) => [...s].map((c) => letterAt(letterIndex(c) + k)).join('');

export const square = (key: string) => [...new Set(key + 'ABCDEFGHIKLMNOPQRSTUVWXYZ')];

export const pairs = (s: string) => {
  const o: string[] = [];
  for (let i = 0; i < s.length;) {
    const a = s[i],
      b = s[i + 1];
    if (!b || a === b) {
      o.push(a + 'X');
      i++;
    } else {
      o.push(a + b);
      i += 2;
    }
  }
  return o;
};

export const playfair = (q: string[], p: string) => {
  const [a, b] = [...p].map((c) => q.indexOf(c)),
    [ra, ca, rb, cb] = [(a / 5) | 0, a % 5, (b / 5) | 0, b % 5];
  return ra === rb
    ? q[ra * 5 + ((ca + 1) % 5)] + q[rb * 5 + ((cb + 1) % 5)]
    : ca === cb
      ? q[((ra + 1) % 5) * 5 + ca] + q[((rb + 1) % 5) * 5 + cb]
      : q[ra * 5 + cb] + q[rb * 5 + ca];
};

export const HK = [
    [17, 17, 5],
    [21, 18, 21],
    [2, 2, 19],
  ],
  HI = [
    [4, 9, 15],
    [15, 17, 6],
    [24, 0, 17],
  ];

export const hill = (p: number[], k: number[][]) => range(3).map((j) => p.reduce((s, v, i) => s + v * k[i][j], 0) % 26);

export const vigenere = (p: string, k: string) => [...p].map((c, i) => letterAt(letterIndex(c) + letterIndex(k[i % k.length]))).join('');

export const columns = (s: string, key: string) =>
  [...key]
    .map((_, i) => i)
    .sort((a, b) => Number(key[a]) - Number(key[b]))
    .map((c) => [...s].filter((_, i) => i % key.length === c).join(''))
    .join('');

/** The Hill cipher with a 2 by 2 key. */
export const hill2 = (p: number[], k: number[][]) => range(2).map((j) => (p[0] * k[0][j] + p[1] * k[1][j]) % 26);

/** Rail fence: the text on each rail. */
export const rails = (s: string, depth: number) => {
  const o = range(depth).map(() => ''),
    turn = 2 * (depth - 1);
  [...s].forEach((c, i) => {
    const r = i % turn;
    o[r < depth ? r : turn - r] += c;
  });
  return o;
};
