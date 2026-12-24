import { Folder } from 'lucide-react';
import { STATUS_LABELS, type WebMeta } from '../types';

interface PlaceholderViewProps {
  meta: WebMeta;
}

export function PlaceholderView({ meta }: PlaceholderViewProps) {
  return (
    <article className="placeholder-view">
      <header className="placeholder-header">
        <div className="placeholder-kicker">
          <Folder size={13} />
          <span>
            MEGAHUB / {meta.code} / {meta.id}
          </span>
          <span className="status-badge" data-status={meta.status}>
            <span className="status-dot" />
            {STATUS_LABELS[meta.status]}
          </span>
        </div>
        <h1 className="placeholder-title">{meta.title}</h1>
      </header>

      <section className="placeholder-grid">
        <div className="placeholder-cell">
          <h2>Modo Estático</h2>
          <p>
            Añade <code>./{meta.id}/index.html</code> (más sus archivos CSS/JS) para servir una
            web independiente con visor adaptable.
          </p>
        </div>
        <div className="placeholder-cell">
          <h2>Modo React</h2>
          <p>
            Añade <code>./{meta.id}/src/index.tsx</code> exportando un componente por defecto
            para integrarlo con carga diferida dentro del Hub.
          </p>
        </div>
      </section>
    </article>
  );
}
