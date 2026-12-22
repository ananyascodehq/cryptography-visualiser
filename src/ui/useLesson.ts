import { useEffect, useState } from 'react';
import type { Entry } from '../course/course.ts';
import { load, loaded } from '../course/load.ts';

/** The lesson, or undefined while it downloads. `failed` is true if the download did not work. */
export function useLesson(e: Entry) {
  const [, show] = useState(0),
    [failed, fail] = useState('');
  useEffect(() => {
    let here = true;
    if (!loaded(e.id))
      load(e).then(
        () => here && show((n) => n + 1),
        () => here && fail(e.id),
      );
    return () => {
      here = false;
    };
  }, [e]);
  return { lesson: loaded(e.id), failed: failed === e.id };
}
