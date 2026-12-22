import { columns, hill2, letterAt, letterIndex, pairs, playfair, rails, square, vigenere } from '../crypto/classical.ts';
import { mod } from '../crypto/curve.ts';
import { gcd, inv } from '../crypto/numbers.ts';
import { range } from '../lib/range.ts';
import { between, letters, number, oneOf, type Pick, type Problem } from './problem.ts';

const WORDS = ['BALLOON', 'NETWORK', 'FIREWALL', 'ATTACK', 'SECURITY', 'MESSAGE', 'PASSWORD', 'HELLO', 'PROTOCOL', 'COMMITTEE'];
const KEYS = ['MONARCHY', 'CIPHER', 'KEYWORD', 'PLAYFAIR', 'GUARD', 'OCTOBER'];
/** The Playfair square keeps I and J in one cell, and never repeats a key letter. */
const squareRows = (q: string[]) => range(5).map((r) => q.slice(r * 5, r * 5 + 5).map((c) => (c === 'I' ? 'I/J' : c)));

export function playfairProblem(pick: Pick): Problem {
  const key = oneOf(pick, KEYS),
    word = oneOf(pick, WORDS),
    q = square(key.replaceAll('J', 'I')),
    ps = pairs(word);
  const where = (p: string) => {
    const [a, b] = [...p].map((c) => q.indexOf(c));
    return Math.floor(a / 5) === Math.floor(b / 5)
      ? 'the same row, so take the letters to the right'
      : a % 5 === b % 5
        ? 'the same column, so take the letters below'
        : 'a rectangle, so each letter keeps its row and takes the other’s column';
  };
  return {
    given: `Encrypt ${word} with the Playfair cipher and the keyword ${key}. I and J share a cell, and X is the filler.`,
    parts: [
      {
        ...letters(
          'Fill the 5 by 5 square. What are its first two rows? Write I for the shared cell.',
          q.slice(0, 10).join(''),
          'Write the keyword without repeated letters, then the rest of the alphabet.',
          `The square starts with ${[...new Set(key)].join('')}.`,
        ),
        table: { name: 'The square', rows: squareRows(q) },
      },
      letters(
        'Split the plaintext into pairs.',
        ps.join(''),
        'Put X between two equal letters in one pair, and after a last single letter.',
        ps.join(' '),
      ),
      ...ps.map((p) =>
        letters(
          `Encrypt the pair ${p}.`,
          playfair(q, p),
          'Same row: take the letter to the right. Same column: take the letter below. Otherwise: own row, other’s column.',
          `${p[0]} and ${p[1]} are in ${where(p)}: ${playfair(q, p)}.`,
        ),
      ),
    ],
  };
}

export function hillProblem(pick: Pick): Problem {
  let k: number[][], det: number;
  do {
    k = range(2).map(() => range(2).map(() => between(pick, 1, 25)));
    det = mod(k[0][0] * k[1][1] - k[0][1] * k[1][0], 26);
  } while (gcd(det, 26) !== 1 || det === 1);
  const text = oneOf(pick, ['HI', 'GO', 'UP', 'ME', 'TO', 'HE', 'IT', 'ON']),
    p = [...text].map(letterIndex),
    c = hill2(p, k),
    di = inv(det, 26);
  const [[a, b], [d, e]] = k,
    back = [
      [di * e, -di * b],
      [-di * d, di * a],
    ].map((r) => r.map((v) => mod(v, 26)));
  return {
    given: `Encrypt ${text} with the Hill cipher ‹C = PK mod 26›, where P is a row vector and A = 0. Then find the matrix that decrypts.`,
    tables: [{ name: 'Key K', rows: k }],
    parts: [
      number('Write the plaintext as two numbers.', p, 'A = 0, B = 1, up to Z = 25.', `${text[0]} = ${p[0]} and ${text[1]} = ${p[1]}.`),
      number(
        'Find the ciphertext as two numbers.',
        c,
        '‹C_1 = P_1 k_{11} + P_2 k_{21}› and ‹C_2 = P_1 k_{12} + P_2 k_{22}›, both mod 26.',
        `‹C_1 = ${p[0]} × ${a} + ${p[1]} × ${d} = ${p[0] * a + p[1] * d}› and ‹C_2 = ${p[0]} × ${b} + ${p[1]} × ${e} = ${p[0] * b + p[1] * e}›. Mod 26 they are ${c.join(' and ')}, or ${c.map(letterAt).join('')}.`,
        26,
      ),
      number(
        'Find ‹det K mod 26›.',
        det,
        '‹det K = k_{11} k_{22} − k_{12} k_{21}›.',
        `‹${a} × ${e} − ${b} × ${d} = ${a * e - b * d} ≡ ${det} (mod 26)›.`,
        26,
      ),
      number(
        'Find the inverse of the determinant mod 26.',
        di,
        'Look for the number that gives 1 mod 26 when multiplied by the determinant.',
        `‹${det} × ${di} = ${det * di} ≡ 1 (mod 26)›.`,
        26,
      ),
      {
        ...number(
          'Find ‹K^{−1} mod 26›. Write its four entries row by row.',
          back.flat(),
          'Swap ‹k_{11}› and ‹k_{22}›, negate the other two, then multiply everything by the inverse of the determinant.',
          `Multiply ${e}, −${b}, −${d} and ${a} by ${di}, then reduce mod 26.`,
          26,
        ),
        table: { name: 'Inverse of K', rows: back },
      },
    ],
  };
}

