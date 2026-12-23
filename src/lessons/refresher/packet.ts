import type { Lesson } from '../../course/lesson.ts';
import { BLUE, NAVY, TEAL, WHITE } from '../../draw/props.ts';
import { packet, type Part } from '../../draw/scenes/packet.ts';
import { beat, type Cast } from '../../draw/scenes/people.ts';

const D: Part = ['d', 'Hello', WHITE, 120],
  TC: Part = ['t', 'TCP', TEAL, 80],
  IPH: Part = ['i', 'IP', BLUE, 70],
  EH: Part = ['e', 'Link', NAVY, 74];

const NET: Cast = {
  A: ['Your laptop', BLUE, -290, -40],
  R: ['Router', NAVY, -70, -150],
  Q: ['Router', NAVY, 40, 60],
  B: ['Web server', TEAL, 230, -40],
};

const lesson: Lesson = {
  steps: [
    packet(
      'Transport header',
      'TCP adds a header with port numbers (which application) and sequence numbers (ordering and loss). TLS protects data just above this layer.',
      [
        'Transport layer: TCP or UDP. The label is called a header.',
        'Port 443 is HTTPS, 80 is HTTP, 25 is e-mail (SMTP).',
        'SSL and TLS sit just above TCP.',
      ],
      [D],
      [TC, D],
    ),
    packet(
      'Network header',
      'IP adds source and destination addresses. IP hides nothing, does not detect changes, and does not prove who sent the packet. IPsec adds those here.',
      ['Network layer: IP.', 'IP makes no promise about safety, order or delivery.', 'IPsec works at this layer.'],
      [TC, D],
      [IPH, TC, D],
    ),
    packet(
      'Link header',
      'Ethernet or Wi-Fi adds a frame header for the next hop only. It is stripped and rebuilt at every router, while the IP header travels end to end.',
      ['Data link layer: Ethernet or Wi-Fi.', 'TCP/IP layers from the top: application, transport, internet, network access.'],
      [IPH, TC, D],
      [EH, IPH, TC, D],
    ),
    beat(
      NET,
      'Hop by hop forwarding',
      'Each router reads the IP header and forwards the packet. Any router on the way can also read it, change it, drop it or fake one. The rest of the course defends against that.',
      ['Packets can take different routes.', 'Eavesdropping, changing and faking packets are all possible. That is why we encrypt.'],
      {
        send: [
          ['A', 'R', 'msg:Hello'],
          ['R', 'Q', 'msg:Hello'],
          ['Q', 'B', 'msg:Hello'],
        ],
      },
    ),
  ],
};
export default lesson;
