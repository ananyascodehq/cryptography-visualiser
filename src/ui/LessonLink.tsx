import type { Entry } from '../course/course.ts';
import { GUIDE } from '../course/guide.ts';
import { preload } from '../course/load.ts';
import { Icon } from './Icon.tsx';
import { Rich } from './Rich.tsx';

/** One lesson in a list: number, title, full form, and a tick once it is finished. */
export function LessonLink({ of, done, here }: { of: Entry; done?: boolean; here?: boolean }) {
  const { full } = GUIDE[of.id];
  return (
    <a
      className="lesson"
      href={`#/${of.id}`}
      data-done={done || undefined}
      aria-current={here ? 'page' : undefined}
      onPointerEnter={() => preload(of)}
      onFocus={() => preload(of)}
    >
      <i>{of.no}</i>
      <span>
        <b>{of.title}</b>
        {full && (
          <small>
            <Rich text={full} terms={false} />
          </small>
        )}
      </span>
      {done && (
        <>
          <Icon name="check" />
          <span className="hidden">, finished</span>
        </>
      )}
    </a>
  );
}
