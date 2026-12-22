import assert from 'node:assert/strict';
import { test } from 'node:test';
import { memory } from '../src/lessons/system/coding.ts';
import { firstRule } from '../src/lessons/system/fwtypes.ts';
import { bayes } from '../src/lessons/system/ids.ts';
import { allowed } from '../src/lessons/system/trusted.ts';
import { spread } from '../src/lessons/system/viruses.ts';

test('firewall rules: first match wins and the last one blocks', () => {
  const at = (from: string, to: string, port: string) => firstRule({ from, to, port });
  assert.deepEqual(
    [at('81.2.69.1', 'web', '443'), at('81.2.69.1', 'mail', '25'), at('81.2.69.1', 'web', '23'), at('10.0.0.5 (fake)', 'web', '443')],
    [2, 1, 3, 0],
  );
});
test('no read up, no write down; false alarms; overflow; spread', () => {
  assert.deepEqual(
    [0, 1, 2].map((f) => [allowed(1, f, 'read'), allowed(1, f, 'write')]),
    [
      [true, false],
      [true, true],
      [false, true],
    ],
  );
  assert.equal(Math.round(bayes(0.99, 0.01, 0.001) * 100), 9);
  assert.equal(memory('A'.repeat(12)).join(''), 'A'.repeat(12));
  assert.equal(memory('Priya').slice(8).join(''), 'ret!');
  assert.equal(spread(1).size, 5);
});
