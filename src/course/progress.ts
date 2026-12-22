/* Progress stays in this browser. In a private window it may not be kept at all. */
const read = (key: string): unknown => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
};
const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* not kept */
  }
};

export const finished = (): string[] => {
  const v = read('finished');
  return Array.isArray(v) ? v : [];
};
export const finish = (id: string) => write('finished', [...new Set([...finished(), id])]);

/** The step the learner saw last. */
export const lastSeen = (): { id: string; step: number } | null => {
  const v = read('last') as { id?: unknown; step?: unknown } | null;
  return typeof v?.id === 'string' && typeof v.step === 'number' ? { id: v.id, step: v.step } : null;
};
export const seen = (id: string, step: number) => write('last', { id, step });
