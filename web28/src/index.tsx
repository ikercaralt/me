import './styles.css';

export default function Web28Page() {
  return (
    <article className="web28-root">
      <header className="web28-header">
        <div>
          <p className="web28-kicker">MEGAHUB / 28 / Herramientas</p>
          <h1 className="web28-title">Cuaderno de Campo</h1>
          <p className="web28-desc">Espacio modular web28 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="draft">
          <span className="status-dot" />
          DRAFT
        </span>
      </header>

      <section className="web28-grid" aria-label="Ficha técnica">
        <div className="web28-cell">
          <span className="web28-label">Módulo</span>
          <span className="web28-value mono">web28</span>
        </div>
        <div className="web28-cell">
          <span className="web28-label">Categoría</span>
          <span className="web28-value">Herramientas</span>
        </div>
        <div className="web28-cell">
          <span className="web28-label">Actualización</span>
          <span className="web28-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web28-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web28/src/index.tsx</code> con
          estilos aislados en <code>./web28/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}
