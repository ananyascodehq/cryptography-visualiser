import type { Lesson } from '../../course/lesson.ts';
import { BLUE, CORAL, TEAL } from '../../draw/props.ts';
import { beat, type Cast } from '../../draw/scenes/people.ts';

const P: Cast = { A: ['Alice', BLUE, -290, -60], B: ['Bob', TEAL, 215, -60], E: ['Eve', CORAL, -40, 40] };

const lesson: Lesson = {
  steps: [
    beat(
      P,
      'Release of message contents',
      'Eve reads the traffic between Alice and Bob without changing it. This is a passive attack, so neither side sees any sign of it.',
      ['Passive attack 1: release of message contents.', 'Passive attacks are hard to detect, so we prevent them. The cure is encryption.'],
      {
        send: [
          ['A', 'B', 'msg:Pay 100'],
          ['A', 'E', 'bad:Copy: Pay 100'],
        ],
      },
    ),
    beat(
      P,
      'Traffic analysis',
      'The contents are now encrypted. Eve still learns who talks to whom, when, how often and how much. Encryption alone does not hide that metadata.',
      ['Passive attack 2: traffic analysis.', 'Encryption hides the contents but not the pattern.'],
      {
        send: [
          ['A', 'B', 'lock:'],
          ['A', 'B', 'lock:'],
          ['A', 'E', 'num:2 messages, 9 pm'],
        ],
      },
    ),
    beat(
      P,
      'Masquerade',
      'Eve sends a message claiming to be Alice. Without authentication, Bob cannot tell. This is the first active attack.',
      ['Active attack 1: masquerade.', 'Active attacks are hard to prevent, so we detect them and recover.', 'The cure is authentication.'],
      { send: [['E', 'B', 'bad:Pay Eve. From Alice']], dim: ['A'] },
    ),
    beat(
      P,
      'Replay',
      'Eve captures a valid message and sends it again. Its MAC or signature still verifies, so Bob needs proof of freshness as well: a nonce, time stamp or sequence number.',
      ['Active attack 2: replay.', 'The cure: a sequence number, a time stamp, or a random number used once (a nonce).'],
      {
        send: [
          ['A', 'B', 'msg:Pay 100'],
          ['A', 'E', 'bad:Copy'],
          ['E', 'B', 'bad:Pay 100, again'],
        ],
      },
    ),
    beat(
      P,
      'Modification of messages',
      'Eve intercepts a message, alters, delays or reorders it, then forwards it. An integrity check has to detect this.',
      ['Active attack 3: modification of messages.', 'The cure: a hash, a MAC or a signature.'],
      {
        send: [
          ['A', 'E', 'msg:Pay Bob 100'],
          ['E', 'B', 'bad:Pay Eve 100'],
        ],
      },
    ),
    beat(
      P,
      'Denial of service',
      'Eve exhausts Bob’s bandwidth, memory or CPU so real requests fail. Cryptography cannot prevent this one by itself.',
      [
        'Active attack 4: denial of service.',
        'Passive: contents, traffic analysis. Active: masquerade, replay, modification, denial of service. This is a very common exam question.',
      ],
      {
        send: [
          ['E', 'B', 'bad:Junk'],
          ['E', 'B', 'bad:Junk'],
          ['E', 'B', 'bad:Junk'],
        ],
        dim: ['A'],
      },
    ),
  ],
};
export default lesson;
