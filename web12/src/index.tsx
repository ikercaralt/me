import './styles.css';

export default function Web12Page() {
  return (
    <article className="web12-root">
      <header className="web12-header">
        <div>
          <p className="web12-kicker">MEGAHUB / 12 / Herramientas</p>
          <h1 className="web12-title">Control de Versiones</h1>
          <p className="web12-desc">Espacio modular web12 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="draft">
          <span className="status-dot" />
          DRAFT
        </span>
      </header>

      <section className="web12-grid" aria-label="Ficha técnica">
        <div className="web12-cell">
          <span className="web12-label">Módulo</span>
          <span className="web12-value mono">web12</span>
        </div>
        <div className="web12-cell">
          <span className="web12-label">Categoría</span>
          <span className="web12-value">Herramientas</span>
        </div>
        <div className="web12-cell">
          <span className="web12-label">Actualización</span>
          <span className="web12-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web12-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web12/src/index.tsx</code> con
          estilos aislados en <code>./web12/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}
