import assert from 'node:assert/strict';
import { test } from 'node:test';
import { times } from '../src/crypto/curve.ts';
import { dsa, ecdsa, elg, schnorr } from '../src/crypto/signatures.ts';
import ECDSA from '../src/lessons/signatures/ecdsa.ts';
import DSS from '../src/lessons/signatures/dss.ts';
import ELGSIGN from '../src/lessons/signatures/elgsign.ts';
import SCHNORR from '../src/lessons/signatures/schnorr.ts';

test('ElGamal signature matches Stallings', () => {
  const e = elg(14);
  assert.deepEqual([e.y, e.s1, e.s2, e.v1, e.v2], [4, 3, 4, 16, 16]);
});
test('every signature on offer checks out', () => {
  const each = (l: typeof DSS) => l.inputs![0].options({}).map(([v]) => +v);
  for (const m of each(ELGSIGN)) {
    const e = elg(m);
    assert.equal(e.v1, e.v2);
  }
  for (const e of each(SCHNORR)) {
    const d = schnorr(e);
    assert.equal(d.back, d.x);
  }
  for (const h of each(DSS)) {
    const d = dsa(h);
    assert.ok(d.r && d.s);
    assert.equal(d.v, d.r);
  }
  for (const e of each(ECDSA)) {
    const d = ecdsa(e);
    assert.ok(d.r && d.s);
    assert.equal(d.X![0] % 19, d.r);
  }
  assert.equal(times(19, [5, 1], { a: 2, b: 2, p: 17 }), null);
});
