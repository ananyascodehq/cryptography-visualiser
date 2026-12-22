import type { Lesson } from '../../course/lesson.ts';
import { floor, FLOOR_CAM } from '../../draw/common.ts';
import { AMBER, block, BLUE, clamp, CORAL, ease, type Mat, NAVY, tag, TEAL, WHITE } from '../../draw/props.ts';
import { boardFloor, look } from '../../draw/scenes/board.ts';
import { packet } from '../../draw/scenes/packet.ts';
import { step } from '../../draw/scenes/step.ts';
import { strip } from '../../draw/scenes/strip.ts';
import { AHP, DATA, IP, NEW, TCP } from './shared.ts';
import { range } from '../../lib/range.ts';

/** Anti-replay window: is this sequence number new and recent enough? */
export const accept = (seen: Set<number>, top: number, n: number, size = 8) => n > top || (n > top - size && !seen.has(n));

const ARR = [1, 2, 4, 3, 5, 4, 12, 3],
  VERD = ['new', 'new', 'new', 'late, but new', 'new', 'seen before', 'new', 'too old'];

export const replay = () => {
  const seen = new Set<number>();
  let top = 0;
  return ARR.map((n) => {
    const ok = accept(seen, top, n);
    if (ok) {
      seen.add(n);
      top = Math.max(top, n);
    }
    return { n, ok, top, seen: new Set(seen) };
  });
};

const lesson: Lesson = {
  steps: [
    step(
      'Header format',
      'AH gives data integrity, origin authentication and replay protection, but no confidentiality. The integrity check value (ICV) is the MAC.',
      [
        'Fields: next header (8 bits), payload length (8), reserved (16), SPI (32), sequence number (32), integrity check value (variable, multiple of 32).',
        'IP protocol number 51.',
      ],
      3,
      (t) =>
        look(
          [
            ['Next header', 'what follows: TCP, UDP…'],
            ['Length', 'of this header'],
            ['SPI', 'identifies the SA'],
            ['Sequence number', 'stops replays'],
            ['ICV', 'the tag'],
          ],
          { w: [180, 270], h: 42, size: 19, show: (r) => t > 0.2 + r * 0.5, hi: (r, c) => (!c ? BLUE : r === 4 ? CORAL : null) },
        ),
      boardFloor,
    ),
    packet(
      'Transport mode',
      'AH goes between the IP header and the TCP segment. The ICV covers the whole packet, except IP header fields that change in transit.',
      [
        'Fields that change on the way (TTL, checksum, flags) are set to 0 when making the tag.',
        'The tag is an HMAC, such as HMAC-SHA-1-96: the first 96 bits.',
        'Nothing is hidden.',
      ],
      [IP, TCP, DATA],
      [IP, AHP, TCP, DATA],
      [{ from: 'ip', to: 'data', label: 'all covered by the tag', mat: CORAL }],
    ),
    packet(
      'Tunnel mode',
      'A new IP header is added in front. The ICV covers the entire original packet, AH, and the immutable fields of the new header.',
      [
        'Mutable fields of the new header are left out.',
        'AH does not work through NAT, because NAT changes the address and the tag then fails.',
      ],
      [IP, TCP, DATA],
      [NEW, AHP, IP, TCP, DATA],
      [{ from: 'new', to: 'data', label: 'all covered by the tag', mat: CORAL }],
    ),
    step(
      'Anti-replay window',
      'The receiver tracks sequence numbers in a sliding window. New packets inside or to the right of the window are accepted if the ICV is valid. Duplicates and older packets are dropped.',
      [
        'Arriving here: 1, 2, 4, 3, 5, 4, 12, 3. Window size 8 for show. The real default is 64.',
        'Number to the right of the window: check the tag, then slide the window.',
        'Inside the window and new: check the tag, mark it.',
        'To the left, or seen before: drop it.',
      ],
      8.4,
      (t) => {
        const h = replay(),
          i = Math.min(ARR.length - 1, Math.floor(Math.max(0, t - 0.3))),
          a = h[i],
          prev = h[i - 1],
          u = ease(t - 0.3 - i, 0, 0.4),
          col = (n: number): Mat =>
            a.seen.has(n) && (n !== a.n || (a.ok && u === 1) || prev?.seen.has(n))
              ? TEAL
              : n > a.top - 8 && n <= Math.max(a.top, 8)
                ? WHITE
                : NAVY;
        return {
          cam: FLOOR_CAM,
          art:
            strip(range(14, 1).map(String), 0, 30, (i) => col(i + 1), { w: 40, h: 18 }) +
            block([(a.n - 7.5) * 46, -60 + (a.ok ? 90 * u : 0), a.ok ? 18 : 0], String(a.n), a.ok ? AMBER : CORAL, {
              w: 40,
              fade: a.ok ? 1 - 0.6 * clamp(t - i - 0.9) : 1,
            }) +
            tag([(a.n - 7.5) * 46 + 10, -115, 0], `${a.n}: ${VERD[i]}`, { size: 20, fill: a.ok ? '#BDEFE5' : '#FFD3CB' }) +
            tag([0, 105], `window: ${Math.max(1, a.top - 7)} to ${Math.max(8, a.top)}`, { size: 17 }),
        };
      },
      floor,
    ),
  ],
};
export default lesson;
