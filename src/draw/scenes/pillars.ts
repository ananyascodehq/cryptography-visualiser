import type { Step } from '../../course/lesson.ts';
import { AMBER, box, cast, ease, fit, INK, type Mat, slab, tag } from '../props.ts';
import { step } from './step.ts';

/** A line of labelled columns. Click one to read about it. */
export interface Pillar {
  name: string;
  text: string;
  mat: Mat;
  tall?: number;
}

export function pillars(title: string, intro: string, exam: string[], ps: Pillar[], name = 'pick'): Step {
  const w = Math.min(120, 660 / ps.length),
    g = 22,
    total = ps.length * (w + g),
    X = -total / 2;
  return step(
    title,
    (s) => (ps[Number(s[name])] ? `${ps[Number(s[name])].name}: ${ps[Number(s[name])].text}` : intro),
    exam,
    1 + ps.length * 0.25,
    (t, s) => ({
      cam: fit(X - 40, -110, total + 80, 230, 130),
      // names come last so a tall neighbour never covers one
      art: [false, true]
        .flatMap((names) =>
          ps.map((p, i) => {
            const u = ease(t, 0.3 + i * 0.2, 0.7),
              h = Math.max(2, (p.tall ?? 60 + i * 12) * u),
              on = s[name] === String(i),
              x = X + i * (w + g) + w / 2;
            return `<g class="pick" data-set="${name}=${i}">${names ? (u > 0.9 ? tag([x, 0, h + 26], p.name, { size: 17, fill: on ? '#14233F' : '#FFFFFF', ink: on ? '#FFFFFF' : INK }) : '') : cast(x - w / 2, -w / 2, w, w, h * 0.4) + box(x - w / 2, -w / 2, 0, w, w, h, on ? AMBER : p.mat)}</g>`;
          }),
        )
        .join(''),
    }),
    () => slab(X - 40, -110, total + 80, 230),
  );
}
