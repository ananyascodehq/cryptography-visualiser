import type { Lesson } from '../../course/lesson.ts';
import { type Bytes, hex, mixTerms, parse, SBOX, trace } from '../../crypto/aes.ts';
import {
  AMBER,
  BLUE,
  box,
  cast,
  CORAL,
  disc,
  INK,
  iso,
  type Mat,
  mix,
  NAVY,
  ngon,
  type P3,
  pane,
  poly,
  TEAL,
  wall,
  WHITE,
} from '../../draw/art.ts';
import { blend, type Cam, clamp, ease, lerp } from '../../draw/props.ts';

const T = trace(parse('3243f6a8885a308d313198a2e0370734'), parse('2b7e151628aed2a6abf7158809cf4f3c'));

const start = T.input,
  keyed = T.after[0],
  swapped = T.rounds[0].sub,
  shifted = T.rounds[0].shift,
  mixed = T.rounds[0].mix;

/* the exchange wall: 256 pigeonholes */
const W = { x: -140, y: -150, c: 16, pad: 24, foot: 18 };

const slot = (v: number) => ({ x: W.x + W.pad + (v & 15) * W.c, z: W.foot + (15 - (v >> 4)) * W.c });

const WW = W.pad + 16 * W.c + 12,
  WH = W.foot + 16 * W.c + 26,
  face = wall('L', W.x, W.y, 0);

const onWall = (x: number, z: number) => {
  const [a, b] = iso(x, W.y, z);
  return `matrix(.866 .5 0 1 ${a.toFixed(1)} ${b.toFixed(1)})`;
};

const wallText = (x: number, z: number, s: number, t: string, f: string) =>
  `<text transform="${onWall(x, z)}" dy=".35em" font-size="${s}" fill="${f}">${t}</text>`;

/* the bit board: four rows of bits and an answer row. The round board: four moves by ten rounds. Both stand where the S-box stands. */
const bitRow = (k: number) => 14 + (4 - k) * 42 + (k < 4 ? 12 : 0),
  BIT = { u: 146, c: 23 };

const RND = { u: 76, c: 24, h: 36 },
  MOVES = ['Swap', 'Shift', 'Mix', 'Key'],
  roundRow = (k: number) => 14 + (3 - k) * RND.h;

const board = (w: number, h: number) => cast(W.x, W.y - 44, w, 44, 60) + box(W.x, W.y - 44, 0, w, 44, h, NAVY);

const DECK = 14,
  S = 50,
  cell = (i: number): P3 => [-100 + (i >> 2) * S, -100 + (i % 4) * S];

const BELT = { x: -330, y: 168 },
  KEY: P3 = [190, -100];

