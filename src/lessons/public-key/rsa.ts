import type { Lesson } from '../../course/lesson.ts';
import { gcd, ladder } from '../../crypto/numbers.ts';
import { E, numbers } from '../../crypto/rsa.ts';
import {
  AMBER,
  block,
  BLUE,
  board,
  clamp,
  CORAL,
  dial,
  ease,
  fit,
  flat,
  hop,
  INK,
  iso,
  key,
  locked,
  pawn,
  poly,
  slab,
  type Spot,
  stack,
  tag,
  TEAL,
  WHITE,
} from '../../draw/props.ts';

const C = 27;

const cell = (s: ReturnType<typeof numbers>, i: number, j: number): [number, number] => [(i - s.p / 2 + 0.5) * C, (j - s.q / 2 + 0.5) * C];

const ground = (s: ReturnType<typeof numbers>) => slab(-(s.p / 2) * C - 60, -(s.q / 2) * C - 60, s.p * C + 90, s.q * C + 90);

const view = (s: ReturnType<typeof numbers>) => fit(-(s.p / 2) * C - 60, -(s.q / 2) * C - 60, s.p * C + 90, s.q * C + 90, 20);

const edges = (s: ReturnType<typeof numbers>, a: number, b: number) =>
  stack([
    ...Array.from({ length: s.p }, (_, i): [Spot, string] => {
      const [x, y] = cell(s, i, -1.15);
      return [[x, y], i < a ? block([x, y], '', BLUE, { w: 23, h: 16 }) : ''];
    }),
    ...Array.from({ length: s.q }, (_, j): [Spot, string] => {
      const [x, y] = cell(s, -1.15, j);
      return [[x, y], j < b ? block([x, y], '', CORAL, { w: 23, h: 16 }) : ''];
    }),
  ]) +
  (a >= s.p ? tag([0, -(s.q / 2) * C - 36, 44], String(s.p), { size: 24 }) : '') +
  (b >= s.q ? tag([-(s.p / 2) * C - 36, 0, 44], String(s.q), { size: 24 }) : '');

const tiles = (s: ReturnType<typeof numbers>, shown: number, gone: number) => {
  let o = '';
  for (let k = 1; k <= Math.min(s.n, shown); k++) {
    const [x, y] = cell(s, (k - 1) % s.p, Math.floor((k - 1) / s.p)),
      out = k <= gone && gcd(k, s.n) > 1,
      r = 12.3;
    o +=
      poly(
        [
          [x - r, y - r],
          [x + r, y - r],
          [x + r, y + r],
          [x - r, y + r],
        ].map(([a, b]) => iso(a, b, 1)),
        out ? '#C9D6E8' : k <= gone ? TEAL[2] : '#FFFFFF',
      ) + (out ? '' : flat(x, y, 1, 10.5, String(k)));
  }
  return o;
};

const YARD = fit(-300, -210, 600, 420, 90),
  TABLE = slab(-300, -210, 600, 420);

const PAL: Spot = [-215, 60],
  BOB: Spot = [225, -40],
  EVE: Spot = [90, 165];

/** The board that works out base^exp mod n by repeated squaring. */
const LADDER = board(-120, -120, 330, 230);

function work(t: number, base: number, exp: number, n: number, out: number) {
  const rows = ladder(base, exp, n),
    h = Math.min(34, 170 / rows.length),
    k = Math.floor(clamp((t - 1.6) / 2.6) * (rows.length + 1) + 0.001),
    used = rows.filter((r) => r.used);
  let o = '';
  rows.forEach((r, i) => {
    if (i >= k) return;
    const v = 206 - (i + 0.5) * h;
    o +=
      (r.used ? LADDER.cell(12, v - h / 2 + 2, 306, h - 4, '#FFB62E') : '') +
      LADDER.text(24, v, h * 0.58, `${base}^${r.power}`, r.used ? INK : '#9DB2D0') +
      LADDER.text(306, v, h * 0.58, `${r.value}`, r.used ? INK : '#9DB2D0', 'end');
  });
  if (k > rows.length) {
    const s = used.map((r) => r.value).join(' × ');
    o += LADDER.text(16, 20, Math.min(16, 350 / (s.length + 6)), `${s} → ${out}`, '#FFFFFF');
  }
  return { art: o, done: k > rows.length };
}

