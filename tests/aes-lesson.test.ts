import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hex } from '../src/crypto/aes.ts';
import { frame, LENGTH, STEPS } from '../src/lessons/block-ciphers/aes.ts';

// what the tray shows when a step has finished, read column by column
const tray = (step: number, pick = 0) =>
  frame(step, LENGTH[step], pick)
    .parcels.filter((p) => p.x > -100 && p.x < 100 && p.y > -100 && p.y < 100)
    .sort((a, b) => a.x - b.x || a.y - b.y)
    .map((p) => hex(p.v))
    .join('');

test('every step ends on the FIPS 197 state', () => {
  assert.equal(LENGTH.length, STEPS.length);
  const want: Record<number, string> = {
    0: '3243f6a8885a308d313198a2e0370734',
    1: '193de3bea0f4e22b9ac68d2ae9f84808',
    4: 'd42711aee0bf98f1b8b45de51e415230',
    5: 'd4bf5d30e0b452aeb84111f11e2798e5',
    8: '046681e5e0cb199a48f8d37a2806264c',
    9: 'a49c7ff2689f352b6b5bea43026a5049',
    10: '3925841d02dc09fbdc118597196a0b32',
  };
  for (const [s, state] of Object.entries(want))
    for (let pick = 0; pick < 16; pick++) assert.equal(tray(Number(s), pick), state, `step ${Number(s) + 1}, block ${pick}`);
  assert.equal(
    frame(11, LENGTH[11], 0)
      .parcels.map((p) => hex(p.v))
      .join(''),
    want[10],
  );
});
