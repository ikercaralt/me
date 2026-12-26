import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../../src/tokens.css';
import './styles.css';
import SpatialStudioPage from './index.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode><SpatialStudioPage /></StrictMode>
);