const crossing = (t: number, from: number, to: number, exp: number, n: number, lock: boolean) => {
  const w = work(t, from, exp, n, to),
    a: Spot = lock ? PAL : [-60, 20],
    mid: Spot = [-20, 10],
    [x, y, z] = t < 5 ? hop(ease(t, 0.4, 1), [a[0] + 60, a[1]], mid, 40) : hop(ease(t, 5.2, 1.2), mid, lock ? [100, 60] : [160, -20], 40);
  const label = w.done ? to : from,
    mat = lock ? (w.done ? AMBER : WHITE) : w.done ? WHITE : AMBER;
  return (
    LADDER.art +
    w.art +
    stack([
      [PAL, pawn(PAL, BLUE, 'Alice')],
      [[270, 5], pawn([270, 5], TEAL, 'Bob')],
      [[-20, 90], key([-10, 95], lock ? BLUE : CORAL, 1.1) + tag([-40, 140], `${exp}, ${n}`)],
      [
        [x, y, z],
        mat === AMBER
          ? locked([x, y, z], String(label), 1.1, lock ? 1 - ease(t, 4.4, 0.4) : ease(t, 4, 0.4))
          : block([x, y, z], String(label), mat, { w: 58, h: 40 }),
      ],
    ])
  );
};

const lesson: Lesson = {
  start: { primes: '17,11', m: '88' },
  inputs: [
    { name: 'primes', label: 'Primes', options: () => Object.keys(E).map((k) => [k, k.replace(',', ' and ')]) },
    {
      name: 'm',
      label: 'Message',
      options: (s) => ['88', '42', '20', '9', '5', '2'].filter((m) => Number(m) < numbers({ ...s, m }).n).map((m) => [m, m]),
    },
  ],
  steps: [
    {
      title: 'Choose primes p and q',
      len: 2.6,
      line: (s) => {
        const v = numbers(s);
        return `Bob picks two large random primes and keeps them secret. In this example ‹p = ${v.p}› and ‹q = ${v.q}›. In practice each has 1024 bits or more.`;
      },
      exam: () => [
        'Primes are found by testing random odd numbers with Miller-Rabin.',
        'p and q must be different, large and random.',
        'In practice each is about 1024 bits, found with the Miller-Rabin test.',
      ],
      still: (s) => ground(numbers(s)),
      scene: (t, s) => {
        const v = numbers(s);
        return { cam: view(v), art: edges(v, clamp((t - 0.3) / 1) * v.p, clamp((t - 1.3) / 1) * v.q) };
      },
    },
    {
      title: 'Compute the modulus n',
      len: 3.2,
      line: (s) => {
        const v = numbers(s);
        return `‹n = pq = ${v.n}› is public. Recovering p and q from n is the integer factorisation problem.`;
      },
      exam: (s) => {
        const v = numbers(s);
        return [
          `n = p × q = ${v.p} × ${v.q} = ${v.n}.`,
          'n is used in both keys. It is called the modulus.',
          'RSA is safe because factoring a very large n takes too long.',
        ];
      },
      still: (s) => ground(numbers(s)),
      scene: (t, s) => {
        const v = numbers(s);
        return {
          cam: view(v),
          art:
            edges(v, 99, 99) +
            tiles(v, clamp((t - 0.3) / 2.2) * v.n, 0) +
            (t > 2.5 ? tag([(v.p / 2) * C - 10, (v.q / 2) * C, 40], `n = ${v.n}`, { size: 22 }) : ''),
        };
      },
    },
    {
      title: 'Compute ‹φ(n)›',
      len: 3.6,
      line: (s) => {
        const v = numbers(s);
        return `Strike out the multiples of ${v.p} and ${v.q}. That leaves ‹φ(n) = (p − 1)(q − 1) = ${v.phi}› units mod n. ‹φ(n)› stays secret, since it reveals the private key.`;
      },
      exam: (s) => {
        const v = numbers(s);
        return [
          `φ(n) = (p − 1)(q − 1) = ${v.p - 1} × ${v.q - 1} = ${v.phi}.`,
          'φ(n) is Euler’s totient: how many numbers up to n share no factor with n.',
          'Anyone who learns φ(n) can work out the private key.',
        ];
      },
      still: (s) => ground(numbers(s)),
      scene: (t, s) => {
        const v = numbers(s);
        return {
          cam: view(v),
          art:
            edges(v, 99, 99) +
            tiles(v, v.n, clamp((t - 0.4) / 2.6) * v.n) +
            (t > 3 ? tag([(v.p / 2) * C - 10, (v.q / 2) * C, 40], `φ(n) = ${v.phi}`, { size: 22 }) : ''),
        };
      },
    },
    {
      title: 'Choose e, derive d',
      len: 6.4,
      line: (s) => {
        const v = numbers(s);
        return `Take ‹e = ${v.e}›, coprime to ${v.phi}. Then ‹d = e^{−1} mod φ(n)›. Stepping by ${v.e} mod ${v.phi} lands on 1 after ${v.d} steps, so ‹d = ${v.d}›. In practice, use extended Euclid.`;
      },
      exam: (s) => {
        const v = numbers(s);
        return [
          `e must share no factor with φ(n): gcd(${v.e}, ${v.phi}) = 1.`,
          `d is the inverse of e: e × d mod φ(n) = 1.`,
          `Check: ${v.e} × ${v.d} = ${v.e * v.d} = ${(v.e * v.d - 1) / v.phi} × ${v.phi} + 1.`,
          'In the exam, find d with the extended Euclidean algorithm.',
        ];
      },
      still: () => slab(-230, -230, 460, 460),
      scene: (t, s) => {
        const v = numbers(s),
          D = dial(0, 0, 190, v.phi),
          j = clamp((t - 0.6) / 5) * v.d,
          whole = Math.floor(j + 1e-6),
          pts = Array.from({ length: whole + 1 }, (_, i) => iso(...D.spot(i * v.e, 150), 17));
        const [x, y] = D.spot(j * v.e, 150),
          end = whole === v.d,
          one = D.spot(1, 178);
        return {
          cam: fit(-230, -230, 460, 460),
          art:
            D.art +
            poly(
              [
                [one[0] - 9, one[1] - 9],
                [one[0] + 9, one[1] - 9],
                [one[0] + 9, one[1] + 9],
                [one[0] - 9, one[1] + 9],
              ].map(([a, b]) => iso(a, b, 16.5)),
              TEAL[1],
              0.55,
            ) +
            `<path d="M${pts.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="#5F8DFA" stroke-width="2" opacity=".55"/>` +
            flat(0, -22, 17, 30, `${v.e} × ${whole}`) +
            flat(0, 22, 17, 30, `= ${whole * v.e}`) +
            block([x, y, 16], String((whole * v.e) % v.phi), end ? TEAL : AMBER, { w: 36, h: 24 }),
        };
      },
    },
    {
      title: 'The key pair',
      len: 4,
      line: (s) => {
        const v = numbers(s);
        return `Public key ‹PU = {${v.e}, ${v.n}}›. Private key ‹PR = {${v.d}, ${v.n}}›. Nobody has to share a secret in advance.`;
      },
      exam: (s) => {
        const v = numbers(s);
        return [
          `Public key: {e, n} = {${v.e}, ${v.n}}.`,
          `Private key: {d, n} = {${v.d}, ${v.n}}.`,
          'p, q and φ(n) are thrown away or kept secret.',
          'This solves the key distribution problem of symmetric ciphers.',
        ];
      },
      still: () => TABLE,
      scene: (t, s) => {
        const v = numbers(s),
          go = (at: number, to: Spot): [Spot, string] => {
            const p = hop(ease(t, at, 1.1), [BOB[0] - 60, BOB[1] + 50], to, 90);
            return [p, key(p, BLUE, 1.2)];
          };
        return {
          cam: YARD,
          art:
            stack([
              [PAL, pawn(PAL, BLUE, 'Alice')],
              [BOB, pawn(BOB, TEAL, 'Bob')],
              [EVE, pawn(EVE, CORAL, 'Eve')],
              go(0.5, [PAL[0] + 70, PAL[1] + 10]),
              go(1.4, [EVE[0] + 70, EVE[1] + 10]),
              [[BOB[0] - 60, BOB[1] + 50], key([BOB[0] - 60, BOB[1] + 50], BLUE, 1.2)],
              [[BOB[0] + 40, BOB[1] + 60], key([BOB[0] + 30, BOB[1] + 85], CORAL, 1.2)],
            ]) +
            tag([BOB[0] + 10, BOB[1] + 135], `private: ${v.d}, ${v.n}`, { size: 15 }) +
            (t > 2.6 ? tag([PAL[0] + 45, PAL[1] + 62], `public: ${v.e}, ${v.n}`, { size: 15 }) : ''),
        };
      },
    },
    {
      title: 'Encryption',
      len: 6.6,
      line: (s) => {
        const v = numbers(s);
        return `‹C = M^e mod n = ${v.m}^${v.e} mod ${v.n} = ${v.c}›. Square and multiply uses the binary form of e, so the cost grows with the bit length of e, not its value.`;
      },
      exam: (s) => {
        const v = numbers(s);
        return [
          `C = M^e mod n = ${v.m}^${v.e} mod ${v.n} = ${v.c}.`,
          'The message must be a number smaller than n.',
          `Square repeatedly, then multiply the powers you need: ${v.e} = ${ladder(v.m, v.e, v.n)
            .filter((r) => r.used)
            .map((r) => r.power)
            .reverse()
            .join(' + ')}.`,
          'Take the remainder at every step so the numbers stay small.',
        ];
      },
      still: () => TABLE,
      scene: (t, s) => {
        const v = numbers(s);
        return { cam: fit(-300, -210, 600, 420, 160), art: crossing(t, v.m, v.c, v.e, v.n, true) };
      },
    },
    {
      title: 'Decryption',
      len: 6.6,
      line: (s) => {
        const v = numbers(s);
        return `‹M = C^d mod n = ${v.c}^${v.d} mod ${v.n} = ${v.m}›. It works because ‹ed ≡ 1 (mod φ(n))›, so Euler’s theorem gives ‹M^{ed} ≡ M›.`;
      },
      exam: (s) => {
        const v = numbers(s);
        return [
          `M = C^d mod n = ${v.c}^${v.d} mod ${v.n} = ${v.m}.`,
          `${v.d} = ${ladder(v.c, v.d, v.n)
            .filter((r) => r.used)
            .map((r) => r.power)
            .reverse()
            .join(' + ')}.`,
          'ed = kφ(n) + 1, so M^(ed) = M^(kφ(n)+1) ≡ M (mod n).',
        ];
      },
      still: () => TABLE,
      scene: (t, s) => {
        const v = numbers(s);
        return { cam: fit(-300, -210, 600, 420, 160), art: crossing(t, v.c, v.m, v.d, v.n, false) };
      },
    },
    {
      title: 'Security of RSA',
      len: 4.6,
      line: (s) => {
        const v = numbers(s);
        return `Factoring n gives p, q, ‹φ(n)› and then d. For ${v.n}, trial division is instant. For a 2048-bit n, no known classical algorithm is practical.`;
      },
      exam: () => [
        'Attacks on RSA: brute force, factoring n, timing attacks, chosen ciphertext attacks.',
        'Factoring n gives p and q, then φ(n), then d.',
        'Use n of at least 2048 bits.',
        'Real RSA pads the message first (OAEP). Plain RSA gives the same output for the same message.',
      ],
      still: () => TABLE,
      scene: (t, s) => {
        const v = numbers(s),
          small = Math.min(v.p, v.q),
          tries = [2, 3, 5, 7, 11].filter((x) => x <= small),
          k = clamp((t - 0.5) / 3.4) * tries.length;
        return {
          cam: fit(-300, -210, 600, 420, 160),
          art:
            LADDER.art +
            tries
              .map((x, i) => {
                if (i + 0.4 > k) return '';
                const y = 200 - i * 40,
                  hit = x === small,
                  txt = `${v.n} ÷ ${x}`;
                return (
                  (hit ? LADDER.cell(12, y - 17, 306, 34, CORAL[1]) : '') +
                  LADDER.text(24, y, 20, txt, hit ? INK : '#FFFFFF') +
                  LADDER.text(306, y, 20, hit ? `= ${v.n / x}` : `leaves ${v.n % x}`, hit ? INK : '#9DB2D0', 'end')
                );
              })
              .join('') +
            stack([
              [EVE, pawn([-60, 80], CORAL, 'Eve')],
              [[30, 100], key([40, 100], BLUE, 1.2)],
              [[0, 101], t > 4 ? key([130, 60], CORAL, 1.2) + tag([105, 112], `private: ${v.d}, ${v.n}`, { size: 15 }) : ''],
            ]),
        };
      },
    },
  ],
};
export default lesson;
