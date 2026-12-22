// A page for checking pictures by eye, only served by `npm run dev`: /sheet.html?ids=rsa,xor&t=1
import '@fontsource-variable/hanken-grotesk';
import '@fontsource-variable/spline-sans-mono';
import './styles/base.css';
import { loadAll } from './course/load.ts';
import { mathml, split } from './draw/notation.ts';

const q = new URLSearchParams(location.search),
  ids = q.get('ids')?.split(','),
  at = Number(q.get('t') ?? 1);
const rich = (t: string) => (t.includes('‹') ? split(t) : [{ math: false, s: t }]).map((x) => (x.math ? mathml(x.s) : x.s)).join('');
document.body.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:6px';
document.body.innerHTML = (await loadAll())
  .filter((l) => !ids || ids.includes(l.id))
  .flatMap((l) =>
    l.steps.map((p, i) => {
      const s = l.start ?? {},
        f = p.scene(p.len * at, s),
        k = Math.min(620 / f.cam[2], 300 / f.cam[3]);
      return `<figure style="margin:0"><svg class="picture" style="position:static;height:auto" viewBox="0 0 640 310"><g transform="translate(${320 - f.cam[0] * k} ${155 - f.cam[1] * k}) scale(${k})">${p.still?.(s) ?? ''}${f.art}</g></svg><figcaption style="font-size:15px;line-height:1.25"><b>${l.id} ${i + 1}. ${rich(p.title)}</b> ${rich(p.line(s))}</figcaption></figure>`;
    }),
  )
  .join('');
