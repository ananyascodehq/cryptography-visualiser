import { TERMS } from '../course/guide.ts';
import { Icon } from '../ui/Icon.tsx';

const SORTED = Object.entries(TERMS).sort(([a], [b]) => a.localeCompare(b));

export const Terms = () => (
  <div className="home terms">
    <a className="btn" href="#/">
      <Icon name="home" />
      Course
    </a>
    <h1>Full forms</h1>
    <p>In any lesson, click an underlined abbreviation to see this without leaving the page.</p>
    <dl>
      {SORTED.map(([short, full]) => (
        <div key={short}>
          <dt>{short}</dt>
          <dd>{full}</dd>
        </div>
      ))}
    </dl>
  </div>
);
