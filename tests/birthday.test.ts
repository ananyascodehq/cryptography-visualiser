import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bytes } from '../src/crypto/hashes.ts';
import { xorHash } from '../src/lessons/hashes/hash.ts';
import { shared } from '../src/lessons/hashes/hashsec.ts';

test('birthday odds and the weak hash', () => {
  assert.ok(shared(22) < 0.5 && shared(23) > 0.507 && shared(23) < 0.508);
  assert.deepEqual(xorHash(bytes('Pay Bob 100 ')), xorHash(bytes('Bob Pay 100 ')));
});
