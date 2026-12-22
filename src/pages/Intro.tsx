import { useEffect } from 'react';
import { COURSE, type Entry, entry } from '../course/course.ts';
import { GUIDE } from '../course/guide.ts';
import { preload } from '../course/load.ts';
import { PRACTICE } from '../practice/list.ts';
import { finished } from '../course/progress.ts';
import { openContents } from '../ui/Contents.tsx';
import { Icon } from '../ui/Icon.tsx';
import { Rich } from '../ui/Rich.tsx';
import { Stage } from '../ui/Stage.tsx';
import { useLesson } from '../ui/useLesson.ts';

/** The page before a lesson: what it is, how it follows from the last one, what it builds on. */
export function Intro({ lesson: e, from }: { lesson: Entry; from?: Entry }) {
  const { lesson } = useLesson(e),
    { full, what, why, uses, sources } = GUIDE[e.id],
    before = COURSE[e.index - 1];
  const start = lesson?.start ?? {};
  useEffect(() => {
    if (lesson) preload(COURSE[e.index + 1]);
  }, [lesson]);
  return (
    <div className="intro">
      <div className="about">
        <nav>
          <a className="btn" href="#/">
            <Icon name="home" />
            Course
          </a>
          <button className="btn" onClick={openContents}>
            <Icon name="list" />
            {e.unit ? `Unit ${e.unit}` : 'Optional'}, {e.section}
          </button>
        </nav>
        {from && (
          <p className="won">
            <svg viewBox="0 0 28 28" aria-hidden="true">
              <circle cx="14" cy="14" r="12" pathLength="1" />
              <path d="M8.5 14.5l4 4 7.5-8.5" pathLength="1" />
            </svg>
            <span>
              {from.title} finished. {finished().length} of {COURSE.length} lessons done.{' '}
              {PRACTICE[from.id] && <a href={`#/practice/${from.id}`}>Practise it</a>}
            </span>
          </p>
        )}
        <h1>
          <i>{e.no}</i> {e.title}
        </h1>
        {full && (
          <p className="full">
            <Rich text={full} terms={false} />
          </p>
        )}
        <p className="what">
          <Rich text={what} />
        </p>
        <h2>{before ? 'How it follows' : 'Where it starts'}</h2>
        <p>
          <Rich text={why} />
        </p>
        {uses.length > 0 && (
          <>
            <h2>Builds on</h2>
            <p className="links">
              {uses
                .map((id) => entry(id)!)
                .map((u) => (
                  <a key={u.id} href={`#/${u.id}`}>
                    {u.no} {u.title}
                  </a>
                ))}
            </p>
          </>
        )}
        <h2>Check the facts</h2>
        <p className="links">
          {sources.map(([name, url]) => (
            <a key={url} href={url} target="_blank" rel="noreferrer">
              {name}
              <Icon name="out" />
            </a>
          ))}
        </p>
        {lesson && (
          <>
            <h2>Steps</h2>
            <ol className="steps">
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
            <p>
              <a href={`#/practice/${e.id}`}>{PRACTICE[e.id]}</a>, with new numbers each time.
            </p>
          </>
        )}
      </div>
      <div className="view">{lesson && <Stage step={lesson.steps[0]} state={start} label="" finished />}</div>
      <div className="move">
        {before && (
          <a className="btn" href={`#/${before.id}`}>
            <Icon name="back" />
            Previous lesson
          </a>
        )}
        <a className="btn main" autoFocus href={`#/${e.id}/1`}>
          Start lesson
          <Icon name="next" />
        </a>
      </div>
    </div>
  );
}
