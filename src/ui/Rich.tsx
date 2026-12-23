import { memo } from 'react';
import { TERMS } from '../course/guide.ts';
import { mathml, norm, split } from '../draw/notation.ts';

/** A lone letter in prose is a variable: x, n, K. */
const VAR = /(?<![\w’'\-/.])([b-zKMN])(?![\w’'\-/]|\.\w)/;
const TERM = new RegExp(
  `(?<!\\w)(${Object.keys(TERMS)
    .sort((a, b) => b.length - a.length)
    .join('|')})(?=s?(?!\\w))`,
);

export const Formula = ({ of, tail }: { of: string; tail?: string }) => (
  <span
    className="math"
    data-copy={norm(of).replace(/\{(\w)\}/g, '$1') + (tail ?? '')}
    dangerouslySetInnerHTML={{ __html: mathml(of, tail) }}
  />
);

/** `afterTerm`: the text follows an abbreviation, so a first s is its plural and not a variable. */
const variables = (s: string, afterTerm: boolean) =>
  s.split(VAR).map((w, i, all) => (i % 2 && !(afterTerm && i === 1 && w === 's' && !all[0]) ? <Formula key={i} of={w} /> : w));

interface Props {
  text: string;
  /** find formulas even where ‹ › do not mark them */ notes?: boolean;
  /** let abbreviations be clicked */ terms?: boolean;
}

/** Lesson text: formulas as real notation, and the first use of each abbreviation as a button that spells it out. */
export const Rich = memo(({ text, notes, terms = true }: Props) => {
  const seen = new Set<string>();
  const words = (s: string) =>
    s.split(TERM).map((w, i) => {
      if (!(i % 2) || !terms || seen.has(w)) return <span key={i}>{variables(w, i > 0)}</span>;
      seen.add(w);
      return (
        <button key={i} className="term" data-term={w}>
          {w}
        </button>
      );
    });
  const parts = notes || text.includes('‹') ? split(text) : [{ math: false, s: text }];
  // a full stop after a formula stays on the formula's line
  const tail = (i: number) => parts[i]?.s.match(/^[.,:;)]+/)?.[0] ?? '';
  return parts.map((p, i) =>
    p.math ? <Formula key={i} of={p.s} tail={tail(i + 1)} /> : <span key={i}>{words(i ? p.s.slice(tail(i).length) : p.s)}</span>,
  );
});
