// The small pictures on the course page: one for each unit and each section.
import { AMBER, BLUE, CORAL, NAVY, TEAL, WHITE, box, disc, iso, lathe, ngon, pane, poly, wall, type P3 } from './art.ts';
import { block, key, letter as envelope, locked, padlock as lock, pawn, stack } from './props.ts';

const clock = () => {
  const flat = (r: number, z: number, f: string) =>
    poly(
      ngon(0, 0, r, 48).map((p) => iso(p[0], p[1], z)),
      f,
    );
  const hand = (a: number, l: number, w: number, f: string) => {
    const c = Math.cos(a),
      s = Math.sin(a);
    return poly(
      (
        [
          [-s * w, c * w],
          [c * l - s * w, s * l + c * w],
          [c * l + s * w, s * l - c * w],
          [s * w, -c * w],
        ] as P3[]
      ).map((p) => iso(p[0], p[1], 24)),
      f,
    );
  };
  return (
    lathe(
      0,
      0,
      0,
      [
        [72, 0],
        [72, 24],
      ],
      BLUE,
    ) +
    flat(62, 24, '#FFFFFF') +
    ngon(0, 0, 50, 12)
      .map(([x, y], i) =>
        poly(
          ngon(x, y, i === 9 ? 6 : 3.5, 14).map((p) => iso(p[0], p[1], 24)),
          i === 9 ? CORAL[1] : NAVY[1],
        ),
      )
      .join('') +
    hand(-Math.PI / 2, 40, 3, NAVY[0]) +
    hand(0.5, 30, 3.5, CORAL[1]) +
    flat(6, 25, NAVY[0])
  );
};
const padlock = () => lock([0, 0], AMBER, 2);
const stamp = () =>
  box(-58, -58, 0, 116, 116, 12, WHITE) +
  poly(
    ngon(0, 0, 50, 40).map((p) => iso(p[0], p[1], 12)),
    CORAL[2],
  ) +
  lathe(
    0,
    0,
    12,
    [
      [42, 0],
      [42, 20],
    ],
    CORAL,
  ) +
  lathe(
    0,
    0,
    32,
    [
      [32, 0],
      [13, 14],
      [10, 40],
      [19, 56],
      [22, 68],
      [15, 82],
      [4, 87],
    ],
    NAVY,
  );
const gate = () => {
  const tower = (x: number, y: number) =>
      lathe(
        x,
        y,
        0,
        [
          [24, 0],
          [24, 78],
        ],
        WHITE,
      ) +
      lathe(
        x,
        y,
        78,
        [
          [29, 0],
          [29, 10],
        ],
        BLUE,
      ) +
      lathe(
        x,
        y,
        88,
        [
          [29, 0],
          [1, 40],
        ],
        BLUE,
      ),
    f = wall('L', -40, 14, 0);
  return (
    tower(-62, 0) +
    box(-40, -14, 0, 80, 28, 62, WHITE) +
    [0, 1, 2].map((i) => box(-38 + i * 29, -14, 62, 18, 28, 11, WHITE)).join('') +
    pane(f, 24, 0, 32, 42, NAVY[0]) +
    [31, 39, 47].map((u) => pane(f, u, 0, 2.5, 42, AMBER[1])).join('') +
    tower(62, 0)
  );
};
const letter = () => {
  const f = wall('L', -72, 10, 12);
  return (
    box(-84, -30, 0, 168, 64, 12, BLUE) +
    box(-72, -6, 12, 144, 16, 92, WHITE) +
    poly([f(0, 92), f(72, 34), f(144, 92)], '#B7C7DB') +
    poly([f(5, 92), f(72, 40), f(139, 92)], '#FFFFFF') +
    disc(f, 72, 40, 13, CORAL[1]) +
    disc(f, 72, 40, 7, CORAL[0])
  );
};
const bits = () =>
  [0, 1, 2, 3]
    .map((i) => {
      const h = [30, 58, 86, 114][i],
        x = -84 + i * 44;
      return box(x, -20, 0, 38, 38, h, [BLUE, WHITE, AMBER, CORAL][i]);
    })
    .join('');

