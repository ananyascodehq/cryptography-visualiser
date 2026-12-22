// AES-128 that keeps every intermediate value. State is column-major, as in FIPS 197: byte i sits at row i%4, column i>>2.
export type Bytes = number[];

export const hex = (b: number) => b.toString(16).padStart(2, '0');
export const parse = (s: string): Bytes => s.match(/../g)!.map((h) => parseInt(h, 16));

/** Multiply by 2 in GF(2^8). */
export const double = (a: number) => ((a << 1) ^ (a & 0x80 ? 0x11b : 0)) & 0xff;
export function mul(a: number, b: number) {
  let r = 0;
  for (; b; b >>= 1, a = double(a)) if (b & 1) r ^= a;
  return r;
}

export const SBOX: Bytes = Array.from({ length: 256 }, (_, a) => {
  let inv = 0;
  if (a) for (inv = 1; mul(a, inv) !== 1;) inv++;
  let out = 0x63 ^ inv;
  for (let i = 1; i < 5; i++) out ^= ((inv << i) | (inv >> (8 - i))) & 0xff;
  return out;
});

export const xor = (a: Bytes, b: Bytes) => a.map((v, i) => v ^ b[i]);
export const subBytes = (s: Bytes) => s.map((v) => SBOX[v]);
export const shiftRows = (s: Bytes) => s.map((_, i) => s[(i + 4 * (i % 4)) % 16]);
export const MIX = [2, 3, 1, 1];
/** The four products that are XORed together to make output byte i. */
export const mixTerms = (s: Bytes, i: number) =>
  [0, 1, 2, 3].map((k) => {
    const by = MIX[(k - (i % 4) + 4) % 4],
      from = s[(i & ~3) + k];
    return { by, from, value: mul(from, by) };
  });
export const mixColumns = (s: Bytes) => s.map((_, i) => mixTerms(s, i).reduce((r, t) => r ^ t.value, 0));

export function expandKey(key: Bytes): Bytes[] {
  const w = [...key];
  for (let i = 16, rcon = 1; i < 176; i += 4) {
    let t = w.slice(i - 4, i);
    if (i % 16 === 0) {
      t = [t[1], t[2], t[3], t[0]].map((v) => SBOX[v]);
      t[0] ^= rcon;
      rcon = double(rcon);
    }
    w.push(...t.map((v, k) => w[i - 16 + k] ^ v));
  }
  return Array.from({ length: 11 }, (_, r) => w.slice(r * 16, r * 16 + 16));
}

export function trace(input: Bytes, key: Bytes) {
  const keys = expandKey(key);
  const after = [xor(input, keys[0])]; // after[n] = state at the end of round n
  const rounds = keys.slice(1).map((k, n) => {
    const start = after[n],
      sub = subBytes(start),
      shift = shiftRows(sub);
    const mix = n < 9 ? mixColumns(shift) : shift;
    after.push(xor(mix, k));
    return { start, sub, shift, mix };
  });
  return { input, keys, after, rounds };
}
export type Trace = ReturnType<typeof trace>;

export const bitsDifferent = (a: Bytes, b: Bytes) => xor(a, b).reduce((n, v) => n + v.toString(2).replaceAll('0', '').length, 0);
