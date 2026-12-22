import type { Lesson, State } from '../../course/lesson.ts';
import { bytes, sha512, toHexs } from '../../crypto/hashes.ts';
import { floor, FLOOR_CAM } from '../../draw/common.ts';
import { AMBER, block, BLUE, clamp, CORAL, NAVY, TEAL, WHITE } from '../../draw/props.ts';
import { boardFloor, look } from '../../draw/scenes/board.ts';
import { type Flow, flowStep } from '../../draw/scenes/flow.ts';
import { packet } from '../../draw/scenes/packet.ts';
import { step } from '../../draw/scenes/step.ts';
import { strip } from '../../draw/scenes/strip.ts';
import { MSG, msgs } from './shared.ts';
import { range } from '../../lib/range.ts';

const h16 = (v: bigint) => v.toString(16).padStart(16, '0');

const run = (s: State) => sha512(bytes(s.m));

const SF: Flow = {
  area: [-350, -190, 700, 390],
  leg: 1.1,
  nodes: {
    d: [-260, -120, 'a b c d', WHITE, 130, 50],
    e: [-260, 60, 'e f g h', WHITE, 130, 50],
    W: [-60, 145, 'Word', TEAL, 90, 46],
    K: [90, 145, 'T_i', TEAL, 100, 46],
    T2: [20, -120, 'T2', NAVY, 90, 50],
    T1: [20, 60, 'T1', NAVY, 90, 50],
    A: [250, -120, 'New a', CORAL, 110, 50],
    E: [250, 60, 'New e', CORAL, 110, 50],
  },
  edges: [
    ['d', 'T2'],
    ['e', 'T1'],
    ['W', 'T1'],
    ['K', 'T1'],
    ['T2', 'A'],
    ['T1', 'A'],
    ['T1', 'E'],
  ],
};

