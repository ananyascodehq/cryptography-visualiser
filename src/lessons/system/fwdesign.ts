import type { Lesson } from '../../course/lesson.ts';
import { AMBER, CORAL, NAVY, TEAL, WHITE } from '../../draw/props.ts';
import { type Flow, flowStep, type Token } from '../../draw/scenes/flow.ts';

const D1: Flow = {
  area: [-390, -160, 780, 330],
  leg: 1,
  nodes: {
    o: [-310, 0, 'Internet', CORAL, 100, 70],
    r: [-140, 0, 'Filter', NAVY, 90, 90],
    b: [40, -90, 'Bastion', AMBER, 110, 60],
    w: [40, 90, 'Web server', TEAL, 110, 50],
    i: [280, 0, 'Office', TEAL, 110, 80],
  },
  edges: [
    ['o', 'r'],
    ['r', 'b'],
    ['r', 'w'],
    ['b', 'i'],
  ],
};

const D2: Flow = {
  area: [-390, -160, 780, 330],
  leg: 1,
  nodes: {
    o: [-310, 0, 'Internet', CORAL, 100, 70],
    r: [-140, 0, 'Filter', NAVY, 90, 90],
    b: [60, 0, 'Bastion', AMBER, 120, 150],
    i: [280, 0, 'Office', TEAL, 110, 80],
  },
  edges: [
    ['o', 'r'],
    ['r', 'b'],
    ['b', 'i'],
  ],
};

const D3: Flow = {
  area: [-410, -170, 820, 350],
  leg: 0.9,
  nodes: {
    o: [-340, 0, 'Internet', CORAL, 100, 70],
    r: [-200, 0, 'Filter 1', NAVY, 90, 100],
    b: [-20, -90, 'Bastion', AMBER, 110, 56],
    w: [-20, 90, 'Web server', AMBER, 110, 50],
    q: [160, 0, 'Filter 2', NAVY, 90, 100],
    i: [320, 0, 'Office', TEAL, 100, 80],
  },
  edges: [
    ['o', 'r'],
    ['r', 'b'],
    ['r', 'w'],
    ['b', 'q'],
    ['w', 'q'],
    ['q', 'i'],
  ],
};

const go = (...p: string[]): Token => ({ path: p, labels: ['data'], mat: WHITE, w: 66 });

const lesson: Lesson = {
  steps: [
    flowStep(
      'Screened host, single-homed bastion',
      'The router sends inbound traffic only to the bastion host, a hardened system that runs the proxies. If the router is compromised, traffic can bypass the bastion.',
      [
        'Screened host firewall, single-homed bastion.',
        'Bastion host: hardened system, few services, each proxy small and separate, detailed logs.',
        'Two layers: packet filter plus application proxy. If the router is broken into, traffic could go straight inside.',
      ],
      D1,
      [go('o', 'r', 'b', 'i')],
    ),
    flowStep(
      'Screened host, dual-homed bastion',
      'The bastion now has two network interfaces and sits physically in the path. Compromising the router no longer exposes the internal network directly.',
      ['Screened host firewall, dual-homed bastion.', 'There is no direct path from the router to the inside.'],
      D2,
      [go('o', 'r', 'b', 'i')],
    ),
    flowStep(
      'Screened subnet (DMZ)',
      'Two packet filters create an isolated subnet for the bastion and public servers. An attacker has to get through three levels of defence. It is the most secure of the three.',
      [
        'Screened subnet firewall. The middle zone is called the DMZ. It is the most secure of the three.',
        'Three levels of defence.',
        'The outside router advertises only the DMZ, and the inside router advertises only the DMZ to the inside.',
      ],
      D3,
      [go('o', 'r', 'w'), { ...go('i', 'q', 'b', 'r', 'o'), at: 2.4 }],
    ),
  ],
};
export default lesson;
