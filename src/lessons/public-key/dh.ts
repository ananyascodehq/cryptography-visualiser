import type { Lesson } from '../../course/lesson.ts';
import { dh } from '../../crypto/exchange.ts';
import { ground } from '../../draw/art.ts';
import { ALICE_BOB, ALICE_BOB_EVE } from '../../draw/common.ts';
import { block, CORAL, ease } from '../../draw/props.ts';
import { calc, match } from '../../draw/scenes/board.ts';
import { beat } from '../../draw/scenes/people.ts';

const M = [47, 101];

const lesson: Lesson = {
  start: { a: '97', b: '233' },
  inputs: [
    { name: 'a', label: 'X_A', options: () => ['97', '12', '45', '150'].map((v) => [v, v]) },
    { name: 'b', label: 'X_B', options: () => ['233', '8', '71', '200'].map((v) => [v, v]) },
  ],
  steps: [
    beat(
      ALICE_BOB_EVE,
      'Public parameters',
      'Alice and Bob agree openly on a prime ‹q = 353› and a primitive root ‹α = 3›. Eve sees both.',
      ['q = 353 is a prime. α = 3 is a primitive root of q.', 'Both numbers are public.'],
      {
        send: [
          ['A', 'B', 'num:353 and 3'],
          ['A', 'E', 'num:353 and 3'],
        ],
      },
    ),
    beat(
      ALICE_BOB_EVE,
      'Private values',
      (s) => `Alice picks a random ‹X_A = ${s.a}› and Bob picks ‹X_B = ${s.b}›. Neither value is ever transmitted.`,
      ['Private values: XA < q and XB < q.'],
      {
        also: (t, s) =>
          [s.a, s.b]
            .map((v, i) => {
              const [x, y] = ground(i ? 201 : -304, 12),
                u = ease(t, 0.5 + i * 0.5, 0.6);
              return u ? block([x, y, (1 - u) * 60], v, CORAL, { w: 64, h: 30, size: 28 }) : '';
            })
            .join(''),
      },
    ),
    calc(
      'Public values',
      (s) =>
        `‹Y_A = 3^${s.a} mod 353 = ${dh(s).ya}› and ‹Y_B = 3^${s.b} mod 353 = ${dh(s).yb}›. Recovering an exponent from these is the discrete log problem.`,
      ['YA = α^XA mod q. YB = α^XB mod q.'],
      (s) => {
        const d = dh(s);
        return [
          ['X_A', s.a, 'given'],
          [`3^${s.a} mod 353`, String(d.ya), 'answer'],
          ['X_B', s.b, 'given'],
          [`3^${s.b} mod 353`, String(d.yb), 'answer'],
        ];
      },
    ),
    beat(
      ALICE_BOB_EVE,
      'Exchange',
      'They send ‹Y_A› and ‹Y_B› in the clear. Eve now knows q, ‹α›, ‹Y_A› and ‹Y_B›, but computing the shared key from those is believed to be infeasible.',
      (s) => [`YA = ${dh(s).ya} and YB = ${dh(s).yb} are public.`, 'Eve would need XA or XB, and that means solving a discrete log.'],
      {
        send: [
          ['A', 'B', 'num:Alice’s value'],
          ['B', 'A', 'num:Bob’s value'],
          ['A', 'E', 'num:Both values'],
        ],
      },
    ),
    match(
      'The shared key',
      (s) =>
        `Each side raises the value it received to its own secret exponent. The order of the exponents does not matter: ‹Y_B^{X_A} = Y_A^{X_B} mod q›. Both get ‹K = ${dh(s).k}›.`,
      (s) => {
        const d = dh(s);
        return [
          `Alice: YB^XA = ${d.yb}^${d.a} mod 353 = ${d.k}.`,
          `Bob: YA^XB = ${d.ya}^${d.b} mod 353 = ${d.k2}.`,
          'Why: (α^XB)^XA = α^(XA·XB) = (α^XA)^XB.',
        ];
      },
      (s) => {
        const d = dh(s);
        return [
          [`Alice: ${d.yb}^${d.a}`, String(d.k)],
          [`Bob: ${d.ya}^${d.b}`, String(d.k2)],
        ];
      },
    ),
    beat(
      ALICE_BOB_EVE,
      'Man in the middle',
      'The exchange is not authenticated. Eve intercepts both public values and substitutes her own, so she shares one key with Alice and another with Bob.',
      [
        'Man-in-the-middle attack. Eve has two keys: K1 with Bob, K2 with Alice.',
        'She opens, reads, re-locks and passes on every message.',
        `Example: Eve picks ${M[0]} and ${M[1]} as her own secrets.`,
      ],
      {
        send: [
          ['A', 'E', 'num:Alice’s value'],
          ['E', 'B', 'red:Eve’s value'],
          ['B', 'E', 'num:Bob’s value'],
          ['E', 'A', 'red:Eve’s value'],
        ],
      },
    ),
    beat(
      ALICE_BOB,
      'Authenticated Diffie-Hellman',
      'Signing the public values defeats the attack, because Eve cannot forge the signatures. TLS 1.3 and IKE both do this.',
      ['Diffie-Hellman gives no authentication by itself.', 'Cure: digital signatures and public-key certificates.'],
      {
        send: [
          ['A', 'B', 'doc:Alice’s value, signed'],
          ['B', 'A', 'doc:Bob’s value, signed'],
        ],
      },
    ),
  ],
};
export default lesson;
