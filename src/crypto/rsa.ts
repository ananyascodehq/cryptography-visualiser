import type { State } from '../course/lesson.ts';
import { pow } from './numbers.ts';

export const E: Record<string, number> = { '17,11': 7, '11,3': 7, '11,5': 3, '11,7': 17, '13,11': 11 };

export function numbers(s: State) {
  const [p, q] = s.primes.split(',').map(Number),
    n = p * q,
    phi = (p - 1) * (q - 1),
    e = E[s.primes];
  let d = 1;
  while ((d * e) % phi !== 1) d++;
  const m = Number(s.m) < n ? Number(s.m) : 5,
    c = pow(m, e, n);
  return { p, q, n, phi, e, d, m, c };
}
