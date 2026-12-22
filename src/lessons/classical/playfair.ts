import type { Lesson } from '../../course/lesson.ts';
import { pairs, playfair, square } from '../../crypto/classical.ts';
import { AMBER, block, CORAL, ease, fit, slab, type Spot, TEAL, WHITE } from '../../draw/props.ts';
import { step } from '../../draw/scenes/step.ts';
import { C1, T1 } from './shared.ts';

const PQ = square('MONARCHY'),
  pc = (i: number): Spot => [((i % 5) - 2) * 62, (((i / 5) | 0) - 2) * 62];

const PT = () => slab(-190, -190, 380, 380),
  PCAM = fit(-190, -190, 380, 380, 20);

const pfScene = (from: string, t: number) => {
  const to = playfair(PQ, from),
    u = ease(t, 0.8, 0.6),
    v = ease(t, 1.6, 0.6);
  return PQ.map((c, i) => {
    const f = from.includes(c),
      o = to.includes(c);
    return block(pc(i), c === 'I' ? 'I/J' : c, o && v > 0.5 ? TEAL : f && u > 0.5 ? AMBER : WHITE, {
      w: 54,
      h: 22 + (f ? u * 14 : 0) + (o ? v * 14 : 0),
    });
  }).join('');
};

const lesson: Lesson = {
  steps: [
    step(
      'Build the key matrix',
      'Fill a 5 × 5 matrix with the keyword MONARCHY, skipping repeated letters, then the rest of the alphabet. I and J share a cell.',
      ['I and J share one square, so 25 letters fit.', 'Never write a letter twice.'],
      4,
      (t) => ({
        cam: PCAM,
        art: PQ.map((c, i) => {
          const u = ease(t, 0.2 + i * 0.12, 0.5);
          return u ? block([pc(i)[0], pc(i)[1], (1 - u) * 90], c === 'I' ? 'I/J' : c, i < 8 ? AMBER : WHITE, { w: 54, h: 22 }) : '';
        }).join(''),
      }),
      PT,
    ),
    step(
      'Split into digrams',
      'Encrypt two letters at a time. If a pair repeats a letter, insert a filler X: BALLOON becomes BA LX LO ON.',
      ['Add an X at the end if one letter is left over.', 'Working on pairs hides single letter counts: there are 676 possible pairs.'],
      3,
      (t) => ({
        cam: C1,
        art: pairs('BALLOON')
          .flatMap((p, i) =>
            [...p].map((c, j) => {
              const u = ease(t, 0.4 + i * 0.4, 0.6);
              return u ? block([(i - 1.5) * 150 + (j ? 32 : -32), 0, (1 - u) * 80], c, c === 'X' ? CORAL : WHITE, { w: 58 }) : '';
            }),
          )
          .join(''),
      }),
      T1,
    ),
    step(
      'Rule 1: same row',
      'A and R are in the same row, so replace each with the letter to its right, wrapping at the end. AR becomes RM.',
      ['AR becomes RM.', 'Decrypt: take the letter to the left.'],
      2.6,
      (t) => ({ cam: PCAM, art: pfScene('AR', t) }),
      PT,
    ),
    step(
      'Rule 2: same column',
      'M and U are in the same column, so replace each with the letter below, wrapping at the bottom. MU becomes CM.',
      ['MU becomes CM.', 'Decrypt: take the letter above.'],
      2.6,
      (t) => ({ cam: PCAM, art: pfScene('MU', t) }),
      PT,
    ),
    step(
      'Rule 3: rectangle',
      'Otherwise each letter keeps its own row and takes the column of its partner. HS becomes BP. Decryption reverses the direction in rules 1 and 2.',
      ['HS becomes BP.', 'Most pairs follow this rule.', 'Always keep your own row and take the other letter’s column.'],
      2.6,
      (t) => ({ cam: PCAM, art: pfScene('HS', t) }),
      PT,
    ),
  ],
};
export default lesson;
