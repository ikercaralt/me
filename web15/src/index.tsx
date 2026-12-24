import './styles.css';

export default function Web15Page() {
  return (
    <article className="web15-root">
      <header className="web15-header">
        <div>
          <p className="web15-kicker">MEGAHUB / 15 / Diseño</p>
          <h1 className="web15-title">Bitácora Diaria</h1>
          <p className="web15-desc">Espacio modular web15 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="wip">
          <span className="status-dot" />
          WIP
        </span>
      </header>

      <section className="web15-grid" aria-label="Ficha técnica">
        <div className="web15-cell">
          <span className="web15-label">Módulo</span>
          <span className="web15-value mono">web15</span>
        </div>
        <div className="web15-cell">
          <span className="web15-label">Categoría</span>
          <span className="web15-value">Diseño</span>
        </div>
        <div className="web15-cell">
          <span className="web15-label">Actualización</span>
          <span className="web15-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web15-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web15/src/index.tsx</code> con
          estilos aislados en <code>./web15/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}
