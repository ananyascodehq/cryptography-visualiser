import { BLUE, CORAL, fit, type Mat, NAVY, slab, TEAL } from './props.ts';
import type { Cast } from './scenes/people.ts';

export const ALICE_BOB: Cast = { A: ['Alice', BLUE, -290, -60], B: ['Bob', TEAL, 215, -60] },
  ALICE_BOB_EVE: Cast = { ...ALICE_BOB, E: ['Eve', CORAL, -40, -180] },
  ALICE_BOB_KDC: Cast = { ...ALICE_BOB, K: ['KDC', NAVY, -40, -180] };

export const floor = () => slab(-340, -150, 680, 310),
  FLOOR_CAM = fit(-340, -150, 680, 310, 30);

export const PALE: Mat = ['#B7C7DB', '#DCE6F1', '#EEF3F9'];
