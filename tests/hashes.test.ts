import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash, createHmac, randomBytes } from 'node:crypto';
import { parse } from '../src/crypto/aes.ts';
import { cmac, hmac, md5, sha512, toHexs } from '../src/crypto/hashes.ts';

test('MD5, SHA-512 and HMAC match the platform, at every length around a block edge', () => {
  for (const n of [0, 1, 3, 55, 56, 63, 64, 65, 111, 112, 127, 128, 129, 300]) {
    const m = randomBytes(n),
      a = [...m];
    assert.equal(toHexs(md5(a).out), createHash('md5').update(m).digest('hex'));
    assert.equal(toHexs(sha512(a).out), createHash('sha512').update(m).digest('hex'));
    for (const k of [randomBytes(5), randomBytes(200)])
      assert.equal(toHexs(hmac([...k], a).out), createHmac('sha512', k).update(m).digest('hex'));
  }
});
test('CMAC matches the four RFC 4493 examples', () => {
  const k = parse('2b7e151628aed2a6abf7158809cf4f3c'),
    m = parse('6bc1bee22e409f96e93d7e117393172a'),
    all = [
      ...m,
      ...parse('ae2d8a571e03ac9c9eb76fac45af8e51'),
      ...parse('30c81c46a35ce411e5fbc1191a0a52ef'),
      ...parse('f69f2445df4f9b17ad2b417be66c3710'),
    ];
  assert.equal(toHexs(cmac(k, []).k1), 'fbeed618357133667c85e08f7236a8de');
  assert.equal(toHexs(cmac(k, []).k2), 'f7ddac306ae266ccf90bc11ee46d513b');
  for (const [n, want] of [
    [0, 'bb1d6929e95937287fa37d129b756746'],
    [16, '070a16b46b4d4144f79bdd9dd04a287c'],
    [40, 'dfa66747de9ae63030ca32611497c827'],
    [64, '51f0bebf7e3b9d92fc49741779363cfe'],
  ] as const)
    assert.equal(toHexs(cmac(k, all.slice(0, n)).out), want);
});
