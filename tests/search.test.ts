import assert from 'node:assert/strict';
import { test } from 'node:test';
import { search } from '../src/course/search.ts';

const ids = (s: string) => search(s).map((e) => e.id);
test('search finds lessons by title, full form, number and plain letters', () => {
  assert.equal(ids('aes')[0], 'aes');
  assert.equal(ids('advanced encryption')[0], 'aes');
  assert.equal(ids('vigenere')[0], 'vigenere');
  assert.equal(ids('2.3')[0], 'des');
  assert.ok(ids('diffie').includes('dh') && ids('diffie').includes('ecdh'));
  assert.deepEqual([ids(''), ids('  '), ids('zebra')], [[], [], []]);
});
