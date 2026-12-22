import type { Cam } from './props.ts';
/** What the learner has chosen, by input name. */
export type State = Record<string, string>;
export interface Scene { cam: Cam; art: string }
export interface Step {
  title: string;
  line: (s: State) => string;
  exam: (s: State) => string[];
  /** seconds the move takes */
  len: number;
  /** scenery that does not move */
  still?: (s: State) => string;
  /** everything that moves, as a picture at time t */
  scene: (t: number, s: State) => Scene;
}
export interface Input { name: string; label: string; options: (s: State) => [value: string, text: string][] }
/** Art can carry data-set="name=value" and data-step="n" to make a thing clickable. */
export interface Lesson { id: string; title: string; start?: State; inputs?: Input[]; steps: Step[] }
