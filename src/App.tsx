import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ORDER, UNITS } from './course.ts';
import { GUIDE, TERMS } from './guide.ts';
import type { Lesson, State } from './lesson.ts';
import { LESSONS } from './lessons/index.ts';
import { mathml, plain, split } from './math.ts';
import { blend, ease, type Cam } from './props.ts';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const Art = memo(({ html }: { html: string }) => <g dangerouslySetInnerHTML={{ __html: html }} />);

/** Seconds since `key` changed, stopping at `length`. */
function useClock(key: unknown, length: number) {
  const [state, set] = useState({ key, t: still ? length : 0 });
  const t = state.key === key ? state.t : still ? length : 0;
  useEffect(() => {
    if (still) return set({ key, t: length });
    const start = performance.now(); let now = 0, id = 0;
    const tick = (n: number) => { now = Math.min(length, Math.max(0, (n - start) / 1000)); set({ key, t: now }); if (now < length) id = requestAnimationFrame(tick); };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [key, length]);
  return t;
}

/** a lone letter in prose is a variable: x, n, K */
const VAR = /(?<![\w’'\-/.])([b-zKMN])(?![\w’'\-/]|\.\w)/;
const TERM = new RegExp(`(?<!\\w)(${Object.keys(TERMS).sort((a, b) => b.length - a.length).join('|')})(?=s?(?!\\w))`);
/** Lesson text: formulas as real notation, and the first use of each abbreviation as a button that spells it out. */
const Rich = memo(({ text, notes, terms = true }: { text: string; notes?: boolean; terms?: boolean }) => {
  const seen = new Set<string>();
  const vars = (s: string) => s.split(VAR).map((w, i) => (i % 2 ? <span key={i} className="math" dangerouslySetInnerHTML={{ __html: mathml(w) }} /> : w));
  const words = (s: string) => s.split(TERM).map((w, i) => (i % 2 && terms && !seen.has(w) && seen.add(w) ? <button key={i} className="term" data-term={w}>{w}</button> : <span key={i}>{vars(w)}</span>));
  const parts = notes || text.includes('‹') ? split(text) : [{ math: false, s: text }], tail = (i: number) => parts[i]?.s.match(/^[.,:;)]+/)?.[0] ?? '';
  return <>{parts.map((p, i) => (p.math ? <span key={i} className="math" dangerouslySetInnerHTML={{ __html: mathml(p.s, tail(i + 1)) }} /> : <span key={i}>{words(i ? p.s.slice(tail(i).length) : p.s)}</span>))}</>;
});

/** The bubble that opens above an abbreviation. */
function Spell() {
  const [at, set] = useState<{ word: string; x: number; y: number } | null>(null), from = useRef<HTMLElement>(null);
  useEffect(() => {
    const click = (e: Event) => { const b = (e.target as Element).closest<HTMLElement>('[data-term]'); if (!b || b === from.current) { from.current = null; return set(null); } from.current = b; const r = b.getBoundingClientRect(); set({ word: b.dataset.term!, x: r.left + r.width / 2, y: r.top }); };
    const shut = (e: Event) => { if (e.type !== 'keydown' || (e as KeyboardEvent).key === 'Escape') { from.current = null; set(null); } };
    addEventListener('click', click); addEventListener('keydown', shut); addEventListener('hashchange', shut); addEventListener('scroll', shut, true);
    return () => { removeEventListener('click', click); removeEventListener('keydown', shut); removeEventListener('hashchange', shut); removeEventListener('scroll', shut, true); };
  }, []);
  if (!at) return null;
  const w = Math.min(320, innerWidth - 24), left = Math.max(12, Math.min(innerWidth - w - 12, at.x - w / 2));
  return <div className="spell" role="status" key={at.word + at.x} style={{ width: w, left, bottom: innerHeight - at.y + 8, transformOrigin: `${at.x - left}px 100%` }}><b>{at.word}</b> {TERMS[at.word]}</div>;
}

function Picture({ cam, label, back, children }: { cam: Cam; label: string; back: string; children?: ReactNode }) {
  const ref = useRef<SVGSVGElement>(null);
  const [[w, h], size] = useState([1200, 600]);
  useLayoutEffect(() => { const b = ref.current!.getBoundingClientRect(); size([b.width, b.height]); const o = new ResizeObserver(([e]) => size([e.contentRect.width, e.contentRect.height])); o.observe(ref.current!); return () => o.disconnect(); }, []);
  const k = Math.min(w / cam[2], h / cam[3]);
  return (
    <svg ref={ref} className="picture" role="img" aria-label={label} style={{ background: back }}>
      <g transform={`translate(${w / 2 - cam[0] * k} ${h / 2 - cam[1] * k}) scale(${k})`}>{children}</g>
    </svg>
  );
}

