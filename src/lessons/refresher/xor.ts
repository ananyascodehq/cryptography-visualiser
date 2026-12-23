import type { Lesson, State } from '../../course/lesson.ts';
import { PALE } from '../../draw/common.ts';
import { prism, rect } from '../../draw/art.ts';
import {
  AMBER,
  block,
  BLUE,
  type Cam,
  clamp,
  CORAL,
  ease,
  fit,
  flat,
  INK,
  iso,
  type Mat,
  type P3,
  poly,
  slab,
  tag,
  TEAL,
  WHITE,
} from '../../draw/props.ts';
import { step } from '../../draw/scenes/step.ts';
import { strip } from '../../draw/scenes/strip.ts';
import { bits } from './shared.ts';

const XM = 0b01001000,
  XK = 0b01101011;

const rows3 = (a: number, b: number, t: number, names: [string, string, string], mats: [Mat, Mat, Mat]) => {
  const k = Math.floor(clamp((t - 0.8) / 2.4) * 8 + 0.001),
    y = [-80, -10, 80];
  return (
    strip(bits(a), 20, y[0], mats[0], { w: 46 }) +
    strip(bits(b), 20, y[1], mats[1], { w: 46 }) +
    strip(bits(a ^ b), 20, y[2], mats[2], { w: 46, show: (i) => i < k, glow: (i) => (i === k - 1 && k < 8 ? 1 : 0) }) +
    names.map((n, i) => tag([-255, y[i], 10], n, { size: 17 })).join('')
  );
};

const XB = () => slab(-320, -140, 640, 280),
  XC = fit(-320, -140, 640, 280, 40);

const CASES = [
    [0, 0],
    [0, 1],
    [1, 0],
    [1, 1],
  ],
  /** The table faces the reader, to the right of the gate. */
  LEFT = 225,
  TOP = -190,
  ROW = 50,
  COLS = [45, 115, 212];
const bar = (x: number, y: number, w: number, d: number, fill: string) =>
  poly(
    rect(x, y, w, d).map(([a, b]) => iso(a, b, 0.5)),
    fill,
  );
const cell = (x: number, row: number, s: string, ink: string) =>
  `<text class="say" x="${x}" y="${(row + 0.5) * ROW + (row ? 3 : 0)}" dy=".35em" font-size="24" fill="${ink}">${s}</text>`;
const GATE_FLOOR = () => slab(-380, -130, 460, 260);

/** The usual symbol for the gate, as a solid: curved back, pointed front, and the extra curve that makes it XOR. */
const BACK = (x: number) => Array.from({ length: 13 }, (_, i): P3 => [x + 22 * Math.sin((i * Math.PI) / 12), -62 + (i * 124) / 12]);
const SIDE = Array.from({ length: 13 }, (_, i): P3 => [
  -190 + 120 * Math.sin((i * Math.PI) / 24),
  -62 + 62 * (1 - Math.cos((i * Math.PI) / 24)),
]);
const BODY: P3[] = [
  ...SIDE,
  ...SIDE.slice(0, -1)
    .map(([x, y]): P3 => [x, -y])
    .reverse(),
  ...BACK(-190).slice(1, -1).reverse(),
];
const EXTRA: P3[] = [...BACK(-204), ...BACK(-211).reverse()];

