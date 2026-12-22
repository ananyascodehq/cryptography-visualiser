import type { Lesson, State } from '../../course/lesson.ts';
import { floor, FLOOR_CAM } from '../../draw/common.ts';
import { AMBER, BLUE, clamp, CORAL, NAVY, tag, TEAL, WHITE } from '../../draw/props.ts';
import { type Flow, flowStep } from '../../draw/scenes/flow.ts';
import { pillars } from '../../draw/scenes/pillars.ts';
import { step } from '../../draw/scenes/step.ts';
import { strip } from '../../draw/scenes/strip.ts';

const IMMUNE: Flow = {
  area: [-390, -160, 780, 330],
  leg: 1,
  nodes: {
    p: [-310, 0, 'Client', WHITE, 100, 60],
    a: [-150, 0, 'Admin machine', BLUE, 110, 60],
    l: [20, 0, 'Analysis centre', NAVY, 90, 90],
    c: [180, -80, 'Signature update', TEAL, 90, 56],
    o: [320, 30, 'All clients', TEAL, 100, 60],
  },
  edges: [
    ['p', 'a'],
    ['a', 'l'],
    ['l', 'c'],
    ['c', 'o'],
  ],
};

const scan = (s: State) => (s.v === 'plain' ? 'e8 5d 1f 90 c3' : 'a1 14 56 d9 8a').split(' ');

const lesson: Lesson = {
  start: { v: 'plain', pick: '-' },
  inputs: [
    {
      name: 'v',
      label: 'Virus',
      options: () => [
        ['plain', 'Ordinary'],
        ['poly', 'Polymorphic'],
      ],
    },
  ],
  steps: [
    step(
      'Signature scanning',
      (s) =>
        s.v === 'plain'
          ? 'The scanner searches the file for a byte sequence known to belong to a virus. It finds a match here. Try the polymorphic virus next.'
          : 'A polymorphic virus encrypts its body under a new key in each copy, so the byte pattern changes and the scan finds nothing.',
      ['The ideal is prevention. If not: detect, identify, remove.', 'Simple scanners need a signature for each virus.'],
      4,
      (t, s) => {
        const file = ['55', '8b', '03', ...scan(s), '7a', '00'],
          sig = 'e8 5d 1f'.split(' '),
          k = Math.floor(clamp((t - 0.5) / 2.6) * 7.99),
          hitAt = file.findIndex((_, i) => sig.every((v, j) => file[i + j] === v)),
          at = hitAt >= 0 ? Math.min(k, hitAt) : k,
          hit = at === hitAt;
        return {
          cam: FLOOR_CAM,
          art:
            tag([-240, -110, 14], 'Signature', { size: 17 }) +
            strip(sig, -70, -110, AMBER, { w: 50 }) +
            strip(file, 0, 40, (i) => (i >= at && i < at + 3 ? (hit ? CORAL : AMBER) : WHITE), { w: 50 }) +
            (t > 3.2 ? tag([0, 125], hit ? 'Virus found' : 'Nothing found', { size: 22, fill: hit ? '#FFD3CB' : '#FFFFFF' }) : ''),
        };
      },
      floor,
    ),
    pillars(
      'Four generations of scanners',
      'Antivirus software developed in response to better concealment. Click each generation.',
      ['1st: simple scanners. 2nd: heuristic scanners. 3rd: activity traps. 4th: full-featured protection.'],
      [
        { name: '1. Simple', text: 'match known byte signatures, or record file lengths.', mat: BLUE, tall: 40 },
        { name: '2. Heuristic', text: 'look for code fragments typical of viruses, or check a hash of each file.', mat: BLUE, tall: 65 },
        { name: '3. Activity traps', text: 'memory-resident programs that identify a virus by its actions.', mat: TEAL, tall: 90 },
        { name: '4. Full-featured', text: 'scanning, activity traps and access control combined.', mat: TEAL, tall: 115 },
      ],
      'gen',
    ),
    step(
      'Generic decryption',
      'Run the suspect file in a CPU emulator. A polymorphic virus has to decrypt itself before it can act, and then the signature scanner can recognise it in memory.',
      ['Generic decryption: a CPU emulator, a signature scanner and a control module.', 'The question is how long to run each file.'],
      4,
      (t) => {
        const u = clamp((t - 0.8) / 2),
          a = scan({ v: 'poly' }),
          b = scan({ v: 'plain' });
        return {
          cam: FLOOR_CAM,
          art:
            strip(
              a.map((v, i) => (u * 5 > i ? b[i] : v)),
              0,
              0,
              (i) => (u * 5 > i ? (t > 3.2 && i < 3 ? CORAL : AMBER) : NAVY),
              { w: 70 },
            ) +
            tag([-150, -90, 20], 'CPU emulator', { size: 18 }) +
            (t > 3.2 ? tag([0, 90], 'e8 5d 1f: found', { size: 20, fill: '#FFD3CB' }) : ''),
        };
      },
      floor,
    ),
    flowStep(
      'Digital immune system',
      'A suspicious file is sent automatically to an analysis centre, run in isolation, and a signature is derived. The update then reaches every client.',
      ['Developed at IBM.', 'Steps: detect, send to the admin machine, analyse, make a prescription, send back, spread to all clients.'],
      IMMUNE,
      [{ path: ['p', 'a', 'l', 'c', 'o'], labels: ['suspect file', 'suspect file', '?', 'update', 'update'], mat: AMBER }],
    ),
    pillars(
      'DDoS countermeasures',
      'No single defence is enough. There are three lines of defence: before, during and after the attack. Click each one.',
      [
        'DDoS countermeasures: prevention and pre-emption (before), detection and filtering (during), source traceback (during and after).',
        'Behaviour-blocking software stops bad actions as they happen.',
      ],
      [
        { name: 'Before', text: 'have spare capacity and backups, and keep computers from being taken over.', mat: TEAL, tall: 70 },
        { name: 'During', text: 'spot the attack and filter out the bad traffic.', mat: AMBER, tall: 90 },
        { name: 'After', text: 'trace where it came from, to stop the next one.', mat: BLUE, tall: 70 },
      ],
      'when',
    ),
  ],
};
export default lesson;
