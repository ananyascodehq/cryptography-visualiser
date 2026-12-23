import type { Cam } from '../draw/props.ts';

/** What the learner has chosen, by input name. */
export type State = Record<string, string>;

export interface Scene {
  cam: Cam;
  art: string;
}

export interface Step {
  /** Text between ‹ and › is a formula. */
  title: string;
  line: (s: State) => string;
  exam: (s: State) => string[];
  /** Seconds the move takes. */
  len: number;
  /** Scenery that does not move. */
  still?: (s: State) => string;
  /** Everything that moves, as a picture at time t. Must depend on t and s only. */
  scene: (t: number, s: State) => Scene;
}

export interface Input {
  name: string;
  label: string;
  options: (s: State) => [value: string, text: string][];
}

/** One file in src/lessons. Art can carry data-set="name=value" (or "a=1&b=0") and data-step="n" to make a thing clickable. */
export interface Lesson {
  start?: State;
  inputs?: Input[];
  steps: Step[];
}
