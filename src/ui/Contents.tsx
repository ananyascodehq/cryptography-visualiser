import { type FormEvent, type MouseEvent, useEffect, useRef, useState } from 'react';
import { type Entry, COURSE, UNITS } from '../course/course.ts';
import { finished } from '../course/progress.ts';
import { search } from '../course/search.ts';
import { Icon } from './Icon.tsx';
import { LessonLink } from './LessonLink.tsx';

const OPEN = 'open-contents';
/** Opens the panel from anywhere. */
export const openContents = () => dispatchEvent(new Event(OPEN));

/** The side panel with a search box and every lesson. Also opens with the / key. */
export function Contents({ here }: { here?: Entry }) {
  const box = useRef<HTMLDialogElement>(null),
    [open, setOpen] = useState(false),
    [text, setText] = useState('');
  useEffect(() => {
    const show = () => {
      setText('');
      setOpen(true);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || (e.target as Element).closest('input, select, dialog')) return;
      e.preventDefault();
      show();
    };
    const shut = () => setOpen(false);
    addEventListener(OPEN, show);
    addEventListener('keydown', key);
    addEventListener('hashchange', shut);
    return () => {
      removeEventListener(OPEN, show);
      removeEventListener('keydown', key);
      removeEventListener('hashchange', shut);
    };
  }, []);
  useEffect(() => {
    if (!open) return box.current?.close();
    box.current!.showModal();
    box.current!.querySelector('[aria-current]')?.scrollIntoView({ block: 'center' });
  }, [open]);

  const found = search(text),
    done = open ? finished() : [];
  const go = (e: FormEvent) => {
    e.preventDefault();
    if (found[0]) location.hash = `#/${found[0].id}`;
  };
  // a click on the shade closes it, and so does the link to the lesson that is already open
  const click = (e: MouseEvent) => {
    if (e.target === box.current || (e.target as Element).closest('a')) setOpen(false);
  };
  const link = (e: Entry) => (
    <li key={e.id}>
      <LessonLink of={e} done={done.includes(e.id)} here={e === here} />
    </li>
  );
  return (
    <dialog ref={box} className="contents" aria-label="All lessons" onClose={() => setOpen(false)} onClick={click}>
      {open && (
        <div className="sheet">
          <form className="search" onSubmit={go}>
            <Icon name="search" />
            <input
              type="search"
              autoFocus
              placeholder="Search lessons"
              aria-label="Search lessons"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <button type="button" className="btn square" aria-label="Close" onClick={() => setOpen(false)}>
              <Icon name="close" />
            </button>
          </form>
          <div className="scroll">
            {text.trim() ? (
              found.length ? (
                <ol>{found.map(link)}</ol>
              ) : (
                <p className="none">No lesson matches “{text.trim()}”. Try a shorter word, or a number such as 2.3.</p>
              )
            ) : (
              UNITS.map((u, i) => (
                <section key={u.name}>
                  <h2>
                    {i ? `${i}. ` : ''}
                    {u.name}
                  </h2>
                  <ol>{COURSE.filter((e) => e.unit === i).map(link)}</ol>
                </section>
              ))
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
