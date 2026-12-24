import { useState } from 'react';
import { ExternalLink, Monitor, RotateCw, Smartphone, Tablet } from 'lucide-react';
import type { WebMeta } from '../types';

type FrameViewport = 'desktop' | 'tablet' | 'mobile';

interface StaticFrameProps {
  meta: WebMeta;
}

export function StaticFrame({ meta }: StaticFrameProps) {
  const [viewport, setViewport] = useState<FrameViewport>('desktop');
  const [nonce, setNonce] = useState(0);
  const src = meta.staticUrl ?? `./${meta.id}/index.html`;

  return (
    <div className="static-shell">
      <div className="static-toolbar">
        <span className="static-url">{src}</span>
        <div className="static-actions">
          <button
            className={`icon-btn ${viewport === 'desktop' ? 'active' : ''}`}
            onClick={() => setViewport('desktop')}
            title="Vista escritorio"
            aria-label="Vista escritorio"
          >
            <Monitor size={13} />
          </button>
          <button
            className={`icon-btn ${viewport === 'tablet' ? 'active' : ''}`}
            onClick={() => setViewport('tablet')}
            title="Vista tablet (768px)"
            aria-label="Vista tablet"
          >
            <Tablet size={13} />
          </button>
          <button
            className={`icon-btn ${viewport === 'mobile' ? 'active' : ''}`}
            onClick={() => setViewport('mobile')}
            title="Vista móvil (390px)"
            aria-label="Vista móvil"
          >
            <Smartphone size={13} />
          </button>
          <button
            className="icon-btn"
            onClick={() => setNonce((n) => n + 1)}
            title="Recargar"
            aria-label="Recargar módulo"
          >
            <RotateCw size={13} />
          </button>
          <a
            className="icon-btn"
            href={src}
            target="_blank"
            rel="noopener noreferrer"
            title="Abrir en pestaña independiente"
            aria-label="Abrir en pestaña independiente"
          >
            <ExternalLink size={13} />
          </a>
        </div>
      </div>

      <div className="static-stage">
        <iframe
          key={`${meta.id}-${nonce}`}
          src={src}
          title={meta.title}
          className={`static-frame ${viewport === 'desktop' ? '' : viewport}`}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
        />
      </div>
    </div>
  );
}
