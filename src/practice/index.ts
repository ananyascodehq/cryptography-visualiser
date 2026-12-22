import { ecElgamalProblem, ecProblem, dhProblem, rsaProblem, sdesProblem } from './ciphers.ts';
import { hillProblem, playfairProblem, transposeProblem, vigenereProblem } from './classical.ts';
import { crtProblem, euclidProblem, fermatProblem, primalityProblem } from './numbers.ts';
import type { Pick, Problem } from './problem.ts';
import { dsaProblem, elgamalSignProblem, schnorrProblem } from './signatures.ts';

/** Makes a new problem each time. The names are lesson ids, and `list.ts` says what each one asks. */
export const PROBLEMS: Record<string, (pick: Pick) => Problem> = {
  playfair: playfairProblem,
  hill: hillProblem,
  vigenere: vigenereProblem,
  transpose: transposeProblem,
  euclid: euclidProblem,
  fermat: fermatProblem,
  primality: primalityProblem,
  crt: crtProblem,
  sdes: sdesProblem,
  rsa: rsaProblem,
  dh: dhProblem,
  ec: ecProblem,
  ecelgamal: ecElgamalProblem,
  elgsign: elgamalSignProblem,
  schnorr: schnorrProblem,
  dss: dsaProblem,
};
