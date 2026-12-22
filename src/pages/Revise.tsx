import { useEffect, useState } from 'react';
import { COURSE, type Entry, entry, UNITS } from '../course/course.ts';
import type { Lesson } from '../course/lesson.ts';
import { load } from '../course/load.ts';
import { TABLES } from '../course/tables.ts';
import { PRACTICE } from '../practice/list.ts';
import { Icon } from '../ui/Icon.tsx';
import { Rich } from '../ui/Rich.tsx';

/** The exam notes of a whole unit on one page, made to be printed. */
export function Revise({ unit }: { unit: number }) {
  const [lessons, set] = useState<(Entry & Lesson)[]>(),
    [failed, fail] = useState(false);
  useEffect(() => {
    let here = true;
    Promise.all(COURSE.filter((e) => e.unit === unit).map(async (e) => ({ ...e, ...(await load(e)) }))).then(
      (all) => here && set(all),
      () => here && fail(true),
    );
    return () => {
      here = false;
    };
  }, [unit]);
  return (
    <div className="home revise">
      <nav>
        <a className="btn" href="#/">
          <Icon name="home" />
          Course
        </a>
        {UNITS.slice(1).map((u, i) => (
          <a key={u.name} className="btn" href={`#/revise/${i + 1}`} aria-current={i + 1 === unit ? 'page' : undefined} title={u.name}>
            Unit {i + 1}
          </a>
        ))}
        <button className="btn print" onClick={() => print()}>
          <Icon name="print" />
          Print
        </button>
      </nav>
      <h1>
        Unit {unit}: {UNITS[unit].name}
      </h1>
      <h2>Comparisons</h2>
      <div className="compare">
        {TABLES[unit].map((t) => {
          const [head, ...rows] = t.rows,
            from = entry(t.lesson)!;
          return (
            <figure key={t.title}>
              <figcaption>
                {t.title}{' '}
                <a href={`#/${from.id}`}>
                  {from.no} {from.title}
                </a>
              </figcaption>
              <div>
                <table>
                  <thead>
                    <tr>
                      {head.map((c, i) => (
                        <th key={i} scope="col">
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map(([name, ...cells]) => (
                      <tr key={name}>
                        <th scope="row">{name}</th>
                        {cells.map((c, i) => (
                          <td key={i}>
                            <Rich text={c} terms={false} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </figure>
          );
        })}
      </div>
      <h2>Exam notes</h2>
      {failed && <p>The notes did not load. Check your connection, then reload the page.</p>}
      <div className="sheets">
        {lessons?.map((l) => (
          <section key={l.id}>
            <h3>
              <a href={`#/${l.id}`}>
                <i>{l.no}</i> {l.title}
              </a>
            </h3>
            <ul>
              {l.steps.map((step) => (
                <li key={step.title}>
                  <b>
                    <Rich text={step.title} terms={false} />.
                  </b>{' '}
                  {step.exam(l.start ?? {}).map((n) => (
                    <span key={n}>
                      <Rich text={n} notes terms={false} />{' '}
                    </span>
                  ))}
                </li>
              ))}
            </ul>
            {PRACTICE[l.id] && (
              <p className="try">
                <a href={`#/practice/${l.id}`}>Practise: {PRACTICE[l.id]}</a>
              </p>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
