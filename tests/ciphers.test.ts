import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCipheriv, randomBytes } from 'node:crypto';
import { des, rc5, sdes, sdesKeys, toBits, toHex, type Bits } from '../src/crypto/ciphers.ts';

test('DES matches the Stallings example and the platform', () => {
  const d = des(toBits('02468aceeca86420'), toBits('0f1571c947d9e859'));
  assert.equal(toHex(d.out), 'da02ce3a89ecac3b');
  assert.equal(toHex(d.rounds[0].l), '5a005a00');
  assert.equal(toHex(d.rounds[1].r), 'bad22845');
  for (let i = 0; i < 40; i++) {
    const p = randomBytes(8),
      k = randomBytes(8),
      c = createCipheriv('des-ede3', Buffer.concat([k, k, k]), null).setAutoPadding(false);
    const out = des(toBits(p.toString('hex')), toBits(k.toString('hex'))).out;
    assert.equal(toHex(out), c.update(p).toString('hex'));
    assert.equal(toHex(des(out, toBits(k.toString('hex')), true).out), p.toString('hex'));
  }
});
test('simplified DES: textbook keys, and decrypting undoes encrypting', () => {
  const key: Bits = [1, 0, 1, 0, 0, 0, 0, 0, 1, 0],
    k = sdesKeys(key);
  assert.equal(k.k1.join(''), '10100100');
  assert.equal(k.k2.join(''), '01000011');
  for (let v = 0; v < 256; v++) {
    const p = v.toString(2).padStart(8, '0').split('').map(Number);
    assert.deepEqual(sdes(sdes(p, key).out, key, true).out, p);
  }
});
test('RC5-32/12/16 matches Rivest’s first test vector', () => {
  const r = rc5(0, 0, Array(16).fill(0));
  assert.equal(r.a.toString(16), 'eedba521');
  assert.equal(r.b.toString(16), '6d8f4b15');
});