/* sections */
const cipherWheel = () => {
  const ring = (r: number, h: number, m: typeof BLUE) =>
    lathe(
      0,
      0,
      0,
      [
        [r, 0],
        [r, h],
      ],
      m,
    ) +
    poly(
      ngon(0, 0, r - 1, 48).map((p) => iso(p[0], p[1], h)),
      m[2],
    );
  const marks = (r: number, n: number, z: number, f: string) =>
    ngon(0, 0, r, n)
      .map(([x, y]) =>
        poly(
          ngon(x, y, 4, 12).map((p) => iso(p[0], p[1], z)),
          f,
        ),
      )
      .join('');
  return (
    ring(88, 14, WHITE) +
    marks(74, 18, 14, NAVY[1]) +
    ring(58, 28, AMBER) +
    marks(44, 12, 28, NAVY[1]) +
    lathe(
      0,
      0,
      28,
      [
        [10, 0],
        [10, 12],
        [0, 14],
      ],
      NAVY,
    )
  );
};
const numberBlocks = () =>
  stack([
    [[-40, -40], block([-40, -40], '3', BLUE, { w: 72, d: 72, h: 44, size: 46 })],
    [[40, -40], block([40, -40], '7', AMBER, { w: 72, d: 72, h: 44, size: 46 })],
    [[-40, 40], block([-40, 40], '5', TEAL, { w: 72, d: 72, h: 44, size: 46 })],
    [[40, 40], block([40, 40], '11', CORAL, { w: 72, d: 72, h: 44, size: 42 })],
  ]);
const keyPair = () => key([-20, -34], BLUE, 2.1) + key([20, 46], CORAL, 2.1);
const curve = () => {
  const at = (x: number, y: number): P3 => iso((x - 1) * 46, -y * 17, 12),
    half = (s: number) =>
      Array.from({ length: 48 }, (_, i) => {
        const x = -1.3247 + i * 0.09;
        return at(x, s * Math.sqrt(Math.max(0, x ** 3 - x + 1)));
      });
  const line = (ps: P3[]) =>
    ps
      .filter(([X, Y]) => Math.abs(X) < 130 && Y > -90 && Y < 72)
      .map((p) => p.map((v) => v.toFixed(1)).join(' '))
      .join('L');
  const dot = (x: number, y: number, m: typeof BLUE) => {
    const [X, Y] = at(x, y);
    return `<circle cx="${X}" cy="${Y - 4}" r="9" fill="${m[1]}"/><circle cx="${X - 2.5}" cy="${Y - 7}" r="3" fill="${m[2]}"/>`;
  };
  return (
    box(-120, -84, 0, 220, 168, 12, WHITE) +
    `<path d="M${line([...half(-1)].reverse().concat(half(1)))}" fill="none" stroke="${BLUE[1]}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>` +
    dot(-1, 1, AMBER) +
    dot(1, 1, CORAL)
  );
};
const sealedPage = () =>
  box(-62, -80, 0, 124, 160, 8, WHITE) +
  [-54, -34, -14, 6]
    .map((y, i) =>
      poly(
        (
          [
            [-44, y],
            [i === 3 ? 6 : 44, y],
            [i === 3 ? 6 : 44, y + 8],
            [-44, y + 8],
          ] as P3[]
        ).map((p) => iso(p[0], p[1], 8)),
        WHITE[0],
      ),
    )
    .join('') +
  lathe(
    22,
    44,
    8,
    [
      [22, 0],
      [22, 6],
    ],
    CORAL,
  ) +
  poly(
    ngon(22, 44, 12, 24).map((p) => iso(p[0], p[1], 14)),
    CORAL[0],
  );
const mill = () => {
  const f = wall('L', -56, 46, 0);
  return (
    box(-56, -46, 0, 112, 92, 78, NAVY) +
    pane(f, 18, 22, 76, 36, NAVY[0]) +
    [0, 1, 2].map((i) => pane(f, 26 + i * 23, 30, 15, 20, [AMBER, TEAL, CORAL][i][1])).join('') +
    lathe(
      0,
      0,
      78,
      [
        [16, 0],
        [40, 32],
      ],
      BLUE,
    ) +
    poly(
      ngon(0, 0, 36, 40).map((p) => iso(p[0], p[1], 110)),
      BLUE[0],
    )
  );
};
const passHolder = () =>
  pawn([-26, -26], BLUE) +
  box(8, -8, 0, 86, 52, 8, AMBER) +
  poly(
    (
      [
        [20, 2],
        [48, 2],
        [48, 32],
        [20, 32],
      ] as P3[]
    ).map((p) => iso(p[0], p[1], 8)),
    AMBER[0],
  ) +
  [8, 20]
    .map((y) =>
      poly(
        (
          [
            [56, y],
            [84, y],
            [84, y + 5],
            [56, y + 5],
          ] as P3[]
        ).map((p) => iso(p[0], p[1], 8)),
        AMBER[0],
      ),
    )
    .join('');
