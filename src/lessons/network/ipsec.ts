import type { Lesson } from '../../course/lesson.ts';
import { ALICE_BOB } from '../../draw/common.ts';
import { AMBER, BLUE, CORAL, NAVY, TEAL } from '../../draw/props.ts';
import { type Flow, flowStep } from '../../draw/scenes/flow.ts';
import { packet } from '../../draw/scenes/packet.ts';
import { beat } from '../../draw/scenes/people.ts';
import { pillars } from '../../draw/scenes/pillars.ts';
import { DATA, IP, NEW, TCP } from './shared.ts';

const GW: Flow = {
  area: [-390, -140, 780, 300],
  leg: 1,
  nodes: {
    a: [-320, 0, 'Office A', TEAL, 100, 70],
    g: [-160, 0, 'Gateway', NAVY, 100, 90],
    i: [0, 0, 'Internet', CORAL, 100, 70],
    h: [160, 0, 'Gateway', NAVY, 100, 90],
    b: [320, 0, 'Office B', TEAL, 100, 70],
  },
  edges: [
    ['a', 'g'],
    ['g', 'i'],
    ['i', 'h'],
    ['h', 'b'],
  ],
};

const lesson: Lesson = {
  start: { pick: '-' },
  steps: [
    flowStep(
      'Security at the IP layer',
      'IPsec protects all traffic at the network layer, so applications need no changes. The classic use is a virtual private network between two sites.',
      [
        'Uses: branch offices, remote workers, partners, safer e-commerce.',
        'Benefits: strong at the firewall, below TCP and UDP so programs do not change, invisible to users.',
        'It is required in the original IPv6 design and optional in IPv4.',
      ],
      GW,
      [{ path: ['a', 'g', 'i', 'h', 'b'], labels: ['hello', 'hello', '#%&@!', '#%&@!', 'hello'], mat: AMBER, w: 84 }],
    ),
    pillars(
      'Components',
      'IPsec is an architecture made of several protocols. Click each one.',
      [
        'Services: access control, connectionless integrity, data origin authentication, rejection of replays, confidentiality, limited traffic flow confidentiality.',
        'RFC 4301 (architecture), 4302 (AH), 4303 (ESP), 7296 (IKEv2).',
      ],
      [
        { name: 'AH', text: 'proves who sent a packet and that it was not changed. It does not hide it.', mat: CORAL, tall: 80 },
        { name: 'ESP', text: 'hides the contents, and can prove the sender too.', mat: BLUE, tall: 80 },
        { name: 'IKE', text: 'agrees on the keys.', mat: AMBER, tall: 80 },
        { name: 'SA', text: 'the one-way agreement that says how to protect packets.', mat: TEAL, tall: 80 },
      ],
    ),
    beat(
      ALICE_BOB,
      'Security associations',
      'An SA is a one-way agreement on algorithms, keys and modes. Two-way traffic needs two SAs. Each is identified by an SPI, a destination address and a protocol.',
      [
        'An SA is identified by: SPI (security parameters index), destination address, protocol (AH or ESP).',
        'SAD holds the details: sequence counter, window, keys, lifetime, mode. SPD holds the policy: protect, bypass or discard.',
      ],
      {
        send: [
          ['A', 'B', 'shared:SA for A to B'],
          ['B', 'A', 'shared:SA for B to A'],
        ],
      },
    ),
    packet(
      'Transport mode',
      'The IPsec header goes between the IP header and the payload. It protects the payload end to end between two hosts, and the original IP header stays visible.',
      ['Protects the payload of the IP packet, such as TCP.', 'Used end to end between two hosts.'],
      [IP, TCP, DATA],
      [IP, ['x', 'IPsec', BLUE, 90], TCP, DATA],
      [{ from: 'tcp', to: 'data', label: 'protected', mat: TEAL }],
    ),
    packet(
      'Tunnel mode',
      'The entire original packet becomes the payload of a new packet with a new IP header. With ESP, observers see only the two gateway addresses.',
      ['Protects the entire IP packet.', 'Used between gateways, for VPNs.'],
      [IP, TCP, DATA],
      [NEW, ['x', 'IPsec', BLUE, 90], IP, TCP, DATA],
      [{ from: 'ip', to: 'data', label: 'protected', mat: TEAL }],
    ),
  ],
};
export default lesson;
