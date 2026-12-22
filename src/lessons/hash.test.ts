import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shared, xorHash } from './hash.ts';
import { bytes } from '../hashes.ts';

test('birthday odds and the weak hash', () => {
  assert.ok(shared(22) < 0.5 && shared(23) > 0.507 && shared(23) < 0.508);
  assert.deepEqual(xorHash(bytes('Pay Bob 100 ')), xorHash(bytes('Bob Pay 100 ')));
});
