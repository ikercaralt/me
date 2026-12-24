import './styles.css';

export default function Web32Page() {
  return (
    <article className="web32-root">
      <header className="web32-header">
        <div>
          <p className="web32-kicker">MEGAHUB / 32 / Operaciones</p>
          <h1 className="web32-title">Matriz de Decisiones</h1>
          <p className="web32-desc">Espacio modular web32 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="draft">
          <span className="status-dot" />
          DRAFT
        </span>
      </header>

      <section className="web32-grid" aria-label="Ficha técnica">
        <div className="web32-cell">
          <span className="web32-label">Módulo</span>
          <span className="web32-value mono">web32</span>
        </div>
        <div className="web32-cell">
          <span className="web32-label">Categoría</span>
          <span className="web32-value">Operaciones</span>
        </div>
        <div className="web32-cell">
          <span className="web32-label">Actualización</span>
          <span className="web32-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web32-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web32/src/index.tsx</code> con
          estilos aislados en <code>./web32/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}
