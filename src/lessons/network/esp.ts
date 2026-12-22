import type { Lesson } from '../../course/lesson.ts';
import { AMBER, BLUE, CORAL, TEAL } from '../../draw/props.ts';
import { boardFloor, look } from '../../draw/scenes/board.ts';
import { packet } from '../../draw/scenes/packet.ts';
import { step } from '../../draw/scenes/step.ts';
import { AUT, DATA, ESPH, IP, NEW, TCP, TRL } from './shared.ts';

const lesson: Lesson = {
  steps: [
    step(
      'Packet format',
      'ESP gives confidentiality, and optionally integrity. The payload, padding and next header fields are encrypted, and the ICV follows.',
      [
        'Fields: SPI (32), sequence number (32), payload, padding (0 to 255 bytes), pad length (8), next header (8), ICV.',
        'IP protocol number 50.',
        'Padding fills up a cipher block, lines up the fields, and hides the real length.',
      ],
      3.4,
      (t) =>
        look(
          [
            ['SPI', 'identifies the SA'],
            ['Sequence', 'stops replays'],
            ['Data', 'encrypted'],
            ['Padding', 'encrypted'],
            ['Next header', 'encrypted'],
            ['ICV', 'the tag'],
          ],
          {
            w: [160, 230],
            h: 40,
            size: 20,
            show: (r) => t > 0.2 + r * 0.45,
            hi: (r, c) => (!c ? BLUE : r === 5 ? CORAL : r > 1 ? AMBER : null),
          },
        ),
      boardFloor,
    ),
    packet(
      'Transport mode',
      'The TCP segment and the ESP trailer are encrypted. The original IP header stays in the clear and is not covered by the ICV.',
      ['Encrypts TCP, data and the ESP trailer.', 'Traffic analysis is still possible, since the addresses are visible.'],
      [IP, TCP, DATA],
      [IP, ESPH, TCP, DATA, TRL, AUT],
      [
        { from: 'tcp', to: 'et', label: 'encrypted', mat: AMBER },
        { from: 'eh', to: 'et', label: 'covered by the tag', mat: CORAL },
      ],
    ),
    packet(
      'Tunnel mode',
      'The whole original packet is encrypted, including its addresses. Only the new outer header is visible, which limits traffic analysis.',
      ['Encrypts the entire original packet.', 'Good against traffic analysis. Used from gateway to gateway.'],
      [IP, TCP, DATA],
      [NEW, ESPH, IP, TCP, DATA, TRL, AUT],
      [
        { from: 'ip', to: 'et', label: 'encrypted', mat: AMBER },
        { from: 'eh', to: 'et', label: 'covered by the tag', mat: CORAL },
      ],
    ),
    step(
      'Combining AH and ESP',
      'ESP with authentication covers most needs. AH additionally protects the outer IP header. SAs can also be combined by transport adjacency or iterated tunnelling.',
      [
        'Both can be combined. Transport adjacency: ESP inside, AH outside. Iterated tunnelling: one tunnel inside another.',
        'Encrypt first, then make the tag: bad packets are dropped before any decrypting.',
      ],
      2.6,
      (t) =>
        look(
          [
            ['', 'AH', 'ESP'],
            ['hides data', 'no', 'yes'],
            ['proves sender', 'yes', 'optional'],
            ['stops replays', 'yes', 'yes'],
            ['covers outer IP', 'yes', 'no'],
          ],
          {
            w: [180, 90, 120],
            h: 42,
            show: (r) => t > 0.2 + r * 0.45,
            hi: (r, c) => (!r ? BLUE : c && (r === 1 ? c === 2 : r === 4 ? c === 1 : r !== 2 || c === 1) ? TEAL : null),
          },
        ),
      boardFloor,
    ),
  ],
};
export default lesson;
