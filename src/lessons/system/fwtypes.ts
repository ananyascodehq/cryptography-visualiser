import type { Lesson, State } from '../../course/lesson.ts';
import { AMBER, BLUE, clamp, CORAL, NAVY, TEAL } from '../../draw/props.ts';
import { boardFloor, look } from '../../draw/scenes/board.ts';
import { type Flow, flowStep } from '../../draw/scenes/flow.ts';
import { step } from '../../draw/scenes/step.ts';

export const RULES: [action: string, from: string, to: string, port: string][] = [
  ['block', '10.x inside', 'in', 'any'],
  ['allow', 'any', 'mail', '25'],
  ['allow', 'any', 'web', '443'],
  ['block', 'any', 'any', 'any'],
];

const PK: Record<string, { from: string; to: string; port: string; rule: number }> = {
  web: { from: '81.2.69.1', to: 'web', port: '443', rule: 2 },
  mail: { from: '81.2.69.1', to: 'mail', port: '25', rule: 1 },
  telnet: { from: '81.2.69.1', to: 'web', port: '23', rule: 3 },
  spoof: { from: '10.0.0.5 (fake)', to: 'web', port: '443', rule: 0 },
};

/** The first rule that fits a packet. */
export const firstRule = (p: { from: string; to: string; port: string }) =>
  RULES.findIndex(
    ([, f, to, port]) =>
      (f === 'any' || p.from.startsWith('10.')) && (to === 'any' || to === 'in' || to === p.to) && (port === 'any' || port === p.port),
  );

const pk = (s: State) => PK[s.p];

const PROXY = (label: string): Flow => ({
  area: [-370, -140, 740, 300],
  leg: 1.2,
  nodes: { o: [-270, 0, 'Outside', CORAL, 110, 70], f: [0, 0, label, NAVY, 170, 120], i: [270, 0, 'Inside', TEAL, 110, 70] },
  edges: [
    ['o', 'f'],
    ['f', 'i'],
  ],
});

const lesson: Lesson = {
  start: { p: 'web' },
  inputs: [
    {
      name: 'p',
      label: 'Packet',
      options: () => [
        ['web', 'Web visitor'],
        ['mail', 'E-mail'],
        ['telnet', 'Remote login'],
        ['spoof', 'Fake inside address'],
      ],
    },
  ],
  steps: [
    step(
      'Packet filtering',
      (s) =>
        `Each packet is matched against an ordered rule list using its header fields. The first match decides. This packet matches rule ${pk(s).rule + 1}: ${RULES[pk(s).rule][0]}.`,
      (s) => [
        `Packet: from ${pk(s).from}, to ${pk(s).to}, port ${pk(s).port}.`,
        'It looks at source and destination address, ports, protocol and interface.',
        'Last rule: default deny. Anything not allowed is blocked. That is the safer choice.',
        'Simple and fast, but it cannot see the contents. Attacks: IP spoofing, source routing, tiny fragments.',
      ],
      3.4,
      (t, s) => {
        const k = pk(s).rule,
          at = Math.min(k, Math.floor(clamp((t - 0.6) / 2) * (k + 0.99)));
        return look([['', 'from', 'to', 'port', 'rule'], ...RULES.map(([a, f, to, port], i) => [String(i + 1), f, to, port, a])], {
          w: [40, 160, 80, 70, 90],
          h: 44,
          size: 20,
          hi: (r, c) =>
            !r
              ? BLUE
              : r - 1 === at
                ? at < k || t < 2.6
                  ? AMBER
                  : RULES[k][0] === 'allow'
                    ? TEAL
                    : CORAL
                : c === 4
                  ? RULES[r - 1][0] === 'allow'
                    ? TEAL
                    : CORAL
                  : null,
        });
      },
      boardFloor,
    ),
    flowStep(
      'Stateful inspection',
      'The firewall also keeps a table of open TCP connections. An inbound packet to a high port is accepted only if it belongs to a connection opened from inside.',
      [
        'It keeps a table of open TCP connections, and allows traffic only for entries in it.',
        'It can also follow TCP sequence numbers to stop session hijacking.',
      ],
      PROXY('State table'),
      [
        { path: ['i', 'f', 'o'], labels: ['ask'], mat: BLUE, w: 66 },
        { path: ['o', 'f', 'i'], labels: ['reply'], mat: TEAL, at: 3, w: 76 },
        { path: ['o', 'f'], labels: ['who?'], mat: CORAL, at: 5.4, w: 70 },
      ],
    ),
    flowStep(
      'Application-level gateway',
      'A proxy sits in the middle. It ends your connection, reads the application data, and opens its own connection to the server. It is more thorough than a packet filter, and slower.',
      [
        'Application-level gateway. The user talks to the proxy, and the proxy talks to the server.',
        'More secure than packet filters, and easy to log. But slower, with extra work on each connection.',
      ],
      PROXY('Application proxy'),
      [
        { path: ['o', 'f'], labels: ['mail'], mat: AMBER, w: 70 },
        { path: ['f', 'i'], labels: ['copy'], mat: TEAL, at: 2, w: 70 },
      ],
    ),
    flowStep(
      'Circuit-level gateway',
      'It relays between two TCP connections. It decides which connections are allowed, but does not examine the contents. SOCKS is the usual example.',
      ['It relays TCP segments without examining the contents.', 'Used when inside users are trusted. Example: SOCKS (port 1080).'],
      PROXY('Relay'),
      [
        { path: ['i', 'f'], labels: ['TCP 1'], mat: BLUE, w: 80 },
        { path: ['f', 'o'], labels: ['TCP 2'], mat: BLUE, at: 1.8, w: 80 },
      ],
    ),
  ],
};
export default lesson;