function drawWorks() {
  const slab = box(-350, -215, -24, 845, 455, 24, ['var(--slab-l)', 'var(--slab-r)', 'var(--slab)']);

  let holes = '',
    heads = '';
  SBOX.forEach((v, i) => {
    const s = slot(i);
    holes +=
      pane(face, s.x - W.x + 1, s.z + 1, W.c - 2, W.c - 2, ((i >> 6) + ((i & 15) >> 2)) % 2 ? '#FFFFFF' : '#DFE9F5') +
      wallText(s.x + W.c / 2, s.z + W.c / 2, 8.5, hex(v), INK);
  });
  for (let i = 0; i < 16; i++)
    heads +=
      wallText(slot(i).x + W.c / 2, WH - 14, 10, i.toString(16), '#FFFFFF') +
      wallText(W.x + 13, slot(i << 4).z + W.c / 2, 10, i.toString(16), '#FFFFFF');
  const sbox = board(WW, WH) + holes + heads;
  const bits = board(BIT.u + 8 * BIT.c + 12, 244) + pane(face, 10, 60, BIT.u + 8 * BIT.c - 8, 2, NAVY[2]);
  const rounds =
    board(RND.u + 10 * RND.c + 12, 190) +
    MOVES.map((m, k) => wallText(W.x + 40, roundRow(k) + RND.h / 2, 15, m, '#FFFFFF')).join('') +
    Array.from({ length: 10 }, (_, i) => wallText(W.x + RND.u + (i + 0.5) * RND.c, 172, 13, String(i + 1), '#FFFFFF')).join('');

  let tray = cast(-114, -114, 228, 228, 14) + box(-114, -114, 0, 228, 228, DECK, BLUE);
  for (let i = 0; i < 16; i++) {
    const [x, y] = cell(i);
    tray += poly(
      [
        [x + 3, y + 3],
        [x + 47, y + 3],
        [x + 47, y + 47],
        [x + 3, y + 47],
      ].map(([a, b]) => iso(a, b, DECK)),
      BLUE[0],
    );
  }

  const belt = cast(BELT.x, BELT.y, 480, 50, 8) + box(BELT.x, BELT.y, 0, 480, 50, 10, NAVY);

  // the key: a real key shape lying flat, its plate holding 16 tiles
  const [kx, ky] = KEY,
    ring = (r: number, z: number, f: string) =>
      poly(
        ngon(kx + 234, ky + 100, r, 40).map((p) => iso(p[0], p[1], z)),
        f,
      );
  const key =
    cast(kx - 10, ky - 10, 220, 220, 10) +
    [0, 2, 4, 6, 8].map((z) => ring(46, z, AMBER[0])).join('') +
    ring(46, 10, AMBER[1]) +
    ring(22, 10, AMBER[0]) +
    ring(20, 4, '#FFFFFF') +
    [20, 78, 136].map((v) => box(kx - 30, ky + v, 0, 24, 26, 10, AMBER)).join('') +
    box(kx - 10, ky - 10, 0, 220, 220, 10, [AMBER[0], AMBER[1], AMBER[1]]) +
    Array.from({ length: 16 }, (_, i) => {
      const x = kx + (i >> 2) * S,
        y = ky + (i % 4) * S;
      return poly(
        [
          [x + 4, y + 4],
          [x + 46, y + 4],
          [x + 46, y + 46],
          [x + 4, y + 46],
        ].map(([a, b]) => iso(a, b, 10)),
        AMBER[0],
      );
    }).join('');
  return { slab, sbox, bits, rounds, front: key + tray + belt };
}

interface Parcel {
  id: number;
  x: number;
  y: number;
  z: number;
  s: number;
  v: number;
  mat: Mat;
  key?: boolean;
  glow: number;
  near: number;
}

interface Frame {
  parcels: Parcel[];
  cam: Cam;
  beam?: { v: number; row: number; col: number; hit: boolean };
  bits?: { i: number; rows: number; cols: number };
  rounds?: number;
}

const glow = (t: number, at: number) => (t < at ? 0 : 1 - clamp((t - at) / 0.8));

const rest = (i: number, v: number, mat: Mat): Parcel => {
  const [x, y] = cell(i);
  return { id: i, x: x + 25, y: y + 25, z: DECK, s: 1, v, mat, glow: 0, near: 0 };
};

/** the table, and the table with the wall standing on it */
const TABLE: Cam = [52, 54, 1150, 710],
  ALL: Cam = [52, -38, 1150, 900],
  TRAY: Cam = [0, 5, 700, 400],
  BITS: Cam = [105, -165, 560, 540];

export const LENGTH = [6.2, 5.2, 4.2, 2.8, 3.2, 5, 4.6, 5.6, 4.2, 5.2, 8.6, 6.2];

const belt = (i: number) => ({ x: BELT.x + 24 + i * 29, y: BELT.y + 25, z: 10, s: 0.58 });

const plate = (key: Bytes): Parcel[] =>
  key.map((v, i) => ({ ...rest(i, v, AMBER), id: 100 + i, key: true, x: KEY[0] + (i >> 2) * S + 25, y: KEY[1] + (i % 4) * S + 25, z: 10 }));

