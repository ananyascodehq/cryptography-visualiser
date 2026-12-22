import { block, type Mat } from '../props.ts';

/** A row of small blocks, one per letter or bit. */
export const strip = (
  text: string[],
  x: number,
  y: number,
  mat: Mat | ((i: number) => Mat),
  o: {
    w?: number;
    gap?: number;
    z?: (i: number) => number;
    show?: (i: number) => boolean;
    glow?: (i: number) => number;
    h?: number;
    data?: (i: number) => string;
  } = {},
) => {
  const w = o.w ?? 40,
    g = o.gap ?? 6;
  return text
    .map((c, i) =>
      o.show && !o.show(i)
        ? ''
        : block([x + (i - (text.length - 1) / 2) * (w + g), y, o.z?.(i) ?? 0], c, typeof mat === 'function' ? mat(i) : mat, {
            w,
            h: o.h ?? w * 0.55,
            glow: o.glow?.(i),
            data: o.data?.(i),
          }),
    )
    .join('');
};
