import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadAll } from '../src/course/load.ts';
import { pieces } from '../src/draw/patch.ts';

test('a picture is cut into its outermost elements', () => {
  assert.deepEqual(pieces('<g a="1"><path/><g><text>x</text></g></g><path d="M0 0"/><text>a &lt; b</text>'), [
    '<g a="1"><path/><g><text>x</text></g></g>',
    '<path d="M0 0"/>',
    '<text>a &lt; b</text>',
  ]);
  assert.deepEqual(pieces(''), []);
});

test('no picture loses anything when it is cut', async () => {
  for (const l of await loadAll())
    for (const s of l.steps) {
      const { art } = s.scene(s.len / 2, l.start ?? {});
      assert.equal(pieces(art).join(''), art, `${l.id} ${s.title}`);
    }
});
