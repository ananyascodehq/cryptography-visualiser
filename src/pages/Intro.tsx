import { useEffect, useMemo, useState } from 'react';
import { COURSE, type Entry, entry } from '../course/course.ts';
import { GUIDE } from '../course/guide.ts';
import type { Lesson } from '../course/lesson.ts';
import { load, loaded, preload } from '../course/load.ts';
import { finished } from '../course/progress.ts';
import { plain } from '../draw/notation.ts';
import { link } from '../draw/scenes/link.ts';
import { PRACTICE } from '../practice/list.ts';
import { openContents } from '../ui/Contents.tsx';
import { Icon } from '../ui/Icon.tsx';
import { Rich } from '../ui/Rich.tsx';
import { Stage } from '../ui/Stage.tsx';
import { ThemeButton } from '../ui/ThemeButton.tsx';

const NONE = {};

/** The page before a lesson: a picture of the lessons it grows out of, joined to it by what they hand over. */
export function Intro({ lesson: e, from }: { lesson: Entry; from?: Entry }) {
  const { full, what, why, uses, sources } = GUIDE[e.id],
    before = COURSE[e.index - 1],
    need = [e, ...uses.map((u) => entry(u.id)!)];
  const [settled, settle] = useState(false),
    [about, setAbout] = useState(false),
    [tall, setTall] = useState(innerWidth < 700);
  useEffect(() => {
    // one that fails to load is left out of the picture, and the lesson itself reports its own failure
    Promise.allSettled(need.map(load)).then(() => {
      settle(true);
      preload(COURSE[e.index + 1]);
    });
    const size = () => setTall(innerWidth < 700);
    addEventListener('resize', size);
    return () => removeEventListener('resize', size);
  }, []);
  const lesson = loaded(e.id),
    ready = settled || need.every((x) => loaded(x.id));
  const picture = useMemo(() => {
    if (!lesson || !ready) return; // all at once, or the picture would jump as each part arrives
    const island = (of: Entry, l: Lesson, n: number, gives?: string) => ({
      of,
      step: l.steps[n - 1],
      state: l.start ?? {},
      to: `#/${of.id}/${n}`,
      gives,
    });
    return link(
      uses.flatMap((u) => {
        const l = loaded(u.id);
        return l ? [island(entry(u.id)!, l, u.step, u.gives)] : [];
      }),
      island(e, lesson, 1),
      tall,
    );
  }, [lesson, ready, tall]);

  return (
    <>
      <main>
        {picture && <Stage step={picture} state={NONE} label={plain(why)} />}
        <nav className="bar">
          <a className="btn square" href="#/" aria-label="Course" title="Course">
            <Icon name="home" />
          </a>
          <button className="btn square" aria-label="All lessons" title="All lessons" onClick={openContents}>
            <Icon name="list" />
          </button>
          <ThemeButton />
          <button className="btn notes" aria-expanded={about} onClick={() => setAbout(!about)}>
            <Icon name={about ? 'close' : 'notes'} />
            <span>Steps and sources</span>
          </button>
        </nav>
        {about && (
          <aside className="about">
            <p>
              <Rich text={what} />
            </p>
            {lesson && (
              <>
                <h2>Steps</h2>
                <ol>
                  {lesson.steps.map((s, i) => (
                    <li key={s.title}>
                      <a href={`#/${e.id}/${i + 1}`}>
                        <Rich text={s.title} terms={false} />
                      </a>
                    </li>
                  ))}
                </ol>
              </>
            )}
            {PRACTICE[e.id] && (
              <>
                <h2>Practise</h2>
                <a href={`#/practice/${e.id}`}>{PRACTICE[e.id]}</a>
              </>
            )}
            <h2>Check the facts</h2>
            {sources.map(([name, url]) => (
              <a key={url} href={url} target="_blank" rel="noreferrer">
                {name}
                <Icon name="out" />
              </a>
            ))}
          </aside>
        )}
      </main>
      <footer className="intro">
        {from && (
          <p className="won">
            <svg viewBox="0 0 28 28" aria-hidden="true">
              <circle cx="14" cy="14" r="12" pathLength="1" />
              <path d="M8.5 14.5l4 4 7.5-8.5" pathLength="1" />
            </svg>
            <span>
              {from.title} finished, {finished().length} of {COURSE.length}{' '}
              {PRACTICE[from.id] && <a href={`#/practice/${from.id}`}>Practise it</a>}
            </span>
          </p>
        )}
        <div className="told">
          <div>
            <h1>
              <i>{e.no}</i> {e.title}{' '}
              {full && (
                <small>
                  <Rich text={full} terms={false} />
                </small>
              )}
            </h1>
            <p className="line">
              <Rich text={why} />
            </p>
          </div>
          <div className="move">
            {before && (
              <a className="btn" href={`#/${before.id}`} title="Previous lesson">
                <Icon name="back" />
                Previous
              </a>
            )}
            <a className="btn main" autoFocus href={`#/${e.id}/1`}>
              Start
              <Icon name="next" />
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
