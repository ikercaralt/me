import './styles.css';

export default function Web7Page() {
  return (
    <article className="web7-root">
      <header className="web7-header">
        <div>
          <p className="web7-kicker">MEGAHUB / 07 / Diseño</p>
          <h1 className="web7-title">Catálogo Visual</h1>
          <p className="web7-desc">Espacio modular web7 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="wip">
          <span className="status-dot" />
          WIP
        </span>
      </header>

      <section className="web7-grid" aria-label="Ficha técnica">
        <div className="web7-cell">
          <span className="web7-label">Módulo</span>
          <span className="web7-value mono">web7</span>
        </div>
        <div className="web7-cell">
          <span className="web7-label">Categoría</span>
          <span className="web7-value">Diseño</span>
        </div>
        <div className="web7-cell">
          <span className="web7-label">Actualización</span>
          <span className="web7-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web7-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web7/src/index.tsx</code> con
          estilos aislados en <code>./web7/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}
