import assert from 'node:assert/strict';
import { test } from 'node:test';
import { entry } from '../src/course/course.ts';
import { rails } from '../src/crypto/classical.ts';
import { split } from '../src/draw/notation.ts';
import { PROBLEMS } from '../src/practice/index.ts';
import { PRACTICE } from '../src/practice/list.ts';
import { check, type Problem } from '../src/practice/problem.ts';

const pick = (n: number) => Math.floor(Math.random() * n);
const many = (id: string, look: (given: number[], answers: number[][], p: Problem) => void) => {
  for (let i = 0; i < 150; i++) {
    const p = PROBLEMS[id](pick);
    look(
      (p.given.match(/\d+/g) ?? []).map(Number),
      p.parts.map((x) => (x.answer.match(/-?\d+/g) ?? []).map(Number)),
      p,
    );
  }
};
/** Plain repeated multiplication, so that it does not share code with the problems. */
const pow = (b: number, e: number, n: number) => {
  let r = 1;
  while (e--) r = (r * b) % n;
  return r;
};

test('every listed lesson has a problem, and every answer is accepted', () => {
  assert.deepEqual(Object.keys(PRACTICE), Object.keys(PROBLEMS));
  for (const id of Object.keys(PROBLEMS)) {
    assert.ok(entry(id), id);
    many(id, (_, __, p) => {
      for (const part of p.parts) {
        assert.ok(part.answer, `${id}: ${part.ask}`);
        assert.equal(check(part, part.answer), 'right', `${id}: ${part.ask}`);
        assert.equal(check(part, part.kind === 'choice' ? '' : 'Q'), 'wrong');
        for (const text of [p.given, part.ask, part.hint, part.work]) {
          assert.doesNotMatch(text, /NaN|undefined|null|--/, `${id}: ${text}`);
          assert.ok(split(text).length);
        }
      }
    });
  }
});

test('answers can be typed loosely, and congruent ones are told apart', () => {
  const part = { ask: '', hint: '', work: '', answer: '4, 11', kind: 'numbers', mod: 23 } as const;
  assert.deepEqual(
    ['(4,11)', '4 11', '27, 11', '-19, 11', '4', '4, 12', '4.11.1', ''].map((s) => check(part, s)),
    ['right', 'right', 'reduce', 'reduce', 'wrong', 'wrong', 'wrong', 'wrong'],
  );
  assert.equal(check({ ...part, kind: 'bits', answer: '01000001' }, '0100 0001'), 'right');
  assert.equal(check({ ...part, kind: 'letters', answer: 'GATLMZ' }, 'ga tl mz'), 'right');
});

test('RSA, Diffie-Hellman, CRT and Euclid answers satisfy their definitions', () => {
  many('rsa', ([p, q, e, m], [[n], [phi], [d], [c], [back]]) => {
    assert.equal(n, p * q);
    assert.equal((e * d) % phi, 1);
    assert.equal(c, pow(m, e, n));
    assert.equal(pow(c, d, n), m);
    assert.equal(back, m);
  });
  many('dh', ([q, g, a, b], [[ya], [yb], [k], [k2]]) => {
    assert.equal(k, pow(g, a * b, q));
    assert.equal(k2, k);
    assert.equal(ya, pow(g, a, q));
    assert.equal(yb, pow(g, b, q));
  });
  many('crt', ([a, m, b, n, c, o], r) => {
    const [x] = r[3];
    assert.deepEqual([x % m, x % n, x % o], [a, b, c]);
    assert.ok(x < m * n * o);
  });
  many('euclid', ([a, b, k, , m], [rems, [g], , [x]]) => {
    assert.equal(rems.at(-1), 0);
    assert.ok(a % g === 0 && b % g === 0 && rems.at(-2) === g);
    assert.equal((k * x) % m, 1);
  });
  many('fermat', ([a, e, p, c, f, n], [, [x], , , [y]]) => {
    assert.equal(x, pow(a, e, p));
    assert.equal(y, pow(c, f, n));
  });
});

test('signatures verify, and the Schnorr and DSA groups have order q', () => {
  many('elgsign', ([q, a, x, m], [[y], [s1], , [s2]]) => {
    assert.equal(y, pow(a, x, q));
    assert.equal(pow(a, m, q), (pow(y, s1, q) * pow(s1, s2, q)) % q);
  });
  many('schnorr', ([p, q, a, s, , e], [[v], [x], [y]]) => {
    assert.equal(pow(a, q, p), 1);
    assert.equal((v * pow(a, s, p)) % p, 1);
    assert.equal((pow(a, y, p) * pow(v, e, p)) % p, x);
  });
  many('dss', ([p, q, g], [, [r], , , , , [v]]) => {
    assert.equal((p - 1) % q, 0);
    assert.equal(pow(g, q, p), 1);
    assert.equal(v, r);
  });
});

test('points on a curve and the Hill inverse are right', () => {
  many('ec', (_, r, p) => {
    const [, a = '1', b, m] = p.given.match(/x\^3 \+ (\d+)?x \+ (\d+)› over ‹Z_\{(\d+)/)!,
      on = ([x, y]: number[]) => (y * y - x ** 3 - +a * x - +b) % +m === 0;
    assert.ok(on(r[1]) && on(r[3]), p.given);
  });
  many('hill', (_, [t, c, , , inv]) => {
    assert.deepEqual([(c[0] * inv[0] + c[1] * inv[2]) % 26, (c[0] * inv[1] + c[1] * inv[3]) % 26], t);
  });
  assert.deepEqual(rails('MEETME', 2), ['MEM', 'ETE']);
  assert.deepEqual(rails('WEAREDISCOVERED', 3), ['WECR', 'ERDSOEE', 'AIVD']);
});
