import '@fontsource-variable/hanken-grotesk';
import '@fontsource-variable/spline-sans-mono';
import './styles/base.css';
import './styles/home.css';
import './styles/intro.css';
import './styles/player.css';
import './styles/contents.css';
import './styles/practice.css';
import './styles/revise.css';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import './ui/copy.ts';

// after a new version is published, the old lesson files are gone: fetch the new page once
addEventListener('vite:preloadError', () => {
  if (Date.now() - Number(sessionStorage.reloaded ?? 0) > 60_000) {
    sessionStorage.reloaded = Date.now();
    location.reload();
  }
});

createRoot(document.getElementById('root')!).render(<App />);