/** Plays the four rows of the table, or only the row the learner has set. */
const gate = (t: number, s: State) => {
  const own = s.a !== undefined,
    row = own ? Number(s.a) * 2 + Number(s.b) : Math.min(3, Math.floor(t / 1.4)),
    at = own ? t : t - row * 1.4,
    [a, b] = CASES[row],
    out = a ^ b,
    go = ease(at, 0.1, 0.45),
    leave = ease(at, 0.6, 0.4),
    done = at > 0.95;
  const live = (v: number) => (v ? AMBER[1] : '#7C8FAE'),
    wire = (x: number, y: number, w: number, v: number, u: number) =>
      bar(x, y - 3, w, 6, '#8FA6C8') + (u > 0 ? bar(x, y - 3, w * u, 6, live(v)) : '');
  const input = (name: string, v: number, y: number, set: string) =>
    block([-315, y], String(v), v ? AMBER : PALE, { w: 50, data: `data-set="${set}"` }) +
    tag(name === 'A' ? [-315, y, 74] : [-350, y + 35, 14], name, { size: 19 });
  return {
    cam: [20, -60, 1010, 470] as Cam,
    art:
      wire(-290, -38, 116, a, go) +
      wire(-290, 38, 116, b, go) +
      wire(-72, 0, 60, out, leave) +
      prism(EXTRA, 0, 20, BLUE) +
      prism(BODY, 0, 20, BLUE) +
      flat(-140, 0, 20, 34, 'XOR', '#FFFFFF') +
      input('A', a, -38, `a=${1 - a}&b=${b}`) +
      input('B', b, 38, `a=${a}&b=${1 - b}`) +
      block([12, 0], done ? String(out) : '', done && out ? TEAL : PALE, { w: 50 }) +
      tag([12, 0, 74], 'Output', { size: 19 }) +
      `<g transform="translate(${LEFT} ${TOP})"><rect width="280" height="${ROW * 5 + 12}" rx="14" fill="var(--paper)"/>` +
      ['A', 'B', 'A ⊕ B'].map((h, i) => cell(COLS[i], 0, h, 'var(--ink)')).join('') +
      `<path d="M14 ${ROW}H266M160 12V${ROW * 5}" stroke="var(--line)" stroke-width="2"/>` +
      CASES.map(([p, q], i) => {
        const on = i === row,
          ink = on ? INK : 'var(--ink)';
        return (
          `<g class="pick" data-set="a=${p}&b=${q}"><rect x="8" y="${(i + 1) * ROW + 5}" width="264" height="${ROW - 4}" rx="8" fill="${on ? AMBER[2] : 'transparent'}"/>` +
          cell(COLS[0], i + 1, String(p), ink) +
          cell(COLS[1], i + 1, String(q), ink) +
          (own || i < row || (on && done) ? cell(COLS[2], i + 1, String(p ^ q), ink) : '') +
          '</g>'
        );
      }).join('') +
      '</g>',
  };
};

const lesson: Lesson = {
  steps: [
    step(
      'The XOR gate and its truth table',
      (s) => {
        if (!s.a)
          return 'An XOR gate compares two bits. If they are different it gives 1. If they are the same it gives 0. Click A or B to try it.';
        const same = s.a === s.b;
        return `A is ${s.a} and B is ${s.b}. They are ${same ? 'the same' : 'different'}, so the output is ${same ? 0 : 1}.`;
      },
      [
        'Truth table: 0 ⊕ 0 = 0, 0 ⊕ 1 = 1, 1 ⊕ 0 = 1, 1 ⊕ 1 = 0.',
        'It is also adding without carrying (addition mod 2).',
        'From basic gates: A ⊕ B = (A AND NOT B) OR (NOT A AND B).',
      ],
      5.6,
      gate,
      GATE_FLOOR,
    ),
    step(
      'Encrypt with XOR',
      'Line up the message and the key, and XOR each pair of bits. The result is the ciphertext C. If the key is random and used only once, C looks random too, so it tells Eve nothing.',
      ['C = M ⊕ K, where M is the message, K the key and C the ciphertext.', '01001000 ⊕ 01101011 = 00100011. In hex: 48 ⊕ 6b = 23.'],
      3.6,
      (t) => ({ cam: XC, art: rows3(XM, XK, t, ['Message', '⊕ Key', '= C'], [WHITE, AMBER, CORAL]) }),
      XB,
    ),
    step(
      'Decrypt with XOR',
      'XOR the ciphertext with the same key, and the message comes back. The key has now been added twice, and any bit XORed with itself is 0, so the key cancels out.',
      [
        'C ⊕ K = M ⊕ K ⊕ K = M ⊕ 0 = M.',
        'This is why XOR is in almost every cipher: the same step locks and unlocks.',
        'Anything XOR itself is 0. Anything XOR 0 is unchanged.',
      ],
      3.6,
      (t) => ({ cam: XC, art: rows3(XM ^ XK, XK, t, ['C', '⊕ Key', '= Message'], [CORAL, AMBER, WHITE]) }),
      XB,
    ),
    step(
      'Key reuse breaks it',
      'Alice uses one key for two messages. Eve XORs the two ciphertexts, and the key cancels out. She is left with the two messages XORed together, and can often work out both.',
      [
        'C1 ⊕ C2 = M1 ⊕ M2. The key is gone. This is the two-time pad attack.',
        'This is why a one-time pad or stream cipher key must never repeat.',
      ],
      3.6,
      (t) => ({ cam: XC, art: rows3(XM ^ XK, 0b01000010 ^ XK, t, ['C1', '⊕ C2', '= M1 ⊕ M2'], [CORAL, CORAL, TEAL]) }),
      XB,
    ),
  ],
};
export default lesson;
