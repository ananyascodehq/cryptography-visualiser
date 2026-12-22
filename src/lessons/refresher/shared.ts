export const bits = (v: number, n = 8) => v.toString(2).padStart(n, '0').split('');
