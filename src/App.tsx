import { useEffect, useState } from 'react';
import { COURSE, entry } from './course/course.ts';
import { Home } from './pages/Home.tsx';
import { Intro } from './pages/Intro.tsx';
import { Player } from './pages/Player.tsx';
import { Terms } from './pages/Terms.tsx';
import { Contents } from './ui/Contents.tsx';
import { TermBubble } from './ui/TermBubble.tsx';

const NAME = 'Cryptography, one move at a time';

/*
 * Addresses: #/ is the course, #/terms the full forms, #/des a lesson's introduction,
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
    document.title = lesson ? `${lesson.title} | ${NAME}` : id === 'terms' ? `Full forms | ${NAME}` : NAME;
  }, [id, step < 1]);

  const page = () => {
    if (id === 'terms') return <Terms />;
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