/** Key tiles fly over one by one, and each changes the block it lands on. */
function addKey(t: number, from: Bytes, to: Bytes, key: Bytes, mat: Mat): Frame {
  const at = (i: number) => 1.2 + i * 0.16;
  const tiles = plate(key)
    .map((k, i): Parcel => {
      const p = ease(t, at(i), 0.8),
        [x, y] = cell(i);
      return {
        ...k,
        x: lerp(k.x, x + 25, p),
        y: lerp(k.y, y + 25, p),
        z: lerp(10, DECK + 27, p) + Math.sin(Math.PI * p) * 90,
        near: p > 0 ? 1 : 0,
      };
    })
    .filter((_, i) => t < at(i) + 0.8);
  return {
    cam: TABLE,
    parcels: [
      ...from.map((v, i) => {
        const hit = at(i) + 0.8;
        return { ...rest(i, t < hit ? v : to[i], t < hit ? mat : AMBER), glow: glow(t, hit) };
      }),
      ...tiles,
    ],
  };
}

/** A small block in front of row k of the bit board. */
const onBoard = (k: number) => ({ x: W.x + 34 + 24, y: W.y + 24, z: bitRow(k) + 10 + 24, s: 0.62 });

const move = (p: number, a: Parcel, b: Partial<Parcel>, lift: number): Parcel => ({
  ...a,
  x: lerp(a.x, b.x!, p),
  y: lerp(a.y, b.y!, p),
  z: lerp(a.z, b.z!, p) + Math.sin(Math.PI * p) * lift,
  s: lerp(a.s, b.s!, p),
  near: p > 0 ? 1 : 0,
});

/** The four blocks of the picked block's column, p of the way from the tray to the bit board. */
const column = (pick: number, p: number) =>
  shifted.map((v, i) => (i >> 2 === pick >> 2 ? move(p, rest(i, v, CORAL), onBoard(i % 4), 50) : rest(i, v, CORAL)));

