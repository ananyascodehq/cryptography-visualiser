/** Text between ‹ and › is a formula. */
export interface Part {
  ask: string;
  /** Letters, bits, one of the choices, or one or more whole numbers such as "4, 11". */
  answer: string;
  kind: 'numbers' | 'letters' | 'bits' | 'choice';
  choices?: string[];
  /** The rule to use, shown after a wrong answer. */
  hint: string;
  /** The rule with this problem's numbers in it. */
  work: string;
  /** Answers are taken modulo this. */
  mod?: number;
  table?: Table;
}
export interface Table {
  name: string;
  rows: (string | number)[][];
}
export interface Problem {
  given: string;
  tables?: Table[];
  parts: Part[];
}
/** Gives a whole number from 0 to n − 1. */
export type Pick = (n: number) => number;

const integers = (s: string) => (s.replace(/[−–]/g, '-').match(/-?\d+/g) ?? []).map(Number);

/** Spaces, commas, brackets and letter case do not matter. */
export function check(part: Part, typed: string): 'right' | 'wrong' | 'reduce' {
  if (part.kind === 'choice') return typed === part.answer ? 'right' : 'wrong';
  if (part.kind === 'letters') return typed.toUpperCase().replace(/[^A-Z]/g, '') === part.answer ? 'right' : 'wrong';
  if (part.kind === 'bits') return typed.replace(/\D/g, '') === part.answer ? 'right' : 'wrong';
  const want = integers(part.answer),
    got = integers(typed),
    { mod } = part;
  if (got.length !== want.length) return 'wrong';
  if (got.every((v, i) => v === want[i])) return 'right';
  return mod && got.every((v, i) => (v - want[i]) % mod === 0) ? 'reduce' : 'wrong';
}

/* building blocks for the problems */
export const number = (ask: string, answer: number | number[], hint: string, work: string, mod?: number): Part => ({
  ask,
  answer: [answer].flat().join(', '),
  kind: 'numbers',
  hint,
  work: work.replace(/-(?=\d)/g, '−'),
  mod,
});
export const letters = (ask: string, answer: string, hint: string, work: string): Part => ({ ask, answer, kind: 'letters', hint, work });
export const bits = (ask: string, answer: number[], hint: string, work: string): Part => ({
  ask,
  answer: answer.join(''),
  kind: 'bits',
  hint,
  work,
});
export const oneOf = <T>(pick: Pick, list: readonly T[]) => list[pick(list.length)];
/** A whole number from a to b. */
export const between = (pick: Pick, a: number, b: number) => a + pick(b - a + 1);
