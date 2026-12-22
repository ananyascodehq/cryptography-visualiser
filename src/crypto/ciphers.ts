// DES, simplified DES and RC5, keeping the values in between. Bits are arrays of 0 and 1.
export type Bits = number[];
export const toBits = (h: string): Bits => [...h].flatMap((c) => [3, 2, 1, 0].map((k) => (parseInt(c, 16) >> k) & 1));
export const toHex = (b: Bits) =>
  b
    .join('')
    .match(/.{4}/g)!
    .map((n) => parseInt(n, 2).toString(16))
    .join('');
export const pick = (b: Bits, t: number[]) => t.map((i) => b[i - 1]);
export const xorb = (a: Bits, b: Bits) => a.map((v, i) => v ^ b[i]);
const rotl = (b: Bits, n: number) => [...b.slice(n), ...b.slice(0, n)];
const num = (b: Bits) => parseInt(b.join(''), 2);
const nums = (s: string) => s.trim().split(/\s+/).map(Number);

const IP = nums(
  '58 50 42 34 26 18 10 2 60 52 44 36 28 20 12 4 62 54 46 38 30 22 14 6 64 56 48 40 32 24 16 8 57 49 41 33 25 17 9 1 59 51 43 35 27 19 11 3 61 53 45 37 29 21 13 5 63 55 47 39 31 23 15 7',
);
const FP = nums(
  '40 8 48 16 56 24 64 32 39 7 47 15 55 23 63 31 38 6 46 14 54 22 62 30 37 5 45 13 53 21 61 29 36 4 44 12 52 20 60 28 35 3 43 11 51 19 59 27 34 2 42 10 50 18 58 26 33 1 41 9 49 17 57 25',
);
const E = nums(
  '32 1 2 3 4 5 4 5 6 7 8 9 8 9 10 11 12 13 12 13 14 15 16 17 16 17 18 19 20 21 20 21 22 23 24 25 24 25 26 27 28 29 28 29 30 31 32 1',
);
const P = nums('16 7 20 21 29 12 28 17 1 15 23 26 5 18 31 10 2 8 24 14 32 27 3 9 19 13 30 6 22 11 4 25');
const PC1 = nums(
  '57 49 41 33 25 17 9 1 58 50 42 34 26 18 10 2 59 51 43 35 27 19 11 3 60 52 44 36 63 55 47 39 31 23 15 7 62 54 46 38 30 22 14 6 61 53 45 37 29 21 13 5 28 20 12 4',
);
const PC2 = nums(
  '14 17 11 24 1 5 3 28 15 6 21 10 23 19 12 4 26 8 16 7 27 20 13 2 41 52 31 37 47 55 30 40 51 45 33 48 44 49 39 56 34 53 46 42 50 36 29 32',
);
export const DES_S =
  `14 4 13 1 2 15 11 8 3 10 6 12 5 9 0 7 0 15 7 4 14 2 13 1 10 6 12 11 9 5 3 8 4 1 14 8 13 6 2 11 15 12 9 7 3 10 5 0 15 12 8 2 4 9 1 7 5 11 3 14 10 0 6 13
15 1 8 14 6 11 3 4 9 7 2 13 12 0 5 10 3 13 4 7 15 2 8 14 12 0 1 10 6 9 11 5 0 14 7 11 10 4 13 1 5 8 12 6 9 3 2 15 13 8 10 1 3 15 4 2 11 6 7 12 0 5 14 9
10 0 9 14 6 3 15 5 1 13 12 7 11 4 2 8 13 7 0 9 3 4 6 10 2 8 5 14 12 11 15 1 13 6 4 9 8 15 3 0 11 1 2 12 5 10 14 7 1 10 13 0 6 9 8 7 4 15 14 3 11 5 2 12
7 13 14 3 0 6 9 10 1 2 8 5 11 12 4 15 13 8 11 5 6 15 0 3 4 7 2 12 1 10 14 9 10 6 9 0 12 11 7 13 15 1 3 14 5 2 8 4 3 15 0 6 10 1 13 8 9 4 5 11 12 7 2 14
2 12 4 1 7 10 11 6 8 5 3 15 13 0 14 9 14 11 2 12 4 7 13 1 5 0 15 10 3 9 8 6 4 2 1 11 10 13 7 8 15 9 12 5 6 3 0 14 11 8 12 7 1 14 2 13 6 15 0 9 10 4 5 3
12 1 10 15 9 2 6 8 0 13 3 4 14 7 5 11 10 15 4 2 7 12 9 5 6 1 13 14 0 11 3 8 9 14 15 5 2 8 12 3 7 0 4 10 1 13 11 6 4 3 2 12 9 5 15 10 11 14 1 7 6 0 8 13
4 11 2 14 15 0 8 13 3 12 9 7 5 10 6 1 13 0 11 7 4 9 1 10 14 3 5 12 2 15 8 6 1 4 11 13 12 3 7 14 10 15 6 8 0 5 9 2 6 11 13 8 1 4 10 7 9 5 0 15 14 2 3 12
13 2 8 4 6 15 11 1 10 9 3 14 5 0 12 7 1 15 13 8 10 3 7 4 12 5 6 11 0 14 9 2 7 11 4 1 9 12 14 2 0 6 10 13 15 3 5 8 2 1 14 7 4 10 8 13 15 12 9 0 3 5 6 11`
    .split('\n')
    .map(nums);

