import { type MouseEvent, useEffect, useRef, useState } from 'react';
import { COURSE, type Entry } from '../course/course.ts';
import type { Input, Lesson, State } from '../course/lesson.ts';
import { preload } from '../course/load.ts';
import { finish, seen } from '../course/progress.ts';
import { plain } from '../draw/notation.ts';
import { openContents } from '../ui/Contents.tsx';
import { Icon } from '../ui/Icon.tsx';
import { Formula, Rich } from '../ui/Rich.tsx';
import { Stage } from '../ui/Stage.tsx';
import { ThemeButton } from '../ui/ThemeButton.tsx';
import { useLesson } from '../ui/useLesson.ts';

export function Player({ entry, step }: { entry: Entry; step: number }) {
  const { lesson, failed } = useLesson(entry);
  if (lesson) return <Playing entry={entry} lesson={lesson} index={Math.min(lesson.steps.length, Math.floor(step)) - 1} />;
  if (!failed) return <main aria-busy="true" />;
  return (
    <main className="failed">
      <h1>This lesson did not load</h1>
      <p>Check your connection, then try again.</p>
      <button className="btn main" onClick={() => location.reload()}>
        <Icon name="replay" />
        Try again
      </button>
    </main>
  );
}

function Playing({ entry, lesson, index }: { entry: Entry; lesson: Lesson; index: number }) {
  const [state, setState] = useState<State>(lesson.start ?? {}),
    [run, setRun] = useState(0),
    [notes, setNotes] = useState(false),
    [near, setNear] = useState(false);
  const step = lesson.steps[index],
    last = index === lesson.steps.length - 1,
    after = COURSE[entry.index + 1],
    text = step.line(state);

  const goTo = (i: number) => {
    location.hash = i < 0 ? `#/${entry.id}` : `#/${entry.id}/${i + 1}`;
  };
  const next = () => {
    if (!last) return goTo(index + 1);
    finish(entry.id);
    location.hash = after ? `#/${after.id}/after` : '#/';
  };
  useEffect(() => {
    seen(entry.id, index + 1);
    if (last) preload(after);
  }, [index]);

  const onKey = useRef((_: KeyboardEvent) => {});
  onKey.current = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || (e.target as Element).closest?.('select, dialog')) return;
    if (e.key === 'ArrowRight' && !last) next();
    if (e.key === 'ArrowLeft') goTo(index - 1);
    if (e.key === 'Escape') setNotes(false);
  };
  useEffect(() => {
    const h = (e: KeyboardEvent) => onKey.current(e);
    addEventListener('keydown', h);
    return () => removeEventListener('keydown', h);
  }, []);

  // things in the picture that can be clicked say so with data-set or data-step
  const click = (e: MouseEvent) => {
    const { set, step: to } = (e.target as Element).closest<SVGElement>('[data-set], [data-step]')?.dataset ?? {};
    if (set) {
      setState({ ...state, ...Object.fromEntries(set.split('&').map((s) => s.split('='))) });
    }
    if (to) goTo(Number(to));
  };

  return (
    <>
      <main onClick={click}>
        <Stage step={step} state={state} run={run} near={near} label={plain(`${step.title}. ${text}`)} />
        <nav className="bar">
          <a className="btn square" href="#/" aria-label="Course" title="Course">
            <Icon name="home" />
          </a>
          <button className="btn square" aria-label="All lessons" title="All lessons" onClick={openContents}>
            <Icon name="list" />
          </button>
          <a className="btn name" href={`#/${entry.id}`} title="About this lesson">
            <span>
              {entry.no} {entry.title}
            </span>
          </a>
          <ThemeButton />
          <button className="btn notes" aria-expanded={notes} onClick={() => setNotes(!notes)}>
            <Icon name={notes ? 'close' : 'notes'} />
            <span>Exam notes</span>
          </button>
        </nav>
        {notes && (
          <aside>
            <h2>For the exam</h2>
            <ul>
              {step.exam(state).map((e) => (
                <li key={e}>
                  <Rich text={e} notes />
                </li>
              ))}
            </ul>
          </aside>
        )}
        <button className="btn square zoom" aria-label={near ? 'Zoom out' : 'Zoom in'} onClick={() => setNear(!near)}>
          <Icon name={near ? 'zoomOut' : 'zoomIn'} />
        </button>
        {lesson.inputs && (
          <div className="inputs">
            {lesson.inputs.map((q) => (
              <Choice key={q.name} input={q} state={state} set={(v) => setState({ ...state, [q.name]: v })} />
            ))}
          </div>
        )}
      </main>
      <footer>
        <div className="ticks">
          {lesson.steps.map((s, i) => (
            <button
              key={s.title}
              className={i <= index ? 'on' : ''}
              aria-current={i === index ? 'step' : undefined}
              aria-label={`Step ${i + 1}: ${plain(s.title)}`}
              title={`${i + 1}. ${plain(s.title)}`}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
        <div className="told">
          <div aria-live="polite">
            <h2>
              <Rich text={step.title} terms={false} />
            </h2>
            <p className="line">
              <Rich text={text} />
            </p>
          </div>
          <div className="move">
            <button className="btn replay" aria-label="Replay" title="Replay" onClick={() => setRun(run + 1)}>
              <Icon name="replay" />
            </button>
            <button className="btn" onClick={() => goTo(index - 1)}>
              <Icon name="back" />
              Back
            </button>
            <button className="btn main" onClick={next}>
              {!last ? 'Next' : after ? 'Next lesson' : 'Finish'}
              <Icon name={last && !after ? 'check' : 'next'} />
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}

function Choice({ input, state, set }: { input: Input; state: State; set: (value: string) => void }) {
  return (
    <label>
      <span>{input.label.split(/(\w+_\w+)/).map((x, i) => (i % 2 ? <Formula key={i} of={x} /> : x))}</span>
      <select value={state[input.name]} onChange={(e) => set(e.target.value)}>
        {input.options(state).map(([value, name]) => (
          <option key={value} value={value}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}