export function frame(step: number, t: number, pick: number): Frame {
  if (step === 0) {
    return {
      cam: TABLE,
      parcels: start.map((v, i) => {
        const at = 0.8 + i * 0.28,
          p = ease(t, at, 0.8),
          home = rest(i, v, WHITE);
        return {
          ...home,
          x: lerp(BELT.x + 24 + i * 29, home.x, p),
          y: lerp(BELT.y + 25, home.y, p),
          z: lerp(10, DECK, p) + Math.sin(Math.PI * p) * 70,
          s: lerp(0.58, 1, p),
          glow: glow(t, at + 0.8),
          near: p > 0 && p < 1 ? 1 : 0,
        };
      }),
    };
  }
  if (step === 1) return addKey(t, start, keyed, T.keys[0], WHITE);
  const v = keyed[pick],
    s = slot(v),
    home = rest(pick, v, AMBER),
    front = { x: s.x + W.c / 2, y: W.y + 24, z: Math.max(4, s.z - 22) };
  // close enough to read, but with this slot's row and column headings still in view
  const look = [iso(W.x, W.y, s.z + W.c), iso(s.x, W.y, WH), iso(s.x + W.c, W.y, s.z), iso(front.x, front.y, front.z)],
    X = look.map((q) => q[0]),
    Y = look.map((q) => q[1]);
  const [l, r, u, b] = [Math.min(...X) - 30, Math.max(...X) + 50, Math.min(...Y) - 20, Math.max(...Y) + 30],
    close: Cam = [(l + r) / 2, (u + b) / 2, r - l, b - u],
    wide = ALL;
  const others = (f: (i: number) => Parcel) =>
    keyed
      .map((_, i) => i)
      .filter((i) => i !== pick)
      .map(f);
  const fly = (p: number, val: number, mat: Mat, g: number): Parcel => ({
    ...home,
    x: lerp(home.x, front.x, p),
    y: lerp(home.y, front.y, p),
    z: lerp(DECK, front.z, p) + Math.sin(Math.PI * p) * 60,
    s: lerp(1, 0.45, p),
    v: val,
    mat,
    glow: g,
    near: p > 0 ? 1 : 0,
  });
  if (step === 2)
    return {
      cam: blend(wide, close, ease(t, 1.1, 1.3)),
      beam: { v, row: clamp((t - 2.3) / 0.6), col: clamp((t - 3) / 0.6), hit: t > 3.6 },
      parcels: [...others((i) => rest(i, keyed[i], AMBER)), fly(ease(t, 0.7, 1.3), v, AMBER, 0)],
    };
  if (step === 3)
    return {
      cam: blend(close, ALL, ease(t, 0.9, 1.2)),
      beam: { v, row: 1, col: 1, hit: true },
      parcels: [
        ...others((i) => rest(i, keyed[i], AMBER)),
        fly(1 - ease(t, 0.9, 1.3), t < 0.4 ? v : SBOX[v], t < 0.4 ? AMBER : CORAL, glow(t, 0.4)),
      ],
    };
  if (step === 5) {
    return {
      cam: TRAY,
      parcels: swapped.map((v, i) => {
        const r = i % 4,
          c = i >> 2,
          home = rest(i, v, CORAL),
          p = r ? ease(t, 0.9 + (r - 1) * 1.3, 1.1) : 0,
          wraps = c < r;
        return {
          ...home,
          x: home.x + (wraps ? 4 - r : -r) * S * p,
          z: DECK + (wraps ? Math.sin(Math.PI * p) * 80 : 0),
          near: wraps && p > 0 && p < 1 ? 1 : 0,
        };
      }),
    };
  }
  if (step === 6) return { cam: BITS, bits: { i: pick, rows: clamp((t - 2) / 2) * 4, cols: 0 }, parcels: column(pick, ease(t, 0.8, 1.1)) };
  if (step === 7) {
    const done = clamp((t - 0.9) / 3.6) * 8;
    return {
      cam: BITS,
      bits: { i: pick, rows: 4, cols: done },
      parcels: [
        ...column(pick, 1),
        ...(done === 8 ? [{ ...rest(200, mixed[pick], TEAL), ...onBoard(4), id: 200, near: 1, glow: glow(t, 4.5) }] : []),
      ],
    };
  }
  if (step === 8)
    return {
      cam: ALL,
      bits: { i: pick, rows: 0, cols: 0 },
      parcels: column(pick, 1 - ease(t, 0.3, 1)).map((q, i) => {
        const at = 1.5 + (i >> 2) * 0.5 + (i % 4) * 0.08;
        return t < at ? q : { ...q, v: mixed[i], mat: TEAL, glow: glow(t, at), z: DECK + Math.sin(Math.PI * clamp((t - at) / 0.4)) * 18 };
      }),
    };
  if (step === 9) return addKey(t, mixed, T.after[1], T.keys[1], TEAL);
  if (step === 10) {
    const r = 1 + clamp((t - 0.9) / 7.2) * 9,
      n = Math.floor(r + 1e-9),
      at = 0.9 + (n - 1) * 0.8;
    return {
      cam: ALL,
      rounds: r,
      parcels: [
        ...T.after[n].map((v, i) => ({ ...rest(i, v, AMBER), glow: n > 1 ? glow(t, at) : 0 })),
        ...plate(T.keys[Math.min(10, n + 1)]),
      ],
    };
  }
  if (step === 11)
    return {
      cam: TABLE,
      parcels: T.after[10].map((v, i) => {
        const p = ease(t, 0.8 + i * 0.28, 0.8);
        return { ...move(p, rest(i, v, AMBER), belt(i), 70), near: p > 0 && p < 1 ? 1 : 0 };
      }),
    };
  let k = 0;
  return {
    cam: ALL,
    parcels: keyed.map((_, i) => {
      const at = i === pick ? -9 : 0.8 + k++ * 0.12,
        done = t >= at;
      return {
        ...rest(i, done ? swapped[i] : keyed[i], done ? CORAL : AMBER),
        z: DECK + Math.sin(Math.PI * clamp((t - at + 0.2) / 0.4)) * 22,
        glow: glow(t, at),
      };
    }),
  };
}

