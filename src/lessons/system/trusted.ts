import type { Lesson, State } from '../../course/lesson.ts';
import { AMBER, block, BLUE, CORAL, ease, fit, type Mat, NAVY, pawn, slab, type Spot, stack, tag, TEAL } from '../../draw/props.ts';
import { beat, type Cast } from '../../draw/scenes/people.ts';
import { pillars } from '../../draw/scenes/pillars.ts';
import { step } from '../../draw/scenes/step.ts';
import { range } from '../../lib/range.ts';

const LEV = ['Public', 'Secret', 'Top secret'],
  LM: Mat[] = [TEAL, AMBER, CORAL];

/** Bell-LaPadula: read down, write up. */
export const allowed = (me: number, file: number, act: string) => (act === 'read' ? file <= me : file >= me);

const floors = (act: string) => (t: number, s: State) => {
  const me = +s.me;
  return {
    cam: fit(-300, -170, 600, 340, 90),
    art:
      stack(
        range(3).flatMap((k): [Spot, string][] => {
          const x = (k - 1) * 185,
            h = 14 + k * 38,
            ok = allowed(me, k, act),
            u = ease(t, 0.8 + k * 0.6, 0.6);
          return [
            [[x, 20], block([x, 20], LEV[k], LM[k], { w: 160, d: 130, h, size: 22, ink: '#14233F' })],
            [
              [x, 130, 0],
              u > 0.5 ? tag([x + 30, 125], `${act}: ${ok ? 'yes' : 'no'}`, { size: 19, fill: ok ? '#BDEFE5' : '#FFD3CB' }) : '',
            ],
          ];
        }),
      ) + pawn([(me - 1) * 185 - 50, -15, 14 + me * 38], BLUE, 'You'),
  };
};

const TROJ: Cast = { A: ['Alice (secret)', BLUE, -290, -60], T: ['Trojan', CORAL, -40, -170], E: ['Eve (public)', AMBER, 215, -60] };

const lesson: Lesson = {
  start: { me: '1', pick: '-' },
  inputs: [{ name: 'me', label: 'You are', options: () => LEV.map((l, i) => [String(i), l]) }],
  steps: [
    pillars(
      'Access control structures',
      'An access matrix records which subject may do what to which object. Click each representation.',
      [
        'Subject: who. Object: what. Access right: how (read, write, run).',
        'An access matrix is usually mostly empty, so it is stored by column or by row.',
      ],
      [
        { name: 'Access matrix', text: 'subjects as rows, objects as columns, access rights in the cells.', mat: BLUE, tall: 80 },
        {
          name: 'ACL',
          text: 'access control list: for each object, the subjects and their rights. One column of the matrix.',
          mat: TEAL,
          tall: 80,
        },
        {
          name: 'Capability',
          text: 'capability ticket: for each subject, the objects and rights it holds. One row of the matrix.',
          mat: AMBER,
          tall: 80,
        },
      ],
    ),
    step(
      'Simple security property',
      (s) =>
        `Bell-LaPadula, no read up: a subject may read an object only if its clearance dominates the object’s classification. You are cleared to "${LEV[+s.me]}".`,
      ['Bell-LaPadula model, multilevel security.', 'Simple security property: no read up.'],
      3,
      floors('read'),
      () => slab(-300, -170, 600, 340),
    ),
    step(
      'The *-property',
      (s) =>
        `No write down: from "${LEV[+s.me]}" you may write only to the same level or higher. Otherwise a process could copy classified data to a lower level.`,
      ['*-property (star property): no write down.', 'Biba is the opposite model, for integrity: no read down, no write up.'],
      3,
      floors('write'),
      () => slab(-300, -170, 600, 340),
    ),
    beat(
      TROJ,
      'Trojan horse attack',
      'Alice runs Eve’s program, which has a hidden function. It runs with Alice’s rights, reads her sensitive file, and copies it to a file Eve can read. Discretionary control allows this.',
      ['A Trojan horse runs with the rights of the person who runs it.', 'So ordinary file permissions cannot stop it.'],
      {
        send: [
          ['E', 'T', 'msg:Useful program'],
          ['A', 'T', 'lock:Secret file'],
          ['T', 'E', 'bad:Copy of secret'],
        ],
      },
    ),
    beat(
      { ...TROJ, T: ['Reference monitor', NAVY, -40, -170] },
      'Reference monitor',
      'It mediates every access and enforces the multilevel rules, whatever the file permissions say. The Trojan’s write to a lower level is refused.',
      [
        'Reference monitor: complete mediation, isolation, verifiability.',
        'A system that can prove all three is a trusted system.',
        'Common Criteria rate products from EAL1 to EAL7.',
      ],
      {
        send: [
          ['A', 'T', 'bad:Write to public file?'],
          ['T', 'A', 'red:Refused'],
        ],
      },
    ),
  ],
};
export default lesson;