/* Progress stays in this browser. */
const finished = (): string[] => { try { const v = JSON.parse(localStorage.finished ?? '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const finish = (id: string) => { try { localStorage.finished = JSON.stringify([...new Set([...finished(), id])]); } catch { /* private window: progress is not kept */ } };
const byTitle = Object.fromEntries(LESSONS.map((l) => [l.title, l])), byId = Object.fromEntries(LESSONS.map((l) => [l.id, l]));
const place = (l: Lesson) => ORDER[LESSONS.indexOf(l)];
const FIRST = LESSONS.find((l) => place(l).unit === 1)!;

function Home() {
  const done = finished(), start = LESSONS.find((l) => place(l).unit > 0 && !done.includes(l.id)) ?? FIRST;
  const [open, setOpen] = useState(() => Number(sessionStorage.unit ?? place(start).unit)), unit = UNITS[open];
  return (
    <div className="home">
      <header>
        <div><h1>Cryptography, one move at a time</h1><p>{LESSONS.length} lessons in teaching order. Each one builds on the last.</p></div>
        <div className="move"><a className="btn" href="#/terms">Full forms</a><a className="btn main" href={`#/${start.id}`}>{done.length ? 'Continue with' : 'Start with'} {place(start).no} {start.title}</a></div>
      </header>
      <div className="units">
        {UNITS.map((u, i) => (
          <button key={u.name} aria-pressed={i === open} onClick={() => { setOpen(i); sessionStorage.unit = i; }}>
            <svg viewBox="-155 -172 310 250" style={{ background: u.tint }} aria-hidden="true"><Art html={u.art} /></svg>
            <b>{i ? `${i}. ` : ''}{u.name}</b><span>{u.about}</span>
          </button>
        ))}
      </div>
      <section aria-live="polite">
        <h2>{open ? `Unit ${open}: ` : ''}{unit.name}</h2>
        <div className="groups">{unit.groups.map(([name, titles]) => (
          <div key={name}><h3>{name}</h3><ol className="path">{titles.map((t) => { const l = byTitle[t], g = GUIDE[l.id]; return (
            <li key={t} className={done.includes(l.id) ? 'done' : ''}><a href={`#/${l.id}`}><i>{place(l).no}</i><span><b>{t}</b>{g.full && <small><Rich text={g.full} terms={false} /></small>}</span>{done.includes(l.id) && <em>Done</em>}</a></li>); })}</ol></div>
        ))}</div>
      </section>
    </div>
  );
}

function Terms() {
  return <div className="home terms"><a className="btn" href="#/">All lessons</a><h1>Full forms</h1><p>In any lesson, click an underlined abbreviation to see this without leaving the page.</p><dl>{Object.entries(TERMS).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>;
}

/** The page before a lesson: what it is, how it follows from the last one, what it builds on. */
function Intro({ lesson, from }: { lesson: Lesson; from?: Lesson }) {
  const g = GUIDE[lesson.id], p = place(lesson), i = LESSONS.indexOf(lesson), s = lesson.steps[0], state = lesson.start ?? {}, f = s.scene(s.len, state), group = UNITS[p.unit].groups.find((x) => x[1].includes(lesson.title))![0];
  return (
    <div className="intro">
      <div className="about">
        <nav><a className="btn" href="#/">All lessons</a><span>{p.unit ? `Unit ${p.unit}` : 'Optional'}, {group}</span></nav>
        {from && <p className="won"><svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="12" pathLength="1" /><path d="M8.5 14.5l4 4 7.5-8.5" pathLength="1" /></svg>{from.title} finished. {finished().length} of {LESSONS.length} lessons done.</p>}
        <h1><i>{p.no}</i> {lesson.title}</h1>
        {g.full && <p className="full"><Rich text={g.full} terms={false} /></p>}
        <p className="what"><Rich text={g.what} /></p>
        <h2>{i ? 'How it follows' : 'Where it starts'}</h2><p><Rich text={g.why} /></p>
        {g.uses.length > 0 && <><h2>Builds on</h2><p className="links">{g.uses.map((u) => <a key={u} href={`#/${u}`}>{place(byId[u]).no} {byId[u].title}</a>)}</p></>}
        <h2>Steps</h2><ol className="steps">{lesson.steps.map((x, k) => <li key={x.title}><a href={`#/${lesson.id}/${k + 1}`}><Rich text={x.title} terms={false} /></a></li>)}</ol>
        <h2>Check the facts</h2><p className="links">{g.sources.map(([n, u]) => <a key={u} href={u} target="_blank" rel="noreferrer">{n}</a>)}</p>
      </div>
      <div className="view"><Picture cam={f.cam} back="#CADCF3" label=""><Art html={(s.still?.(state) ?? '') + f.art} /></Picture></div>
      <div className="move">{i > 0 && <a className="btn" href={`#/${LESSONS[i - 1].id}`}>Previous lesson</a>}<a className="btn main" autoFocus href={`#/${lesson.id}/1`}>Start lesson</a></div>
    </div>
  );
}

function Player({ lesson, step, setStep }: { lesson: Lesson; step: number; setStep: (n: number) => void }) {
  const [state, setState] = useState<State>(lesson.start ?? {}), [run, setRun] = useState(0), [notes, setNotes] = useState(false);
  const s = lesson.steps[step], last = step === lesson.steps.length - 1, after = LESSONS[LESSONS.indexOf(lesson) + 1], choice = JSON.stringify(state);
  const t = useClock(`${step}.${choice}.${run}`, s.len);
  const still = useMemo(() => s.still?.(state) ?? '', [s, choice]), f = s.scene(t, state), text = s.line(state);
  // glide from wherever the last step left the camera
  const glide = useRef<{ step: number; from: Cam; now: Cam }>({ step, from: f.cam, now: f.cam });
  if (glide.current.step !== step) glide.current = { step, from: glide.current.now, now: glide.current.now };
  const cam = (glide.current.now = blend(glide.current.from, f.cam, ease(t, 0, 1)));
  const next = () => { if (!last) return setStep(step + 1); finish(lesson.id); location.hash = after ? `#/${after.id}/after` : '#/'; };
  const keys = useRef((_: KeyboardEvent) => {});
  keys.current = (e) => { if (e.altKey || e.ctrlKey || e.metaKey || e.target instanceof HTMLSelectElement) return; if (e.key === 'ArrowRight' && !last) next(); if (e.key === 'ArrowLeft' && step) setStep(step - 1); if (e.key === 'Escape') setNotes(false); };
  useEffect(() => { const h = (e: KeyboardEvent) => keys.current(e); addEventListener('keydown', h); return () => removeEventListener('keydown', h); }, []);
  const click = (e: React.MouseEvent) => {
    const d = (e.target as Element).closest<SVGElement>('[data-set],[data-step]')?.dataset;
    if (d?.set) { const [k, v] = d.set.split('='); setState({ ...state, [k]: v }); }
    if (d?.step) setStep(Number(d.step));
  };
  return (
    <>
      <main onClick={click}>
        <Picture cam={cam} back="#CADCF3" label={plain(`${s.title}. ${text}`)}><Art html={still} /><Art html={f.art} /></Picture>
        <a className="float" href={`#/${lesson.id}`} aria-label={`About lesson ${place(lesson).no}, ${lesson.title}`}>{place(lesson).no} {lesson.title}</a>
        <button className="float right" aria-expanded={notes} onClick={() => setNotes(!notes)}>Exam notes</button>
        {notes && <aside><h2>For the exam</h2><ul>{s.exam(state).map((e) => <li key={e}><Rich text={e} notes /></li>)}</ul></aside>}
        {lesson.inputs && <div className="inputs">{lesson.inputs.map((q) => <label key={q.name}><span>{q.label.split(/(\w+_\w+)/).map((x, i) => (i % 2 ? <span key={i} className="math" dangerouslySetInnerHTML={{ __html: mathml(x) }} /> : x))}</span><select value={state[q.name]} onChange={(e) => setState({ ...state, [q.name]: e.target.value })}>{q.options(state).map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label>)}</div>}
      </main>
      <footer>
        <div className="ticks">{lesson.steps.map((x, i) => <button key={x.title} className={i <= step ? 'on' : ''} aria-current={i === step ? 'step' : undefined} aria-label={`Step ${i + 1}: ${plain(x.title)}`} onClick={() => setStep(i)} />)}</div>
        <div className="told">
          <div aria-live="polite"><h2><Rich text={s.title} terms={false} /></h2><p className="line"><Rich text={text} /></p></div>
          <div className="move"><button className="btn" onClick={() => setRun(run + 1)}>Replay</button><button className="btn" disabled={!step} onClick={() => setStep(step - 1)}>Back</button><button className="btn main" onClick={next}>{!last ? 'Next' : after ? 'Next lesson' : 'Finish'}</button></div>
        </div>
      </footer>
    </>
  );
}

export function App() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => { const f = () => setHash(location.hash); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  const [, id, n] = hash.split('/'), lesson = LESSONS.find((l) => l.id === id), i = lesson ? LESSONS.indexOf(lesson) : -1, playing = Number(n) > 0;
  useEffect(() => { if (!playing) scrollTo(0, 0); document.title = lesson ? `${lesson.title} | Cryptography, one move at a time` : 'Cryptography, one move at a time'; }, [id, playing]);
  return <>{id === 'terms' ? <Terms /> : !lesson ? <Home /> : !playing ? <Intro key={id} lesson={lesson} from={n === 'after' ? LESSONS[i - 1] : undefined} /> : <Player key={id} lesson={lesson} step={Math.min(lesson.steps.length, Number(n)) - 1} setStep={(k) => { location.hash = `/${id}/${k + 1}`; }} />}<Spell /></>;
}
