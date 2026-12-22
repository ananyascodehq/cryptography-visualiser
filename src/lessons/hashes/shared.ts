import { toHexs } from '../../crypto/hashes.ts';

export const MSG = ['Pay Bob 100', 'Pay Bob 900', 'pay Bob 100', 'Hello'];

export const msgs = { name: 'm', label: 'Message', options: () => MSG.map((v): [string, string] => [v, v]) };

export const short = (b: number[], n = 4) => toHexs(b.slice(0, n));
