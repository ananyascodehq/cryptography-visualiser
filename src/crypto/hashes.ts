// MD5, SHA-512, HMAC and AES-CMAC, keeping the values in between.
import { trace, xor } from './aes.ts';

export const bytes = (s: string) => [...new TextEncoder().encode(s)];
export const toHexs = (b: number[]) => b.map((v) => v.toString(16).padStart(2, '0')).join('');

const T = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) >>> 0);
const TURN = [
  [7, 12, 17, 22],
  [5, 9, 14, 20],
  [4, 11, 16, 23],
  [6, 10, 15, 21],
];
const le = (v: number) => [0, 8, 16, 24].map((k) => (v >>> k) & 255);
export function md5(msg: number[]) {
  const m = [...msg, 128];
  while (m.length % 64 !== 56) m.push(0);
  m.push(...le(msg.length * 8), 0, 0, 0, 0); // shortcut: message length below 512 MB, which a lesson never reaches
  let v = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476];
  const steps: number[][] = [v];
  for (let b = 0; b < m.length; b += 64) {
    const X = Array.from(
      { length: 16 },
      (_, i) => (m[b + i * 4] | (m[b + i * 4 + 1] << 8) | (m[b + i * 4 + 2] << 16) | (m[b + i * 4 + 3] << 24)) >>> 0,
    );
    let [A, B, C, D] = v;
    for (let i = 0; i < 64; i++) {
      const r = i >> 4,
        g = [i, (5 * i + 1) % 16, (3 * i + 5) % 16, (7 * i) % 16][r];
      const F = [(B & C) | (~B & D), (B & D) | (C & ~D), B ^ C ^ D, C ^ (B | ~D)][r],
        s = TURN[r][i % 4],
        x = (A + F + X[g] + T[i]) >>> 0;
      [A, B, C, D] = [D, (B + ((x << s) | (x >>> (32 - s)))) >>> 0, B, C];
      if (!b) steps.push([A, B, C, D]);
    }
    v = [A, B, C, D].map((q, i) => (q + v[i]) >>> 0);
  }
  return { padded: m, steps, out: v.flatMap(le) };
}

const M64 = (1n << 64n) - 1n;
const PRIMES = (() => {
  const o: bigint[] = [];
  for (let n = 2; o.length < 80; n++) if (o.every((p) => BigInt(n) % p !== 0n)) o.push(BigInt(n));
  return o;
})();
const root = (v: bigint, k: bigint) => {
  let lo = 0n,
    hi = 1n << 80n;
  while (lo < hi) {
    const c = (lo + hi + 1n) >> 1n;
    if (c ** k <= v) lo = c;
    else hi = c - 1n;
  }
  return lo;
};
/** The first 64 bits after the point of each prime's cube root, and of the first eight square roots. */
export const K512 = PRIMES.map((p) => root(p << 192n, 3n) & M64),
  H512 = PRIMES.slice(0, 8).map((p) => root(p << 128n, 2n) & M64);
const ror = (x: bigint, n: bigint) => ((x >> n) | (x << (64n - n))) & M64;
export function sha512(msg: number[]) {
  const m = [...msg, 128];
  while (m.length % 128 !== 112) m.push(0);
  for (let i = 15; i >= 0; i--) m.push(Number((BigInt(msg.length * 8) >> BigInt(i * 8)) & 255n));
  let v = [...H512];
  const steps: bigint[][] = [v];
  let words: bigint[] = [];
  for (let b = 0; b < m.length; b += 128) {
    const W = Array.from({ length: 16 }, (_, i) => m.slice(b + i * 8, b + i * 8 + 8).reduce((a, q) => (a << 8n) | BigInt(q), 0n));
    for (let i = 16; i < 80; i++)
      W.push(
        ((ror(W[i - 2], 19n) ^ ror(W[i - 2], 61n) ^ (W[i - 2] >> 6n)) +
          W[i - 7] +
          (ror(W[i - 15], 1n) ^ ror(W[i - 15], 8n) ^ (W[i - 15] >> 7n)) +
          W[i - 16]) &
          M64,
      );
    if (!b) words = W;
    let [a, bb, c, d, e, f, g, h] = v;
    for (let i = 0; i < 80; i++) {
      const t1 = h + (ror(e, 14n) ^ ror(e, 18n) ^ ror(e, 41n)) + ((e & f) ^ (~e & M64 & g)) + K512[i] + W[i],
        t2 = (ror(a, 28n) ^ ror(a, 34n) ^ ror(a, 39n)) + ((a & bb) ^ (a & c) ^ (bb & c));
      [a, bb, c, d, e, f, g, h] = [(t1 + t2) & M64, a, bb, c, (d + t1) & M64, e, f, g];
      if (!b) steps.push([a, bb, c, d, e, f, g, h]);
    }
    v = [a, bb, c, d, e, f, g, h].map((q, i) => (q + v[i]) & M64);
  }
  return { padded: m, words, steps, out: v.flatMap((q) => Array.from({ length: 8 }, (_, i) => Number((q >> BigInt(56 - i * 8)) & 255n))) };
}

export function hmac(key: number[], msg: number[]) {
  const k = [...(key.length > 128 ? sha512(key).out : key)];
  while (k.length < 128) k.push(0);
  const si = k.map((v) => v ^ 0x36),
    so = k.map((v) => v ^ 0x5c),
    inner = sha512([...si, ...msg]).out;
  return { k, si, so, inner, out: sha512([...so, ...inner]).out };
}

/** Double a 16-byte block, as CMAC does to make its two extra keys. */
const dbl = (b: number[]) => {
  const o = b.map((v, i) => ((v << 1) & 255) | ((b[i + 1] ?? 0) >> 7));
  if (b[0] & 128) o[15] ^= 0x87;
  return o;
};
export function cmac(key: number[], msg: number[]) {
  const E = (b: number[]) => trace(b, key).after[10],
    L = E(Array(16).fill(0)),
    k1 = dbl(L),
    k2 = dbl(k1);
  const n = Math.max(1, Math.ceil(msg.length / 16)),
    blocks = Array.from({ length: n }, (_, i) => msg.slice(i * 16, i * 16 + 16)),
    full = msg.length > 0 && msg.length % 16 === 0;
  const last = blocks[n - 1];
  if (!full) {
    last.push(128);
    while (last.length < 16) last.push(0);
  }
  blocks[n - 1] = xor(last, full ? k1 : k2);
  let c = Array(16).fill(0);
  const chain = blocks.map((b) => (c = E(xor(b, c))));
  return { L, k1, k2, full, chain, out: c as number[] };
}
