import type { Lesson } from '../../course/lesson.ts';
import { AMBER, BLUE, CORAL, NAVY, TEAL } from '../../draw/props.ts';
import { type Flow, flowStep } from '../../draw/scenes/flow.ts';
import { pillars } from '../../draw/scenes/pillars.ts';

const FW: Flow = {
  area: [-370, -140, 740, 300],
  leg: 1.1,
  nodes: { o: [-270, 0, 'Internet', CORAL, 120, 80], f: [0, 0, 'Firewall', NAVY, 130, 150], i: [270, 0, 'Office', TEAL, 120, 80] },
  edges: [
    ['o', 'f'],
    ['f', 'i'],
  ],
};

const lesson: Lesson = {
  start: { pick: '-' },
  steps: [
    flowStep(
      'A single choke point',
      'All traffic between the internal network and the Internet passes through the firewall, which enforces a security policy on it and logs it.',
      [
        'Goals: 1. all traffic passes through it. 2. Only authorised traffic passes. 3. It cannot be broken into itself.',
        'It gives one point to watch and defend.',
      ],
      FW,
      [
        { path: ['o', 'f', 'i'], labels: ['web'], mat: TEAL, w: 66 },
        { path: ['o', 'f'], labels: ['bad'], mat: CORAL, at: 1.8, w: 66 },
      ],
    ),
    pillars(
      'Four control techniques',
      'A firewall can control access along four dimensions. Click each one.',
      ['The four techniques: service, direction, user and behaviour control.'],
      [
        { name: 'Service', text: 'which services can be reached, by address, protocol or port.', mat: BLUE, tall: 80 },
        { name: 'Direction', text: 'which way a request may start: inside to outside, or the reverse.', mat: TEAL, tall: 80 },
        { name: 'User', text: 'which people may use a service.', mat: AMBER, tall: 80 },
        { name: 'Behaviour', text: 'how a service is used, for example filtering spam from e-mail.', mat: CORAL, tall: 80 },
      ],
    ),
    pillars(
      'Limitations',
      'A firewall only acts on traffic that goes through it and that it can interpret. Click each limitation.',
      ['Limits: attacks that bypass it, inside threats, badly secured wireless, infected devices.'],
      [
        {
          name: 'Bypass',
          text: 'traffic that does not pass through it, such as a mobile hotspot on an internal machine.',
          mat: CORAL,
          tall: 80,
        },
        { name: 'Insiders', text: 'a disgruntled employee, or one who unwittingly helps an attacker.', mat: CORAL, tall: 80 },
        { name: 'Infected laptops', text: 'a device infected outside and then plugged in inside.', mat: CORAL, tall: 80 },
        { name: 'Hidden content', text: 'it may not see a virus inside an encrypted or allowed file.', mat: CORAL, tall: 80 },
      ],
      'gap',
    ),
  ],
};
export default lesson;
