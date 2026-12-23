import type { Lesson, State } from '../../course/lesson.ts';
import { bytes, sha512, toHexs } from '../../crypto/hashes.ts';
import { AMBER, block, BLUE, CORAL, ease, fit, flat, NAVY, slab, TEAL } from '../../draw/props.ts';
import { calc, match } from '../../draw/scenes/board.ts';
import { beat } from '../../draw/scenes/people.ts';
import { pillars } from '../../draw/scenes/pillars.ts';
import { step } from '../../draw/scenes/step.ts';

const LOGINS = [3, 5, 4, 6, 2, 5, 4, 7, 5, 19, 24, 6];

const L = (s: State) => +s.th;

export const bayes = (hit: number, falseAlarm: number, bad: number) => (hit * bad) / (hit * bad + falseAlarm * (1 - bad));

const lesson: Lesson = {
  start: { th: '12', pick: '-' },
  inputs: [{ name: 'th', label: 'Alarm above', options: () => ['4', '12', '22'].map((v) => [v, v]) }],
  steps: [
    pillars(
      'Classes of intruder',
      'Prevention fails sometimes, so detection is the second line of defence. Click each class.',
      [
        'Masquerader: usually an outsider. Misfeasor: usually an insider. Clandestine user: either.',
        'Why detect: act early, frighten off attackers, learn how they work.',
      ],
      [
        { name: 'Masquerader', text: 'an unauthorised user who exploits a legitimate account.', mat: CORAL, tall: 90 },
        {
          name: 'Misfeasor',
          text: 'a legitimate user who accesses resources without authorisation, or misuses privileges.',
          mat: AMBER,
          tall: 90,
        },
        { name: 'Clandestine', text: 'seizes supervisory control to evade auditing and access controls.', mat: NAVY, tall: 90 },
      ],
      'who',
    ),
    step(
      'Threshold detection',
      (s) => {
        const n = LOGINS.filter((v) => v > L(s)).length;
        return `Failed logins per hour, with an alarm above ${s.th}. It fires ${n} times. ${L(s) < 6 ? 'Too low: normal hours cause false positives.' : L(s) > 20 ? 'Too high: an attack is missed, a false negative.' : 'Here it catches both attacks with no false positive.'}`;
      },
      [
        'Statistical anomaly detection: threshold (counts of events) or profile based (compare with this user’s past).',
        'Too low: false positives. Too high: false negatives.',
        'Audit records: subject, action, object, exception, resource use, time stamp.',
      ],
      3,
      (t, s) => ({
        cam: fit(-340, -90, 680, 190, 130),
        art: LOGINS.map(
          (v, i) =>
            block([(i - 5.5) * 54, 0], '', v > L(s) && t > 1.9 ? CORAL : BLUE, {
              w: 44,
              h: Math.max(1, v * 5 * ease(t, 0.2 + i * 0.1, 0.5)),
            }) + flat((i - 5.5) * 54, 44, 0, 18, String(v)),
        ).join(''),
      }),
      () => slab(-340, -90, 680, 190),
    ),
    pillars(
      'Anomaly and rule-based detection',
      'Anomaly detection models normal behaviour. Rule-based detection models attacks. Click each one.',
      [
        'Anomaly: finds outsiders and new attacks, but gives more false alarms.',
        'Rule based: anomaly rules from past use, or penetration identification with rules written by experts.',
      ],
      [
        { name: 'Anomaly', text: 'statistical tests compare current behaviour with a profile of past behaviour.', mat: AMBER, tall: 90 },
        { name: 'Rule based', text: 'rules describe known attack patterns or sequences of events.', mat: BLUE, tall: 90 },
      ],
    ),
    calc(
      'The base-rate fallacy',
      () =>
        `Take 99% detection, 1% false positives, and 1 attack per 1000 events. The chance that an alarm is a real attack, ‹P(attack | alarm)›, is only ${Math.round(bayes(0.99, 0.01, 0.001) * 100)}%, because benign events dominate.`,
      [
        'This is the base-rate fallacy.',
        'Out of 100 000: 100 attacks give 99 alarms. 99 900 normal ones give 999 alarms.',
        '‹99/(99 + 999) = 0.09›.',
      ],
      () => [
        ['connections', '100000', 'given'],
        ['attacks', '100', 'given'],
        ['true alarms', '99', ''],
        ['false alarms', '999', ''],
        ['P(attack | alarm)', '9%', 'answer'],
      ],
    ),
    beat(
      { A: ['Attacker', CORAL, -290, -60], H: ['Honeypot', AMBER, -40, -170], S: ['Real server', TEAL, 215, -60] },
      'Honeypots',
      'A honeypot is a decoy with no legitimate users, so any access to it is suspicious. It draws attackers off and records their methods.',
      [
        'Goals: draw attackers away from real systems, learn about them, keep them busy.',
        'Host-based detection watches one machine. Network-based watches traffic. Distributed joins many agents to one manager.',
      ],
      {
        send: [
          ['A', 'H', 'bad:Break in'],
          ['H', 'A', 'doc:Fake data'],
        ],
      },
    ),
    match(
      'Password storage',
      'Store ‹H(salt ∥ password)› with a random salt per user. Equal passwords then give different hashes, and precomputed tables stop working.',
      [
        'The salt stops duplicate passwords showing, slows down offline guessing, and defeats ready-made tables.',
        'Password rules: teach users, computer-made passwords, check for weak ones after or as they are chosen.',
      ],
      () => [
        ['Ann: salt 7f', toHexs(sha512(bytes('7fsunshine')).out.slice(0, 4))],
        ['Raj: salt 2b', toHexs(sha512(bytes('2bsunshine')).out.slice(0, 4))],
      ],
    ),
  ],
};
export default lesson;