const brickWall = () =>
  [0, 1, 2, 3]
    .map((r) =>
      (r % 2
        ? [
            [-90, 28],
            [-60, 58],
            [0, 58],
            [60, 30],
          ]
        : [
            [-90, 58],
            [-30, 58],
            [30, 60],
          ]
      )
        .map(([x, w]) => box(x, -16, r * 25, w - 2, 32, 23, CORAL))
        .join(''),
    )
    .join('');
const bug = () => {
  const legs = [-28, 0, 28].flatMap((x) =>
    [-1, 1].map((s) => {
      const a = iso(x, s * 30, 12),
        b = iso(x * 1.25, s * 62, 16),
        c = iso(x * 1.4, s * 74, 0);
      return `<path d="M${a}L${b}L${c}" fill="none" stroke="${NAVY[0]}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>`;
    }),
  );
  return (
    legs.filter((_, i) => i % 2 === 0).join('') +
    lathe(
      0,
      0,
      4,
      [
        [48, 0],
        [50, 12],
        [42, 34],
        [24, 50],
        [1, 56],
      ],
      CORAL,
    ) +
    legs.filter((_, i) => i % 2).join('') +
    lathe(
      54,
      0,
      4,
      [
        [24, 0],
        [24, 12],
        [15, 26],
        [1, 30],
      ],
      NAVY,
    ) +
    [
      [-18, 24, 34],
      [14, 26, 34],
      [-6, -6, 56],
    ]
      .map(([x, y, z]) => {
        const [X, Y] = iso(x, y, z);
        return `<ellipse cx="${X}" cy="${Y}" rx="7" ry="5" fill="${NAVY[0]}"/>`;
      })
      .join('')
  );
};
const packetTrain = () =>
  [
    [-74, BLUE],
    [-24, TEAL],
    [54, WHITE],
  ]
    .map(([x, m], i) => box((x as number) - (i === 2 ? 50 : 22), -30, 0, i === 2 ? 100 : 46, 60, 48, m as typeof BLUE))
    .join('');
const browser = () => {
  const f = wall('L', -86, 10, 0);
  return (
    box(-86, -10, 0, 172, 20, 118, WHITE) +
    pane(f, 0, 96, 172, 22, BLUE[1]) +
    [10, 24, 38].map((u) => disc(f, u, 107, 4, '#FFFFFF')).join('') +
    pane(f, 14, 72, 144, 12, WHITE[1]) +
    pane(f, 14, 14, 64, 46, WHITE[1]) +
    lock([44, 40], AMBER, 1.2)
  );
};

export const SECTION_ART: Record<string, string> = {
  Refresher: bits(),
  'Security concepts': stack([
    [[-44, 0], pawn([-44, 0], BLUE)],
    [[44, 0], pawn([44, 0], CORAL)],
  ]),
  'Classical ciphers': cipherWheel(),
  'Number theory': numberBlocks(),
  'Block ciphers': locked([0, 0], '', 1.5),
  'Public-key ciphers': keyPair(),
  'Elliptic curves': curve(),
  'Authentication and hashing': sealedPage(),
  'Hash and MAC algorithms': mill(),
  'Digital signatures': stamp(),
  'Authentication services': passHolder(),
  'Firewalls and payments': brickWall(),
  'Threats and defences': bug(),
  'E-mail security': envelope([0, 0], 2.1),
  'IP security': packetTrain(),
  'Web security': browser(),
};

/** In the order of UNITS. */
export const UNIT_ART = [
  { tint: '#D8EDE6', art: bits() },
  { tint: '#FCE7C8', art: clock() },
  { tint: '#CFE0F5', art: padlock() },
  { tint: '#F9DAD5', art: stamp() },
  { tint: '#DDE3EE', art: gate() },
  { tint: '#D3EAF0', art: letter() },
];
