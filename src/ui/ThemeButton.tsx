import { useState } from 'react';
import { Icon } from './Icon.tsx';

/** Light or dark. index.html sets it before the first paint: the last choice, or what the device uses. */
export function ThemeButton() {
  const [theme, set] = useState(document.documentElement.dataset.theme),
    other = theme === 'dark' ? 'light' : 'dark';
  const flip = () => {
    set((document.documentElement.dataset.theme = other));
    try {
      localStorage.theme = other;
    } catch {}
  };
  return (
    <button className="btn square" aria-label={`Use ${other} colours`} title={`Use ${other} colours`} onClick={flip}>
      <Icon name={other === 'dark' ? 'moon' : 'sun'} />
    </button>
  );
}
