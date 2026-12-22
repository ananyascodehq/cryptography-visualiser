import type { Lesson } from '../../course/lesson.ts';
import { ALICE_BOB } from '../../draw/common.ts';
import { AMBER, BLUE, CORAL, NAVY, TEAL } from '../../draw/props.ts';
import { beat } from '../../draw/scenes/people.ts';
import { pillars } from '../../draw/scenes/pillars.ts';

const lesson: Lesson = {
  start: { pick: '-' },
  steps: [
    beat(
      { ...ALICE_BOB, S: ['Mail server', NAVY, -120, -165], R: ['Mail server', NAVY, 95, -165] },
      'Store and forward',
      'A message moves through several mail transfer agents over SMTP and is stored at each. Without end-to-end protection, every relay can read and change it.',
      ['Mail user agent (your app), mail transfer agent (the servers).', 'Protocols: SMTP to send, POP3 or IMAP to collect.'],
      {
        send: [
          ['A', 'S', 'msg:Hello'],
          ['S', 'R', 'msg:Hello'],
          ['R', 'B', 'msg:Hello'],
        ],
      },
    ),
    pillars(
      'Threats to e-mail',
      'Basic SMTP has no authentication, integrity or confidentiality. Click each threat.',
      ['Also: denial of service by mail bombing, and changed or replayed messages.'],
      [
        { name: 'Disclosure', text: 'any server or network on the way can read it.', mat: CORAL, tall: 80 },
        { name: 'Modification', text: 'any relay can alter the message in transit.', mat: CORAL, tall: 80 },
        { name: 'Spoofing', text: 'the "From" line can say anything. Nothing checks it.', mat: CORAL, tall: 80 },
        { name: 'Phishing', text: 'a fake message that tricks you into giving a password.', mat: AMBER, tall: 80 },
        { name: 'Malware', text: 'viruses and worms arrive as attachments.', mat: AMBER, tall: 80 },
        { name: 'Spam', text: 'floods of unwanted mail.', mat: AMBER, tall: 80 },
      ],
    ),
    pillars(
      'Security services for e-mail',
      'Because delivery is one-way and stored, e-mail needs services that online protocols do not. Click each one.',
      [
        'Kaufman, Perlman and Speciner also list: proof of submission, proof of delivery, message flow confidentiality, anonymity, containment, audit, accounting, self-destruct, message sequence integrity.',
      ],
      [
        { name: 'Privacy', text: 'only the right person can read it.', mat: BLUE, tall: 80 },
        { name: 'Authentication', text: 'you know who sent it.', mat: TEAL, tall: 80 },
        { name: 'Integrity', text: 'you know it was not changed.', mat: TEAL, tall: 80 },
        { name: 'Non-repudiation', text: 'the sender cannot deny it later.', mat: AMBER, tall: 80 },
        { name: 'Proof of delivery', text: 'the sender knows it arrived.', mat: AMBER, tall: 80 },
      ],
      'svc',
    ),
  ],
};
export default lesson;
