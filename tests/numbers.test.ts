import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chain, divisions, extended, gcd, passes, pow } from '../src/crypto/numbers.ts';
import { numbers } from '../src/crypto/rsa.ts';
import { cuts } from '../src/lessons/numbers/euclid.ts';

test('Euclid: squares cover the floor and the smallest is the gcd', () => {
  for (const [a, b] of [
    [60, 24],
    [35, 20],
    [48, 18],
    [34, 21],
    [45, 16],
  ]) {
    const c = cuts(a, b);
    assert.equal(
      c.reduce((s, q) => s + q[2] ** 2, 0),
      a * b,
    );
    assert.equal(c.at(-1)![2], gcd(a, b));
    assert.equal(divisions(a, b).at(-1)![2], gcd(a, b));
  }
  assert.equal(extended(7, 160).at(-1)![2], '23');
});
test('Miller-Rabin examples from Stallings', () => {
  assert.deepEqual(chain(29, 10), { q: 7, k: 2, o: [17, 28] });
  assert.deepEqual(chain(221, 5).o, [112, 168]);
  assert.deepEqual(chain(221, 21).o, [200, 220]);
  assert.deepEqual([passes(29, 10), passes(221, 5), passes(221, 21)], [true, false, true]);
});
test('RSA undoes itself for every choice, and matches the book', () => {
  const v = numbers({ primes: '17,11', m: '88' });
  assert.deepEqual([v.n, v.phi, v.d, v.c], [187, 160, 23, 11]);
  for (const primes of ['17,11', '11,3', '11,5', '11,7', '13,11'])
    for (const m of [88, 42, 20, 9, 5, 2]) {
      const w = numbers({ primes, m: String(m) });
      assert.equal(pow(w.c, w.d, w.n), w.m);
    }
});
test('primitive roots of 19, and small facts used in the notes', () => {
  const roots = Array.from({ length: 18 }, (_, i) => i + 1).filter(
    (g) => new Set(Array.from({ length: 18 }, (_, k) => pow(g, k + 1, 19))).size === 18,
  );
  assert.deepEqual(roots, [2, 3, 10, 13, 14, 15]);
  assert.equal(pow(3, 100, 7), 4);
  assert.equal(pow(11, 7, 13), 2);
});
