import type { State, Step } from '../../course/lesson.ts';

/** Text that is fixed, or that follows what the learner has chosen. */
export type Say = string | ((s: State) => string);

export type Notes = string[] | ((s: State) => string[]);

export const step = (title: string, line: Say, exam: Notes, len: number, scene: Step['scene'], still?: Step['still']): Step => ({
  title,
  line: typeof line === 'string' ? () => line : line,
  exam: typeof exam === 'function' ? exam : () => exam,
  len,
  scene,
  still,
});
