import type { Lesson } from '../../course/lesson.ts';
import { floor, FLOOR_CAM } from '../../draw/common.ts';
import { AMBER, BLUE, clamp, CORAL, NAVY, tag, TEAL, WHITE } from '../../draw/props.ts';
import { boardFloor, look } from '../../draw/scenes/board.ts';
import { beat } from '../../draw/scenes/people.ts';
import { pillars } from '../../draw/scenes/pillars.ts';
import { step } from '../../draw/scenes/step.ts';
import { strip } from '../../draw/scenes/strip.ts';

const NAMES: Record<string, string> = { ok: 'Priya', long: 'AAAAAAAAAAAA', sql: "' OR '1'='1" };

export const memory = (text: string) => {
  const m: string[] = [...'········ret!'];
  [...text].forEach((c, i) => {
    if (i < m.length) m[i] = c;
  });
  return m;
};

const lesson: Lesson = {
  start: { n: 'long', pick: '-' },
  inputs: [{ name: 'n', label: 'Someone types', options: () => Object.entries(NAMES).map(([k, v]) => [k, v]) }],
  steps: [
    step(
      'Buffer overflow',
      (s) => {
        const over = NAMES[s.n].length > 8;
        return `An 8-byte stack buffer receives ${NAMES[s.n].length} bytes with no bounds check. ${over ? 'The excess overwrites the saved return address, so the attacker controls where the function returns to.' : 'It fits, so the saved return address is intact.'}`;
      },
      [
        'Buffer overflow. In C: gets, strcpy and sprintf do not check the length.',
        'Cure: check lengths, use fgets or strncpy or a safe language.',
        'System defences: stack canary, non-executable memory, random addresses (ASLR).',
      ],
      3.6,
      (t, s) => {
        const k = Math.floor(clamp((t - 0.4) / 2.4) * NAMES[s.n].length + 0.001),
          m = memory(NAMES[s.n].slice(0, k));
        return {
          cam: FLOOR_CAM,
          art:
            strip(m, 0, 0, (i) => (i < k ? (i > 7 ? CORAL : AMBER) : i > 7 ? NAVY : WHITE), { w: 46 }) +
            tag([-105, -70, 10], '8-byte buffer', { size: 17 }) +
            tag([210, -70, 10], 'Return address', { size: 17 }),
        };
      },
      floor,
    ),
    step(
      'SQL injection',
      (s) =>
        s.n === 'sql'
          ? 'The input closes the string and adds OR 1 = 1, which is always true. The query now returns every row in the table.'
          : 'The query is built by joining strings, so input becomes part of the SQL code. A normal name works. Try the last option.',
      [
        'SQL injection.',
        'Cure: parameterised queries (prepared statements), so input is never treated as code.',
        'Also: check input, and give the database account few rights.',
      ],
      2.6,
      (t, s) =>
        look(
          [
            ['SELECT * FROM users'],
            ["WHERE name = '" + (t > 1 ? NAMES[s.n] : '') + "'"],
            ['returns: ' + (t < 1.8 ? '' : s.n === 'sql' ? 'EVERY USER' : s.n === 'ok' ? '1 user' : '0 users')],
          ],
          { w: [460], h: 54, size: 24, hi: (r) => (r === 2 && t > 1.8 ? (s.n === 'sql' ? CORAL : TEAL) : r === 1 ? BLUE : null) },
        ),
      boardFloor,
    ),
    beat(
      { E: ['Eve', CORAL, -290, -60], S: ['Website', NAVY, -40, -170], V: ['Visitor', BLUE, 215, -60] },
      'Cross-site scripting (XSS)',
      'The site stores Eve’s comment and serves it without escaping. The script runs in each visitor’s browser with the site’s privileges and can steal session cookies.',
      [
        'Cross-site scripting (XSS). Stored, reflected and DOM-based.',
        'Cure: escape output, so that < is shown as text. Use a content security policy.',
        'CSRF is different: it makes your browser send a request you did not intend. Cure: secret tokens in forms.',
      ],
      {
        send: [
          ['E', 'S', 'bad:Comment + script'],
          ['S', 'V', 'bad:Page with script'],
          ['V', 'E', 'shared:Login cookie'],
        ],
      },
    ),
    pillars(
      'Secure design principles',
      'Saltzer and Schroeder’s principles, plus input validation and patching, prevent most common flaws. Click each one.',
      [
        'Saltzer and Schroeder’s design principles, 1975: least privilege, fail-safe defaults, complete mediation, economy of mechanism, open design.',
        'Test with code review, static analysis and fuzzing.',
      ],
      [
        { name: 'Validate input', text: 'check everything that comes from outside: type, length and range.', mat: BLUE, tall: 80 },
        { name: 'Least privilege', text: 'give each process only the rights its task requires.', mat: TEAL, tall: 80 },
        { name: 'Fail safe', text: 'fail-safe defaults: base access on permission, and deny when something fails.', mat: AMBER, tall: 80 },
        { name: 'Economy', text: 'economy of mechanism: a small, simple design can be reviewed.', mat: BLUE, tall: 80 },
        { name: 'Patch', text: 'fix known vulnerabilities quickly, in libraries too.', mat: TEAL, tall: 80 },
      ],
    ),
  ],
};
export default lesson;