const lesson: Lesson = {
  start: { m: MSG[0] },
  inputs: [msgs],
  steps: [
    step(
      'The SHA family',
      'SHA-1 is broken for collisions. SHA-2 (SHA-256, SHA-512) and SHA-3 are the current standards. This lesson traces SHA-512, which has 1024-bit blocks and a 64-bit word size.',
      [
        'SHA-0 1993, SHA-1 1995, SHA-2 2002, SHA-3 2015. Published by NIST (FIPS 180, FIPS 202).',
        'SHA-512 limit: messages under 2^128 bits.',
      ],
      2.6,
      (t) =>
        look(
          [
            ['', 'SHA-1', 'SHA-256', 'SHA-512'],
            ['hash bits', '160', '256', '512'],
            ['block bits', '512', '512', '1024'],
            ['word bits', '32', '32', '64'],
            ['steps', '80', '64', '80'],
          ],
          {
            w: [120, 100, 110, 110],
            h: 42,
            show: (r) => t > 0.2 + r * 0.45,
            hi: (r, c) => (!r ? BLUE : c === 3 ? TEAL : c === 1 ? CORAL : null),
          },
        ),
      boardFloor,
    ),
    packet(
      'Padding',
      'Append a 1 bit, then zeros until the length is ‹896 mod 1024›, then the message length as a 128-bit big-endian integer.',
      ['Pad to 896 mod 1024, then add a 128-bit length, highest byte first.', 'Padding is always added, even if the length already fits.'],
      [['M', 'Message', WHITE, 260]],
      [
        ['M', 'Message', WHITE, 260],
        ['P', '100…0', AMBER, 130],
        ['L', 'Length', TEAL, 100],
      ],
      [{ from: 'M', to: 'L', label: 'a multiple of 1024 bits', mat: BLUE }],
    ),
    step(
      'Message schedule',
      'The block supplies ‹W_0› to ‹W_15›. Each later word combines four earlier ones, so every message bit influences many rounds.',
      [
        'W_t = σ1(W_(t−2)) + W_(t−7) + σ0(W_(t−15)) + W_(t−16), mod 2^64.',
        '‹σ_0(x) = ROTR^1(x) ⊕ ROTR^8(x) ⊕ SHR^7(x)› and ‹σ_1(x) = ROTR^19(x) ⊕ ROTR^61(x) ⊕ SHR^6(x)›.',
      ],
      4,
      (t) => {
        const k = Math.min(79, 16 + Math.floor(clamp((t - 0.6) / 3) * 64)),
          src = [k - 2, k - 7, k - 15, k - 16];
        return {
          cam: FLOOR_CAM,
          art: range(80)
            .map((i) =>
              i <= k
                ? block(
                    [((i % 20) - 9.5) * 32, (Math.floor(i / 20) - 1.5) * 62],
                    String(i),
                    i === k ? TEAL : t < 3.6 && src.includes(i) ? CORAL : i < 16 ? AMBER : BLUE,
                    { w: 27, d: 50, h: i === k || (t < 3.6 && src.includes(i)) ? 30 : 14, size: 13 },
                  )
                : '',
            )
            .join(''),
        };
      },
      floor,
    ),
    flowStep(
      'The round function',
      'Eight 64-bit registers a to h. Each round computes ‹T_1› and ‹T_2›, sets ‹a = T_1 + T_2› and ‹e = d + T_1›, and shifts the other registers along.',
      [
        'T1 = h + Ch(e,f,g) + Σ1(e) + W_t + K_t. T2 = Σ0(a) + Maj(a,b,c).',
        'New a = T1 + T2. New e = d + T1.',
        'Ch picks f or g by the bits of e. Maj takes the majority of a, b and c.',
        'K_t comes from cube roots of the first 80 primes.',
      ],
      SF,
      [
        { path: ['d', 'T2', 'A'], labels: ['a b c', 'a b c', 'T2'], mat: AMBER },
        { path: ['e', 'T1', 'A'], labels: ['e f g h', 'e f g h', 'T1'], mat: CORAL },
        { path: ['W', 'T1'], labels: ['W'], mat: TEAL },
        { path: ['K', 'T1', 'E'], labels: ['K', 'K', 'T1 + d'], mat: TEAL },
      ],
    ),
    step(
      '80 rounds',
      'These are the real register values for your message. ‹Ch› and ‹Maj› give non-linearity, and the rotations in ‹Σ_0› and ‹Σ_1› give diffusion.',
      ['Start values come from square roots of the first 8 primes.', 'a starts at 6a09e667f3bcc908.'],
      4,
      (t, s) => {
        const q = run(s).steps,
          k = Math.round(clamp((t - 0.3) / 3.4) * 80);
        return look([['round', String(k)], ...'abcdefgh'.split('').map((n, i) => [n, h16(q[k][i])])], {
          w: [80, 260],
          h: 34,
          hi: (r, c) => (!r ? BLUE : r === 1 || r === 5 ? CORAL : !c ? AMBER : null),
        });
      },
      boardFloor,
    ),
    step(
      'Output',
      (s) =>
        `Add the round 80 output to the block’s starting values, word by word mod ‹2^64›. The digest of "${s.m}" starts ${toHexs(run(s).out.slice(0, 4))}.`,
      (s) => [
        `SHA-512("${s.m}") = ${toHexs(run(s).out.slice(0, 8))}…`,
        'If there are more blocks, this result is the start value for the next one.',
        'SHA-3 uses a completely different design, the sponge.',
      ],
      2.8,
      (t, s) => ({
        cam: FLOOR_CAM,
        art: range(4)
          .map((j) =>
            strip(
              run(s)
                .out.slice(j * 16, j * 16 + 16)
                .map((v) => v.toString(16).padStart(2, '0')),
              0,
              -100 + j * 66,
              TEAL,
              { w: 34, gap: 5, show: (i) => t > 0.2 + (j * 16 + i) * 0.03 },
            ),
          )
          .join(''),
      }),
      floor,
    ),
  ],
};
export default lesson;
