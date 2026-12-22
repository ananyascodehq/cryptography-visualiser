import { useLayoutEffect, useRef } from 'react';
import type { State, Step } from '../course/lesson.ts';
import { patch, pieces } from '../draw/patch.ts';
import { blend, type Cam, ease } from '../draw/props.ts';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');

interface Props {
  step: Step;
  state: State;
  label: string;
  /** Draw only the end of the step. */
  finished?: boolean;
  /** Change this to play the step again. */
  run?: number;
  /** Twice as wide as the screen, to be dragged sideways. For phones. */
  near?: boolean;
}

/** Plays one step. It draws straight into the SVG, because going through React on every frame is too slow for phones. */
export function Stage({ step, state, label, finished, run, near }: Props) {
  const svg = useRef<SVGSVGElement>(null),
    pan = useRef<HTMLDivElement>(null),
    view = useRef<SVGGElement>(null),
    still = useRef<SVGGElement>(null),
    art = useRef<SVGGElement>(null);
  const cam = useRef<Cam>(null),
    size = useRef([1200, 600]),
    choice = JSON.stringify(state);

  const aim = () => {
    if (!cam.current) return;
    const [w, h] = size.current,
      [x, y, cw, ch] = cam.current,
      k = Math.min(w / cw, h / ch);
    view.current!.setAttribute('transform', `translate(${w / 2 - x * k} ${h / 2 - y * k}) scale(${k})`);
  };
  useLayoutEffect(() => {
    const fit = (r: { width: number; height: number }) => {
      size.current = [r.width, r.height];
      aim();
    };
    fit(svg.current!.getBoundingClientRect());
    const o = new ResizeObserver(([e]) => fit(e.contentRect));
    o.observe(svg.current!);
    return () => o.disconnect();
  }, []);

  useLayoutEffect(() => {
    still.current!.innerHTML = step.still?.(state) ?? '';
  }, [step, choice]);

  // the camera glides from wherever the last step left it, but holds still when only a choice changed
  const played = useRef<Step>(null),
    shown = useRef<string[]>([]);
  useLayoutEffect(() => {
    const from = played.current && played.current !== step ? cam.current : null,
      ends = finished || reduced.matches;
    played.current = step;
    let id = 0,
      start = 0,
      drawn = '';
    const draw = (t: number) => {
      const f = step.scene(t, state);
      cam.current = from && !ends ? blend(from, f.cam, ease(t, 0, 1)) : f.cam;
      aim();
      if (f.art === drawn) return;
      const now = pieces((drawn = f.art));
      patch(art.current!, shown.current, now);
      shown.current = now;
    };
    const tick = (now: number) => {
      start ||= now;
      const t = Math.min(step.len, (now - start) / 1000);
      draw(t);
      if (t < step.len) id = requestAnimationFrame(tick);
    };
    draw(ends ? step.len : 0);
    if (!ends) id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [step, choice, run, finished]);

  useLayoutEffect(() => {
    pan.current!.scrollLeft = (pan.current!.scrollWidth - pan.current!.clientWidth) / 2;
  }, [near]);

  return (
    <div ref={pan} className={near ? 'pan near' : 'pan'}>
      <svg ref={svg} className="picture" role="img" aria-label={label}>
        <g ref={view}>
          <g ref={still} />
          <g ref={art} />
        </g>
      </svg>
    </div>
  );
}
