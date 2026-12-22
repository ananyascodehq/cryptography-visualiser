import { useEffect, useRef, useState } from 'react';
import { TERMS } from '../course/guide.ts';

/** The bubble that opens above an abbreviation. */
export function TermBubble() {
  const [at, set] = useState<{ word: string; x: number; y: number } | null>(null),
    from = useRef<HTMLElement>(null);
  useEffect(() => {
    const shut = () => {
      from.current = null;
      set(null);
    };
    const click = (e: Event) => {
      const term = (e.target as Element).closest<HTMLElement>('[data-term]');
      if (!term || term === from.current) return shut();
      from.current = term;
      const r = term.getBoundingClientRect();
      set({ word: term.dataset.term!, x: r.left + r.width / 2, y: r.top });
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') shut();
    };
    addEventListener('click', click);
    addEventListener('keydown', key);
    addEventListener('hashchange', shut);
    addEventListener('scroll', shut, true);
    return () => {
      removeEventListener('click', click);
      removeEventListener('keydown', key);
      removeEventListener('hashchange', shut);
      removeEventListener('scroll', shut, true);
    };
  }, []);
  if (!at) return null;
  const width = Math.min(320, innerWidth - 24),
    left = Math.max(12, Math.min(innerWidth - width - 12, at.x - width / 2));
  return (
    <div
      className="spell"
      role="status"
      key={at.word + at.x}
      style={{ width, left, bottom: innerHeight - at.y + 8, transformOrigin: `${at.x - left}px 100%` }}
    >
      <b>{at.word}</b> {TERMS[at.word]}
    </div>
  );
}
