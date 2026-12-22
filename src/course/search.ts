import { COURSE, type Entry } from './course.ts';
import { GUIDE } from './guide.ts';

const plain = (s: string) => s.normalize('NFKD').replace(/[̀-ͯ‹›]/g, '').replace(/[’']/g, '').toLowerCase();
const words = (s: string) =>
  plain(s)
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
const INDEX = COURSE.map((e) => ({
  e,
  title: words(`${e.title} ${e.id}`),
  rest: words(`${GUIDE[e.id].full} ${GUIDE[e.id].what} ${e.section}`),
  no: e.no,
}));

/** Lessons that hold every typed word, title matches first. An empty search finds nothing. */
export function search(text: string): Entry[] {
  if (/^\d\.\d*$/.test(text.trim())) return INDEX.filter((x) => x.no.startsWith(text.trim())).map((x) => x.e);
  const typed = words(text);
  if (!typed.length) return [];
  const starts = (list: string[], w: string) => list.some((x) => x.startsWith(w));
  return INDEX.map((x) => ({ e: x.e, score: typed.reduce((n, w) => n + (starts(x.title, w) ? 3 : starts(x.rest, w) ? 1 : -99), 0) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.e.index - b.e.index)
    .map((x) => x.e);
}
