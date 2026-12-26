import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../../src/tokens.css';
import './app-shell.css';
import AppPage from './index.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <header className="mpa-topbar">
      <a className="mpa-back" href="../../index.html">← MEGAHUB</a>
      <div className="mpa-badge">
        <span className="mpa-dot" />
        <span>Lab Electrónica & Automática</span>
      </div>
      <span className="mpa-cat">Laboratorio</span>
    </header>
    <main className="mpa-main">
      <AppPage />
    </main>
  </StrictMode>
);
