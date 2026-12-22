import type { Lesson } from '../../course/lesson.ts';
import { AMBER, BLUE, CORAL, TEAL } from '../../draw/props.ts';
import { boardFloor, look } from '../../draw/scenes/board.ts';
import { pillars } from '../../draw/scenes/pillars.ts';
import { step } from '../../draw/scenes/step.ts';

const lesson: Lesson = {
  start: { a: '-', b: '-', c: '-' },
  steps: [
    pillars(
      'Attack, mechanism, service',
      'ITU-T X.800 organises security around three terms. Click each one for its definition.',
      [
        'X.800 is the ITU security architecture for OSI.',
        'Remember the order: attack, mechanism, service.',
        'A threat is a potential violation of security. An attack is a deliberate attempt to carry one out.',
      ],
      [
        { name: 'Attack', text: 'any action that compromises the security of information.', mat: CORAL },
        { name: 'Mechanism', text: 'a process designed to detect, prevent or recover from an attack.', mat: AMBER },
        { name: 'Service', text: 'a service that counters attacks, built from one or more mechanisms.', mat: TEAL },
      ],
      'a',
    ),
    pillars(
      'Security services',
      'A service is a property the system promises. X.800 defines five categories. Click each one.',
      [
        'X.800 has 5 categories and 14 specific services.',
        'Availability is treated as a property linked to several services.',
        'CIA means confidentiality, integrity and availability.',
      ],
      [
        { name: 'Authentication', text: 'peer entity authentication and data origin authentication.', mat: BLUE },
        { name: 'Access control', text: 'prevents unauthorised use of a resource.', mat: BLUE },
        {
          name: 'Confidentiality',
          text: 'protects data from unauthorised disclosure: connection, connectionless, selective-field and traffic-flow.',
          mat: BLUE,
        },
        { name: 'Integrity', text: 'data is received exactly as sent: no modification, insertion, deletion or replay.', mat: BLUE },
        { name: 'Nonrepudiation', text: 'proof of origin and proof of delivery, so neither party can deny taking part.', mat: BLUE },
      ],
      'b',
    ),
    pillars(
      'Security mechanisms',
      'A mechanism is a technique that implements a service. Click each one.',
      [
        'Specific mechanisms: encipherment, digital signature, access control, data integrity, authentication exchange, traffic padding, routing control, notarization.',
        'Pervasive mechanisms: trusted functionality, security label, event detection, audit trail, recovery.',
      ],
      [
        { name: 'Encipherment', text: 'transform data into unintelligible form with an algorithm and a key.', mat: AMBER },
        { name: 'Digital signature', text: 'data appended to a unit that proves its source and integrity.', mat: AMBER },
        { name: 'Traffic padding', text: 'insert bits into gaps in the stream to frustrate traffic analysis.', mat: AMBER },
        { name: 'Routing control', text: 'select physically secure routes, and change route when a breach is suspected.', mat: AMBER },
        { name: 'Notarization', text: 'use a trusted third party to assure properties of the exchange.', mat: AMBER },
      ],
      'c',
    ),
    step(
      'Services against mechanisms',
      'Read along a row to see which mechanisms can provide that service. An amber cell means the mechanism contributes.',
      [
        'Encipherment supports most services.',
        'A digital signature gives authentication, integrity and nonrepudiation.',
        'Encryption alone does not give nonrepudiation, because both sides share the key.',
      ],
      3.4,
      (t) => ({
        ...look(
          [
            ['', 'Encipher', 'Sign', 'Pad', 'Route'],
            ['Authentication', '●', '●', '', ''],
            ['Confidentiality', '●', '', '', '●'],
            ['Traffic flow', '●', '', '●', '●'],
            ['Integrity', '●', '●', '', ''],
            ['Nonrepudiation', '', '●', '', ''],
          ],
          {
            w: [170, 90, 70, 60, 70],
            h: 32,
            size: 16,
            show: (r, c) => t > 0.2 + r * 0.45 + c * 0.05,
            hi: (r, c) =>
              r &&
              c &&
              [
                [1, 1, 0, 0],
                [1, 0, 0, 1],
                [1, 0, 1, 1],
                [1, 1, 0, 0],
                [0, 1, 0, 0],
              ][r - 1][c - 1]
                ? AMBER
                : null,
          },
        ),
      }),
      boardFloor,
    ),
  ],
};
export default lesson;