export function desKeys(key: Bits) {
  let k = pick(key, PC1),
    c = k.slice(0, 28),
    d = k.slice(28);
  return Array.from({ length: 16 }, (_, i) => {
    const n = [0, 1, 8, 15].includes(i) ? 1 : 2;
    c = rotl(c, n);
    d = rotl(d, n);
    return pick([...c, ...d], PC2);
  });
}
export function desF(r: Bits, k: Bits) {
  const wide = pick(r, E),
    mixed = xorb(wide, k);
  const small = Array.from({ length: 8 }, (_, i) => {
    const b = mixed.slice(i * 6, i * 6 + 6),
      v = DES_S[i][num([b[0], b[5]]) * 16 + num(b.slice(1, 5))];
    return [3, 2, 1, 0].map((s) => (v >> s) & 1);
  }).flat();
  return { wide, mixed, small, out: pick(small, P) };
}
export function des(text: Bits, key: Bits, undo = false) {
  const keys = desKeys(key);
  if (undo) keys.reverse();
  const p = pick(text, IP);
  let l = p.slice(0, 32),
    r = p.slice(32);
  const rounds = [{ l, r }];
  for (const k of keys) {
    [l, r] = [r, xorb(l, desF(r, k).out)];
    rounds.push({ l, r });
  }
  return { keys, rounds, out: pick([...r, ...l], FP) };
}

/* Simplified DES: 8-bit blocks and a 10-bit key, for doing by hand. */
export const SD = {
  P10: [3, 5, 2, 7, 4, 10, 1, 9, 8, 6],
  P8: [6, 3, 7, 4, 8, 5, 10, 9],
  IP: [2, 6, 3, 1, 4, 8, 5, 7],
  FP: [4, 1, 3, 5, 7, 2, 8, 6],
  EP: [4, 1, 2, 3, 2, 3, 4, 1],
  P4: [2, 4, 3, 1],
  S: [
    [
      [1, 0, 3, 2],
      [3, 2, 1, 0],
      [0, 2, 1, 3],
      [3, 1, 3, 2],
    ],
    [
      [0, 1, 2, 3],
      [2, 0, 1, 3],
      [3, 0, 1, 0],
      [2, 1, 0, 3],
    ],
  ],
};
export function sdesKeys(key: Bits) {
  const p = pick(key, SD.P10),
    a = [...rotl(p.slice(0, 5), 1), ...rotl(p.slice(5), 1)],
    b = [...rotl(a.slice(0, 5), 2), ...rotl(a.slice(5), 2)];
  return { p, a, b, k1: pick(a, SD.P8), k2: pick(b, SD.P8) };
}
export function sdesF(r: Bits, k: Bits) {
  const wide = pick(r, SD.EP),
    mixed = xorb(wide, k);
  const at = [0, 1].map((i) => {
    const b = mixed.slice(i * 4, i * 4 + 4);
    return [num([b[0], b[3]]), num([b[1], b[2]])];
  });
  const vals = at.map(([x, y], i) => SD.S[i][x][y]),
    small = vals.flatMap((v) => [v >> 1, v & 1]);
  return { wide, mixed, at, vals, small, out: pick(small, SD.P4) };
}
export function sdes(text: Bits, key: Bits, undo = false) {
  const { k1, k2 } = sdesKeys(key),
    ks = undo ? [k2, k1] : [k1, k2],
    ip = pick(text, SD.IP);
  const f1 = sdesF(ip.slice(4), ks[0]),
    one = [...xorb(ip.slice(0, 4), f1.out), ...ip.slice(4)],
    sw = [...one.slice(4), ...one.slice(0, 4)];
  const f2 = sdesF(sw.slice(4), ks[1]),
    two = [...xorb(sw.slice(0, 4), f2.out), ...sw.slice(4)];
  return { k1, k2, ip, f1, one, sw, f2, two, out: pick(two, SD.FP) };
}

/* RC5-32/12/16. Words are unsigned 32-bit numbers. */
export const rol = (x: number, n: number) => {
  n &= 31;
  return n ? ((x << n) | (x >>> (32 - n))) >>> 0 : x >>> 0;
};
export function rc5(a: number, b: number, key: number[], rounds = 12) {
  const L = [0, 1, 2, 3].map((i) => [3, 2, 1, 0].reduce((v, k) => ((v << 8) | key[i * 4 + k]) >>> 0, 0)),
    n = 2 * (rounds + 1),
    S = [0xb7e15163];
  for (let i = 1; i < n; i++) S.push((S[i - 1] + 0x9e3779b9) >>> 0);
  for (let k = 0, i = 0, j = 0, x = 0, y = 0; k < 3 * n; k++, i = (i + 1) % n, j = (j + 1) % 4) {
    x = S[i] = rol((S[i] + x + y) >>> 0, 3);
    y = L[j] = rol((L[j] + x + y) >>> 0, (x + y) & 31);
  }
  a = (a + S[0]) >>> 0;
  b = (b + S[1]) >>> 0;
  const steps = [{ a, b }];
  for (let i = 1; i <= rounds; i++) {
    a = (rol((a ^ b) >>> 0, b) + S[2 * i]) >>> 0;
    b = (rol((b ^ a) >>> 0, a) + S[2 * i + 1]) >>> 0;
    steps.push({ a, b });
  }
  return { a, b, S, steps };
}
