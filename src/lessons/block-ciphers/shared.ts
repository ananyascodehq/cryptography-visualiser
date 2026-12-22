import { expandKey, parse } from '../../crypto/aes.ts';
import { PALE } from '../../draw/common.ts';
import { AMBER, type Mat, NAVY, TEAL, WHITE } from '../../draw/props.ts';
import type { Flow } from '../../draw/scenes/flow.ts';
import { range } from '../../lib/range.ts';

export const on = (m: Mat) => (b: string[]) => (i: number) => (b[i] === '1' ? m : PALE);

export const FEIS: Flow = {
  area: [-300, -170, 600, 400],
  leg: 1,
  nodes: {
    L: [-200, -90, 'Left', WHITE],
    R: [-200, 90, 'Right', WHITE],
    F: [-20, 0, 'F', NAVY, 70],
    K: [-20, -120, 'Key', AMBER, 70, 50],
    X: [130, -90, '⊕'],
    NL: [240, 90, 'New L', TEAL],
    NR: [240, -90, 'New R', TEAL],
  },
  edges: [
    ['L', 'X'],
    ['R', 'F'],
    ['K', 'F'],
    ['F', 'X'],
    ['X', 'NR'],
    ['R', 'NL'],
  ],
};

export const AK = parse('2b7e151628aed2a6abf7158809cf4f3c'),
  W = expandKey(AK).flatMap((k) => range(4).map((i) => k.slice(i * 4, i * 4 + 4)));
