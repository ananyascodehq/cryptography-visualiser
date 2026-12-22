import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GUIDE, TERMS } from '../src/course/guide.ts';
import { loadAll } from '../src/course/load.ts';
import { label, mathml, split } from '../src/draw/notation.ts';

const LESSONS = await loadAll();
const flat = (s: string) => mathml(s).replace(/<(mo|mi|mn|mtext)[^>]*>|<\/(mo|mi|mn|mtext|math)>|<math>|<wbr>/g, '');
test('formulas become raised and lowered characters', () => {
  assert.equal(flat('C = M^{ed} mod n'), 'C=<msup>M<mrow>ed</mrow></msup>modn');
  assert.equal(flat('YB^XA'), '<msubsup>Y' + 'B<mrow><msub>XA</msub></mrow></msubsup>');
  assert.equal(flat('Z_p^*'), '<msubsup>Zp*</msubsup>');
  assert.equal(flat('{57} + {83}'), '{57}+{83}');
  assert.match(label('10^7', 20).html, /dy="-7.2" font-size="14.0">7</);
  assert.equal(label('client_hello', 20).html, 'client_hello');
  assert.equal(label('MEET', 20).html, 'MEET');
});
test('no raw notation is left in the prose of any lesson', () => {
  const texts = LESSONS.flatMap((l) =>
    l.steps.flatMap((s, i) => [s.title, s.line(l.start ?? {}), ...s.exam(l.start ?? {})].map((t) => [`${l.id} ${i + 1}`, t])),
  );
  for (const [id, g] of Object.entries(GUIDE)) texts.push([id, g.what], [id, g.why], [id, g.full]);
  for (const [where, t] of texts) {
    assert.equal((t.match(/‹/g) ?? []).length, (t.match(/›/g) ?? []).length, `${where}: ${t}`);
    for (const p of split(t)) {
      if (!p.math) assert.ok(!/[\^{}⊕∥≡√]|(?<![a-z]{2})_|\w\(\w+, \w+\)/.test(p.s), `${where}: "${p.s}" in: ${t}`);
      else assert.ok(!/undefined|<m[a-z]+><\/m|[‹›^_]/.test(mathml(p.s)), `${where}: ${mathml(p.s)}`);
    }
  }
});
test('every abbreviation in the lessons has its full form', () => {
  const skip = new Set(
    'TCP/IP KB SP MIT SOCKS EAL1 EAL7 DOM CWE/SANS MUST SHOULD CRIME POODLE BEAST PHHW PH TH VTW LS E/P PC BP HS AR RM CM MU BA LX LO ON HI PAY RRL MEET ME MONARCHY BALLOON DECEPTIVE CAST ZIP MITRE UTF UCA UA AI SN ROTR SHR PRF OR GF XSS SW EM NOT AND ACM IBM IEEE USA'.split(
      ' ',
    ),
  );
  const miss = new Map<string, string>();
  for (const l of LESSONS)
    for (const [i, s] of l.steps.entries())
      for (const t of [s.title, s.line(l.start ?? {}), ...s.exam(l.start ?? {})])
        for (const p of split(t))
          if (!p.math)
            for (const [w] of p.s.matchAll(/(?<![\w"])[A-Z][A-Z/]*[A-Z]\d?(?=s?(?!\w))/g))
              if (!TERMS[w] && !skip.has(w) && w.length < 13) miss.set(w, `${l.id} ${i + 1}`);
  assert.deepEqual([...miss], []);
});
