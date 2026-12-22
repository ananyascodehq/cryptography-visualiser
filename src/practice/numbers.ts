import { chain, divisions, extended, gcd, inv, ladder, pow } from '../crypto/numbers.ts';
import { range } from '../lib/range.ts';
import { between, number, oneOf, type Part, type Pick, type Problem } from './problem.ts';

/** Shows a power worked out by repeated squaring. */
export const powerWork = (b: number, e: number, n: number) => {
  const all = ladder(b, e, n),
    used = all.filter((x) => x.used);
  if (e < 3) return `‹${b}^{${e}} mod ${n} = ${pow(b, e, n)}›.`;
  return `Square each time: ${all.map((x) => `‹${b}^{${x.power}} ≡ ${x.value}›`).join(', ')}. ${used.length > 1 ? `‹${e} = ${used.map((x) => x.power).join(' + ')}›, so ‹${used.map((x) => x.value).join(' × ')} mod ${n} = ${pow(b, e, n)}›` : `So the answer is ‹${pow(b, e, n)}›`}.`;
};

export function euclidProblem(pick: Pick): Problem {
  const g = between(pick, 2, 18);
  let a: number, b: number, m: number, k: number;
  do {
    b = g * between(pick, 9, 30);
    a = g * between(pick, 31, 70);
  } while (gcd(a, b) !== g || divisions(a, b).length < 3);
  do {
    m = between(pick, 40, 120);
    k = between(pick, 11, m - 2);
  } while (gcd(k, m) !== 1 || divisions(m, k).length < 4 || inv(k, m) === k);
  const rows = divisions(a, b),
    ext = extended(k, m),
    x = inv(k, m);
  return {
    given: `Find ‹gcd(${a}, ${b})› with Euclid’s algorithm. Then find ‹${k}^{−1} mod ${m}› with the extended algorithm.`,
    parts: [
      number(
        `Divide again and again. List every remainder, ending with 0.`,
        rows.map((r) => r[3]),
        'Divide, then replace the pair (a, b) with (b, a mod b).',
        `${rows.map(([p, q, d, r]) => `‹${p} = ${q} × ${d} + ${r}›`).join(', ')}.`,
      ),
      number(`What is ‹gcd(${a}, ${b})›?`, g, 'It is the last remainder that is not 0.', `The last divisor is ${g}.`),
      {
        ...number(
          `Run the algorithm on ${m} and ${k}. List the quotients until the remainder is 1.`,
          ext.slice(2).map((r) => +r[0]),
          'Each quotient is the whole part of the division.',
          `The table shows each quotient q, remainder r, and the y that keeps ‹r ≡ ${k} y (mod ${m})›.`,
        ),
        table: { name: 'Extended algorithm', rows: [['q', 'r', 'y'], ...ext.map((r) => r.map((v) => v.replace('-', '−')))] },
      },
      number(
        `What is ‹${k}^{−1} mod ${m}›?`,
        x,
        `Follow ‹y_i = y_{i−2} − q_i y_{i−1}› from 0 and 1, then reduce mod ${m}.`,
        `‹${k} × ${x} = ${k * x} = ${(k * x - 1) / m} × ${m} + 1›.`,
        m,
      ),
    ],
  };
}

const PRIMES = [11, 13, 17, 19, 23, 29, 31];
export function fermatProblem(pick: Pick): Problem {
  const p = oneOf(pick, PRIMES),
    a = between(pick, 2, 9),
    e = (p - 1) * between(pick, 3, 20) + between(pick, 3, p - 3),
    r = e % (p - 1);
  const q1 = oneOf(pick, [3, 5, 7]),
    q2 = oneOf(pick, [11, 13]),
    n = q1 * q2,
    phi = (q1 - 1) * (q2 - 1);
  let c: number;
  do c = between(pick, 2, 12);
  while (gcd(c, n) !== 1);
  const f = phi * between(pick, 2, 9) + between(pick, 2, 7),
    s = f % phi;
  return {
    given: `Find ‹${a}^{${e}} mod ${p}› with Fermat’s theorem, and ‹${c}^{${f}} mod ${n}› with Euler’s theorem.`,
    parts: [
      number(
        `Reduce the exponent ${e}.`,
        r,
        `Fermat: ‹a^{p−1} ≡ 1 (mod p)›, so only ‹e mod (p − 1)› matters.`,
        `‹${e} = ${Math.floor(e / (p - 1))} × ${p - 1} + ${r}›.`,
      ),
      number(`Find ‹${a}^{${e}} mod ${p}›.`, pow(a, r, p), `It equals ‹${a}^{${r}} mod ${p}›.`, powerWork(a, r, p), p),
      number(
        `Find ‹φ(${n})›.`,
        phi,
        'For two different primes, ‹φ(pq) = (p − 1)(q − 1)›.',
        `‹${n} = ${q1} × ${q2}›, so ‹φ(${n}) = ${q1 - 1} × ${q2 - 1} = ${phi}›.`,
      ),
      number(
        `Reduce the exponent ${f}.`,
        s,
        'Euler: ‹a^{φ(n)} ≡ 1 (mod n)› when a and n are coprime.',
        `‹${f} = ${Math.floor(f / phi)} × ${phi} + ${s}›.`,
      ),
      number(`Find ‹${c}^{${f}} mod ${n}›.`, pow(c, s, n), `It equals ‹${c}^{${s}} mod ${n}›.`, powerWork(c, s, n), n),
    ],
  };
}

