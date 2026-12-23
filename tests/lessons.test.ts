import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { test } from 'node:test';
import { COURSE, UNITS } from '../src/course/course.ts';
import { GUIDE } from '../src/course/guide.ts';
import type { State } from '../src/course/lesson.ts';
import { loadAll } from '../src/course/load.ts';
import { TABLES } from '../src/course/tables.ts';
import { SECTION_ART, UNIT_ART } from '../src/draw/course-art.ts';

const LESSONS = await loadAll();
for (const l of LESSONS)
  test(`${l.id} draws cleanly at every step`, () => {
    assert.equal(new Set(l.steps.map((s) => s.title)).size, l.steps.length, 'step titles repeat');
    const start = l.start ?? {},
      states: State[] = [start];
    for (const q of l.inputs ?? []) for (const [v] of q.options(start)) states.push({ ...start, [q.name]: v });
    for (const s of states)
      for (const [i, p] of l.steps.entries()) {
        const where = `${l.id} step ${i + 1} ${JSON.stringify(s)}`,
          text = p.line(s);
        assert.ok(text.replace(/[‹›]/g, '').length <= 235, `${where}: line is ${text.length} long`);
        assert.ok(p.exam(s).length > 0, where);
        assert.equal(new Set(p.exam(s)).size, p.exam(s).length, `${where}: exam notes repeat`);
        for (const t of [0, p.len * 0.37, p.len * 0.71, p.len]) {
          const f = p.scene(t, s),
            all = f.art + (p.still?.(s) ?? '') + text + p.exam(s).join();
          assert.ok(
            !/NaN|undefined|Infinity|\[object/.test(all),
            `${where} at ${t}: ${all.match(/.{60}(NaN|undefined|Infinity|\[object).{20}/)?.[0]}`,
          );
          assert.ok(f.cam.every(Number.isFinite), where);
        }
      }
  });
test('lesson ids are unique', () => assert.equal(new Set(LESSONS.map((l) => l.id)).size, LESSONS.length));
test('every lesson has a guide that only builds on earlier lessons', () => {
  const seen = new Set<string>();
  for (const l of LESSONS) {
    const g = GUIDE[l.id];
    assert.ok(g?.what && g.why, l.id);
    for (const u of g.uses) {
      assert.ok(seen.has(u.id), `${l.id} builds on ${u.id}, which comes later`);
      assert.ok(u.gives && LESSONS.find((x) => x.id === u.id)!.steps[u.step - 1], `${l.id}: no step ${u.step} in ${u.id}`);
    }
    for (const s of g.sources) assert.match(s?.[1] ?? l.id, /^https?:/);
    seen.add(l.id);
  }
});
test('every lesson file is in the course, and every section has a picture', () => {
  const files = readdirSync('src/lessons', { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.ts') && !f.endsWith('shared.ts'))
    .map((f) => f.replaceAll('\\', '/'));
  assert.deepEqual(files.sort(), COURSE.map((e) => `${e.folder}/${e.id}.ts`).sort());
  for (const u of UNITS) for (const s of u.sections) assert.ok(SECTION_ART[s.name], s.name);
  assert.equal(UNIT_ART.length, UNITS.length);
});

test('every unit has comparison tables whose rows are full and whose lesson exists', () => {
  assert.deepEqual(Object.keys(TABLES), ['1', '2', '3', '4', '5']);
  for (const t of Object.values(TABLES).flat()) {
    assert.ok(
      COURSE.some((e) => e.id === t.lesson),
      t.title,
    );
    for (const r of t.rows) assert.equal(r.length, t.rows[0].length, `${t.title}: ${r[0]}`);
  }
});
