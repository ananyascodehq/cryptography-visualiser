import { fit, slab } from '../../draw/props.ts';

export const T1 = () => slab(-330, -150, 660, 300),
  C1 = fit(-330, -150, 660, 300, 30);

export const VT = () => slab(-370, -140, 740, 280),
  VC = fit(-370, -140, 740, 280, 30);
