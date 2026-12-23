import type { Lesson } from '../../course/lesson.ts';
import { AMBER, block, BLUE, CORAL, ease, fit, NAVY, slab, type Spot, stack, tag, TEAL, WHITE } from '../../draw/props.ts';
import { beat, type Cast } from '../../draw/scenes/people.ts';
import { step } from '../../draw/scenes/step.ts';

const T: Cast = {
  A: ['Alice', BLUE, -290, -40],
  B: ['Bob', TEAL, 215, -40],
  T: ['Trusted third party', NAVY, -40, -170],
  E: ['Eve', CORAL, -40, 60],
};

const lesson: Lesson = {
  steps: [
    beat(
      T,
      'Distribute the secret',
      'A trusted third party gives both principals a shared secret and keeps it from the opponent. Key distribution is often the hardest part of a real system.',
      ['The trusted third party may hand out keys or settle arguments.'],
      {
        send: [
          ['T', 'A', 'shared:Secret key'],
          ['T', 'B', 'shared:Secret key'],
        ],
      },
    ),
    beat(
      T,
      'Transform the message',
      'Alice changes the message in a way that depends on the secret, for example by encrypting it. The opponent on the channel sees only the result.',
      ['Every security technique has two parts: a transformation of the message, and a secret shared by the two sides.'],
      {
        hold: { A: ['shared:Secret key'], B: ['shared:Secret key'] },
        send: [
          ['A', 'B', 'lock:Ciphertext'],
          ['A', 'E', 'lock:Ciphertext'],
        ],
        dim: ['T'],
      },
    ),
    beat(
      T,
      'Reverse the transformation',
      'Bob has the same secret, so he can undo the change and read the message. Every protocol in Units 2 to 5 is a version of this picture.',
      [
        'Four tasks for any design:',
        '1. Design the algorithm.',
        '2. Generate the secret.',
        '3. Find a way to share the secret.',
        '4. Choose a protocol that uses both.',
      ],
      { hold: { A: ['shared:Secret key'], B: ['shared:Secret key', 'msg:Meet at noon'], E: ['lock:Ciphertext'] }, dim: ['T'] },
    ),
    step(
      'Network access security',
      'Some threats target the system, not the message. A gatekeeper (login, firewall) controls entry, and internal monitoring catches what gets past it.',
      [
        'This is the network access security model.',
        'Gatekeeper: passwords, screening for worms and viruses.',
        'Second line of defence: internal controls that monitor activity.',
      ],
      3.6,
      (t) => {
        const u = ease(t, 0.5, 1.1),
          v = ease(t, 2, 1),
          at: [Spot, string][] = [];
        for (let i = -3; i <= 3; i++) if (i) at.push([[0, i * 46], block([0, i * 46], '', WHITE, { w: 44, h: 60 })]);
        at.push([[-10, 0], block([0, 0, u * 0], '', AMBER, { w: 20, d: 40, h: 60 - v * 56 })]);
        at.push([[150, -40], block([150, -40], 'Data', TEAL, { w: 80 })], [[150, 70], block([150, 70], 'Files', TEAL, { w: 80 })]);
        at.push(
          [[-230 + u * 130 + v * 160, 0], block([-230 + u * 130 + v * 160, 0], 'User', BLUE, { w: 56 })],
          [[-120, 110], block([-230 + u * 120, 110], 'Worm', CORAL, { w: 56 })],
        );
        return { cam: fit(-280, -180, 520, 360, 40), art: stack(at) + tag([0, -20, 130], v > 0.1 ? 'Authenticated' : 'Gatekeeper') };
      },
      () => slab(-280, -180, 520, 360),
    ),
  ],
};
export default lesson;