const sums = (p: string, k: string, sign: 1 | -1) =>
  [...p]
    .map((c, i) => {
      const x = letterIndex(c),
        y = letterIndex(k[i % k.length]);
      return `${c}: ${x} ${sign > 0 ? '+' : '−'} ${y} → ${letterAt(x + sign * y)}`;
    })
    .join(', ');
export function vigenereProblem(pick: Pick): Problem {
  const key = oneOf(pick, ['LEMON', 'DECK', 'BIRD', 'CLOUD', 'TIGER']),
    word = oneOf(pick, WORDS);
  const secret = oneOf(
      pick,
      WORDS.filter((w) => w !== word),
    ),
    c = vigenere(secret, key),
    stream = [...word].map((_, i) => key[i % key.length]).join('');
  return {
    given: `Use the Vigenère cipher with the key ${key}. Encrypt ${word}, then decrypt ${c}.`,
    parts: [
      letters(
        `Write the key stream under ${word}.`,
        stream,
        'Repeat the key until it is as long as the plaintext.',
        `${key} repeated to ${word.length} letters: ${stream}.`,
      ),
      letters(`Encrypt ${word}.`, vigenere(word, key), '‹C_i = (P_i + K_{i mod m}) mod 26›, with A = 0.', `${sums(word, key, 1)}.`),
      letters(`Decrypt ${c}.`, secret, '‹P_i = (C_i − K_{i mod m}) mod 26›.', `${sums(c, key, -1)}.`),
    ],
  };
}

export function transposeProblem(pick: Pick): Problem {
  const text = oneOf(pick, [
      'MEETMEAFTERTHETOGAPARTY',
      'ATTACKPOSTPONEDUNTILTWOAM',
      'SENDTHEKEYBEFOREMIDNIGHT',
      'THEBRIDGEISGUARDEDATNIGHT',
    ]),
    key = oneOf(pick, ['4312567', '31524', '2413', '635142', '52413']),
    depth = between(pick, 2, 3);
  const n = key.length,
    full = text + 'XYZABCDEFG'.slice(0, (n - (text.length % n)) % n),
    order = [...key].map((_, i) => i).sort((a, b) => +key[a] - +key[b]);
  const rows = range(Math.ceil(full.length / n)).map((r) => [...full.slice(r * n, r * n + n)]);
  return {
    given: `Encrypt ${text} twice, each time from the plaintext: with a rail fence of depth ${depth}, then with a row transposition and the key ${[...key].join(' ')}.`,
    parts: [
      letters(
        `Give the rail fence ciphertext, depth ${depth}.`,
        rails(text, depth).join(''),
        'Write the text down and up along the rails, then read the rails from top to bottom.',
        `The rails are ${rails(text, depth).join(', ')}.`,
      ),
      ...(full === text
        ? []
        : [
            letters(
              `Fill the last row with X, Y, Z and so on. Which letters do you add?`,
              full.slice(text.length),
              `The length must be a multiple of ${n}.`,
              `${text.length} letters need ${full.length - text.length} more to reach ${full.length}.`,
            ),
          ]),
      {
        ...letters(
          'Give the row transposition ciphertext.',
          columns(full, key),
          'Write the text in rows under the key. Read the columns in the order 1, 2, 3 and so on.',
          `The columns in key order are ${order.map((c) => rows.map((r) => r[c]).join('')).join(', ')}.`,
        ),
        table: { name: 'Rows under the key', rows: [[...key], ...rows] },
      },
    ],
  };
}