/** One parcel as SVG. */
function parcel(p: Parcel) {
  const w = 40 * p.s,
    h = (p.key ? 9 : 27) * p.s,
    x = p.x - w / 2,
    y = p.y - w / 2,
    m: Mat = p.glow ? [p.mat[0], p.mat[1], mix(p.mat[2], '#5F8DFA', p.glow)] : p.mat;
  const [cx, cy] = iso(p.x, p.y, p.z + h);
  return (
    box(x, y, p.z, w, w, h, m) +
    `<text transform="matrix(.866 .5 -.866 .5 ${cx.toFixed(1)} ${cy.toFixed(1)})" dy=".35em" font-size="${(25 * p.s).toFixed(1)}" fill="${INK}">${hex(p.v)}</text>`
  );
}

const parcelShadow = (p: Parcel) =>
  p.z > DECK + 4 && p.s > 0.7
    ? poly(
        [
          [p.x - 20, p.y - 20],
          [p.x + 20, p.y - 20],
          [p.x + 20, p.y + 20],
          [p.x - 20, p.y + 20],
        ].map(([a, b]) => iso(a, b, DECK)),
        INK,
        0.22,
      )
    : '';

const sq = (u: number, v: number, a: number, b: number, f: string) => pane(face, u + 2, v + 2, a - 4, b - 4, f);

function bitBoard({ i, rows, cols }: NonNullable<Frame['bits']>) {
  const terms = mixTerms(shifted, i),
    n = Math.floor(cols);
  const row = (k: number, v: number, on: (b: number) => boolean) =>
    Array.from({ length: 8 }, (_, b) => {
      const u = BIT.u + b * BIT.c,
        bit = on(b) ? (v >> (7 - b)) & 1 : -1;
      return (
        sq(u, bitRow(k) + 8, BIT.c, 26, bit === 1 ? '#FFB62E' : NAVY[2]) +
        (bit < 0 ? '' : wallText(W.x + u + BIT.c / 2, bitRow(k) + 21, 14, String(bit), bit ? INK : '#C9D8EE'))
      );
    }).join('');
  return (
    (cols > 0 && cols < 8 ? pane(face, BIT.u + n * BIT.c - 1, 14, BIT.c + 2, 226, '#5F8DFA') : '') +
    terms
      .map(
        (q, k) =>
          row(k, q.value, () => rows >= k + 1) +
          (rows >= k + 1 ? wallText(W.x + 101, bitRow(k) + 21, 16, `×${q.by} = ${hex(q.value)}`, '#FFFFFF') : ''),
      )
      .join('') +
    row(4, mixed[i], (b) => b < n) +
    (cols === 8 ? wallText(W.x + 101, bitRow(4) + 21, 16, `= ${hex(mixed[i])}`, '#FFFFFF') : '')
  );
}

function roundBoard(r: number) {
  const tint = [CORAL[1], '#5F8DFA', TEAL[1], AMBER[1]];
  return Array.from({ length: 40 }, (_, i) => {
    const n = i >> 2,
      k = i % 4,
      u = RND.u + n * RND.c,
      skip = n === 9 && k === 2;
    return skip
      ? wallText(W.x + u + RND.c / 2, roundRow(k) + RND.h / 2, 16, '–', '#FFFFFF')
      : sq(u, roundRow(k), RND.c, RND.h, r >= n + (k + 1) / 4 - 1e-9 ? tint[k] : NAVY[2]);
  }).join('');
}

/** Whatever is lit up on the standing board. */
const lights = (f: Frame) => (f.beam ? beams(f.beam) : '') + (f.bits ? bitBoard(f.bits) : '') + (f.rounds ? roundBoard(f.rounds) : '');

