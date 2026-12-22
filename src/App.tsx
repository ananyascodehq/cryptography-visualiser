import { useEffect, useState } from 'react';
import { COURSE, entry, UNITS } from './course/course.ts';
import { PRACTICE } from './practice/list.ts';
import { Home } from './pages/Home.tsx';
import { Intro } from './pages/Intro.tsx';
import { Player } from './pages/Player.tsx';
import { Practice, PracticeList } from './pages/Practice.tsx';
import { Revise } from './pages/Revise.tsx';
import { Terms } from './pages/Terms.tsx';
import { Contents } from './ui/Contents.tsx';
import { TermBubble } from './ui/TermBubble.tsx';

const NAME = 'Cryptography, one move at a time';

const PAGES: Record<string, string> = { terms: 'Full forms', practice: 'Practice', revise: 'Revision' };

/*
 * Addresses: #/ is the course, #/terms the full forms, #/practice the
 * practice problems, #/practice/rsa one of them, #/revise/2 the revision sheet of unit 2, #/des a lesson's introduction,
 * #/des/after the same just after finishing the lesson before it, and #/des/3 its third step.
 */
function useHash() {
  const [hash, set] = useState(location.hash);
  useEffect(() => {
    const read = () => set(location.hash);
    addEventListener('hashchange', read);
    return () => removeEventListener('hashchange', read);
  }, []);
  return hash;
}

export function App() {
  const [, id = '', part] = useHash().split('/'),
    lesson = entry(id),
    step = Number(part) || 0;
  useEffect(() => {
    if (step < 1) scrollTo(0, 0);
    document.title = [lesson?.title ?? PAGES[id], NAME].filter(Boolean).join(' | ');
  }, [id, step < 1, !lesson && part]);

  const page = () => {
    if (id === 'terms') return <Terms />;
    if (id === 'practice') return part && PRACTICE[part] ? <Practice key={part} of={entry(part)!} /> : <PracticeList />;
    if (id === 'revise') return <Revise key={part} unit={UNITS[Number(part)] && Number(part) > 0 ? Number(part) : 1} />;
    if (!lesson) return <Home />;
    if (step < 1) return <Intro key={id} lesson={lesson} from={part === 'after' ? COURSE[lesson.index - 1] : undefined} />;
    return <Player key={id} entry={lesson} step={step} />;
  };
  return (
    <>
      {page()}
      <Contents here={lesson} />
      <TermBubble />
    </>
  );
}
