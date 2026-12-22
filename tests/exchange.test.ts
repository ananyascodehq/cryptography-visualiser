import assert from 'node:assert/strict';
import { test } from 'node:test';
import { add, points, times } from '../src/crypto/curve.ts';
import { dh, ecdh, elgamal } from '../src/crypto/exchange.ts';

const E23 = { a: 1, b: 1, p: 23 };
test('Diffie-Hellman matches Stallings, and every choice agrees', () => {
  const d = dh({ a: '97', b: '233' });
  assert.deepEqual([d.ya, d.yb, d.k, d.k2], [40, 248, 160, 160]);
  for (const a of ['97', '12', '45', '150'])
    for (const b of ['233', '8', '71', '200']) {
      const q = dh({ a, b });
      assert.equal(q.k, q.k2);
    }
});
test('curve sums match Stallings', () => {
  assert.equal(points(E23).length, 27);
  assert.deepEqual(add([3, 10], [9, 7], E23), [17, 20]);
  assert.deepEqual(times(2, [3, 10], E23), [7, 12]);
  assert.equal(times(28, [3, 10], E23), null);
  assert.equal(times(241, [2, 2], { a: 0, b: -4, p: 211 }), null);
  assert.deepEqual(ecdh(121, 203), { pa: [115, 48], pb: [130, 203], k1: [161, 69], k2: [161, 69] });
});
test('ElGamal on a curve matches Stallings and comes back', () => {
  assert.deepEqual(elgamal(), { PB: [197, 167], c1: [136, 128], mask: [68, 84], c2: [246, 174], m2: [68, 84], back: [112, 26] });
});
