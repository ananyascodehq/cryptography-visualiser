import assert from 'node:assert/strict';
import { test } from 'node:test';
import { caesar, columns, HI, hill, HK, pairs, playfair, square, vigenere } from '../src/crypto/classical.ts';
import { FENCE } from '../src/lessons/classical/transpose.ts';

test('classic ciphers match the worked examples in Stallings', () => {
  assert.equal(caesar('MEETMEAFTERTHETOGAPARTY', 3), 'PHHWPHDIWHUWKHWRJDSDUWB');
  const q = square('MONARCHY');
  assert.equal(q.join(''), 'MONARCHYBDEFGIKLPQSTUVWXZ');
  assert.deepEqual(pairs('BALLOON'), ['BA', 'LX', 'LO', 'ON']);
  assert.deepEqual(
    ['AR', 'MU', 'HS'].map((p) => playfair(q, p)),
    ['RM', 'CM', 'BP'],
  );
  assert.deepEqual(hill([15, 0, 24], HK), [17, 17, 11]);
  assert.deepEqual(hill([17, 17, 11], HI), [15, 0, 24]);
  assert.equal(vigenere('WEAREDISCOVEREDSAVEYOURSELF', 'DECEPTIVE'), 'ZICVTWQNGRZGVTWAVZHCQYGLMGJ');
  assert.equal(columns('ATTACKPOSTPONEDUNTILTWOAMXYZ', '4312567'), 'TTNAAPTMTSUOAODWCOIXKNLYPETZ');
  assert.equal(FENCE, 'MEMATRHTGPRYETEFETEOAAT');
});
