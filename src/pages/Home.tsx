import { useEffect, useRef, useState } from 'react';
import { COURSE, type Entry, entry, FIRST, UNITS } from '../course/course.ts';
import { preload } from '../course/load.ts';
import { finished, lastSeen } from '../course/progress.ts';
import { SECTION_ART, UNIT_ART } from '../draw/course-art.ts';
import { openContents } from '../ui/Contents.tsx';
import { Icon } from '../ui/Icon.tsx';
import { LessonLink } from '../ui/LessonLink.tsx';
import { ThemeButton } from '../ui/ThemeButton.tsx';

const Art = ({ of, tint }: { of: string; tint?: string }) => (
  <svg viewBox="-155 -172 310 250" style={{ background: tint }} aria-hidden="true" dangerouslySetInnerHTML={{ __html: of }} />
);

/** Where to go on: the step seen last, or the next lesson that is not finished. */
function resume(done: string[]): { at: Entry; step: number } {
  const last = lastSeen(),
    seen = last && entry(last.id);
  if (seen && !done.includes(seen.id)) return { at: seen, step: last.step };
  const open = (e: Entry) => e.unit > 0 && !done.includes(e.id);
  return { at: COURSE.slice(seen?.index ?? 0).find(open) ?? COURSE.find(open) ?? FIRST, step: 0 };
}

export function Home() {
  const done = finished(),
    { at, step } = resume(done),
    started = done.length > 0 || step > 0;
  const [unit, setUnit] = useState(() => Number(sessionStorage.unit ?? at.unit));
  const list = useRef<HTMLElement>(null);
  const pick = (i: number) => {
    setUnit(i);
    sessionStorage.unit = i;
    // on a phone the lessons are below the screen, so go to them
    if (list.current!.getBoundingClientRect().top > innerHeight * 0.8) list.current!.scrollIntoView();
  };
  const count = (i: number) => {
    const all = COURSE.filter((e) => e.unit === i);
    return { of: all.length, done: all.filter((e) => done.includes(e.id)).length };
  };
  useEffect(() => {
    const id = setTimeout(() => preload(at), 800);
    return () => clearTimeout(id);
  }, [at.id]);

  return (
    <div className="home">
      <header>
        <div>
          <h1>Cryptography, one move at a time</h1>
          <p>{COURSE.length} lessons in teaching order. Each one builds on the last.</p>
        </div>
        <nav className="move">
          <button className="btn" onClick={openContents}>
            <Icon name="search" />
            Search
          </button>
          <a className="btn" href="#/practice">
            <Icon name="pencil" />
            Practice
          </a>
          <a className="btn" href="#/terms">
            <Icon name="book" />
            Full forms
          </a>
          <ThemeButton />
          <a className="btn main" href={`#/${at.id}${step ? `/${step}` : ''}`}>
            {started ? 'Continue' : 'Start'} with {at.no} {at.title}
            <Icon name="next" />
          </a>
        </nav>
      </header>
      <div className="units">
        {UNITS.map((u, i) => {
          const n = count(i);
          return (
            <button key={u.name} aria-pressed={i === unit} onClick={() => pick(i)}>
              <Art of={UNIT_ART[i].art} tint={UNIT_ART[i].tint} />
              <b>
                {i ? `${i}. ` : ''}
                {u.name}
              </b>
              <span>{u.about}</span>
              <span className="count">
                <i style={{ '--part': n.done / n.of } as React.CSSProperties} />
                {n.done} of {n.of} done
              </span>
            </button>
          );
        })}
      </div>
      <section ref={list} aria-live="polite">
        <div className="unit">
          <h2>
            {unit ? `Unit ${unit}: ` : ''}
            {UNITS[unit].name}
          </h2>
          {unit > 0 && (
            <a className="btn" href={`#/revise/${unit}`}>
              <Icon name="notes" />
              Revision sheet
            </a>
          )}
        </div>
        <div className="groups">
          {UNITS[unit].sections.map((s) => (
            <div key={s.name}>
              <h3>
                <Art of={SECTION_ART[s.name]} />
                {s.name}
              </h3>
              <ol className="path">
                {COURSE.filter((e) => e.unit === unit && e.section === s.name).map((e) => (
                  <li key={e.id} className={done.includes(e.id) ? 'done' : ''}>
                    <LessonLink of={e} done={done.includes(e.id)} />
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
