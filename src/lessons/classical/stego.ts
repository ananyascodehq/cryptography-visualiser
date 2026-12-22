import type { Lesson, State } from '../../course/lesson.ts';
import { box, clamp, ease, fit, flat, INK, lerp, slab, type Spot, stack } from '../../draw/props.ts';
import { step } from '../../draw/scenes/step.ts';
import { range } from '../../lib/range.ts';

const PIC = range(80).map((i) => {
  const x = i % 10,
    y = (i / 10) | 0,
    sun = Math.hypot(x - 7, y - 2) < 1.7,
    hill1 = y > 5.4 - 1.6 * Math.sin(x / 2.6);
  return hill1 ? [70 + y * 6, 150 + x * 2, 110] : sun ? [250, 190, 60] : [150 + y * 8, 200 + y * 3, 240];
});

const SECRET = [...'HI'].flatMap((c) => [...c.charCodeAt(0).toString(2).padStart(8, '0')].map(Number));

const colour = (c: number[]) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');

const hide = PIC.map((c, i) => (i < 16 ? [c[0], c[1], (c[2] & ~1) | SECRET[i]] : c));

const photo = (p: number[][], x: number, lift = (_: number) => 0) =>
  stack(
    p.map((c, i): [Spot, string] => {
      const a = x + (i % 10) * 30,
        b = ((i / 10) | 0) * 30 - 105,
        f = colour(c);
      return [[a, b], box(a, b, 0, 29, 29, 8 + lift(i), [f, f, f])];
    }),
  );

const lesson: Lesson = {
  steps: [
    step(
      'Hide the message',
      'Encryption hides what a message says. Steganography hides that a message exists. This ordinary image will be the cover.',
      [
        'Older tricks: invisible ink, pin holes, marked letters.',
        'It needs a lot of cover data to hide a little, and it fails once the trick is known.',
      ],
      2.4,
      (t) => ({
        cam: fit(-200, -150, 400, 330, 10),
        art: photo(
          PIC.map((c, i) => (t > 0.2 + i * 0.02 ? c : [230, 238, 248])),
          -150,
        ),
      }),
      () => slab(-200, -150, 400, 330),
    ),
    step(
      'LSB embedding',
      (_s: State) =>
        'Replace the least significant bit of each 8-bit pixel value with one message bit. A value changes by at most 1, which the eye cannot see. Here the message is HI.',
      [
        'This is least significant bit (LSB) hiding.',
        'H is 01001000 and I is 01001001 in ASCII, so 16 dots carry two letters.',
        'Changing 240 to 241 cannot be seen.',
      ],
      4,
      (t) => ({
        cam: fit(-200, -150, 400, 330, 60),
        art:
          photo(hide, -150, (i) => (i < 16 ? Math.sin(Math.PI * clamp((t - 0.4 - i * 0.18) / 0.7)) * 34 : 0)) +
          SECRET.map((b, i) =>
            t > 0.5 + i * 0.18 ? flat(-135 + (i % 10) * 30, ((i / 10) | 0) * 30 - 90, 8, 17, String(b), INK) : '',
          ).join(''),
      }),
      () => slab(-200, -150, 400, 330),
    ),
    step(
      'Compare the images',
      'The image on the right carries the payload. They look the same, but statistical tests can detect LSB embedding, so encrypt the message before hiding it.',
      ['The one on the right holds HI.', 'You can encrypt the message first, then hide it. That gives both.'],
      2,
      (t) => ({ cam: fit(-350, -150, 700, 330, 10), art: photo(PIC, -330) + photo(hide, lerp(60, 30, ease(t, 0.2, 0.8))) }),
      () => slab(-350, -150, 700, 330),
    ),
  ],
};
export default lesson;
