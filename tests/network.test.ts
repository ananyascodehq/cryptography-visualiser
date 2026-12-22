import assert from 'node:assert/strict';
import { test } from 'node:test';
import { replay } from '../src/lessons/network/ah.ts';
import { radix64 } from '../src/lessons/network/pgp.ts';

test('radix-64 matches the platform', () => {
  for (const b of [
    [0x23, 0x5c, 0x91],
    [0, 0, 0],
    [255, 254, 253],
  ])
    assert.equal(radix64(b), Buffer.from(b).toString('base64'));
});
test('replay window: takes late but new packets, drops repeats and old ones', () =>
  assert.deepEqual(
    replay().map((r) => r.ok),
    [true, true, true, true, true, false, true, false],
  ));
