import { AMBER, BLUE, CORAL, TEAL, WHITE } from '../../draw/props.ts';
import type { Part } from '../../draw/scenes/packet.ts';

export const IP: Part = ['ip', 'IP', AMBER, 80],
  TCP: Part = ['tcp', 'TCP', TEAL, 80],
  DATA: Part = ['data', 'Data', WHITE, 180],
  NEW: Part = ['new', 'New IP', AMBER, 100];

export const AHP: Part = ['ah', 'AH', CORAL, 80],
  ESPH: Part = ['eh', 'ESP', BLUE, 80],
  TRL: Part = ['et', 'Trailer', BLUE, 90],
  AUT: Part = ['ea', 'Tag', CORAL, 70];