export function primalityProblem(pick: Pick): Problem {
  const n = oneOf(pick, [29, 37, 41, 53, 61, 21, 33, 45, 65, 85, 91, 105]);
  let a: number;
  do a = between(pick, 2, Math.min(20, n - 2));
  while (gcd(a, n) !== 1);
  const { q, k, o } = chain(n, a),
    maybe = o[0] === 1 || o.includes(n - 1),
    hit = o.indexOf(n - 1),
    why =
      o[0] === 1
        ? `‹${a}^{${q}} ≡ 1 (mod ${n})›, so the test is passed.`
        : hit >= 0
          ? `The list contains ‹${n - 1} ≡ −1 (mod ${n})›, so the test is passed.`
          : `The first value is not 1, and no value is ‹${n - 1} ≡ −1›. So ${n} is certainly composite.`;
  return {
    given: `Run one round of the Miller-Rabin test on ‹n = ${n}› with ‹a = ${a}›.`,
    parts: [
      number(
        'Write ‹n − 1 = 2^k q› with q odd. Give k, then q.',
        [k, q],
        'Halve n − 1 until it is odd. Count the halvings.',
        `‹${n - 1} = 2^{${k}} × ${q}›.`,
      ),
      number('Find ‹a^q mod n›.', o[0], 'Use square and multiply.', powerWork(a, q, n), n),
      ...(k > 1
        ? [
            number(
              `Keep squaring. Give ‹a^{2^j q} mod n› for ‹j = 1${k > 2 ? `, …, ${k - 1}` : ''}›.`,
              o.slice(1),
              'Square the value before it and reduce mod n.',
              `${o
                .slice(1)
                .map((v, i) => `‹${o[i]}^2 mod ${n} = ${v}›`)
                .join(', ')}.`,
              n,
            ),
          ]
        : []),
      {
        ask: `What does this round say about ${n}?`,
        answer: maybe ? 'Inconclusive' : 'Composite',
        kind: 'choice',
        choices: ['Composite', 'Inconclusive', 'Certainly prime'],
        hint: 'If the first value is 1, or any value is n − 1, the round is inconclusive. Otherwise n is composite. The test never proves that n is prime.',
        work: why,
      } satisfies Part,
    ],
  };
}

export function crtProblem(pick: Pick): Problem {
  const m = oneOf(pick, [
      [3, 5, 7],
      [4, 5, 7],
      [5, 7, 8],
      [3, 7, 11],
      [5, 6, 7],
      [7, 9, 11],
      [3, 4, 5],
      [5, 8, 9],
    ]),
    a = m.map((v) => between(pick, 1, v - 1)),
    M = m[0] * m[1] * m[2];
  const Ms = m.map((v) => M / v),
    ys = Ms.map((v, i) => inv(v, m[i])),
    sum = range(3).reduce((s, i) => s + a[i] * Ms[i] * ys[i], 0),
    x = sum % M;
  return {
    given: `Solve ${range(3)
      .map((i) => `‹x ≡ ${a[i]} (mod ${m[i]})›`)
      .join(', ')} with the Chinese remainder theorem.`,
    parts: [
      number('Find M.', M, '‹M = m_1 m_2 m_3›. The moduli must be pairwise coprime.', `‹M = ${m.join(' × ')} = ${M}›.`),
      number('Find ‹M_1›, ‹M_2› and ‹M_3›.', Ms, '‹M_i = M / m_i›.', `${m.map((v, i) => `‹${M} / ${v} = ${Ms[i]}›`).join(', ')}.`),
      number(
        'Find the inverses ‹M_i^{−1} mod m_i›.',
        ys,
        'Reduce ‹M_i› mod ‹m_i› first, then look for the inverse.',
        `${range(3)
          .map((i) => `‹${Ms[i]} × ${ys[i]} ≡ ${Ms[i] % m[i]} × ${ys[i]} ≡ 1 (mod ${m[i]})›`)
          .join(', ')}.`,
      ),
      number(
        'Find x.',
        x,
        `‹x = Σ a_i M_i M_i^{−1} mod M›.`,
        `‹${range(3)
          .map((i) => `${a[i]} × ${Ms[i]} × ${ys[i]}`)
          .join(' + ')} = ${sum} ≡ ${x} (mod ${M})›.`,
        M,
      ),
    ],
  };
}
