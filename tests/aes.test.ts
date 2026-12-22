import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCipheriv, randomBytes } from 'node:crypto';
import { hex, parse, trace } from '../src/crypto/aes.ts';

const str = (b: number[]) => b.map(hex).join('');

test('FIPS 197 appendix B, every stage of round 1', () => {
  const t = trace(parse('3243f6a8885a308d313198a2e0370734'), parse('2b7e151628aed2a6abf7158809cf4f3c'));
  assert.equal(str(t.after[0]), '193de3bea0f4e22b9ac68d2ae9f84808');
  assert.equal(str(t.rounds[0].sub), 'd42711aee0bf98f1b8b45de51e415230');
  assert.equal(str(t.rounds[0].shift), 'd4bf5d30e0b452aeb84111f11e2798e5');
  assert.equal(str(t.rounds[0].mix), '046681e5e0cb199a48f8d37a2806264c');
  assert.equal(str(t.keys[1]), 'a0fafe1788542cb123a339392a6c7605');
  assert.equal(str(t.after[1]), 'a49c7ff2689f352b6b5bea43026a5049');
  assert.equal(str(t.after[10]), '3925841d02dc09fbdc118597196a0b32');
});

test('matches the platform AES on random blocks', () => {
  for (let i = 0; i < 200; i++) {
    const p = randomBytes(16),
      k = randomBytes(16);
    const want = createCipheriv('aes-128-ecb', k, null).update(p).toString('hex');
    assert.equal(str(trace([...p], [...k]).after[10]), want);
  }
});
