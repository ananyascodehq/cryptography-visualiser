import type { Lesson } from '../../course/lesson.ts';
import { PALE } from '../../draw/common.ts';
import { AMBER, block, ease, fit, flat, slab, tag, TEAL, WHITE } from '../../draw/props.ts';
import { step } from '../../draw/scenes/step.ts';
import { bits } from './shared.ts';
import { range } from '../../lib/range.ts';

const hx = (v: number) => v.toString(16).padStart(2, '0');

const bx = (i: number) => (i - 3.5) * 68 + (i > 3 ? 8 : -8);

const BASE = () => slab(-320, -130, 640, 260),
  BCAM = fit(-320, -130, 640, 260, 60);

const switches = (v: number, t: number) =>
  bits(v)
    .map((b, i) =>
      block([bx(i), 0], b, b === '1' ? AMBER : PALE, {
        w: 54,
        h: b === '1' ? 14 + 14 * ease(t, 0.2 + i * 0.1, 0.5) : 14,
        size: 30,
        data: `data-set="v=${v ^ (128 >> i)}"`,
      }),
    )
    .join('');

const lesson: Lesson = {
  start: { v: '83' },
  steps: [
    step(
      'Place values',
      (s) =>
        `A byte is 8 bits. From the left they are worth 128, 64, 32, 16, 8, 4, 2 and 1. Add up the ones that are on. Click a bit to flip it: ${
          bits(Number(s.v))
            .map((b, i) => (b === '1' ? 128 >> i : 0))
            .filter(Boolean)
            .join(' + ') || '0'
        } = ${s.v}.`,
      ['Place values: 128, 64, 32, 16, 8, 4, 2, 1.', 'The biggest byte is 1111 1111 = 255.'],
      2.6,
      (t, s) => ({
        cam: BCAM,
        art:
          range(8)
            .map((i) =>
              t > 0.5 + i * 0.15
                ? flat(bx(i), 48, 0, 24, String(128 >> i), bits(Number(s.v))[i] === '1' ? 'var(--on-slab)' : 'var(--dim)')
                : '',
            )
            .join('') +
          switches(Number(s.v), 9) +
          (t > 2 ? tag([0, 100, 0], `= ${s.v}`, { size: 26 }) : ''),
      }),
      BASE,
    ),
    step(
      'Hex notation',
      (s) =>
        `Each half of the byte (a nibble) is one hex digit, so this byte is 0x${hx(Number(s.v))}. Every key, block and hash in this course is written in hex.`,
      [
        'One hex digit = 4 bits. Two hex digits = 1 byte.',
        'a = 10, b = 11, c = 12, d = 13, e = 14, f = 15.',
        '128 bits = 16 bytes = 32 hex digits.',
      ],
      2.4,
      (t, s) => {
        const v = Number(s.v),
          u = ease(t, 0.8, 0.9);
        return {
          cam: BCAM,
          art:
            range(8)
              .map((i) => flat(bx(i), 48, 0, 22, String([8, 4, 2, 1][i % 4]), 'var(--mute)'))
              .join('') +
            switches(v, 9) +
            [v >> 4, v & 15]
              .map((d, k) => (u ? block([k ? 110 : -110, 96, (1 - u) * 90], d.toString(16), TEAL, { w: 70, h: 26, d: 54 }) : ''))
              .join(''),
        };
      },
      BASE,
    ),
    step(
      'A 16-byte block',
      'Block ciphers work on fixed-size blocks. AES takes 16 bytes (128 bits) at a time, and DES takes 8 bytes (64 bits).',
      ['DES block: 64 bits. AES block: 128 bits.', 'Text becomes bytes first. In ASCII, A is 41 in hex and a is 61.'],
      3,
      (t) => ({
        cam: BCAM,
        art: [...'Meet me at noon!']
          .map((c, i) => {
            const u = ease(t, 0.2 + i * 0.1, 0.5),
              x = ((i % 8) - 3.5) * 62,
              y = i > 7 ? 50 : -30;
            return u
              ? block([x, y, (1 - u) * 80], t > 2.2 ? hx(c.charCodeAt(0)) : c === ' ' ? '_' : c, t > 2.2 ? AMBER : WHITE, { w: 52 })
              : '';
          })
          .join(''),
      }),
      BASE,
    ),
  ],
};
export default lesson;
