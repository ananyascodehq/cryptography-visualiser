import type { Lesson } from '../../course/lesson.ts';
import { AMBER, BLUE, CORAL, TEAL } from '../../draw/props.ts';
import { pillars } from '../../draw/scenes/pillars.ts';

const TOP = [
  ['Broken access control', 'people can reach things they should not. Cure: deny by default, and check on the server.'],
  ['Misconfiguration', 'default passwords and open settings. Cure: harden, and remove what you do not use.'],
  ['Supply chain', 'a library or build tool you depend on is bad or old. Cure: track and update them.'],
  ['Crypto failures', 'secrets stored or sent without good encryption. Cure: TLS, strong ciphers, salted hashes.'],
  ['Injection', 'input is run as a command. Cure: parameterised queries.'],
  ['Insecure design', 'the plan itself is unsafe. Cure: think like an attacker before you build.'],
  ['Login failures', 'weak passwords or sessions. Cure: a second factor, and limits on guesses.'],
  ['Integrity failures', 'updates or data are trusted unchecked. Cure: check signatures.'],
  ['Logging and alerting', 'nobody notices the attack. Cure: log it, and raise an alarm.'],
  ['Bad error handling', 'the program behaves badly when something goes wrong. Cure: plan for errors, fail safe.'],
];

const lesson: Lesson = {
  start: { pick: '-' },
  steps: [
    pillars(
      'OWASP Top 10',
      'A ranking of the most critical web application security risks, based on real vulnerability data. This is the 2025 edition. Click each one.',
      [
        'OWASP = Open Worldwide Application Security Project.',
        '2025: A01 Broken Access Control, A02 Security Misconfiguration, A03 Software Supply Chain Failures, A04 Cryptographic Failures, A05 Injection.',
        'A06 Insecure Design, A07 Authentication Failures, A08 Software or Data Integrity Failures, A09 Security Logging and Alerting Failures, A10 Mishandling of Exceptional Conditions.',
        'Older books show the 2021 or 2017 list, where the order is different.',
      ],
      TOP.map(([name, text], i) => ({
        name: String(i + 1),
        text: `${name}. ${text[0].toUpperCase()}${text.slice(1)}`,
        mat: i < 3 ? CORAL : i < 6 ? AMBER : BLUE,
        tall: 140 - i * 12,
      })),
    ),
    pillars(
      'CWE/SANS Top 25',
      'A ranking of specific software weaknesses, each with a CWE identifier. The original lists fall into three groups. Click each one.',
      [
        'CWE/SANS Top 25 Most Dangerous Software Errors. CWE = Common Weakness Enumeration, run by MITRE.',
        'In the 2025 list, cross-site scripting is first, then SQL injection and CSRF.',
        'The three groups come from the 2009 to 2011 CWE/SANS lists.',
      ],
      [
        {
          name: 'Interaction',
          text: 'insecure interaction between components: SQL injection, cross-site scripting, CSRF.',
          mat: CORAL,
          tall: 90,
        },
        {
          name: 'Resources',
          text: 'risky resource management: buffer overflow, path traversal, unchecked downloads.',
          mat: AMBER,
          tall: 90,
        },
        { name: 'Defences', text: 'porous defences: missing login checks, hard-coded passwords, weak encryption.', mat: BLUE, tall: 90 },
      ],
      'grp',
    ),
    pillars(
      'How they differ',
      'One lists categories of risk for web applications, the other lists concrete coding errors in any software. Click each one.',
      [
        'OWASP Top 10: risk categories, for web applications, for awareness.',
        'CWE/SANS Top 25: specific weaknesses, for all software, for developers and testers.',
        'Both are updated every few years or yearly, using real vulnerability data.',
      ],
      [
        { name: 'OWASP', text: 'ten kinds of risk for web apps. Good for planning and teaching.', mat: BLUE, tall: 90 },
        { name: 'SANS / CWE', text: '25 exact coding mistakes in any software. Good for reviewing code.', mat: TEAL, tall: 90 },
      ],
      'cmp',
    ),
  ],
};
export default lesson;
