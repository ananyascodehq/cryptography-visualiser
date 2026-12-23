import type { Lesson } from '../../course/lesson.ts';
import { floor, FLOOR_CAM, PALE } from '../../draw/common.ts';
import { AMBER, block, BLUE, clamp, CORAL, NAVY, TEAL } from '../../draw/props.ts';
import { packet, type Part } from '../../draw/scenes/packet.ts';
import { beat, type Cast } from '../../draw/scenes/people.ts';
import { pillars } from '../../draw/scenes/pillars.ts';
import { step } from '../../draw/scenes/step.ts';
import { range } from '../../lib/range.ts';

const H: Part = ['H', 'Program', TEAL, 260],
  V: Part = ['V', 'Virus', CORAL, 110];

const VC: Cast = {
  E: ['Attacker', CORAL, -310, -60],
  Z: ['Zombie 1', AMBER, -90, -175],
  Y: ['Zombie 2', AMBER, -60, 20],
  S: ['Target', TEAL, 235, -60],
};

export const spread = (n: number) => {
  const sick = new Set([44]);
  for (let i = 0; i < n; i++)
    for (const c of [...sick])
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const x = (c % 12) + dx,
          y = Math.floor(c / 12) + dy;
        if (x >= 0 && x < 12 && y >= 0 && y < 7) sick.add(y * 12 + x);
      }
  return sick;
};

const lesson: Lesson = {
  start: { pick: '-' },
  steps: [
    pillars(
      'Classes of malware',
      'Classified by two questions: does it need a host program, and does it replicate? Click each class.',
      [
        'Need a host program: trapdoor, logic bomb, Trojan horse, virus. Stand alone: worm, zombie.',
        'Viruses and worms copy themselves. The others do not.',
      ],
      [
        { name: 'Trapdoor', text: 'an undocumented entry point that bypasses normal authentication.', mat: BLUE, tall: 70 },
        { name: 'Logic bomb', text: 'code that waits for a date or event, then does damage.', mat: AMBER, tall: 70 },
        { name: 'Trojan', text: 'an apparently useful program with a hidden harmful function.', mat: AMBER, tall: 70 },
        { name: 'Virus', text: 'attaches itself to other programs and copies itself.', mat: CORAL, tall: 70 },
        { name: 'Worm', text: 'spreads by itself from computer to computer.', mat: CORAL, tall: 70 },
        { name: 'Zombie', text: 'takes over a computer and uses it to attack others.', mat: NAVY, tall: 70 },
      ],
    ),
    packet(
      'How a virus infects a file',
      'The virus puts its code at the front of a program. When you run the program, the virus runs first, infects other files, then starts the real program. The file grows, which reveals it.',
      [
        'The file gets longer, so it can be spotted by its size.',
        'A virus has three parts: how it infects, what triggers it, and the payload (what it does).',
      ],
      [H],
      [V, H],
    ),
    packet(
      'Compression virus',
      'It compresses the host program before attaching itself, so the infected file keeps its original length. Length checks fail, but a cryptographic hash still detects the change.',
      [
        'Compression virus: compress the host, then add the virus.',
        'So checking file size is not enough. A cryptographic hash would show it.',
      ],
      [V, H],
      [V, ['H', 'Compressed', TEAL, 150]],
    ),
    pillars(
      'Four phases',
      'A typical virus goes through four phases during its lifetime. Click each one.',
      ['Phases: dormant, propagation, triggering, execution.', 'Not every virus has a dormant phase.'],
      [
        { name: 'Dormant', text: 'idle until activated by an event such as a date or the presence of a file.', mat: PALE, tall: 40 },
        { name: 'Propagation', text: 'places a copy of itself in other programs or disk areas.', mat: AMBER, tall: 60 },
        { name: 'Triggering', text: 'a system event activates its function.', mat: AMBER, tall: 80 },
        { name: 'Execution', text: 'the payload runs, harmless or destructive.', mat: CORAL, tall: 100 },
      ],
      'life',
    ),
    pillars(
      'Concealment techniques',
      'Virus types can be classified by how they avoid detection. Click each one.',
      ['Others: parasitic (in program files), memory-resident, boot sector, macro (in documents), e-mail.'],
      [
        { name: 'Stealth', text: 'built to hide from scanners, for example by showing the old file size.', mat: BLUE, tall: 80 },
        { name: 'Polymorphic', text: 'changes its look with every copy by encrypting itself with a new key.', mat: AMBER, tall: 80 },
        { name: 'Metamorphic', text: 'rewrites its own code completely each time.', mat: CORAL, tall: 80 },
        { name: 'Boot sector', text: 'loads when the computer starts, before anything else.', mat: NAVY, tall: 80 },
      ],
      'hide',
    ),
    step(
      'Worm propagation',
      'A worm replicates over the network without a host program. Infections grow exponentially at first, then slow as few vulnerable hosts remain. The curve is logistic.',
      [
        'It spreads by e-mail, remote execution or remote login.',
        'Three phases of spread: slow start (exponential), fast spread (nearly linear), slow finish.',
        'Morris worm, 1988. Code Red, 2001. WannaCry, 2017.',
      ],
      5,
      (t) => {
        const k = Math.floor(clamp((t - 0.4) / 4.2) * 8),
          sick = spread(k);
        return {
          cam: FLOOR_CAM,
          art: range(84)
            .map((i) =>
              block([((i % 12) - 5.5) * 52, (Math.floor(i / 12) - 3) * 42], '', sick.has(i) ? CORAL : TEAL, {
                w: 36,
                h: sick.has(i) ? 24 : 14,
              }),
            )
            .join(''),
        };
      },
      floor,
    ),
    beat(
      VC,
      'Distributed denial of service',
      'The attacker compromises many hosts (zombies) and directs them all at one target, using up its bandwidth or its connection table.',
      [
        'Distributed denial of service (DDoS).',
        'Examples: SYN flood (half-open TCP connections), ICMP flood.',
        'Direct attack: zombies flood the target. Reflector attack: zombies send requests with the target’s address as the source, so uninfected servers send it their replies.',
      ],
      {
        send: [
          ['E', 'Z', 'red:Attack now'],
          ['E', 'Y', 'red:Attack now'],
          ['Z', 'S', 'bad:Flood'],
          ['Y', 'S', 'bad:Flood'],
        ],
      },
    ),
  ],
};
export default lesson;