function beams({ v, row, col, hit }: NonNullable<Frame['beam']>) {
  const s = slot(v),
    left = W.pad,
    u = s.x - W.x,
    top = slot(0).z + W.c;
  return (
    pane(face, left, s.z, (u + W.c - left) * row, W.c, '#FFB62E', 0.5) +
    (col ? pane(face, u, top - (top - s.z) * col, W.c, (top - s.z) * col, '#FFB62E', 0.5) : '') +
    (hit
      ? disc(face, u + W.c / 2, s.z + W.c / 2, 14, '#FF7660') +
        disc(face, u + W.c / 2, s.z + W.c / 2, 11.5, '#FFFFFF') +
        wallText(s.x + W.c / 2, s.z + W.c / 2, 13, hex(SBOX[v]), INK)
      : '')
  );
}

const grid = (s: Bytes) => [0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => hex(s[r + 4 * c])).join(' '));

/** board: what stands on the table. again: blocks can be clicked, and lead back to that step. */
export const STEPS: {
  title: string;
  line: (pick: number) => string;
  exam: string[];
  board?: 'sbox' | 'bits' | 'rounds';
  again?: number;
}[] = [
  {
    title: 'Load the state',
    line: () => 'The 16-byte block fills a 4 × 4 byte array, the state, column by column.',
    exam: [
      'The 4 by 4 tray is called the state.',
      'Fill it column by column: byte ‹i› goes to row ‹i mod 4›, column ‹⌊i/4⌋›, counting from 0.',
      'Filling row by row is a common slip. Every later step then comes out wrong.',
    ],
  },
  {
    title: 'AddRoundKey',
    line: () =>
      'XOR each byte of the state with the matching byte of a round key. This is the only step that uses the key. It runs once before round 1 and at the end of every round.',
    exam: [
      'This step is AddRoundKey: state XOR round key.',
      'First byte: 32 ⊕ 2b = 19.',
      'It runs once before round 1, then at the end of all 10 rounds.',
    ],
  },
  {
    title: 'SubBytes: S-box lookup',
    board: 'sbox',
    line: (i) => {
      const h = hex(keyed[i]);
      return `Each byte is looked up on its own in a fixed 16 × 16 table. For 0x${h}, the high nibble ${h[0]} selects the row and the low nibble ${h[1]} the column.`;
    },
    exam: [
      'This step is SubBytes.',
      'First hex digit = row, second hex digit = column.',
      'The S-box is public and never changes. Only the round keys are secret.',
    ],
  },
  {
    title: 'SubBytes: substitute',
    board: 'sbox',
    line: (i) =>
      `0x${hex(keyed[i])} becomes 0x${hex(swapped[i])}. The table is built from each byte’s inverse in ‹GF(2^8)›, followed by a fixed mixing of its bits. It is the only non-linear step in AES.`,
    exam: [
      'S-box[19] = d4 in the official example (FIPS 197).',
      'SubBytes is the only non-linear step in AES. Without it the cipher could be solved like simultaneous equations.',
    ],
  },
  {
    title: 'SubBytes: whole state',
    board: 'sbox',
    again: 2,
    line: () => 'All 16 bytes are substituted in parallel with the same S-box. Click any byte to trace its lookup.',
    exam: ['After SubBytes the state reads, row by row:', ...grid(swapped), 'Next in the round: ShiftRows, MixColumns, AddRoundKey.'],
  },
  {
    title: 'ShiftRows',
    line: () =>
      'Row r rotates left by r bytes, for r = 0 to 3. Each column then holds bytes from four different columns, ready for MixColumns.',
    exam: [
      'This step is ShiftRows. Row 0 moves 0 places, row 1 moves 1, row 2 moves 2, row 3 moves 3.',
      'Only positions change, never values.',
      'It spreads each column over all four columns.',
      'After ShiftRows, row by row:',
      ...grid(shifted),
    ],
  },
  {
    title: 'MixColumns: products',
    board: 'bits',
    line: (i) => {
      const q = mixTerms(shifted, i).map((x) => x.by);
      return `Each column is multiplied by a fixed matrix over ‹GF(2^8)›. This output byte uses the coefficients ${q.join(', ')}. The four products are shown in binary.`;
    },
    exam: [
      'This step is MixColumns. Each column is multiplied by a fixed matrix:',
      '02 03 01 01',
      '01 02 03 01',
      '01 01 02 03',
      '03 01 01 02',
      'The maths is in GF(2^8), so 2 times d4 is b3, not 1a8.',
      'Times 2: shift left one bit. If a 1 falls off, XOR with 1b.',
      'Times 3: times 2, then XOR with the original byte.',
    ],
  },
  {
    title: 'MixColumns: XOR',
    board: 'bits',
    line: (i) =>
      `Adding in ‹GF(2^8)› is XOR. Go down each column of bits: an odd number of 1s gives 1, an even number gives 0. The result is 0x${hex(mixed[i])}.`,
    exam: [
      'Adding in GF(2^8) is just XOR.',
      'First byte: {b3} ⊕ {da} ⊕ {5d} ⊕ {30} = {04}.',
      'Write all four products in the exam, then XOR them. That is where the marks are.',
    ],
  },
  {
    title: 'MixColumns: whole state',
    board: 'bits',
    again: 6,
    line: () =>
      'Every output byte depends on all four bytes of its column. Click any byte to see its sum. With ShiftRows, one changed byte reaches all 16 after two rounds.',
    exam: [
      'After MixColumns, row by row:',
      ...grid(mixed),
      'ShiftRows and MixColumns together give diffusion: after two rounds, one changed byte affects all 16.',
    ],
  },
  {
    title: 'AddRoundKey with ‹K_1›',
    line: () => 'XOR with round key 1, taken from the key expansion. That completes round 1.',
    exam: [
      'AddRoundKey again, now with round key 1.',
      'First byte: 04 ⊕ a0 = a4.',
      'Key expansion turns the 16-byte key into 11 round keys (44 words).',
      'After round 1, row by row:',
      ...grid(T.after[1]),
    ],
  },
  {
    title: 'All ten rounds',
    board: 'rounds',
    line: () => 'AES-128 runs 10 rounds of SubBytes, ShiftRows, MixColumns and AddRoundKey. The last round leaves out MixColumns.',
    exam: [
      'Order in a round: SubBytes, ShiftRows, MixColumns, AddRoundKey.',
      'Round 10 has no MixColumns.',
      'Key of 128 bits: 10 rounds. 192 bits: 12 rounds. 256 bits: 14 rounds.',
      'The block is always 128 bits.',
    ],
  },
  {
    title: 'Ciphertext',
    line: () => 'The final state is read out column by column. Decryption applies the inverse steps with the round keys in reverse order.',
    exam: [
      'Ciphertext: ' + T.after[10].map(hex).join(' '),
      'To decrypt, undo each step in reverse, with the round keys in reverse order.',
      'Inverse steps: InvShiftRows, InvSubBytes, AddRoundKey, InvMixColumns.',
      'AES is not a Feistel cipher: every round changes the whole block.',
    ],
  },
];

let drawn: ReturnType<typeof drawWorks> | undefined;

const lesson: Lesson = {
  start: { pick: '0' },
  steps: STEPS.map((s, step) => ({
    title: s.title,
    len: LENGTH[step],
    line: (v) => s.line(Number(v.pick)),
    exam: () => s.exam,
    still: () => {
      drawn ??= drawWorks();
      return drawn.slab + (s.board ? `<g class="rise">${drawn[s.board]}</g>` : '') + drawn.front;
    },
    scene: (t, v) => {
      const f = frame(step, t, Number(v.pick)),
        order = [...f.parcels].sort((a, b) => a.near - b.near || a.x + a.y - b.x - b.y);
      return {
        cam: f.cam,
        art:
          lights(f) +
          f.parcels.map(parcelShadow).join('') +
          order
            .map((p) => (s.again ? `<g class="pick" data-set="pick=${p.id}" data-step="${s.again}">${parcel(p)}</g>` : parcel(p)))
            .join(''),
      };
    },
  })),
};
export default lesson;
