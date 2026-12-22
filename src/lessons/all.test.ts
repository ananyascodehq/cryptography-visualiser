import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ORDER } from '../course.ts';
import { GUIDE } from '../guide.ts';
import type { State } from '../lesson.ts';
import { LESSONS } from './index.ts';

const titles = ORDER.map((o) => o.title);
for (const l of LESSONS) test(`${l.id} draws cleanly at every step`, () => {
  assert.ok(titles.includes(l.title), `"${l.title}" is not in the course`);
  assert.equal(new Set(l.steps.map((s) => s.title)).size, l.steps.length, 'step titles repeat');
  const start = l.start ?? {}, states: State[] = [start];
  for (const q of l.inputs ?? []) for (const [v] of q.options(start)) states.push({ ...start, [q.name]: v });
  for (const s of states) for (const [i, p] of l.steps.entries()) {
    const where = `${l.id} step ${i + 1} ${JSON.stringify(s)}`, text = p.line(s);
    assert.ok(text.replace(/[‹›]/g, '').length <= 235, `${where}: line is ${text.length} long`);
    assert.ok(p.exam(s).length > 0, where);
    assert.equal(new Set(p.exam(s)).size, p.exam(s).length, `${where}: exam notes repeat`);
    for (const t of [0, p.len * 0.37, p.len * 0.71, p.len]) {
      const f = p.scene(t, s), all = f.art + (p.still?.(s) ?? '') + text + p.exam(s).join();
      assert.ok(!/NaN|undefined|Infinity|\[object/.test(all), `${where} at ${t}: ${all.match(/.{60}(NaN|undefined|Infinity|\[object).{20}/)?.[0]}`);
      assert.ok(f.cam.every(Number.isFinite), where);
    }
  }
});
test('lesson ids are unique', () => assert.equal(new Set(LESSONS.map((l) => l.id)).size, LESSONS.length));
test('every lesson is in the course, in order, with a guide that only builds on earlier lessons', () => {
  assert.deepEqual(LESSONS.map((l) => l.title), titles);
  const seen = new Set<string>();
  for (const l of LESSONS) { const g = GUIDE[l.id]; assert.ok(g?.what && g.why, l.id); for (const u of g.uses) assert.ok(seen.has(u), `${l.id} builds on ${u}, which comes later`); for (const s of g.sources) assert.match(s?.[1] ?? l.id, /^https?:/); seen.add(l.id); }
});
