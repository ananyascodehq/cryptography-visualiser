import type { State } from '../course/lesson.ts';
import { add, type Curve, type Pt, times } from './curve.ts';
import { pow } from './numbers.ts';

export const dh = (s: State) => {
  const q = 353,
    g = 3,
    a = +s.a,
    b = +s.b,
    ya = pow(g, a, q),
    yb = pow(g, b, q);
  return { q, g, a, b, ya, yb, k: pow(yb, a, q), k2: pow(ya, b, q) };
};

export const EH: Curve = { a: 0, b: -4, p: 211 },
  G2: Pt = [2, 2];

export const ecdh = (a: number, b: number) => {
  const pa = times(a, G2, EH),
    pb = times(b, G2, EH);
  return { pa, pb, k1: times(a, pb, EH), k2: times(b, pa, EH) };
};

export const EL: Curve = { a: 0, b: -4, p: 257 },
  Pm: Pt = [112, 26];

export const elgamal = () => {
  const PB = times(101, G2, EL),
    c1 = times(41, G2, EL),
    mask = times(41, PB, EL),
    c2 = add(Pm, mask, EL),
    m2 = times(101, c1, EL),
    back = add(c2, m2 && [m2[0], (EL.p - m2[1]) % EL.p], EL);
  return { PB, c1, mask, c2, m2, back };
};
