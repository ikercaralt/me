import './styles.css';

export default function Web20Page() {
  return (
    <article className="web20-root">
      <header className="web20-header">
        <div>
          <p className="web20-kicker">MEGAHUB / 20 / Herramientas</p>
          <h1 className="web20-title">Tabla de Referencias</h1>
          <p className="web20-desc">Espacio modular web20 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="draft">
          <span className="status-dot" />
          DRAFT
        </span>
      </header>

      <section className="web20-grid" aria-label="Ficha técnica">
        <div className="web20-cell">
          <span className="web20-label">Módulo</span>
          <span className="web20-value mono">web20</span>
        </div>
        <div className="web20-cell">
          <span className="web20-label">Categoría</span>
          <span className="web20-value">Herramientas</span>
        </div>
        <div className="web20-cell">
          <span className="web20-label">Actualización</span>
          <span className="web20-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web20-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web20/src/index.tsx</code> con
          estilos aislados en <code>./web20/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}
