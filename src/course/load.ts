import { COURSE, type Entry } from './course.ts';
import type { Lesson } from './lesson.ts';

const ready = new Map<string, Lesson>(),
  waiting = new Map<string, Promise<Lesson>>();

/** The lesson, if its code is already here. */
export const loaded = (id: string) => ready.get(id);

/** Each lesson is its own file, fetched when it is first needed. */
export function load({ id, folder }: Entry): Promise<Lesson> {
  let wait = waiting.get(id);
  if (!wait) {
    wait = import(`../lessons/${folder}/${id}.ts`).then((m: { default: Lesson }) => {
      ready.set(id, m.default);
      return m.default;
    });
    // a failed download may work next time
    wait.catch(() => waiting.delete(id));
    waiting.set(id, wait);
  }
  return wait;
}

/** Fetches a lesson before it is asked for. If that fails, opening it will try again and report. */
export const preload = (e: Entry | undefined) => {
  if (e) load(e).catch(() => {});
};

export const loadAll = () => Promise.all(COURSE.map(async (e) => ({ ...e, ...(await load(e)) })));
