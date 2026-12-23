import type { Entry } from '../../course/course.ts';
import type { State, Step } from '../../course/lesson.ts';
import { ground } from '../art.ts';
import { type Cam, clamp, ease, tag } from '../props.ts';

export interface Island {
  of: Entry;
  step: Step;
  state: State;
  /** Address the island opens. */
  to: string;
  /** What it hands to the new lesson. */
  gives?: string;
}
type Frame = [cx: number, cy: number, w: number, h: number];

/** A step's finished picture, shrunk to fit a frame, with its lesson's name under it. */
const island = ({ of, step, state, to }: Island, [cx, cy, w, h]: Frame, size: number, name = `${of.no} ${of.title}`) => {
  const { cam, art } = step.scene(step.len, state),
    k = Math.min(w / cam[2], h / cam[3]);
  return (
    `<a href="${to}" class="pick"><g transform="translate(${cx - cam[0] * k} ${cy - cam[1] * k}) scale(${k})" pointer-events="none">${step.still?.(state) ?? ''}${art}</g>` +
    `<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h + size * 2.4}" fill="transparent"/>` +
    `${tag([...ground(cx, cy + h / 2 + size * 0.8)], name, { size })}</a>`
  );
};

/** The lessons a new one grows out of, each joined to it by a trail that carries what it hands over. */
export function link(from: Island[], into: Island, tall: boolean): Step {
  const n = from.length,
    many = n > 1,
    W = tall ? (many ? 330 : 460) : many ? 330 : 470,
    H = tall ? (many ? 200 : 270) : many ? 170 : 300;
  const spots = from.map((_, i): Frame => {
    const off = i - (n - 1) / 2;
    return tall ? [off * (W + 20), 0, W, H] : [0, off * (H + 84), W, H];
  });
  const big: Frame = tall ? [0, H / 2 + 480, 700, 430] : [W / 2 + (many ? 640 : 610), 0, 720, 480];
  const ways = spots.map(([x, y], i) => {
    const a = tall ? [x, y + H / 2 + 50] : [x + W / 2 + 6, y],
      b = tall ? [x * 0.35, big[1] - 235] : [big[0] - 350, y * 0.3],
      at = (u: number) => {
        // leaves straight, arrives straight
        const s = u * u * (3 - 2 * u);
        return tall ? [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * u] : [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * s];
      };
    const p = Array.from({ length: 25 }, (_, k) => at(k / 24)),
      // labels side by side would touch, so on a tall screen they take turns
      rest = tall && many ? 0.3 + i * 0.22 : many ? 0.6 : 0.5;
    return { p, at, rest, gives: from[i].gives!, start: 0.5 + i * 0.35 };
  });
  const [x0, y0, x1, y1] = [...spots, big].reduce(
      (r, [x, y, w, h]) => [
        Math.min(r[0], x - w / 2),
        Math.min(r[1], y - h / 2),
        Math.max(r[2], x + w / 2),
        Math.max(r[3], y + h / 2 + 60),
      ],
      [Infinity, Infinity, -Infinity, -Infinity],
    ),
    // room for the buttons over the picture
    head = tall ? 130 : n > 2 ? 90 : 0,
    all: Cam = [(x0 + x1) / 2, (y0 - head + y1) / 2, x1 - x0 + 40, y1 - y0 + 40 + head];
  const size = tall ? (many ? 24 : 30) : many ? 21 : 24;
  return {
    title: '',
    line: () => '',
    exam: () => [],
    len: n ? 1.8 + n * 0.35 : 0,
    still: () =>
      from.map((f, i) => island(f, spots[i], size, tall && many ? f.of.title.split(' and ')[0] : undefined)).join('') +
      island(into, big, tall ? 34 : 28),
    scene: (t) => ({
      cam: all,
      art: ways
        .map((w) => {
          const u = ease(t, w.start, 1.1),
            path = `M${w.p.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L')}`,
            pill = w.at(Math.min(u, 1) * w.rest),
            [ex, ey] = w.p[24],
            tip = tall
              ? `M${ex - 13} ${ey - 16}L${ex} ${ey}L${ex + 13} ${ey - 16}`
              : `M${ex - 16} ${ey - 13}L${ex} ${ey}L${ex - 16} ${ey + 13}`;
          return (
            `<path class="trail" pathLength="1" d="${path}" stroke-dasharray="1" stroke-dashoffset="${(1 - u).toFixed(3)}"/>` +
            `<path class="trail" d="${tip}" opacity="${clamp((u - 0.9) * 10).toFixed(2)}"/>` +
            tag([...ground(pill[0], pill[1])], w.gives, { size: size - 1, fill: '#FFDF9A', fade: clamp(t * 4) })
          );
        })
        .join(''),
    }),
  };
}
