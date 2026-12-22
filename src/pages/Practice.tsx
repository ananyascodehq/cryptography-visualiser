import { type FormEvent, useEffect, useRef, useState } from 'react';
import { COURSE, type Entry, UNITS } from '../course/course.ts';
import { PRACTICE } from '../practice/list.ts';
import { check, type Part, type Problem, type Table } from '../practice/problem.ts';
import { Icon } from '../ui/Icon.tsx';
import { Rich } from '../ui/Rich.tsx';

const WITH = COURSE.filter((e) => PRACTICE[e.id]);

export function PracticeList() {
  return (
    <div className="home practice">
      <a className="btn" href="#/">
        <Icon name="home" />
        Course
      </a>
      <h1>Practice</h1>
      <p>Work these out on paper, and check each step as you go. The numbers are new every time.</p>
      {UNITS.map((u, i) => {
        const list = WITH.filter((e) => e.unit === i);
        return (
          list.length > 0 && (
            <section key={u.name}>
              <h2>
                {i}. {u.name}
              </h2>
              <ul>
                {list.map((e) => (
                  <li key={e.id}>
                    <a className="lesson" href={`#/practice/${e.id}`}>
                      <i>{e.no}</i>
                      <span>
                        <b>{e.title}</b>
                        <small>{PRACTICE[e.id]}</small>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )
        );
      })}
    </div>
  );
}

/** Loads the problems with this page, because no other page needs them. */
export function Practice({ of: e }: { of: Entry }) {
  const [make, setMake] = useState<() => Problem>(),
    [run, setRun] = useState(0),
    [failed, fail] = useState(false);
  useEffect(() => {
    import('../practice/index.ts').then(
      ({ PROBLEMS }) => setMake(() => () => PROBLEMS[e.id]((n) => Math.floor(Math.random() * n))),
      () => fail(true),
    );
  }, [e]);
  const after = WITH[WITH.indexOf(e) + 1];
  return (
    <div className="home practice problem">
      <nav>
        <a className="btn" href="#/practice">
          <Icon name="list" />
          Practice
        </a>
        <a className="btn" href={`#/${e.id}`}>
          <Icon name="book" />
          Lesson {e.no}
        </a>
      </nav>
      <h1>{e.title}</h1>
      {failed && <p>The problems did not load. Check your connection, then reload the page.</p>}
      {make && (
        <Solve
          key={run}
          make={make}
          again={() => {
            setRun(run + 1);
            scrollTo(0, 0);
          }}
          after={after}
        />
      )}
    </div>
  );
}

function Solve({ make, again, after }: { make: () => Problem; again: () => void; after?: Entry }) {
  const [problem] = useState(make),
    [solved, setSolved] = useState<boolean[]>([]),
    over = solved.length === problem.parts.length,
    alone = solved.filter(Boolean).length;
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (over) end.current!.scrollIntoView({ block: 'nearest' });
  }, [over]);
  return (
    <>
      <p className="given">
        <Rich text={problem.given} terms={false} />
      </p>
      {problem.tables && (
        <div className="tables">
          {problem.tables.map((t) => (
            <Grid key={t.name} of={t} />
          ))}
        </div>
      )}
      <ol className="parts">
        {problem.parts.slice(0, solved.length + 1).map((p, i) => (
          <Step
            key={i}
            part={p}
            no={i + 1}
            of={problem.parts.length}
            result={solved[i]}
            first={i === 0}
            done={(yes) => setSolved([...solved, yes])}
          />
        ))}
      </ol>
      {over && (
        <div className="over" ref={end} role="status">
          <h2>
            {alone === problem.parts.length
              ? 'Solved, every step on your own'
              : `Solved, ${alone} of ${problem.parts.length} steps on your own`}
          </h2>
          <div className="move">
            <button className="btn main" autoFocus onClick={again}>
              <Icon name="replay" />
              New numbers
            </button>
            {after && (
              <a className="btn" href={`#/practice/${after.id}`}>
                Next: {after.title}
                <Icon name="next" />
              </a>
            )}
          </div>
        </div>
      )}
    </>
  );
}

const Grid = ({ of }: { of: Table }) => (
  <figure>
    <figcaption>{of.name}</figcaption>
    <table>
      <tbody>
        {of.rows.map((r, i) => (
          <tr key={i}>
            {r.map((c, j) => (
              <td key={j}>{c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </figure>
);

const FORM = { numbers: 'Separate numbers with commas', letters: 'Letters', bits: 'Bits, such as 1010 0110', choice: '' };

/** One step. `result` is set once it is over: true if the learner got it without help. */
function Step({
  part,
  no,
  of,
  result,
  first,
  done,
}: {
  part: Part;
  no: number;
  of: number;
  result?: boolean;
  first: boolean;
  done: (alone: boolean) => void;
}) {
  const [typed, setTyped] = useState(''),
    [said, setSaid] = useState<'wrong' | 'reduce' | 'empty'>(),
    field = useRef<HTMLInputElement>(null),
    several = part.kind === 'numbers' && part.answer.includes(',');
  const answer = (value: string) => {
    if (!value.trim()) return setSaid('empty');
    const r = check(part, value);
    if (r === 'right') return done(true);
    setSaid(r);
    field.current?.select();
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    answer(typed);
  };
  const ask = <Rich text={part.ask} terms={false} />;
  if (result !== undefined)
    return (
      <li className="step solved">
        <p className="ask">{ask}</p>
        <p className="answer">
          {result && <Icon name="check" />}
          <b>{part.answer.replaceAll('-', '−')}</b>
          <span className="hidden">{result ? ', right' : ', shown'}</span>
        </p>
        <p className="work">
          <Rich text={part.work} terms={false} />
        </p>
        {part.table && <Grid of={part.table} />}
      </li>
    );
  return (
    <li className="step">
      <form onSubmit={submit}>
        <label className="ask" htmlFor={`step-${no}`}>
          {ask}
        </label>
        <div className="answering">
          {part.choices ? (
            part.choices.map((c) => (
              <button key={c} type="button" className="btn choice" onClick={() => answer(c)}>
                {c}
              </button>
            ))
          ) : (
            <>
              <input
                id={`step-${no}`}
                ref={field}
                autoFocus={!first}
                autoComplete="off"
                autoCapitalize={part.kind === 'letters' ? 'characters' : 'off'}
                spellCheck={false}
                inputMode={part.kind === 'letters' || several ? 'text' : 'numeric'}
                placeholder={part.kind === 'numbers' && !several ? 'Number' : FORM[part.kind]}
                aria-describedby={`said-${no}`}
                aria-invalid={said === 'wrong' || undefined}
                value={typed}
                onChange={(e) => {
                  setTyped(e.target.value);
                  setSaid(undefined);
                }}
              />
              <button className="btn main">Check</button>
            </>
          )}
          <button type="button" className="btn" onClick={() => done(false)}>
            Show working
          </button>
        </div>
        <p className="said" id={`said-${no}`} role="status">
          {said === 'empty' && 'Type your answer first.'}
          {said === 'reduce' && `That is congruent to the answer. Reduce it to a value from 0 to ${part.mod! - 1}.`}
          {said === 'wrong' && (
            <>
              Not yet. <Rich text={part.hint} terms={false} />
            </>
          )}
        </p>
      </form>
      <p className="left">
        Step {no} of {of}
      </p>
    </li>
  );
}
