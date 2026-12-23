import type { Lesson } from '../../course/lesson.ts';
import { AMBER, block, BLUE, clamp, CORAL, dial, flat, TEAL } from '../../draw/props.ts';
import { pillars } from '../../draw/scenes/pillars.ts';
import { step } from '../../draw/scenes/step.ts';
import { BT, SC, SQ, table } from './shared.ts';

const lesson: Lesson = {
  start: { pick: '-' },
  steps: [
    step(
      'Group axioms',
      'Add the numbers 0 to 6 mod 7. You always stay inside the set, brackets do not matter, adding 0 changes nothing, and every number has an opposite. Those four rules make a group. Order does not matter either, so it is abelian.',
      [
        'A group needs: closure, associativity, an identity, and an inverse for every element.',
        'The identity for adding is 0.',
        'If the order does not matter (a + b = b + a), it is an abelian group.',
      ],
      4,
      (t) => {
        const D = dial(0, 0, 190, 7),
          p = t < 2.2 ? clamp((t - 0.5) / 1.4) * 5 : 5 + clamp((t - 2.4) / 1) * 2,
          [x, y] = D.spot(p, 118);
        return {
          cam: SC,
          art:
            D.art +
            block([x, y, 16 + Math.abs(Math.sin(p * Math.PI)) * 14], String(Math.round(p) % 7), t < 2.2 ? AMBER : TEAL, { w: 40 }) +
            flat(0, 0, 16, 26, t < 2.2 ? `0 + ${Math.round(p)}` : '5 + 2 = 0'),
        };
      },
      SQ,
    ),
    pillars(
      'Group to field',
      'Each structure keeps the axioms below it and adds more. Click a step to see what it adds.',
      [
        'Group: A1 to A4. Abelian: adds A5.',
        'Ring: adds M1 closure, M2 associativity, M3 distributive laws, all for ‹×›.',
        'Commutative ring: adds M4, so ‹ab = ba›. Integral domain: adds M5 identity and M6 no zero divisors.',
        'Field: adds M7, an inverse ‹a^{−1}› for every non-zero a.',
      ],
      [
        { name: 'Group', text: 'closure, associativity, identity and inverses under +.', mat: BLUE, tall: 26 },
        { name: 'Abelian', text: 'adds commutativity: a + b = b + a.', mat: BLUE, tall: 50 },
        { name: 'Ring', text: 'adds an associative × that distributes over +.', mat: TEAL, tall: 74 },
        { name: 'Commutative', text: 'adds commutativity of multiplication: ab = ba.', mat: TEAL, tall: 98 },
        { name: 'Domain', text: 'integral domain: adds an identity 1 and has no zero divisors.', mat: CORAL, tall: 122 },
        { name: 'Field', text: 'every non-zero element has a multiplicative inverse.', mat: CORAL, tall: 146 },
      ],
    ),
    step(
      '‹Z_6› is not a field',
      'Look for a 1 in the row for 2. There is none, so nothing times 2 gives 1 mod 6, and 2 has no inverse. Also ‹2 × 3 ≡ 0›, which cannot happen in a field.',
      ['Z6 is a ring but not a field.', '2 and 3 are zero divisors.', 'A number has an inverse mod n only if it is relatively prime to n.'],
      3,
      (t) => ({
        ...table(
          6,
          (a, b) => a * b,
          '×',
          t,
          (v, r, c) => (t < 2 ? null : v === 0 && r && c ? CORAL : v === 1 ? TEAL : null),
        ),
      }),
      BT,
    ),
    step(
      '‹Z_7› is a field',
      'Every non-zero row contains a 1, so every non-zero element has an inverse. ‹Z_p› is a field exactly when p is prime, and is written ‹GF(p)›.',
      [
        'Zp is a field when p is prime. It is written GF(p).',
        'A finite field always has p^n elements, for a prime p.',
        'AES uses GF(2^8). Elliptic curves often use GF(p).',
      ],
      3.2,
      (t) => ({
        ...table(
          7,
          (a, b) => a * b,
          '×',
          t,
          (v) => (t > 2.2 && v === 1 ? TEAL : null),
        ),
      }),
      BT,
    ),
  ],
};
export default lesson;
